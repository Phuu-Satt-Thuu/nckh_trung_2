/* game5.js (HanziWriter Handwriting Game) */

// Dynamic character array from vocabData.js
let charArray = [];

function updateCharArrayFromVocab() {
    let vocabList = getCurrentLevelVocab();
    let charString = vocabList.map(w => w.zh).join("");
    // Keep only distinct Chinese characters
    charArray = [...new Set(charString.split(''))].filter(c => /[\u4e00-\u9fa5]/.test(c));
    if (charArray.length === 0) {
        charArray = ["你", "好", "我", "他"];
    }
}

let currentScore = 0;
let wordsWritten = 0;

// Timer
let timeLeft = 300; // 5 minutes
let timerInterval = null;

// HanziWriter Instance
let writer;
let currentCharacter;

// DOM Elements
const scoreEl = document.getElementById('score');
const wordsCountEl = document.getElementById('words-count');
const timerEl = document.getElementById('timer');
const feedbackEl = document.getElementById('feedback');

// Modals and Buttons
const resultModal = document.getElementById('result-modal');
const finalWordsEl = document.getElementById('final-words');
const finalScoreEl = document.getElementById('final-score');
const skipBtn = document.getElementById('skip-btn');
const saveBtn = document.getElementById('save-btn');
const hintBtn = document.getElementById('hint-btn');
const clearBtn = document.getElementById('clear-btn');

// Authentication / Local Storage
let currentUser = null;

window.addEventListener('DOMContentLoaded', () => {
    loadUser();
    updateCharArrayFromVocab();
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
    currentScore = 0;
    wordsWritten = 0;
    timeLeft = 300;

    scoreEl.textContent = currentScore;
    wordsCountEl.textContent = wordsWritten;
    updateTimerDisplay();
    resultModal.style.display = 'none';

    // Clear canvas before initializing
    document.getElementById('character-target-div').innerHTML = '';

    // Initialize Timer
    clearInterval(timerInterval);
    startTimer();

    // Load first character
    loadNextCharacter();
}

function getRandomCharacter() {
    const randomIndex = Math.floor(Math.random() * charArray.length);
    return charArray[randomIndex];
}

function loadNextCharacter() {
    currentCharacter = getRandomCharacter();

    if (writer) {
        document.getElementById('character-target-div').innerHTML = '';
    }

    const canvasWidth = window.innerWidth <= 400 ? 280 : 350;

    writer = HanziWriter.create('character-target-div', currentCharacter, {
        width: canvasWidth,
        height: canvasWidth,
        padding: 20,
        showCharacter: false, // Hide the solid character
        showOutline: true,    // Show the transparent outline mapping so user can trace
        outlineColor: '#ddd', // Grey outline
        strokeColor: '#2196f3', // Blue strokes when drawing
        highlightColor: '#f44336', // Red highlight if mistake
        strokeAnimationSpeed: 1.5,
        delayBetweenStrokes: 50,
    });

    startQuiz();
}

function startQuiz() {
    feedbackEl.textContent = "Hãy bắt đầu nét đầu tiên!";
    feedbackEl.className = "feedback-message";

    writer.quiz({
        onMistake: function (strokeData) {
            feedbackEl.textContent = "Sai nét! Hãy chú ý gợi ý đỏ.";
            feedbackEl.className = "feedback-message error";
        },
        onCorrectStroke: function (strokeData) {
            feedbackEl.textContent = "Tốt lắm, tiếp tục!";
            feedbackEl.className = "feedback-message";
        },
        onComplete: function (summaryData) {
            feedbackEl.textContent = "Tuyệt vời! Bạn viết rất đúng.";
            feedbackEl.className = "feedback-message success";

            // Increment logic
            wordsWritten++;
            // Calculate score (base 10 points + bonus for few mistakes)
            let basePoints = 10;
            let mistakesPenalty = summaryData.totalMistakes * 2;
            let earnedPoints = Math.max(2, basePoints - mistakesPenalty); // Minimum 2 pt if finished

            currentScore += earnedPoints;
            updateStats();

            // Add point directly to local storage
            addScoreToUser(earnedPoints);

            // Briefly show animation and then move to next
            setTimeout(() => {
                writer.animateCharacter({
                    onComplete: function () {
                        setTimeout(() => loadNextCharacter(), 300);
                    }
                });
            }, 300);
        }
    });
}

function updateStats() {
    scoreEl.textContent = currentScore;
    wordsCountEl.textContent = wordsWritten;
}

// Timer Functions
function startTimer() {
    timerInterval = setInterval(() => {
        timeLeft--;
        updateTimerDisplay();

        if (timeLeft <= 0) {
            clearInterval(timerInterval);
            endGame();
        }
    }, 1000);
}

function updateTimerDisplay() {
    const m = Math.floor(timeLeft / 60);
    const s = timeLeft % 60;
    timerEl.innerHTML = `<i class="fa-regular fa-clock"></i> ${m}:${s.toString().padStart(2, '0')}`;
}

// Control Buttons
skipBtn.addEventListener('click', () => {
    // Skip to next without points
    writer.cancelQuiz();
    loadNextCharacter();
});

hintBtn.addEventListener('click', () => {
    writer.animateCharacter(); // Animates the proper stroke order as a hint
});

clearBtn.addEventListener('click', () => {
    writer.quiz(); // Restart quiz for current character
});

saveBtn.addEventListener('click', () => {
    clearInterval(timerInterval);
    endGame(true);
});

// End Game
function endGame(endedEarly = false) {
    writer.cancelQuiz();

    resultModal.style.display = 'flex';
    finalWordsEl.textContent = wordsWritten;
    finalScoreEl.textContent = currentScore;

    if (endedEarly) {
        document.getElementById('result-title').textContent = "Đã Lưu & Kết Thúc";
        document.getElementById('result-icon').className = "fa-solid fa-floppy-disk";
        document.getElementById('result-message').textContent = `Bạn đã nộp bài sớm!`;
    } else {
        document.getElementById('result-title').textContent = "Hết Giờ!";
        document.getElementById('result-icon').className = "fa-solid fa-clock";
        document.getElementById('result-message').textContent = `Thử thách 5 phút đã kết thúc.`;
    }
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
                    game: "Học Viết Nét Chữ",
                    score: points
                });
                
                localStorage.setItem('eduUsersDB', JSON.stringify(usersDB));
            }
        }

        // Update top right score inline
        document.getElementById('master-score').textContent = currentUser.totalScore;
    }
}
