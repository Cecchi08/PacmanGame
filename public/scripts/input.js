// input.js — Controles de teclado para Pacman

function initInput(game) {
    // Al principio del archivo input.js de Snake
    window.addEventListener('keydown', (e) => {
        const key = e.key;
        const arrows = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'];
        const wasd = ['w', 'W', 's', 'S', 'a', 'A', 'd', 'D'];
        const pauseKeys = ['Escape', 'p', 'P'];
    
    if (arrows.includes(key) || wasd.includes(key) || pauseKeys.includes(key)) {
        e.preventDefault();
    }
}, false);
    // Prevenir scroll con flechas y teclas de juego
    window.addEventListener('keydown', (e) => {
        const key = e.key;
        const arrows = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'];
        const wasd = ['w', 'W', 's', 'S', 'a', 'A', 'd', 'D'];
        const pauseKeys = ['Escape', 'p', 'P'];
        
        if (arrows.includes(key) || wasd.includes(key) || pauseKeys.includes(key)) {
            e.preventDefault();
        }
    });
    
    document.addEventListener('keydown', (e) => {
        // Controles del juego
        if (game.state === 'PLAYING' && game.player) {
            switch (e.key) {
                case 'w': case 'W': game.player.requestDir = PDIR.UP; e.preventDefault(); break;
                case 's': case 'S': game.player.requestDir = PDIR.DOWN; e.preventDefault(); break;
                case 'a': case 'A': game.player.requestDir = PDIR.LEFT; e.preventDefault(); break;
                case 'd': case 'D': game.player.requestDir = PDIR.RIGHT; e.preventDefault(); break;
                case 'ArrowUp': game.player.requestDir = PDIR.UP; e.preventDefault(); break;
                case 'ArrowDown': game.player.requestDir = PDIR.DOWN; e.preventDefault(); break;
                case 'ArrowLeft': game.player.requestDir = PDIR.LEFT; e.preventDefault(); break;
                case 'ArrowRight': game.player.requestDir = PDIR.RIGHT; e.preventDefault(); break;
            }
        }
        
        // Pausa
        if (e.key === 'Escape' || e.key === 'p' || e.key === 'P') {
            e.preventDefault();
            if (game.state === 'PLAYING') {
                game.setState('PAUSED');
            } else if (game.state === 'PAUSED') {
                game.setState('PLAYING');
            }
        }
        
        // Enter para iniciar/reanudar
        if (e.key === 'Enter') {
            if (game.state === 'MENU') game.startGame();
            else if (game.state === 'PAUSED') game.setState('PLAYING');
            else if (game.state === 'GAME_OVER') game.resetGame();
        }
    });
}