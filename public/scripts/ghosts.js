// ghosts.js — Fantasmas Momo con sprites

const GHOST_CONFIGS = [
    { colorName: "red",    color: "#e74c3c", startCol: 13, startRow: 9 },
    { colorName: "blue",   color: "#3498db", startCol: 14, startRow: 9 },
    { colorName: "orange", color: "#f39c12", startCol: 12, startRow: 10 },
    { colorName: "purple", color: "#9b59b6", startCol: 15, startRow: 10 },
    { colorName: "green",  color: "#2ecc71", startCol: 13, startRow: 10 },
    { colorName: "pink",   color: "#ff69b4", startCol: 14, startRow: 10 }
];

class Ghost {
    constructor(config) {
        this.colorName = config.colorName;
        this.color = config.color;
        this.startCol = config.startCol;
        this.startRow = config.startRow;

        this.speed = 1.5;
        this.mode = "CHASE";
        this.vulnerableTimer = 0;
        this.deadTimer = 0;

        this.dir = PDIR.LEFT;
        this.reset();
    }

    reset() {
        this.tileCol = this.startCol;
        this.tileRow = this.startRow;
        this.offsetX = 0;
        this.offsetY = 0;
        this.dir = this.randomDir();
        this.mode = "CHASE";
        this.vulnerableTimer = 0;
        this.deadTimer = 0;
        this.moving = false;
    }

    _reset() {
        this.reset();
    }

    get px() {
        return (this.tileCol + 0.5) * CELL_SIZE + this.offsetX;
    }

    get py() {
        return (this.tileRow + 0.5) * CELL_SIZE + this.offsetY;
    }

    get col() {
        return this.tileCol;
    }

    get row() {
        return this.tileRow;
    }

    getCell() {
        return {
            col: this.tileCol,
            row: this.tileRow
        };
    }

    setVulnerable(timer) {
        if (this.mode === "DEAD") return;

        this.mode = "VULNERABLE";
        this.vulnerableTimer = timer;
    }

    update(map, player) {
        if (this.mode === "DEAD") {
            this.deadTimer--;

            if (this.deadTimer <= 0) {
                this.reset();
            }

            return;
        }

        if (this.mode === "VULNERABLE") {
            this.vulnerableTimer--;

            if (this.vulnerableTimer <= 0) {
                this.mode = "CHASE";
            }
        }

        if (!this.moving) {
            this.chooseDirection(map, player);
            this.moving = true;
        }

        this.offsetX += this.dir.dx * this.speed;
        this.offsetY += this.dir.dy * this.speed;

        if (
            Math.abs(this.offsetX) >= CELL_SIZE ||
            Math.abs(this.offsetY) >= CELL_SIZE
        ) {
            this.tileCol += this.dir.dx;
            this.tileRow += this.dir.dy;

            this.offsetX = 0;
            this.offsetY = 0;
            this.moving = false;

            if (this.tileCol < 0) {
                this.tileCol = MAP_COLS - 1;
            } else if (this.tileCol >= MAP_COLS) {
                this.tileCol = 0;
            }
        }
    }

    chooseDirection(map, player) {
        const options = this.getPossibleDirections(map);

        if (options.length === 0) {
            this.dir = this.randomDir();
            return;
        }

        if (this.mode === "VULNERABLE") {
            this.dir = this.getFarthestDirection(options, player);
            return;
        }

        this.dir = Math.random() < 0.7
            ? this.getClosestDirection(options, player)
            : options[Math.floor(Math.random() * options.length)];
    }

    getPossibleDirections(map) {
        const directions = [PDIR.UP, PDIR.DOWN, PDIR.LEFT, PDIR.RIGHT];

        return directions.filter((dir) => {
            const nextCol = this.tileCol + dir.dx;
            const nextRow = this.tileRow + dir.dy;

            if (
                this.dir &&
                dir.dx === -this.dir.dx &&
                dir.dy === -this.dir.dy
            ) {
                return false;
            }

            return this.isPassable(nextCol, nextRow, map);
        });
    }

