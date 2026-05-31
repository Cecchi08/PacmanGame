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

//1 pared
//2 puntitos
//3 powerups
//4 casa fantasmas
//5 tuneles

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

function cloneMap()     { return BASE_MAP.map(r => [...r]); }
function countPellets(m){ let n=0; m.forEach(r=>r.forEach(c=>{if(c===2||c===3)n++;})); return n; }

function drawBackground(ctx) {
    ctx.fillStyle = '#12080a';
    ctx.fillRect(0, 0, MAP_COLS*CELL_SIZE, MAP_ROWS*CELL_SIZE);
}

function drawMap(ctx, map) {
    map.forEach((row, r) => row.forEach((cell, c) => {
        if (cell === 1) _drawWall(ctx, c, r);
        else if (cell === 4) _drawGhostHouse(ctx, c, r);
    }));
}

function _drawWall(ctx, c, r) {
    const px = c*CELL_SIZE, py = r*CELL_SIZE, S = CELL_SIZE;
    ctx.fillStyle = '#3b2a14'; ctx.fillRect(px, py, S, S);
    ctx.fillStyle = '#4e3a1e'; ctx.fillRect(px+1, py+1, S-2, S-2);
    ctx.fillStyle = '#6a4e28'; ctx.fillRect(px+1, py+1, S-2, 2);
    ctx.fillStyle = '#6a4e28'; ctx.fillRect(px+1, py+1, 2, S-2);
    ctx.fillStyle = '#251504'; ctx.fillRect(px+1, py+S-3, S-2, 2);
    ctx.fillStyle = '#251504'; ctx.fillRect(px+S-3, py+1, 2, S-2);
}

function _drawGhostHouse(ctx, c, r) {
    const px = c*CELL_SIZE, py = r*CELL_SIZE, S = CELL_SIZE;
    ctx.fillStyle = '#2a0e38'; ctx.fillRect(px, py, S, S);
    ctx.strokeStyle = '#7b2fbe'; ctx.lineWidth = 0.5;
    ctx.strokeRect(px+1, py+1, S-2, S-2);
}

function drawPellets(ctx, map, tick) {
    map.forEach((row, r) => row.forEach((cell, c) => {
        const px = c*CELL_SIZE + CELL_SIZE/2;
        const py = r*CELL_SIZE + CELL_SIZE/2;
        if (cell === 2) {
            ctx.beginPath();
            ctx.arc(px, py, 3, 0, Math.PI*2);
            ctx.fillStyle = '#FFD700'; ctx.fill();
        } else if (cell === 3) {
            const pulse = Math.sin(tick*0.12)*1.5 + 6;
            ctx.beginPath(); ctx.arc(px, py, pulse, 0, Math.PI*2);
            ctx.fillStyle = '#FFE87C';
            ctx.shadowColor = '#FFD700'; ctx.shadowBlur = 8;
            ctx.fill(); ctx.shadowBlur = 0;
        }
    }));
}
