/* game1.js (Connect / Pikachu Type Game - 100 Tiles) */

// Game Configuration: Dynamic from vocabData.js
let wordMeanings = {};
let words = [];

let cards = [];
let firstCard = null;
let secondCard = null;
let lockBoard = false;
let score = 0;
let pairsFound = 0;

// Timer
let timeLeft = 180; // 3 minutes
let timerInterval = null;

// DOM Elements
const grid = document.getElementById('game-grid');
const scoreEl = document.getElementById('score');
const timerEl = document.getElementById('timer');
const feedbackEl = document.getElementById('feedback');

// Modal Elements
const resultModal = document.getElementById('result-modal');
const resultIconContainer = document.getElementById('result-icon-container');
const resultIcon = document.getElementById('result-icon');
const resultTitle = document.getElementById('result-title');
const resultMessage = document.getElementById('result-message');
const restartBtn = document.getElementById('restart-btn');

// Authentication / Local Storage
let currentUser = null;

// Initialization
window.addEventListener('DOMContentLoaded', () => {
    loadUser();
    initGame();
});

function loadUser() {
    currentUser = JSON.parse(localStorage.getItem('eduGameUser'));
    if (currentUser) {
        document.getElementById('display-username').textContent = currentUser.name;
        document.getElementById('master-score').textContent = currentUser.totalScore || 0;
    } else {
        window.location.href = 'index.html'; // Redirect if not logged in
    }
}

function initGame() {
    score = 0;
    pairsFound = 0;
    scoreEl.textContent = score;
    feedbackEl.className = 'feedback-message';
    feedbackEl.innerHTML = '';
    resultModal.style.display = 'none';
    const vocabContainer = document.getElementById('vocab-container');
    if (vocabContainer) vocabContainer.style.display = 'none';
    const modalBox = document.querySelector('.modal-box');
    if (modalBox) modalBox.classList.remove('wide');
    firstCard = null;
    secondCard = null;
    lockBoard = false;

    // Fetch dynamic words based on URL params
    let vocabList = getCurrentLevelVocab();
    words = [];
    wordMeanings = {};
    if (vocabList && vocabList.length > 0) {
        vocabList.forEach(w => {
            words.push(w.zh);
            wordMeanings[w.zh] = w.vi;
        });
    }

    // Since lessons might have fewer words, duplicate words to make it more fun (e.g. min 20 words for 40 cards)
    while(words.length < 20 && words.length > 0) {
        words = words.concat(words).slice(0, 20); // duplicate to reach at least 20 words
    }

    // Reset and Start Timer
    clearInterval(timerInterval);
    timeLeft = 120; // 2 minutes
    updateTimerDisplay();
    startTimer();

    // Create cards array
    cards = [];
    words.forEach((word, index) => {
        // Create two identical cards per word
        cards.push({ id: index * 2, text: word, pairId: index });
        cards.push({ id: index * 2 + 1, text: word, pairId: index });
    });

    // Shuffle cards
    shuffleArray(cards);

    // Render cards
    renderGrid();
}

function startTimer() {
    timerInterval = setInterval(() => {
        timeLeft--;
        updateTimerDisplay();

        if (timeLeft <= 0) {
            clearInterval(timerInterval);
            handleTimeOut();
        }
    }, 1000);
}

function updateTimerDisplay() {
    const m = Math.floor(timeLeft / 60);
    const s = timeLeft % 60;
    timerEl.innerHTML = `<i class="fa-regular fa-clock"></i> ${m}:${s.toString().padStart(2, '0')}`;
}

function handleTimeOut() {
    lockBoard = true;
    showResultModal(false);
}

function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
}

function renderGrid() {
    grid.innerHTML = '';
    cards.forEach((card, index) => {
        const cardEl = document.createElement('div');
        cardEl.classList.add('pika-card');
        cardEl.dataset.index = index;
        cardEl.dataset.pairId = card.pairId;
        cardEl.textContent = card.text;

        cardEl.addEventListener('click', () => handleCardClick(cardEl));

        grid.appendChild(cardEl);
    });
}

function handleCardClick(cardEl) {
    if (lockBoard) return;
    if (cardEl === firstCard) return; // Prevent double click on same card
    if (cardEl.classList.contains('matched')) return;

    cardEl.classList.add('selected');

    if (!firstCard) {
        // First click
        firstCard = cardEl;
        return;
    }

    // Second click
    secondCard = cardEl;
    lockBoard = true;

    checkForMatch();
}

function checkForMatch() {
    let isMatch = firstCard.dataset.pairId === secondCard.dataset.pairId;

    if (isMatch) {
        // Correct connect
        disableCards();
        score += 10;
        pairsFound++;
        scoreEl.textContent = score;

        // Add points immediately to database equivalent
        addScoreToUser(10);

        if (pairsFound === words.length) {
            clearInterval(timerInterval);
            setTimeout(() => handleWin(), 1000);
        }
    } else {
        // Wrong connect
        unflipCards();
        // Removed score penalty to exactly match +10 per pair
    }
}

function disableCards() {
    setTimeout(() => {
        firstCard.classList.remove('selected');
        secondCard.classList.remove('selected');
        firstCard.classList.add('matched');
        secondCard.classList.add('matched');

        resetBoard();
    }, 400); // Faster feedback since there are 100 cards
}

function unflipCards() {
    setTimeout(() => {
        firstCard.classList.remove('selected');
        secondCard.classList.remove('selected');

        resetBoard();
    }, 600); // Faster feedback 
}

function resetBoard() {
    [firstCard, secondCard] = [null, null];
    lockBoard = false;
}

function showResultModal(isWin) {
    resultModal.style.display = 'flex';

    if (isWin) {
        resultIconContainer.className = "result-icon success";
        resultIcon.className = "fa-solid fa-trophy";
        resultTitle.textContent = "Hoàn Thành Xuất Sắc!";
        resultTitle.style.color = "#4CAF50";
        resultMessage.innerHTML = `Bạn đã dọn sạch bảng và nhận được <b>${score}</b> điểm.`;
    } else {
        resultIconContainer.className = "result-icon error";
        resultIconContainer.style.color = "#f44336";
        resultIcon.className = "fa-solid fa-clock";
        resultTitle.textContent = "Đã Hết Giờ!";
        resultTitle.style.color = "#f44336";
        resultMessage.innerHTML = `Thời gian đã hết. Bạn đã ghi được <b>${score}</b> điểm.`;
    }

    const vocabContainer = document.getElementById('vocab-container');
    if (vocabContainer) {
        vocabContainer.style.display = 'block';
        vocabContainer.innerHTML = '<h3 style="margin-bottom: 15px; font-size: 1.1rem; color: #333; text-align: left; border-bottom: 2px solid #2196f3; padding-bottom: 5px;">Từ vựng trong game:</h3>';

        let vocabHTML = '';
        words.forEach(w => {
            vocabHTML += `<div class="vocab-item"><span class="vocab-word">${w}</span><span class="vocab-meaning">${wordMeanings[w] || ""}</span></div>`;
        });
        vocabContainer.innerHTML += vocabHTML;
    }

    const modalBox = document.querySelector('.modal-box');
    if (modalBox) modalBox.classList.add('wide');
}

function handleWin() {
    showResultModal(true);
}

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
                    game: "Tìm Cặp Từ (Pikachu)",
                    score: points
                });
                
                localStorage.setItem('eduUsersDB', JSON.stringify(usersDB));
            }
        }

        // Update top right score inline
        document.getElementById('master-score').textContent = currentUser.totalScore;
    }
}

restartBtn.addEventListener('click', initGame);
