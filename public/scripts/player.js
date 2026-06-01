// player.js — Pacman con sprites personalizados

class Player {
    constructor(name, emoji, color) {
        this.name = name;
        this.emoji = emoji;
        this.color = color;
        this.lives = 3;
        this.score = 0;
        this.reset();
    }

    reset() {
        this.tileCol = 13;
        this.tileRow = 23;
        this.offsetX = 0;
        this.offsetY = 0;
        this.dir = PDIR.LEFT;
        this.requestDir = PDIR.LEFT;
        this.moving = false;
        this.mouthAngle = 0.25;
        this.mouthDir = 1;
        this.speed = 2.0;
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

    update(map) {
        if (
            this.moving &&
            this.requestDir.dx === -this.dir.dx &&
            this.requestDir.dy === -this.dir.dy
        ) {
            this.dir = this.requestDir;
            this.tileCol += -this.dir.dx;
            this.tileRow += -this.dir.dy;
            this.offsetX = -this.offsetX;
            this.offsetY = -this.offsetY;
        }

        if (!this.moving) {
            const nc = this.tileCol + this.requestDir.dx;
            const nr = this.tileRow + this.requestDir.dy;

            if (this._passable(nc, nr, map)) {
                this.dir = this.requestDir;
                this.moving = true;
            } else {
                const fc = this.tileCol + this.dir.dx;
                const fr = this.tileRow + this.dir.dy;

                if (this._passable(fc, fr, map)) {
                    this.moving = true;
                }
            }
        }

        if (this.moving) {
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

        this.mouthAngle += 0.06 * this.mouthDir;

        if (this.mouthAngle >= 0.32) this.mouthDir = -1;
        if (this.mouthAngle <= 0.0) this.mouthDir = 1;
    }

    _passable(col, row, map) {
        if (col < 0) return map[row] && map[row][0] === 5;
        if (col >= MAP_COLS) return map[row] && map[row][MAP_COLS - 1] === 5;
        if (row < 0 || row >= MAP_ROWS) return false;

        return map[row][col] !== 1;
    }

    getDirectionName() {
        if (this.dir === PDIR.RIGHT) return "right";
        if (this.dir === PDIR.LEFT) return "left";
        if (this.dir === PDIR.UP) return "up";
        if (this.dir === PDIR.DOWN) return "down";

        return "left";
    }

    draw(ctx) {
        const cx = this.px;
        const cy = this.py;

        const dirName = this.getDirectionName();

        const sprite = window.gameAssets
            ? window.gameAssets.getPlayer(this.name, dirName)
            : null;

        if (sprite) {
            const size = CELL_SIZE * 1.55;

            ctx.save();
            ctx.imageSmoothingEnabled = false;

            ctx.drawImage(
                sprite,
                cx - size / 2,
                cy - size / 2,
                size,
                size
            );

            ctx.restore();
            return;
        }

        this.drawFallback(ctx, cx, cy);
    }

    drawFallback(ctx, cx, cy) {
        ctx.save();
        ctx.translate(cx, cy);

        let angle = 0;

        if (this.dir === PDIR.RIGHT) angle = 0;
        else if (this.dir === PDIR.DOWN) angle = Math.PI / 2;
        else if (this.dir === PDIR.LEFT) angle = Math.PI;
        else if (this.dir === PDIR.UP) angle = -Math.PI / 2;

        ctx.rotate(angle);

        const R = CELL_SIZE * 0.44;
        const mouth = this.mouthAngle * Math.PI;

        ctx.beginPath();
        ctx.arc(2, 2, R, mouth, Math.PI * 2 - mouth);
        ctx.lineTo(2, 2);
        ctx.fillStyle = "rgba(0,0,0,0.28)";
        ctx.fill();

        ctx.beginPath();
        ctx.arc(0, 0, R, mouth, Math.PI * 2 - mouth);
        ctx.lineTo(0, 0);
        ctx.fillStyle = this.color;
        ctx.fill();

        ctx.strokeStyle = "rgba(0,0,0,0.3)";
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(R * 0.3, -R * 0.5, R * 0.12, 0, Math.PI * 2);
        ctx.fillStyle = "#111";
        ctx.fill();

        ctx.restore();
    }
}