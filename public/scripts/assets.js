// assets.js — carga de sprites del juego

const ASSET_PATHS = {
    players: {
        Viruzz: {
            right: "/assets/sprites/players/13.png",
            left: "/assets/sprites/players/14.png",
            up: "/assets/sprites/players/15.png",
            down: "/assets/sprites/players/16.png"
        },

        Milei: {
            right: "/assets/sprites/players/1.png",
            left: "/assets/sprites/players/4.png",
            up: "/assets/sprites/players/2.png",
            down: "/assets/sprites/players/3.png"
        }
    },

    ghosts: {
        pink: "/assets/sprites/ghosts/8.png",
        blue: "/assets/sprites/ghosts/7.png",
        orange: "/assets/sprites/ghosts/6.png",
        red: "/assets/sprites/ghosts/5.png",
        purple: "/assets/sprites/ghosts/10.png",
        green: "/assets/sprites/ghosts/9.png"
    },

    food: {
        pasta: "/assets/sprites/food/11.png"
    },

    bonus: {
        headphones: "/assets/sprites/bonus/12.png"
    }
};

const gameAssets = {
    images: {
        players: {},
        ghosts: {},
        food: {},
        bonus: {}
    },

    loaded: false,

    loadImage(src) {
        return new Promise((resolve) => {
            const img = new Image();

            img.onload = () => resolve(img);

            img.onerror = () => {
                console.warn("No se pudo cargar la imagen:", src);
                resolve(null);
            };

            img.src = src;
        });
    },

    async load() {
        const tasks = [];

        // Cargar jugadores
        for (const playerName in ASSET_PATHS.players) {
            this.images.players[playerName] = {};

            for (const dir in ASSET_PATHS.players[playerName]) {
                const src = ASSET_PATHS.players[playerName][dir];

                tasks.push(
                    this.loadImage(src).then((img) => {
                        this.images.players[playerName][dir] = img;
                    })
                );
            }
        }

        // Cargar fantasmas
        for (const ghostColor in ASSET_PATHS.ghosts) {
            const src = ASSET_PATHS.ghosts[ghostColor];

            tasks.push(
                this.loadImage(src).then((img) => {
                    this.images.ghosts[ghostColor] = img;
                })
            );
        }

        // Cargar comida
        for (const foodName in ASSET_PATHS.food) {
            const src = ASSET_PATHS.food[foodName];

            tasks.push(
                this.loadImage(src).then((img) => {
                    this.images.food[foodName] = img;
                })
            );
        }

        // Cargar bonus
        for (const bonusName in ASSET_PATHS.bonus) {
            const src = ASSET_PATHS.bonus[bonusName];

            tasks.push(
                this.loadImage(src).then((img) => {
                    this.images.bonus[bonusName] = img;
                })
            );
        }

        await Promise.all(tasks);
        this.loaded = true;

        console.log("Assets cargados correctamente");
    },

    getPlayer(name, dir) {
        return this.images.players[name]?.[dir] || null;
    },

    getGhost(color) {
        return this.images.ghosts[color] || null;
    },

    getFood() {
        return this.images.food.pasta || null;
    },

    getBonus() {
        return this.images.bonus.headphones || null;
    }
};

window.gameAssets = gameAssets;