// levels.js — Configuración de los 5 niveles del Pacman
const PACMAN_LEVELS = [
    { level: 1, playerSpeed: 2.0, ghostSpeed: 1.2, numGhosts: 2, label: 'Ciudadano'   },
    { level: 2, playerSpeed: 2.3, ghostSpeed: 1.6, numGhosts: 3, label: 'Gladiador'   },
    { level: 3, playerSpeed: 2.6, ghostSpeed: 2.0, numGhosts: 4, label: 'Centurión'   },
    { level: 4, playerSpeed: 2.9, ghostSpeed: 2.4, numGhosts: 5, label: 'Legionario'  },
    { level: 5, playerSpeed: 3.2, ghostSpeed: 2.8, numGhosts: 6, label: 'Emperador'   },
];

const POINTS = {
    PELLET:       10,
    POWER_PELLET: 50,
    GHOST:        200,
};
