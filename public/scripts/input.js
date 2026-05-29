// input.js — Controles de teclado para Pacman
// PDIR se importa de map.js

function initInput(game) {
    document.addEventListener('keydown', (e) => {
        switch (e.key) {
            // P1 — Viruzz (WASD)
            case 'w': case 'W': game.player.requestDir = PDIR.UP;    break;
            case 's': case 'S': game.player.requestDir = PDIR.DOWN;  break;
            case 'a': case 'A': game.player.requestDir = PDIR.LEFT;  break;
            case 'd': case 'D': game.player.requestDir = PDIR.RIGHT; break;
            // P2 — Milei (Flechas)
            case 'ArrowUp':    game.player.requestDir = PDIR.UP;    e.preventDefault(); break;
            case 'ArrowDown':  game.player.requestDir = PDIR.DOWN;  e.preventDefault(); break;
            case 'ArrowLeft':  game.player.requestDir = PDIR.LEFT;  e.preventDefault(); break;
            case 'ArrowRight': game.player.requestDir = PDIR.RIGHT; e.preventDefault(); break;
            // Controles globales
            case 'Escape': case 'p': case 'P':
                if (game.state === 'PLAYING') game.setState('PAUSED');
                else if (game.state === 'PAUSED') game.setState('PLAYING');
                break;
            case 'Enter':
                if (game.state === 'MENU')      game.startGame();
                else if (game.state === 'PAUSED') game.setState('PLAYING');
                else if (game.state === 'GAME_OVER') game.resetGame();
                break;
        }
    });
}
