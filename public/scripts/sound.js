// sound.js — Manejo de sonidos del juego

const soundManager = {
    enabled: localStorage.getItem("pacmanRomano_sound") !== "false",

    sounds: {},

    paths: {
        eat: "/assets/sounds/eat.mp3",
        bonusStart: "/assets/sounds/bonus-start.mp3",
        bonusEnd: "/assets/sounds/bonus-end.mp3",
        ghostEat: "/assets/sounds/ghost-eat.mp3",
        viruzzDeath: "/assets/sounds/viruzz-death.mp3",
        mileiDeath: "/assets/sounds/milei-death.mp3",
        click: "/assets/sounds/click.mp3"
    },

    init() {
        for (const name in this.paths) {
            const audio = new Audio(this.paths[name]);

            audio.preload = "auto";
            audio.volume = 0.6;

            this.sounds[name] = audio;
        }

        console.log("SoundManager cargado:", this.sounds);
    },

    play(name) {
        if (!this.enabled) return;

        const audio = this.sounds[name];

        if (!audio) {
            console.warn("Sonido no encontrado:", name);
            return;
        }

        try {
            audio.currentTime = 0;

            const playPromise = audio.play();

            if (playPromise !== undefined) {
                playPromise.catch((error) => {
                    console.warn("El navegador bloqueó o no pudo reproducir:", name, error);
                });
            }
        } catch (error) {
            console.warn("Error al reproducir sonido:", name, error);
        }
    },

    toggle() {
        this.enabled = !this.enabled;
        localStorage.setItem("pacmanRomano_sound", this.enabled);
        return this.enabled;
    }
};

soundManager.init();
window.soundManager = soundManager;