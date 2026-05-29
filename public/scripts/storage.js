// storage.js — Manejo de puntajes Pacman con API del servidor y ranking visible
const STORAGE_KEY = 'pacmanRomano_scores';

async function saveScore(playerName, score, level) {
    // Guardar en localStorage como respaldo
    const scores = getScores();
    scores.push({
        player: playerName,
        score,
        level,
        date: new Date().toLocaleDateString('es-AR'),
    });
    scores.sort((a, b) => b.score - a.score);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(scores.slice(0, 10)));

    // También guardar en el servidor
    try {
        await fetch('/api/ranking', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ player: playerName, score, level }),
        });
    } catch (e) {
        console.warn('No se pudo guardar en el servidor:', e);
    }

    renderRanking();
}

function getScores() {
    try {
        return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    } catch {
        return [];
    }
}

async function clearScores() {
    localStorage.removeItem(STORAGE_KEY);

    try {
        await fetch('/api/ranking', { method: 'DELETE' });
    } catch (e) {
        console.warn('No se pudo limpiar en el servidor:', e);
    }

    renderRanking();
}

function renderRanking() {
    const rankingLists = document.querySelectorAll('[data-ranking-list]');
    const scores = getScores();

    rankingLists.forEach((list) => {
        list.innerHTML = '';

        if (scores.length === 0) {
            list.innerHTML = '<li class="ranking-empty">Todavía no hay puntajes guardados.</li>';
            return;
        }

        scores.forEach((item, index) => {
            const li = document.createElement('li');
            li.className = 'ranking-item';
            li.innerHTML = `
                <span class="ranking-position">#${index + 1}</span>
                <span class="ranking-player">${item.player}</span>
                <span class="ranking-score">${item.score} pts</span>
                <span class="ranking-level">Nivel ${item.level}</span>
                <span class="ranking-date">${item.date}</span>
            `;
            list.appendChild(li);
        });
    });
}
