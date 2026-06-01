// map.js — Pacman Romano (Resolución fija, escalado por CSS)

const CELL_SIZE = 20;
const MAP_COLS = 28;
const MAP_ROWS = 25;

const PDIR = {
    UP:    { dx: 0, dy: -1 },
    DOWN:  { dx: 0, dy:  1 },
    LEFT:  { dx:-1, dy:  0 },
    RIGHT: { dx: 1, dy:  0 },
};

// 1 pared
// 2 pasta
// 3 auriculares / powerup
// 4 casa fantasmas
// 5 túneles

const BASE_MAP = [
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
    [1,3,2,2,2,2,2,2,2,2,2,2,2,1,1,2,2,2,2,2,2,2,2,2,2,2,3,1],
    [1,2,1,1,1,2,1,1,1,2,1,1,2,1,1,2,1,1,2,1,1,1,2,1,1,1,2,1],
    [1,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,1],
    [1,2,1,1,1,2,1,1,2,1,1,1,2,1,1,2,1,1,1,2,1,1,2,1,1,1,2,1],
    [1,2,2,2,2,2,1,1,2,2,2,2,2,2,2,2,2,2,2,2,1,1,2,2,2,2,2,1],
    [1,1,1,1,1,2,1,1,1,1,1,2,1,2,2,1,2,1,1,1,1,1,2,1,1,1,1,1],
    [1,1,1,1,1,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,1,1,1,1,1],
    [5,2,2,2,2,2,1,1,1,2,1,1,1,4,4,1,1,1,2,1,1,1,2,2,2,2,2,5],
    [1,1,1,1,1,2,1,1,1,2,1,4,4,4,4,4,4,1,2,1,1,1,2,1,1,1,1,1],
    [5,2,2,2,2,2,1,1,1,2,1,4,4,4,4,4,4,1,2,1,1,1,2,2,2,2,2,5],
    [1,2,2,2,2,2,2,2,2,2,1,1,1,2,2,1,1,1,2,2,2,2,2,2,2,2,2,1],
    [1,1,1,1,1,2,1,1,1,2,1,2,2,2,2,2,2,1,2,1,1,1,2,1,1,1,1,1],
    [1,2,2,2,2,2,2,2,2,2,2,2,2,1,1,2,2,2,2,2,2,2,2,2,2,2,2,1],
    [1,2,1,1,1,2,1,1,1,2,1,1,2,1,1,2,1,1,2,1,1,1,2,1,1,1,2,1],
    [1,3,2,2,1,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,1,2,2,3,1],
    [1,1,1,2,1,2,1,1,2,1,1,1,2,1,1,2,1,1,1,2,1,1,2,1,2,1,1,1],
    [1,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,1],
    [1,2,1,1,1,1,1,2,1,1,1,2,1,1,1,1,2,1,1,1,2,1,1,1,1,1,2,1],
    [1,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,1],
    [1,1,1,1,1,2,1,1,1,2,1,1,2,1,1,2,1,1,2,1,1,1,2,1,1,1,1,1],
    [1,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,1],
    [1,2,1,1,1,2,1,1,1,2,1,1,2,1,1,2,1,1,2,1,1,1,2,1,1,1,2,1],
    [1,3,2,2,2,2,2,2,2,2,2,2,2,1,1,2,2,2,2,2,2,2,2,2,2,2,3,1],
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
];

function cloneMap() {
    return BASE_MAP.map(row => [...row]);
}

function countPellets(map) {
    let total = 0;

    map.forEach(row => {
        row.forEach(cell => {
            if (cell === 2 || cell === 3) {
                total++;
            }
        });
    });

    return total;
}

function drawMap(ctx, map) {
    map.forEach((row, r) => {
        row.forEach((cell, c) => {
            if (cell === 1) {
                _drawWall(ctx, c, r);
            } else if (cell === 4) {
                _drawGhostHouse(ctx, c, r);
            }
        });
    });
}

function _drawWall(ctx, c, r) {
    const px = c * CELL_SIZE;
    const py = r * CELL_SIZE;
    const S = CELL_SIZE;

    ctx.fillStyle = "#3b2a14";
    ctx.fillRect(px, py, S, S);

    ctx.fillStyle = "#4e3a1e";
    ctx.fillRect(px + 1, py + 1, S - 2, S - 2);

    ctx.fillStyle = "#6a4e28";
    ctx.fillRect(px + 1, py + 1, S - 2, 2);
    ctx.fillRect(px + 1, py + 1, 2, S - 2);

    ctx.fillStyle = "#251504";
    ctx.fillRect(px + 1, py + S - 3, S - 2, 2);
    ctx.fillRect(px + S - 3, py + 1, 2, S - 2);
}

function _drawGhostHouse(ctx, c, r) {
    const px = c * CELL_SIZE;
    const py = r * CELL_SIZE;
    const S = CELL_SIZE;

    ctx.fillStyle = "#2a0e38";
    ctx.fillRect(px, py, S, S);

    ctx.strokeStyle = "#7b2fbe";
    ctx.lineWidth = 0.5;
    ctx.strokeRect(px + 1, py + 1, S - 2, S - 2);
}

function drawPellets(ctx, map, tick) {
    const pastaSprite = window.gameAssets ? window.gameAssets.getFood() : null;
    const headphonesSprite = window.gameAssets ? window.gameAssets.getBonus() : null;

    map.forEach((row, r) => {
        row.forEach((cell, c) => {
            const centerX = c * CELL_SIZE + CELL_SIZE / 2;
            const centerY = r * CELL_SIZE + CELL_SIZE / 2;

            if (cell === 2) {
                drawPasta(ctx, pastaSprite, centerX, centerY);
            }

            if (cell === 3) {
                drawHeadphones(ctx, headphonesSprite, centerX, centerY, tick);
            }
        });
    });
}

function drawPasta(ctx, sprite, centerX, centerY) {
    if (sprite) {
        const size = CELL_SIZE * 0.75;

        ctx.save();
        ctx.imageSmoothingEnabled = false;

        ctx.drawImage(
            sprite,
            centerX - size / 2,
            centerY - size / 2,
            size,
            size
        );

        ctx.restore();
        return;
    }

    // Fallback si no carga la imagen
    ctx.beginPath();
    ctx.arc(centerX, centerY, 3, 0, Math.PI * 2);
    ctx.fillStyle = "#FFD700";
    ctx.fill();
}

function drawHeadphones(ctx, sprite, centerX, centerY, tick) {
    const pulse = Math.sin(tick * 0.12) * 1.5;
    const size = CELL_SIZE * 1.05 + pulse;

    if (sprite) {
        ctx.save();
        ctx.imageSmoothingEnabled = false;
        ctx.shadowColor = "#FFD700";
        ctx.shadowBlur = 8;

        ctx.drawImage(
            sprite,
            centerX - size / 2,
            centerY - size / 2,
            size,
            size
        );

        ctx.shadowBlur = 0;
        ctx.restore();
        return;
    }

    // Fallback si no carga la imagen
    const radius = 6 + pulse;

    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
    ctx.fillStyle = "#FFE87C";
    ctx.shadowColor = "#FFD700";
    ctx.shadowBlur = 8;
    ctx.fill();
    ctx.shadowBlur = 0;
}