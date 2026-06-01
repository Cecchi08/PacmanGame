// renderer.js — Render del HUD y elementos especiales del Pacman

function drawBackground(ctx) {
    ctx.imageSmoothingEnabled = false;

    ctx.fillStyle = "#1a0e00";
    ctx.fillRect(0, 0, MAP_COLS * CELL_SIZE, MAP_ROWS * CELL_SIZE);
}

function drawTowerOfPisa(ctx) {
    const cx = 13.5 * CELL_SIZE;
    const cy = 10.5 * CELL_SIZE;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(0.08);

    ctx.fillStyle = "#d4b483";
    ctx.fillRect(-14, 10, 28, 6);

    for (let i = 0; i < 4; i++) {
        const w = 22 - i * 2;

        ctx.fillStyle = i % 2 === 0 ? "#d4b483" : "#c9a96a";
        ctx.fillRect(-w / 2, -i * 8 + 10, w, 7);

        ctx.fillStyle = "#a87b40";
        ctx.fillRect(-w / 2, -i * 8 + 10, 3, 7);
        ctx.fillRect(w / 2 - 3, -i * 8 + 10, 3, 7);
    }

    ctx.beginPath();
    ctx.arc(0, -22, 8, 0, Math.PI * 2);
    ctx.fillStyle = "#d4b483";
    ctx.fill();

    ctx.restore();
}

function drawFlash(ctx, msg, timer, canvasW) {
    if (timer <= 0) return;

    const alpha = Math.min(1, timer / 20);

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = "bold 18px Cinzel, serif";
    ctx.fillStyle = "#FFD700";
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.fillText(msg, canvasW / 2, 6);
    ctx.restore();
}

function updateHUD(game) {
    const lvlCfg = PACMAN_LEVELS[game.level];

    const p1Score = document.getElementById("p1Score");
    const p1Lives = document.getElementById("p1Lives");
    const levelLabel = document.getElementById("levelLabel");
    const pelletsLeft = document.getElementById("pelletsLeft");
    const ghostCount = document.getElementById("ghostCount");

    if (p1Score) p1Score.textContent = game.player.score;
    if (p1Lives) p1Lives.textContent = "❤️".repeat(game.player.lives);
    if (levelLabel) levelLabel.textContent = `Nivel ${game.level + 1} — ${lvlCfg.label}`;
    if (pelletsLeft) pelletsLeft.textContent = `Pellets: ${game.pelletsLeft}`;
    if (ghostCount) ghostCount.textContent = `Fantasmas: ${game.ghosts.length}`;
}