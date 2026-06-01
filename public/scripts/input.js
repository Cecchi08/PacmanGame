// input.js — Controles del juego

function isTypingInInput(event) {
    const tag = event.target.tagName.toLowerCase();

    return (
        tag === "input" ||
        tag === "textarea" ||
        event.target.isContentEditable
    );
}

function initInput(game) {
    document.addEventListener("keydown", (event) => {
        // Si el usuario está escribiendo un nombre, no mover al jugador
        if (isTypingInInput(event)) {
            return;
        }

        const key = event.key.toLowerCase();

        // Pausa
        if (key === "p" || key === "escape") {
            if (game.state === "PLAYING") {
                game.setState("PAUSED");
            } else if (game.state === "PAUSED") {
                game.setState("PLAYING");
            }
            return;
        }

        if (game.state !== "PLAYING") return;

        const player = game.player;
        if (!player) return;

        // Controles jugador Viruzz: WASD
        if (key === "w") {
            player.requestDir = PDIR.UP;
            event.preventDefault();
        } else if (key === "s") {
            player.requestDir = PDIR.DOWN;
            event.preventDefault();
        } else if (key === "a") {
            player.requestDir = PDIR.LEFT;
            event.preventDefault();
        } else if (key === "d") {
            player.requestDir = PDIR.RIGHT;
            event.preventDefault();
        }

        // Flechas
        if (event.key === "ArrowUp") {
            player.requestDir = PDIR.UP;
            event.preventDefault();
        } else if (event.key === "ArrowDown") {
            player.requestDir = PDIR.DOWN;
            event.preventDefault();
        } else if (event.key === "ArrowLeft") {
            player.requestDir = PDIR.LEFT;
            event.preventDefault();
        } else if (event.key === "ArrowRight") {
            player.requestDir = PDIR.RIGHT;
            event.preventDefault();
        }
    });
}