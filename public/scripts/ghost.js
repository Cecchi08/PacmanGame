// ghost.js — Pacman Romano: IA de persecución activa (mucho más difícil)
const GHOST_COLORS = ['#e74c3c','#3498db','#e67e22','#9b59b6','#1abc9c','#e91e63'];

const SPAWN_TILES = [
    {col:12,row:11},{col:13,row:11},{col:14,row:11},
    {col:15,row:11},{col:12,row:10},{col:15,row:10},
];

class Ghost {
    constructor(index) {
        this.index  = index;
        this.color  = GHOST_COLORS[index % GHOST_COLORS.length];
        this.speed  = 1.5;
        this.mode   = 'NORMAL';
        this.vulnTimer = 0;
        this.deadTimer = 0;
        this.eyeAnim   = 0;
        this._reset();
    }

    _reset() {
        const sp      = SPAWN_TILES[this.index % SPAWN_TILES.length];
        this.tileCol  = sp.col;
        this.tileRow  = sp.row;
        this.offsetX  = 0;
        this.offsetY  = 0;
        this.dir      = PDIR.UP;
        this.moving   = false;
        this.mode     = 'NORMAL';
        this.vulnTimer = 0;
    }

    setVulnerable(ticks) {
        if (this.mode !== 'DEAD') { this.mode = 'VULNERABLE'; this.vulnTimer = ticks; }
    }

    get px() { return (this.tileCol + 0.5) * CELL_SIZE + this.offsetX; }
    get py() { return (this.tileRow + 0.5) * CELL_SIZE + this.offsetY; }
    getCell() { return { col: this.tileCol, row: this.tileRow }; }

    update(map, player) {
        if (this.mode === 'DEAD') {
            if (--this.deadTimer <= 0) this._reset();
            return;
        }
        if (this.mode === 'VULNERABLE') {
            if (--this.vulnTimer <= 0) this.mode = 'NORMAL';
        }

        if (!this.moving) {
            this._pickDir(map, player);
        }

        if (this.moving) {
            this.offsetX += this.dir.dx * this.speed;
            this.offsetY += this.dir.dy * this.speed;

            if (Math.abs(this.offsetX) >= CELL_SIZE || Math.abs(this.offsetY) >= CELL_SIZE) {
                this.tileCol += this.dir.dx;
                this.tileRow += this.dir.dy;
                this.offsetX  = 0;
                this.offsetY  = 0;
                this.moving   = false;

                if (this.tileCol < 0)         this.tileCol = MAP_COLS - 1;
                else if (this.tileCol >= MAP_COLS)  this.tileCol = 0;
            }
        }

        this.eyeAnim += 0.15;
    }

    _pickDir(map, player) {
        const dirs = [PDIR.UP, PDIR.DOWN, PDIR.LEFT, PDIR.RIGHT];
        const opp  = { dx: -this.dir.dx, dy: -this.dir.dy };
        let valid = dirs.filter(d => {
            if (d.dx === opp.dx && d.dy === opp.dy) return false;
            const nc = this.tileCol + d.dx, nr = this.tileRow + d.dy;
            return this._passable(nc, nr, map);
        });

        // Si está en un callejón sin salida (ninguna ruta excepto volver), permitimos retroceder
        if (valid.length === 0) {
            valid = dirs.filter(d => this._passable(this.tileCol + d.dx, this.tileRow + d.dy, map));
        }
        if (valid.length === 0) return; // Por si acaso está totalmente rodeado de paredes

        // IA Persecución: Si es vulnerable o 25% azar -> aleatorio. Si no -> CHASE
        if (this.mode === 'VULNERABLE' || !player || Math.random() < 0.25) {
            this.dir = valid[Math.floor(Math.random() * valid.length)];
        } else {
            let bestDir = valid[0];
            let minDist = Infinity;
            for (const d of valid) {
                const nc = this.tileCol + d.dx;
                const nr = this.tileRow + d.dy;
                // Distancia Manhattan al jugador
                const dist = Math.abs(nc - player.col) + Math.abs(nr - player.row);
                if (dist < minDist) {
                    minDist = dist;
                    bestDir = d;
                }
            }
            this.dir = bestDir;
        }
        this.moving = true;
    }

    _passable(col, row, map) {
        if (col < 0) return map[row] && map[row][0] === 5;
        if (col >= MAP_COLS) return map[row] && map[row][MAP_COLS-1] === 5;
        if (row < 0 || row >= MAP_ROWS) return false;
        return map[row][col] !== 1;
    }

    draw(ctx) {
        if (this.mode === 'DEAD') return;
        const cx = this.px, cy = this.py;
        ctx.save();
        ctx.translate(cx, cy);

        const R = CELL_SIZE * 0.44;
        const isVuln  = this.mode === 'VULNERABLE';
        const blinking = isVuln && this.vulnTimer < 80 && Math.floor(this.vulnTimer / 12) % 2 === 0;
        const bodyColor = isVuln ? (blinking ? '#eee' : '#1a237e') : this.color;

        ctx.beginPath(); ctx.arc(2, 1, R, Math.PI, 0);
        ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.fill();

        ctx.beginPath();
        ctx.arc(0, -R*0.1, R, Math.PI, 0);
        const n = 4, base = R*0.8;
        for (let i = 0; i <= n; i++) {
            const fx = -R + (2*R/n)*i;
            const fy = base - (i%2===0 ? R*0.25 : 0);
            ctx.lineTo(fx, fy);
        }
        ctx.closePath();
        ctx.fillStyle = bodyColor; ctx.fill();

        if (!isVuln) {
            [[-R*0.32,-R*0.2],[R*0.32,-R*0.2]].forEach(([ex,ey]) => {
                ctx.beginPath();
                ctx.ellipse(ex, ey, R*0.2, R*0.26, 0, 0, Math.PI*2);
                ctx.fillStyle = '#fff'; ctx.fill();
                ctx.beginPath();
                ctx.arc(ex + Math.cos(this.eyeAnim)*R*0.04, ey, R*0.11, 0, Math.PI*2);
                ctx.fillStyle = '#1a237e'; ctx.fill();
            });
        } else {
            ctx.font = `${R}px serif`; ctx.textAlign = 'center';
            ctx.textBaseline = 'middle'; ctx.fillText('😨', 0, R*0.05);
        }

        ctx.restore();
    }
}

function createGhosts(numGhosts) {
    return Array.from({ length: numGhosts }, (_, i) => new Ghost(i));
}
