// game.js — Pacman Romano (Resolución interna fija, sin resize bug)
const pacmanGame = {
    canvas: null, ctx: null,
    state: 'MENU',
    level: 0,
    player: null, ghosts: [], map: null,
    pelletsLeft: 0, tick: 0,
    flashTimer: 0, flashMsg: '',
    currentPlayerIndex: 0,
    scores: [0, 0],
    players: [
        { name: 'Viruzz', emoji: '🎮', color: '#f39c12' },
        { name: 'Milei',  emoji: '🦁', color: '#e67e22' },
    ],

    init() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx    = this.canvas.getContext('2d');
        // Resolucion interna FIJA. El CSS escala el lienzo visualmente.
        this.canvas.width  = MAP_COLS * 20; // 560
        this.canvas.height = MAP_ROWS * 20; // 620
        
        initInput(this);
        this.setState('MENU');
        requestAnimationFrame(() => this.loop());
    },

    setState(s) {
        this.state = s;
        ['menuOverlay','pauseOverlay','gameOverOverlay','nextLvlOverlay'].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.classList.toggle('hidden', !id.startsWith(
                s === 'MENU' ? 'menu' : s === 'PAUSED' ? 'pause' :
                s === 'GAME_OVER' ? 'gameOver' : 'nextLvl'
            ));
        });
    },

    startGame() {
        this.level = 0; this.scores = [0,0]; this.currentPlayerIndex = 0;
        this._loadLevel();
        this.state = 'PLAYING';
        ['menuOverlay','pauseOverlay','gameOverOverlay','nextLvlOverlay']
            .forEach(id => document.getElementById(id)?.classList.add('hidden'));
    },

    resetGame() { this.startGame(); },

    _loadLevel() {
        const cfg   = PACMAN_LEVELS[this.level];
        const pData = this.players[this.currentPlayerIndex];
        this.player        = new Player(pData.name, pData.emoji, pData.color);
        this.player.speed  = cfg.playerSpeed;
        this.player.lives  = 3;
        this.player.score  = this.scores[this.currentPlayerIndex];
        this.ghosts        = createGhosts(cfg.numGhosts);
        this.ghosts.forEach(g => { g.speed = cfg.ghostSpeed; });
        this.map           = cloneMap();
        this.pelletsLeft   = countPellets(this.map);
        this.tick          = 0;
        this._updateLevelUI();
    },

    _updateLevelUI() {
        const p = this.players[this.currentPlayerIndex];
        const el = document.getElementById('activePlayerName');
        if (el) { el.textContent = `${p.emoji} ${p.name}`; el.style.color = p.color; }
    },

    loop() {
        requestAnimationFrame(() => this.loop());
        if (this.state === 'PLAYING') {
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
        if (hit === 'PELLET') {
            this.player.score += POINTS.PELLET;
            this.pelletsLeft--;
        } else if (hit === 'POWER') {
            this.player.score += POINTS.POWER_PELLET;
            this.pelletsLeft--;
            this.ghosts.forEach(g => g.setVulnerable(300));
            this.showFlash('⚡ ¡PODER ROMANO!');
        }

        if (this.pelletsLeft <= 0) { this._winLevel(); return; }

        this.ghosts.forEach(g => g.update(this.map, this.player));

        const hitG = checkGhostCollision(this.player, this.ghosts);
        if (hitG) {
            if (hitG.mode === 'VULNERABLE') {
                hitG.mode = 'DEAD'; hitG.deadTimer = 180;
                this.player.score += POINTS.GHOST;
                this.showFlash(`👻 +${POINTS.GHOST}!`);
            } else {
                this._loseLife();
            }
        }

        if (this.flashTimer > 0) this.flashTimer--;
    },

    _loseLife() {
        this.player.lives--;
        if (this.player.lives <= 0) {
            this.scores[this.currentPlayerIndex] = this.player.score;
            saveScore(this.players[this.currentPlayerIndex].name, this.player.score, this.level+1);
            this._triggerGameOver();
        } else {
            this.player.reset();
            this.player.speed = PACMAN_LEVELS[this.level].playerSpeed;
            this.ghosts.forEach((g,i) => { g._reset(); g.speed = PACMAN_LEVELS[this.level].ghostSpeed; });
            this.showFlash('💀 ¡Vida perdida!');
        }
    },

    _winLevel() {
        this.scores[this.currentPlayerIndex] = this.player.score;
        document.getElementById('nlScore').textContent  = this.player.score;
        document.getElementById('nlLevel').textContent  = this.level + 2;
        document.getElementById('nlPlayer').textContent = this.players[this.currentPlayerIndex].name;
        this.state = 'NEXT_LEVEL';
        document.getElementById('nextLvlOverlay')?.classList.remove('hidden');
    },

    nextLevel() {
        document.getElementById('nextLvlOverlay')?.classList.add('hidden');
        this.level++;
        if (this.level >= PACMAN_LEVELS.length) {
            this.currentPlayerIndex = 1 - this.currentPlayerIndex;
            this.level = 0;
        }
        this._loadLevel();
        this.state = 'PLAYING';
    },

    _triggerGameOver() {
        const s0 = this.scores[0], s1 = this.scores[1];
        document.getElementById('goScore0').textContent = `🎮 Viruzz: ${s0} pts`;
        document.getElementById('goScore1').textContent = `🦁 Milei: ${s1} pts`;
        document.getElementById('goWinner').textContent =
            s0 > s1 ? '🏆 ¡Gana Viruzz!' : s1 > s0 ? '🏆 ¡Gana Milei!' : '🤝 ¡Empate!';
        this.state = 'GAME_OVER';
        document.getElementById('gameOverOverlay')?.classList.remove('hidden');
    },

    showFlash(msg) { this.flashMsg = msg; this.flashTimer = 80; },

    _render() {
        const ctx = this.ctx;
        drawBackground(ctx);
        drawMap(ctx, this.map);
        drawPellets(ctx, this.map, this.tick);
        drawTowerOfPisa(ctx);
        this.ghosts.forEach(g => g.draw(ctx));
        this.player.draw(ctx);
        drawFlash(ctx, this.flashMsg, this.flashTimer, this.canvas.width);
    },

    _updateHUD() {
        document.getElementById('p1Score').textContent  = this.player.score;
        document.getElementById('p1Lives').textContent  = '❤️'.repeat(Math.max(0,this.player.lives));
        document.getElementById('score0').textContent   = `${this.currentPlayerIndex===0 ? this.player.score : this.scores[0]} pts`;
        document.getElementById('score1').textContent   = `${this.currentPlayerIndex===1 ? this.player.score : this.scores[1]} pts`;
        document.getElementById('levelLabel').textContent = `Nivel ${this.level+1} — ${PACMAN_LEVELS[this.level].label}`;
        document.getElementById('pelletsLeft').textContent = `Pellets: ${this.pelletsLeft}`;
        document.getElementById('ghostCount').textContent  = `Fantasmas: ${this.ghosts.length}`;
    },
};

window.pacmanGame = pacmanGame;
window.addEventListener('load', () => pacmanGame.init());
