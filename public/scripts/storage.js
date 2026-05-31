// storage.js — Manejo de puntajes Pacman con nombre real y top 3

const STORAGE_KEY_SINGLE = 'pacmanRomano_scores_single';
const STORAGE_KEY_MULTI = 'pacmanRomano_scores_multi';

// Validar nombre real (solo letras, min 2, max 30)
function validateRealName(name) {
    if (!name || typeof name !== 'string') return false;
    const trimmed = name.trim();
    if (trimmed.length < 2 || trimmed.length > 30) return false;
    const regex = /^[a-zA-ZáéíóúñÑüÜ\s\-]+$/;
    return regex.test(trimmed);
}

function sanitizeRealName(name) {
    if (!name) return '';
    return name.trim().slice(0, 30);
}

// Guardar score 1 jugador
function saveSingleScore(playerName, realName, score, levelReached) {
    const scores = getSingleScores();
    const now = new Date();
    const formattedDate = `${now.getDate()}/${now.getMonth() + 1}/${now.getFullYear()} ${now.getHours()}:${now.getMinutes().toString().padStart(2, '0')}`;
    
    scores.push({
        id: Date.now(),
        playerName: sanitizeRealName(playerName),
        realName: validateRealName(realName) ? sanitizeRealName(realName) : 'Anónimo',
        score: parseInt(score) || 0,
        level: parseInt(levelReached) || 1,
        date: formattedDate,
        timestamp: now.getTime()
    });
    
    scores.sort((a, b) => {
        if (a.score !== b.score) return b.score - a.score;
        return b.timestamp - a.timestamp;
    });
    
    localStorage.setItem(STORAGE_KEY_SINGLE, JSON.stringify(scores.slice(0, 10)));
}

// Guardar score multijugador
function saveMultiScore(player1Name, player1Real, player2Name, player2Real, score0, score1, levelReached) {
    const scores = getMultiScores();
    const now = new Date();
    const formattedDate = `${now.getDate()}/${now.getMonth() + 1}/${now.getFullYear()} ${now.getHours()}:${now.getMinutes().toString().padStart(2, '0')}`;
    const winner = score0 > score1 ? 'Viruzz' : (score1 > score0 ? 'Milei' : 'Empate');
    const winnerReal = score0 > score1 ? (validateRealName(player1Real) ? sanitizeRealName(player1Real) : player1Name) : 
                       (score1 > score0 ? (validateRealName(player2Real) ? sanitizeRealName(player2Real) : player2Name) : 'Empate');
    
    scores.push({
        id: Date.now(),
        player1Name: sanitizeRealName(player1Name),
        player1Real: validateRealName(player1Real) ? sanitizeRealName(player1Real) : 'Anónimo',
        player2Name: sanitizeRealName(player2Name),
        player2Real: validateRealName(player2Real) ? sanitizeRealName(player2Real) : 'Anónimo',
        score0: parseInt(score0) || 0,
        score1: parseInt(score1) || 0,
        total: (parseInt(score0) || 0) + (parseInt(score1) || 0),
        winner,
        winnerReal,
        level: parseInt(levelReached) || 1,
        date: formattedDate,
        timestamp: now.getTime()
    });
    
    scores.sort((a, b) => (b.total || 0) - (a.total || 0));
    localStorage.setItem(STORAGE_KEY_MULTI, JSON.stringify(scores.slice(0, 10)));
}

function getSingleScores() {
    try {
        const stored = localStorage.getItem(STORAGE_KEY_SINGLE);
        return stored ? JSON.parse(stored) : [];
    } catch { return []; }
}

function getMultiScores() {
    try {
        const stored = localStorage.getItem(STORAGE_KEY_MULTI);
        return stored ? JSON.parse(stored) : [];
    } catch { return []; }
}

function getTopSingleScores(limit = 3) {
    return getSingleScores().slice(0, limit);
}

function getTopMultiScores(limit = 3) {
    return getMultiScores().slice(0, limit);
}

function renderHighScores() {
    const singleTop = getTopSingleScores(3);
    const multiTop = getTopMultiScores(3);
    
    const singleContainer = document.getElementById('hsSingle');
    const multiContainer = document.getElementById('hsMulti');
    
    if (singleContainer) {
        singleContainer.innerHTML = '';
        if (singleTop.length === 0) {
            singleContainer.innerHTML = '<li class="hs-empty">🏛️ Sin registros</li>';
        } else {
            singleTop.forEach((score, idx) => {
                const medal = idx === 0 ? '🥇' : idx === 1 ? '🥈' : '🥉';
                const li = document.createElement('li');
                li.className = 'hs-item';
                li.innerHTML = `<span>${medal} ${escapeHtml(score.realName)} · Nivel ${score.level} · ${score.date}</span><strong>${score.score} pts</strong>`;
                singleContainer.appendChild(li);
            });
        }
    }
    
    if (multiContainer) {
        multiContainer.innerHTML = '';
        if (multiTop.length === 0) {
            multiContainer.innerHTML = '<li class="hs-empty">🏛️ Sin registros</li>';
        } else {
            multiTop.forEach((score, idx) => {
                const medal = idx === 0 ? '🥇' : idx === 1 ? '🥈' : '🥉';
                const li = document.createElement('li');
                li.className = 'hs-item';
                li.innerHTML = `<span>${medal} ${escapeHtml(score.winnerReal)} ganó · ${score.date}</span><strong>${score.score0}-${score.score1}</strong>`;
                multiContainer.appendChild(li);
            });
        }
    }
}

function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Modal para limpiar ranking
function showClearRankingModal() {
    const modal = document.getElementById('clearRankingModal');
    if (modal) modal.classList.remove('hidden');
}

function hideClearRankingModal() {
    const modal = document.getElementById('clearRankingModal');
    if (modal) modal.classList.add('hidden');
}

function clearAllScores() {
    localStorage.removeItem(STORAGE_KEY_SINGLE);
    localStorage.removeItem(STORAGE_KEY_MULTI);
    renderHighScores();
    hideClearRankingModal();
}

// Configurar botones de los modales
function setupModals() {
    const clearBtn = document.getElementById('clearRankingBtn');
    const confirmClear = document.getElementById('confirmClearRankingBtn');
    const cancelClear = document.getElementById('cancelClearRankingBtn');
    
    if (clearBtn) clearBtn.onclick = () => showClearRankingModal();
    if (confirmClear) confirmClear.onclick = () => clearAllScores();
    if (cancelClear) cancelClear.onclick = () => hideClearRankingModal();
    
    // Modal de salida
    const confirmExit = document.getElementById('confirmExitBtn');
    const cancelExit = document.getElementById('cancelExitBtn');
    
    if (confirmExit && window.pacmanGame) {
        confirmExit.onclick = () => window.pacmanGame.confirmExit();
    }
    if (cancelExit && window.pacmanGame) {
        cancelExit.onclick = () => window.pacmanGame.cancelExit();
    }
}

// Inicializar cuando el DOM esté listo
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', setupModals);
} else {
    setupModals();
}

// Exponer funciones globalmente
window.validateRealName = validateRealName;
window.sanitizeRealName = sanitizeRealName;
window.saveSingleScore = saveSingleScore;
window.saveMultiScore = saveMultiScore;
window.renderHighScores = renderHighScores;