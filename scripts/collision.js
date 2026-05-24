// collision.js — Pacman Romano (grid-based, usa tileCol/tileRow)

function checkPelletCollision(player, map) {
    const { col, row } = player.getCell();
    if (row < 0 || row >= MAP_ROWS || col < 0 || col >= MAP_COLS) return null;
    if (map[row][col] === 2) { map[row][col] = 0; return 'PELLET'; }
    if (map[row][col] === 3) { map[row][col] = 0; return 'POWER'; }
    return null;
}

function checkGhostCollision(player, ghosts) {
    const pc = player.getCell();
    for (const g of ghosts) {
        if (g.mode === 'DEAD') continue;
        const gc = g.getCell();
        if (gc.col === pc.col && gc.row === pc.row) return g;
        // también verificar si están en el mismo tile
        const dx = player.px - g.px, dy = player.py - g.py;
        if (Math.sqrt(dx*dx+dy*dy) < CELL_SIZE * 0.8) return g;
    }
    return null;
}
