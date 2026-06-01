const pacmanGame = {
    canvas: null,
    ctx: null,

    mode: null,
    state: "MAIN_MENU",

    level: 0,
    player: null,
    ghosts: [],
    map: null,
    pelletsLeft: 0,
    tick: 0,

    flashTimer: 0,
    flashMsg: "",

    bonusActive: false,
    bonusTimer: 0,

    pendingRealName: null,
    pendingPlayer1Real: null,
    pendingPlayer2Real: null,
    pendingExit: false,

    currentPlayerIndex: 0,
    scores: [0, 0],
    turnDone: [false, false],

    playersAll: [
        { name: "Viruzz", emoji: "🎮", color: "#f39c12", realName: null },
        { name: "Milei", emoji: "🦁", color: "#e67e22", realName: null },
    ],

    get players() {
        return this.mode === "MULTI" ? this.playersAll : [this.playersAll[0]];
    },

    async init() {
        this.canvas = document.getElementById("gameCanvas");

        if (!this.canvas) {
            console.error("No se encontró el canvas con id gameCanvas");
            return;
        }

        this.ctx = this.canvas.getContext("2d");

        this.canvas.width = MAP_COLS * 20;
        this.canvas.height = MAP_ROWS * 20;

        initInput(this);

        this.setupEventListeners();
        this.setupGlobalSettings();
        this._applyModeUI(null);

        if (typeof renderHighScores === "function") {
            renderHighScores();
        }

        this.setState("MAIN_MENU");

        if (window.gameAssets) {
            try {
                await window.gameAssets.load();
                console.log("Assets cargados correctamente");
            } catch (error) {
                console.warn("El juego sigue, pero hubo un problema cargando assets:", error);
            }
        }

        requestAnimationFrame(() => this.loop());
    },

    setupEventListeners() {
        const startGameBtn = document.getElementById("startGameBtn");

        if (startGameBtn) {
            startGameBtn.addEventListener("click", (event) => {
                event.preventDefault();
                this.setState("MODE_SELECT");
            });
        }

        const singleModeBtn = document.getElementById("singleModeBtn");
        const multiModeBtn = document.getElementById("multiModeBtn");
        const backToMenuBtn = document.getElementById("backToMenuBtn");

        if (singleModeBtn) {
            singleModeBtn.addEventListener("click", (event) => {
                event.preventDefault();
                this.chooseMode("SINGLE");
            });
        }

        if (multiModeBtn) {
            multiModeBtn.addEventListener("click", (event) => {
                event.preventDefault();
                this.chooseMode("MULTI");
            });
        }

        if (backToMenuBtn) {
            backToMenuBtn.addEventListener("click", (event) => {
                event.preventDefault();
                this.backToMainMenu();
            });
        }

        const confirmMultiBtn = document.getElementById("confirmMultiBtn");
        const backToModeFromMultiBtn = document.getElementById("backToModeFromMultiBtn");

        if (confirmMultiBtn) {
            confirmMultiBtn.addEventListener("click", (event) => {
                event.preventDefault();
                this.confirmMultiplayer();
            });
        }

        if (backToModeFromMultiBtn) {
            backToModeFromMultiBtn.addEventListener("click", (event) => {
                event.preventDefault();
                this.backToModeSelect();
            });
        }

        const pauseContinueBtn = document.getElementById("pauseContinueBtn");
        const pauseRestartBtn = document.getElementById("pauseRestartBtn");
        const pauseExitBtn = document.getElementById("pauseExitBtn");

        if (pauseContinueBtn) {
            pauseContinueBtn.addEventListener("click", (event) => {
                event.preventDefault();
                this.setState("PLAYING");
            });
        }

        if (pauseRestartBtn) {
            pauseRestartBtn.addEventListener("click", (event) => {
                event.preventDefault();
                this.resetGame();
            });
        }

        if (pauseExitBtn) {
            pauseExitBtn.addEventListener("click", (event) => {
                event.preventDefault();
                this.requestExit();
            });
        }

        const gameOverRestartBtn = document.getElementById("gameOverRestartBtn");
        const gameOverMenuBtn = document.getElementById("gameOverMenuBtn");

        if (gameOverRestartBtn) {
            gameOverRestartBtn.addEventListener("click", (event) => {
                event.preventDefault();
                this.resetGame();
            });
        }

        if (gameOverMenuBtn) {
            gameOverMenuBtn.addEventListener("click", (event) => {
                event.preventDefault();
                this.backToMainMenu();
            });
        }

        const nlBtn = document.getElementById("nlBtn");

        if (nlBtn) {
            nlBtn.addEventListener("click", (event) => {
                event.preventDefault();
                this.nextLevel();
            });
        }

        const startTurnBtn = document.getElementById("startTurnBtn");

        if (startTurnBtn) {
            startTurnBtn.addEventListener("click", (event) => {
                event.preventDefault();
                this.startTurn();
            });
        }

        this.setupModals();
    },

    setupModals() {
        const confirmNameBtn = document.getElementById("confirmNameBtn");

        if (confirmNameBtn) {
            confirmNameBtn.addEventListener("click", (event) => {
                event.preventDefault();

                const input = document.getElementById("realNameInput");
                const error = document.getElementById("nameInputError");

                const rawName = input ? input.value : "";

                if (error) {
                    error.textContent = "";
                    error.classList.add("hidden");
                }

                if (typeof validateRealName !== "undefined" && !validateRealName(rawName)) {
                    if (error) {
                        error.textContent = "❌ Nombre inválido. Usa solo letras, mínimo 2 y máximo 30 caracteres.";
                        error.classList.remove("hidden");
                    }
                    return;
                }

                if (typeof sanitizeRealName !== "undefined") {
                    this.pendingRealName = sanitizeRealName(rawName);
                } else {
                    this.pendingRealName = rawName.trim().slice(0, 30);
                }

                this.hideModal("nameInputModal");
                this.startGame();
            });
        }

        const confirmMultiNameBtn = document.getElementById("confirmMultiNameBtn");

        if (confirmMultiNameBtn) {
            confirmMultiNameBtn.addEventListener("click", (event) => {
                event.preventDefault();

                const input1 = document.getElementById("player1RealName");
                const input2 = document.getElementById("player2RealName");
                const error = document.getElementById("multiNameInputError");

                const rawName1 = input1 ? input1.value : "";
                const rawName2 = input2 ? input2.value : "";

                if (error) {
                    error.textContent = "";
                    error.classList.add("hidden");
                }

                if (typeof validateRealName !== "undefined") {
                    if (!validateRealName(rawName1)) {
                        if (error) {
                            error.textContent = "❌ Nombre del Jugador 1 inválido. Usa solo letras, mínimo 2 y máximo 30 caracteres.";
                            error.classList.remove("hidden");
                        }
                        return;
                    }

                    if (!validateRealName(rawName2)) {
                        if (error) {
                            error.textContent = "❌ Nombre del Jugador 2 inválido. Usa solo letras, mínimo 2 y máximo 30 caracteres.";
                            error.classList.remove("hidden");
                        }
                        return;
                    }
                }

                if (typeof sanitizeRealName !== "undefined") {
                    this.pendingPlayer1Real = sanitizeRealName(rawName1);
                    this.pendingPlayer2Real = sanitizeRealName(rawName2);
                } else {
                    this.pendingPlayer1Real = rawName1.trim().slice(0, 30);
                    this.pendingPlayer2Real = rawName2.trim().slice(0, 30);
                }

                this.hideModal("multiNameInputModal");
                this.startGame();
            });
        }

        const confirmExitBtn = document.getElementById("confirmExitBtn");
        const cancelExitBtn = document.getElementById("cancelExitBtn");

        if (confirmExitBtn) {
            confirmExitBtn.addEventListener("click", (event) => {
                event.preventDefault();
                this.confirmExit();
            });
        }

        if (cancelExitBtn) {
            cancelExitBtn.addEventListener("click", (event) => {
                event.preventDefault();
                this.cancelExit();
            });
        }

        const clearRankingBtn = document.getElementById("clearRankingBtn");
        const confirmClearRankingBtn = document.getElementById("confirmClearRankingBtn");
        const cancelClearRankingBtn = document.getElementById("cancelClearRankingBtn");

        if (clearRankingBtn) {
            clearRankingBtn.addEventListener("click", (event) => {
                event.preventDefault();
                this.showModal("clearRankingModal");
            });
        }

        if (confirmClearRankingBtn) {
            confirmClearRankingBtn.addEventListener("click", (event) => {
                event.preventDefault();

                if (typeof clearAllScores !== "undefined") {
                    clearAllScores();
                } else {
                    localStorage.removeItem("pacmanRomano_scores_single");
                    localStorage.removeItem("pacmanRomano_scores_multi");

                    if (typeof renderHighScores === "function") {
                        renderHighScores();
                    }
                }

                this.hideModal("clearRankingModal");
            });
        }

        if (cancelClearRankingBtn) {
            cancelClearRankingBtn.addEventListener("click", (event) => {
                event.preventDefault();
                this.hideModal("clearRankingModal");
            });
        }
    },

    setupGlobalSettings() {
        const themeToggle = document.getElementById("themeToggle");

        if (themeToggle) {
            const savedTheme = localStorage.getItem("pacmanRomano_theme") || "dark";

            document.documentElement.setAttribute("data-theme", savedTheme);
            themeToggle.textContent = savedTheme === "dark" ? "☀️ Modo día" : "🌙 Modo noche";

            themeToggle.addEventListener("click", () => {
                const currentTheme = document.documentElement.getAttribute("data-theme");
                const newTheme = currentTheme === "dark" ? "light" : "dark";

                document.documentElement.setAttribute("data-theme", newTheme);
                localStorage.setItem("pacmanRomano_theme", newTheme);

                themeToggle.textContent = newTheme === "dark" ? "☀️ Modo día" : "🌙 Modo noche";

                if (window.soundManager) {
                    window.soundManager.play("click");
                }
            });
        }

        const soundToggle = document.getElementById("soundToggle");

        if (soundToggle) {
            const savedSound = localStorage.getItem("pacmanRomano_sound") !== "false";

            if (window.soundManager) {
                window.soundManager.enabled = savedSound;
            }

            soundToggle.textContent = savedSound ? "🔊 Sonido" : "🔇 Sin sonido";

            soundToggle.addEventListener("click", () => {
                if (!window.soundManager) return;

                const enabled = window.soundManager.toggle();
                soundToggle.textContent = enabled ? "🔊 Sonido" : "🔇 Sin sonido";

                if (enabled) {
                    window.soundManager.play("click");
                }
            });
        }
    },

    showModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) modal.classList.remove("hidden");
    },

    hideModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) modal.classList.add("hidden");
    },

    backToMainMenu() {
        this.mode = null;
        this.pendingRealName = null;
        this.pendingPlayer1Real = null;
        this.pendingPlayer2Real = null;
        this.bonusActive = false;
        this.bonusTimer = 0;
        this.setState("MAIN_MENU");
    },

    backToModeSelect() {
        this.mode = null;
        this.bonusActive = false;
        this.bonusTimer = 0;
        this.setState("MODE_SELECT");
    },

    _applyModeUI(mode) {
        document.body.classList.toggle("mode-single", mode === "SINGLE");

        const headerLine = document.getElementById("headerModeLine");

        if (headerLine) {
            headerLine.textContent =
                mode === "SINGLE" ? "COLISEO — 1 JUGADOR" :
                mode === "MULTI" ? "COLISEO — MULTIJUGADOR POR TURNOS" :
                "COLISEO — ELIGE TU MODO";
        }

        const s0 = document.getElementById("score0");
        const s1 = document.getElementById("score1");

        if (s0) s0.textContent = "0 pts";
        if (s1) s1.textContent = "0 pts";
    },

    _syncOverlays() {
        const overlays = [
            "mainMenuOverlay",
            "modeOverlay",
            "multiInfoOverlay",
            "turnOverlay",
            "pauseOverlay",
            "gameOverOverlay",
            "nextLvlOverlay"
        ];

        overlays.forEach((id) => {
            const el = document.getElementById(id);
            if (el) el.classList.add("hidden");
        });

        const show = (id) => {
            const el = document.getElementById(id);
            if (el) el.classList.remove("hidden");
        };

        switch (this.state) {
            case "MAIN_MENU":
                show("mainMenuOverlay");
                break;
            case "MODE_SELECT":
                show("modeOverlay");
                break;
            case "MULTI_INFO":
                show("multiInfoOverlay");
                break;
            case "TURN":
                show("turnOverlay");
                break;
            case "PAUSED":
                show("pauseOverlay");
                break;
            case "GAME_OVER":
                show("gameOverOverlay");
                break;
            case "NEXT_LEVEL":
                show("nextLvlOverlay");
                break;
        }

        const menuPanels = document.querySelectorAll(".menu-panels");
        const gamePanels = document.querySelectorAll(".game-panels");

        const isPlaying =
            this.state === "PLAYING" ||
            this.state === "PAUSED" ||
            this.state === "TURN" ||
            this.state === "NEXT_LEVEL";

        if (menuPanels.length) menuPanels[0].classList.toggle("hidden", isPlaying);
        if (gamePanels.length) gamePanels[0].classList.toggle("hidden", !isPlaying);
    },

    setState(state) {
        this.state = state;
        this._syncOverlays();
    },

    chooseMode(mode) {
        this.mode = mode;
        this._applyModeUI(mode);

        if (mode === "MULTI") {
            this.setState("MULTI_INFO");
        } else {
            this.showModal("nameInputModal");
        }
    },

    confirmMultiplayer() {
        this.showModal("multiNameInputModal");
    },

    startTurn() {
        this.setState("PLAYING");
    },

    startGame() {
        if (!this.mode) {
            this.setState("MODE_SELECT");
            return;
        }

        this.bonusActive = false;
        this.bonusTimer = 0;

        if (this.mode === "SINGLE") {
            this.scores = [0, 0];
            this.turnDone = [false, true];
            this.currentPlayerIndex = 0;

            if (this.pendingRealName) {
                this.playersAll[0].realName = this.pendingRealName;
            }
        } else {
            this.scores = [0, 0];
            this.turnDone = [false, false];
            this.currentPlayerIndex = 0;

            if (this.pendingPlayer1Real) {
                this.playersAll[0].realName = this.pendingPlayer1Real;
            }

            if (this.pendingPlayer2Real) {
                this.playersAll[1].realName = this.pendingPlayer2Real;
            }
        }

        this.level = 0;
        this._loadLevel();
        this.setState("PLAYING");
    },

    resetGame() {
        this.startGame();
    },

    _loadLevel() {
        const cfg = PACMAN_LEVELS[this.level];
        const pData = this.players[this.currentPlayerIndex];

        this.player = new Player(pData.name, pData.emoji, pData.color);
        this.player.speed = cfg.playerSpeed;
        this.player.lives = 3;
        this.player.score = this.scores[this.currentPlayerIndex];

        this.ghosts = createGhosts(cfg.numGhosts);

        this.ghosts.forEach((ghost) => {
            ghost.speed = cfg.ghostSpeed;
        });

        this.map = cloneMap();
        this.pelletsLeft = countPellets(this.map);

        this.bonusActive = false;
        this.bonusTimer = 0;
        this.tick = 0;

        this._updateLevelUI();
    },

    _updateLevelUI() {
        const p = this.players[this.currentPlayerIndex];
        const el = document.getElementById("activePlayerName");

        if (el) {
            el.textContent = `${p.emoji} ${p.name}`;
            el.style.color = p.color;
        }
    },

    loop() {
        requestAnimationFrame(() => this.loop());

        if (this.state === "PLAYING") {
            this.tick++;
            this._update();
            this._render();
            this._updateHUD();
        } else if (this.map) {
            this._render();
        }
    },

    _update() {
        this.player.update(this.map);

        const hit = checkPelletCollision(this.player, this.map);

        if (hit === "PELLET") {
            this.player.score += POINTS.PELLET;
            this.pelletsLeft--;

            if (window.soundManager) {
                window.soundManager.play("eat");
            }

        } else if (hit === "POWER") {
            this.player.score += POINTS.POWER_PELLET;
            this.pelletsLeft--;

            this.ghosts.forEach((ghost) => ghost.setVulnerable(300));

            this.bonusActive = true;
            this.bonusTimer = 300;

            this.showFlash("🎧 ¡BONUS DE AURICULARES!");

            if (window.soundManager) {
                window.soundManager.play("bonusStart");
            }
        }

        if (this.pelletsLeft <= 0) {
            this._winLevel();
            return;
        }

        this.ghosts.forEach((ghost) => ghost.update(this.map, this.player));

        const hitG = checkGhostCollision(this.player, this.ghosts);

        if (hitG) {
            if (hitG.mode === "VULNERABLE") {
                hitG.mode = "DEAD";
                hitG.deadTimer = 180;

                this.player.score += POINTS.GHOST;
                this.showFlash(`👻 +${POINTS.GHOST}!`);

                if (window.soundManager) {
                    window.soundManager.play("ghostEat");
                }

            } else {
                this._loseLife();
            }
        }

        if (this.bonusActive) {
            this.bonusTimer--;

            if (this.bonusTimer <= 0) {
                this.bonusActive = false;

                if (window.soundManager) {
                    window.soundManager.play("bonusEnd");
                }
            }
        }

        if (this.flashTimer > 0) {
            this.flashTimer--;
        }
    },

    _loseLife() {
        this.player.lives--;

        if (window.soundManager) {
            if (this.player.name === "Viruzz") {
                window.soundManager.play("viruzzDeath");
            } else if (this.player.name === "Milei") {
                window.soundManager.play("mileiDeath");
            }
        }

        this.bonusActive = false;
        this.bonusTimer = 0;

        if (this.player.lives <= 0) {
            this._endTurn("DEAD");
        } else {
            this.player.reset();
            this.player.speed = PACMAN_LEVELS[this.level].playerSpeed;

            this.ghosts.forEach((ghost) => {
                ghost._reset();
                ghost.speed = PACMAN_LEVELS[this.level].ghostSpeed;
            });

            this.showFlash("💀 ¡Vida perdida!");
        }
    },

    _winLevel() {
        this.scores[this.currentPlayerIndex] = this.player.score;

        const isLast = this.level >= PACMAN_LEVELS.length - 1;

        if (isLast) {
            this._endTurn("CLEARED");
            return;
        }

        const nlScore = document.getElementById("nlScore");
        const nlLevel = document.getElementById("nlLevel");
        const nlPlayer = document.getElementById("nlPlayer");

        if (nlScore) nlScore.textContent = this.player.score;
        if (nlLevel) nlLevel.textContent = this.level + 2;
        if (nlPlayer) nlPlayer.textContent = this.players[this.currentPlayerIndex].name;

        this.setState("NEXT_LEVEL");
    },

    nextLevel() {
        this.level++;
        this._loadLevel();
        this.setState("PLAYING");
    },

    _endTurn(reason) {
        this.scores[this.currentPlayerIndex] = this.player.score;
        this.turnDone[this.currentPlayerIndex] = true;

        this.bonusActive = false;
        this.bonusTimer = 0;

        if (this.mode === "SINGLE") {
            const realName = this.playersAll[0].realName || this.playersAll[0].name;

            if (typeof saveSingleScore !== "undefined") {
                saveSingleScore(
                    this.playersAll[0].name,
                    realName,
                    this.player.score,
                    this.level + 1
                );
            }

            if (typeof renderHighScores === "function") {
                renderHighScores();
            }

            this._triggerGameOverSingle(reason);
            return;
        }

        if (!this.turnDone[1 - this.currentPlayerIndex]) {
            this.currentPlayerIndex = 1 - this.currentPlayerIndex;
            this.level = 0;
            this._loadLevel();

            const p = this.players[this.currentPlayerIndex];
            const t = document.getElementById("turnTitle");
            const i = document.getElementById("turnInfo");

            if (t) t.textContent = `TURNO: ${p.emoji} ${p.name}`;
            if (i) i.textContent = "3 vidas. 5 niveles. ¡A luchar en el Coliseo!";

            this.setState("TURN");
            return;
        }

        const realName1 = this.playersAll[0].realName || this.playersAll[0].name;
        const realName2 = this.playersAll[1].realName || this.playersAll[1].name;

        if (typeof saveMultiScore !== "undefined") {
            saveMultiScore(
                this.playersAll[0].name,
                realName1,
                this.playersAll[1].name,
                realName2,
                this.scores[0],
                this.scores[1],
                Math.max(this.level + 1, 1)
            );
        }

        if (typeof renderHighScores === "function") {
            renderHighScores();
        }

        this._triggerGameOverMulti();
    },

    _triggerGameOverSingle(reason) {
        const s0 = this.scores[0];

        const go0 = document.getElementById("goScore0");
        const go1 = document.getElementById("goScore1");
        const winner = document.getElementById("goWinner");

        if (go0) {
            go0.textContent = `🎮 ${this.playersAll[0].realName || this.playersAll[0].name}: ${s0} pts`;
        }

        if (go1) {
            go1.textContent = "";
        }

        if (winner) {
            winner.textContent =
                reason === "CLEARED"
                    ? "🏆 ¡Coliseo conquistado!"
                    : "💀 Derrota en el Coliseo";
        }

        this.setState("GAME_OVER");
    },

    _triggerGameOverMulti() {
        const s0 = this.scores[0];
        const s1 = this.scores[1];

        const name0 = this.playersAll[0].realName || this.playersAll[0].name;
        const name1 = this.playersAll[1].realName || this.playersAll[1].name;

        const go0 = document.getElementById("goScore0");
        const go1 = document.getElementById("goScore1");
        const winner = document.getElementById("goWinner");

        if (go0) go0.textContent = `🎮 ${name0}: ${s0} pts`;
        if (go1) go1.textContent = `🦁 ${name1}: ${s1} pts`;

        if (winner) {
            winner.textContent =
                s0 > s1
                    ? `🏆 ¡Gana ${name0}!`
                    : s1 > s0
                    ? `🏆 ¡Gana ${name1}!`
                    : "🤝 ¡Empate!";
        }

        this.setState("GAME_OVER");
    },

    requestExit() {
        this.showModal("exitConfirmModal");

        if (this.state === "PLAYING") {
            this.setState("PAUSED");
        }
    },

    confirmExit() {
        this.hideModal("exitConfirmModal");
        this.pendingRealName = null;
        this.pendingPlayer1Real = null;
        this.pendingPlayer2Real = null;
        this.bonusActive = false;
        this.bonusTimer = 0;
        this.backToMainMenu();
    },

    cancelExit() {
        this.hideModal("exitConfirmModal");

        if (this.state === "PAUSED") {
            this.setState("PLAYING");
        }
    },

    showFlash(msg) {
        this.flashMsg = msg;
        this.flashTimer = 80;
    },

    _render() {
        const ctx = this.ctx;

        drawBackground(ctx);
        drawMap(ctx, this.map);
        drawPellets(ctx, this.map, this.tick);
        drawTowerOfPisa(ctx);

        this.ghosts.forEach((ghost) => ghost.draw(ctx));
        this.player.draw(ctx);

        drawFlash(ctx, this.flashMsg, this.flashTimer, this.canvas.width);
    },

    _updateHUD() {
        const p1Score = document.getElementById("p1Score");
        const p1Lives = document.getElementById("p1Lives");
        const score0 = document.getElementById("score0");
        const score1 = document.getElementById("score1");
        const levelLabel = document.getElementById("levelLabel");
        const pelletsLeft = document.getElementById("pelletsLeft");
        const ghostCount = document.getElementById("ghostCount");

        if (p1Score) p1Score.textContent = this.player.score;
        if (p1Lives) p1Lives.textContent = "❤️".repeat(Math.max(0, this.player.lives));

        if (score0) {
            score0.textContent = `${this.currentPlayerIndex === 0 ? this.player.score : this.scores[0]} pts`;
        }

        if (score1) {
            score1.textContent = `${this.currentPlayerIndex === 1 ? this.player.score : this.scores[1]} pts`;
        }

        if (levelLabel) {
            levelLabel.textContent = `Nivel ${this.level + 1} — ${PACMAN_LEVELS[this.level].label}`;
        }

        for (let i = 1; i <= 5; i++) {
            const el = document.getElementById(`lvl${i}`);

            if (!el) continue;

            el.classList.toggle("active", i === this.level + 1);
        }

        if (pelletsLeft) {
            pelletsLeft.textContent = `Pellets: ${this.pelletsLeft}`;
        }

        if (ghostCount) {
            ghostCount.textContent = `Fantasmas: ${this.ghosts.length}`;
        }
    }
};

window.pacmanGame = pacmanGame;

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => pacmanGame.init());
} else {
    pacmanGame.init();
}