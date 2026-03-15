/* game2.js - Sentence Translation Hangman */

// Dynamic vocabulary loaded from vocabData.js
let sentenceBank = [];

let questionsSession = [];
let currentQuestionIndex = 0;
let maxHearts = 5;
let currentHearts = maxHearts;
let guessedChars = new Set();
let timeElapsed = 0;
let timerInterval = null;

// Extracted from common characters to generate distractors
const distractorPool = "的一是了我不人在他有这个上们来到时大地为子中你说生国年着就那和要她出也得里后自以会家可下而过天去能对小多然于心学么之都好看起发当可其些主样理动方成者作事想把见明问力理尔物文已最实实水手机新气代做走果点外等因由日正门走想长知老机代作本女高知关期白长名只少位手次度化从但此明知";

const heartsContainer = document.getElementById('hearts-container');
const blanksContainer = document.getElementById('blanks-container');
const keyboardContainer = document.getElementById('keyboard-container');
const overlay = document.getElementById('overlay');
const overlayTitle = document.getElementById('overlay-title');
const overlayMessage = document.getElementById('overlay-message');
const restartBtn = document.getElementById('restart-btn');
const timerEl = document.getElementById('timer');
const scoreEl = document.getElementById('score');
const progressText = document.getElementById('progress-text');
const clueEl = document.getElementById('question-clue');

let currentUser = null;
let currentScore = 0;

window.addEventListener('DOMContentLoaded', () => {
    loadUser();
    initGame();
});

function loadUser() {
    currentUser = JSON.parse(localStorage.getItem('eduGameUser'));
    if (currentUser) {
        let nameEl = document.getElementById('display-username');
        if (nameEl) nameEl.textContent = currentUser.name;

        let scoreEl = document.getElementById('master-score');
        if (scoreEl) scoreEl.textContent = currentUser.totalScore || 0;
    } else {
        window.location.href = 'index.html'; // Redirect if not logged in
    }
}

function initGame() {
    currentHearts = maxHearts;
    currentScore = 0;
    currentQuestionIndex = 0;
    timeElapsed = 0;
    scoreEl.textContent = currentScore;

    // Fetch specific lesson vocabulary
    const vocabList = getCurrentLevelVocab();
    sentenceBank = vocabList.map(w => ({ zh: w.zh, vi: w.vi }));
    
    // Select 10 random words for this round, or all if less than 10
    let count = Math.min(10, sentenceBank.length);
    questionsSession = getRandomSentences(count);

    updateTimerDisplay();
    clearInterval(timerInterval);
    timerInterval = setInterval(() => {
        timeElapsed++;
        updateTimerDisplay();
    }, 1000);

    overlay.style.display = 'none';
    loadQuestion();
}

function getRandomSentences(count) {
    let shuffled = [...sentenceBank].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, count);
}

function loadQuestion() {
    guessedChars.clear();
    progressText.textContent = `${currentQuestionIndex + 1} / ${questionsSession.length}`;
    const q = questionsSession[currentQuestionIndex];

    clueEl.textContent = q.vi; // Update the clue text

    renderHearts();
    renderBlanks();
    renderKeyboard(q.zh);
}