    isPassable(col, row, map) {
        if (col < 0) return map[row] && map[row][0] === 5;
        if (col >= MAP_COLS) return map[row] && map[row][MAP_COLS - 1] === 5;
        if (row < 0 || row >= MAP_ROWS) return false;

        return map[row][col] !== 1;
    }

    getClosestDirection(options, player) {
        let bestDir = options[0];
        let bestDistance = Infinity;

        options.forEach((dir) => {
            const nextCol = this.tileCol + dir.dx;
            const nextRow = this.tileRow + dir.dy;

            const distance =
                Math.abs(nextCol - player.col) +
                Math.abs(nextRow - player.row);

            if (distance < bestDistance) {
                bestDistance = distance;
                bestDir = dir;
            }
        });

        return bestDir;
    }

    getFarthestDirection(options, player) {
        let bestDir = options[0];
        let bestDistance = -Infinity;

        options.forEach((dir) => {
            const nextCol = this.tileCol + dir.dx;
            const nextRow = this.tileRow + dir.dy;

            const distance =
                Math.abs(nextCol - player.col) +
                Math.abs(nextRow - player.row);

            if (distance > bestDistance) {
                bestDistance = distance;
                bestDir = dir;
            }
        });

        return bestDir;
    }

    randomDir() {
        const directions = [PDIR.UP, PDIR.DOWN, PDIR.LEFT, PDIR.RIGHT];
        return directions[Math.floor(Math.random() * directions.length)];
    }

    draw(ctx) {
        if (this.mode === "DEAD") {
            this.drawDead(ctx);
            return;
        }

        const sprite = window.gameAssets
            ? window.gameAssets.getGhost(this.colorName)
            : null;

        if (sprite) {
            const size = CELL_SIZE * 1.65;

            ctx.save();
            ctx.imageSmoothingEnabled = false;

            if (this.mode === "VULNERABLE") {
                ctx.globalAlpha = 0.65;
                ctx.shadowColor = "#00d9ff";
                ctx.shadowBlur = 10;
            }

            ctx.drawImage(
                sprite,
                this.px - size / 2,
                this.py - size / 2,
                size,
                size
            );

            ctx.restore();
            return;
        }

        this.drawFallback(ctx);
    }

    drawFallback(ctx) {
        const cx = this.px;
        const cy = this.py;
        const R = CELL_SIZE * 0.42;

        ctx.save();

        if (this.mode === "VULNERABLE") {
            ctx.globalAlpha = 0.65;
            ctx.fillStyle = "#4fc3f7";
        } else {
            ctx.fillStyle = this.color;
        }

        ctx.beginPath();
        ctx.arc(cx, cy, R, Math.PI, 0);
        ctx.lineTo(cx + R, cy + R);
        ctx.lineTo(cx + R * 0.5, cy + R * 0.65);
        ctx.lineTo(cx, cy + R);
        ctx.lineTo(cx - R * 0.5, cy + R * 0.65);
        ctx.lineTo(cx - R, cy + R);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = "#fff";
        ctx.beginPath();
        ctx.arc(cx - 4, cy - 2, 3, 0, Math.PI * 2);
        ctx.arc(cx + 4, cy - 2, 3, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#111";
        ctx.beginPath();
        ctx.arc(cx - 4, cy - 2, 1.3, 0, Math.PI * 2);
        ctx.arc(cx + 4, cy - 2, 1.3, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    }

    drawDead(ctx) {
        const cx = this.px;
        const cy = this.py;

        ctx.save();
        ctx.fillStyle = "#fff";

        ctx.beginPath();
        ctx.arc(cx - 4, cy, 3, 0, Math.PI * 2);
        ctx.arc(cx + 4, cy, 3, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#111";
        ctx.beginPath();
        ctx.arc(cx - 4, cy, 1.3, 0, Math.PI * 2);
        ctx.arc(cx + 4, cy, 1.3, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
    }
}

function createGhosts(amount) {
    const ghosts = [];

    for (let i = 0; i < amount; i++) {
        const config = GHOST_CONFIGS[i % GHOST_CONFIGS.length];
        ghosts.push(new Ghost(config));
    }

    return ghosts;
}