function updateTimerDisplay() {
    const minutes = Math.floor(timeElapsed / 60);
    const seconds = timeElapsed % 60;
    timerEl.textContent = `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

function renderHearts() {
    heartsContainer.innerHTML = '';
    for (let i = 0; i < maxHearts; i++) {
        const heartInfo = document.createElement('i');
        heartInfo.className = 'fa-solid fa-heart heart';
        if (i >= currentHearts) {
            heartInfo.classList.add('lost');
        }
        heartsContainer.appendChild(heartInfo);
    }
}

function renderBlanks() {
    blanksContainer.innerHTML = '';
    const q = questionsSession[currentQuestionIndex];
    const answerArr = q.zh.split('');

    answerArr.forEach(char => {
        const blankInfo = document.createElement('div');
        blankInfo.className = 'blank pixel-box'; // add pixel-box class for aesthetics if configured, otherwise falls back gracefully
        if (guessedChars.has(char)) {
            blankInfo.textContent = char;
            blankInfo.style.borderBottomColor = "#4CAF50";
            blankInfo.style.color = "#4CAF50";
        }
        blanksContainer.appendChild(blankInfo);
    });
}

function renderKeyboard(answerString) {
    keyboardContainer.innerHTML = '';

    const answerChars = [...new Set(answerString.split(''))];
    let options = [...answerChars]; // Target chars

    // Fill up to 16 keys total with distractors
    while (options.length < 16) {
        let randomChar = distractorPool[Math.floor(Math.random() * distractorPool.length)];
        if (!options.includes(randomChar)) {
            options.push(randomChar);
        }
    }

    // Shuffle options
    options.sort(() => 0.5 - Math.random());

    options.forEach(char => {
        const btn = document.createElement('button');
        btn.className = 'key-btn';
        btn.textContent = char;

        if (guessedChars.has(char)) {
            btn.disabled = true;
            if (answerChars.includes(char)) {
                btn.classList.add('correct');
            } else {
                btn.classList.add('wrong');
            }
        }

        btn.addEventListener('click', () => handleGuess(char));
        keyboardContainer.appendChild(btn);
    });
}

function handleGuess(char) {
    if (guessedChars.has(char) || currentHearts <= 0) return;

    guessedChars.add(char);
    const q = questionsSession[currentQuestionIndex];
    const answerChars = q.zh.split('');

    if (answerChars.includes(char)) {
        // Correct guess
        checkWinRound();
    } else {
        // Wrong guess
        currentHearts--;
        renderHearts();
        if (currentHearts <= 0) {
            handleLoss();
        }
    }

    renderBlanks();
    renderKeyboard(q.zh);
}

function checkWinRound() {
    const q = questionsSession[currentQuestionIndex];
    const answerChars = q.zh.split('');

    const hasWon = answerChars.every(c => guessedChars.has(c));
    if (hasWon) {
        currentScore += 10;
        scoreEl.textContent = currentScore;
        addScoreToUser(10); // persist mid-game

        // Disable keyboard
        const buttons = keyboardContainer.querySelectorAll('button');
        buttons.forEach(b => b.disabled = true);

        // Move to next question or win game
        setTimeout(() => {
            currentQuestionIndex++;
            if (currentQuestionIndex >= questionsSession.length) {
                handleGameWin();
            } else {
                loadQuestion();
            }
        }, 1000);
    }
}

function handleGameWin() {
    clearInterval(timerInterval);
    overlayTitle.textContent = "Hoàn Thành Xuất Sắc!";
    overlayTitle.style.color = "#4CAF50";
    overlayMessage.innerHTML = `Bạn đã sống sót qua 10 câu!<br>Điểm nhận được: <b>${currentScore}</b>`;
    overlay.style.display = 'flex';
}

function handleLoss() {
    clearInterval(timerInterval);
    setTimeout(() => {
        overlayTitle.textContent = "Thua Cuộc";
        overlayTitle.style.color = "#f44336";
        const ansStr = questionsSession[currentQuestionIndex].zh;
        overlayMessage.innerHTML = `Bạn đã hết mạng!<br>Đáp án đúng là: <b>${ansStr}</b>`;
        overlay.style.display = 'flex';
    }, 500);
}

restartBtn.addEventListener('click', () => {
    initGame();
});

// Add score to local storage helper
function addScoreToUser(points) {
    if (currentUser) {
        currentUser.totalScore = (currentUser.totalScore || 0) + points;
        localStorage.setItem('eduGameUser', JSON.stringify(currentUser));

        if (currentUser.email) {
            let usersDB = JSON.parse(localStorage.getItem('eduUsersDB') || '{}');
            if (usersDB[currentUser.email]) {
                usersDB[currentUser.email].highScore = Math.max(usersDB[currentUser.email].highScore || 0, currentUser.totalScore);
                
                if (!usersDB[currentUser.email].playHistory) {
                    usersDB[currentUser.email].playHistory = [];
                }
                usersDB[currentUser.email].playHistory.push({
                    date: new Date().toISOString(),
                    game: "Hangman: Luyện Tập",
                    score: points
                });
                
                localStorage.setItem('eduUsersDB', JSON.stringify(usersDB));
            }
        }

        // Update top right score inline
        const ms = document.getElementById('master-score');
        if (ms) ms.textContent = currentUser.totalScore;
    }
}
