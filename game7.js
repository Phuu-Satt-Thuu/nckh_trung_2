/* game7.js - Kéo Thả Chữ Hán */

let currentUser = null;
let currentWords = [];
let isSubmitted = false;

// Round and Timer State
let currentRound = 1;
const maxRounds = 5;
let sessionScore = 0;
let timeLeft = 30;
let timerInterval = null;

// DOM Elements
const sourcePool = document.getElementById('source-pool');
const targetSlots = document.getElementById('target-slots');
const submitBtn = document.getElementById('submit-btn');
const restartBtn = document.getElementById('restart-btn');
const masterScoreEl = document.getElementById('master-score');
const roundIndicator = document.getElementById('round-indicator');
const timerDisplay = document.getElementById('timer-display');
const nextBtn = document.getElementById('next-btn');

// Sounds
const correctSound = new Audio('sounds/correct.mp3');
const wrongSound = new Audio('sounds/wrong.mp3');
const winSound = new Audio('sounds/win.wav');

// Initialization
window.addEventListener("DOMContentLoaded", () => {
    loadUser();
    initSession();

    submitBtn.addEventListener('click', () => handleSubmit(false));
    nextBtn.addEventListener('click', loadNextRound);
    restartBtn.addEventListener('click', initSession);
});

function loadUser() {
    const userStr = localStorage.getItem('eduGameUser');
    if (userStr) {
        currentUser = JSON.parse(userStr);
        document.getElementById('username-display').textContent = currentUser.name;
        if (masterScoreEl) masterScoreEl.textContent = currentUser.totalScore || 0;
    }
}

// Get randomized vocabulary
function getRoundVocab(targetCount = 5) {
    let fullList = getCurrentLevelVocab();
    
    // Fallback if no params or empty list
    if (!fullList || fullList.length === 0) {
        fullList = [
            {zh: "你好", vi: "Xin chào"}, 
            {zh: "再见", vi: "Tạm biệt"},
            {zh: "谢谢", vi: "Cảm ơn"},
            {zh: "老师", vi: "Giáo viên"},
            {zh: "学生", vi: "Học sinh"},
            {zh: "朋友", vi: "Bạn bè"},
            {zh: "妈妈", vi: "Mẹ"},
            {zh: "爸爸", vi: "Bố"}
        ];
    }

    // Shuffle and pick
    const shuffled = [...fullList].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, targetCount);
}

function initSession() {
    currentRound = 1;
    sessionScore = 0;
    if (nextBtn) {
        nextBtn.innerHTML = `Câu tiếp theo <i class="fa-solid fa-arrow-right"></i>`;
        nextBtn.style.display = 'none';
    }
    loadRound();
}

function loadRound() {
    isSubmitted = false;
    submitBtn.style.display = 'inline-block';
    submitBtn.disabled = false;
    nextBtn.style.display = 'none';
    sourcePool.innerHTML = '';
    targetSlots.innerHTML = '';
    
    if (roundIndicator) {
        roundIndicator.textContent = `Câu hỏi: ${currentRound} / ${maxRounds}`;
    }
    
    // 1. Get words for this round (4 words per round for drag/drop)
    currentWords = getRoundVocab(4);
    
    // 2. Extract single characters for the tiles
    let tilesData = [];
    currentWords.forEach((wordObj, wordIndex) => {
        const chars = Array.from(wordObj.zh);
        chars.forEach((char, charIndex) => {
            tilesData.push({
                text: char,
                id: `tile-${wordIndex}-${charIndex}`,
                origWordId: wordIndex,
                charPos: charIndex,
                colorClass: `color-${Math.floor(Math.random() * 10)}` // Random color style
            });
        });
    });

    // Shuffle tiles
    tilesData.sort(() => 0.5 - Math.random());

    // 3. Render Source Tiles
    tilesData.forEach(tileData => {
        const tile = document.createElement('div');
        tile.className = `drag-tile ${tileData.colorClass}`;
        tile.textContent = tileData.text;
        tile.draggable = true;
        tile.id = tileData.id;
        
        // Data attributes for checking logic
        tile.dataset.wordId = tileData.origWordId;
        tile.dataset.charPos = tileData.charPos;
        tile.dataset.text = tileData.text;

        setupTileDragEvents(tile);
        sourcePool.appendChild(tile);
    });

    // 4. Render Target Slots based on the selected words
    currentWords.forEach((wordObj, wordIndex) => {
        const groupDiv = document.createElement('div');
        groupDiv.className = 'target-group';

        // Create a slot for each character in the word
        const charsCount = Array.from(wordObj.zh).length;
        const slotsContainer = document.createElement('div');
        slotsContainer.style.display = 'flex';
        slotsContainer.style.gap = '5px';

        for (let i = 0; i < charsCount; i++) {
            const slot = document.createElement('div');
            slot.className = 'drop-slot';
            slot.dataset.wordId = wordIndex;
            slot.dataset.charPos = i;
            setupSlotDropEvents(slot);
            slotsContainer.appendChild(slot);
        }

        const meaningLabel = document.createElement('div');
        meaningLabel.className = 'target-meaning';
        meaningLabel.textContent = wordObj.vi; // Vietnamese meaning

        groupDiv.appendChild(slotsContainer);
        groupDiv.appendChild(meaningLabel);
        targetSlots.appendChild(groupDiv);
    });

    // Make source pool a valid drop target too (to return tiles)
    setupSlotDropEvents(sourcePool);
    
    // Start the timer for this round
    startTimer();
}

function startTimer() {
    clearInterval(timerInterval);
    timeLeft = 30; // 30 seconds per round
    updateTimerDisplay();
    
    timerInterval = setInterval(() => {
        timeLeft--;
        updateTimerDisplay();
        
        if (timeLeft <= 0) {
            clearInterval(timerInterval);
            handleSubmit(true); // Auto-submit when time is up
        }
    }, 1000);
}

function updateTimerDisplay() {
    if (!timerDisplay) return;
    const mins = Math.floor(timeLeft / 60);
    const secs = timeLeft % 60;
    timerDisplay.innerHTML = `<i class="fa-solid fa-clock"></i> ${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    
    if (timeLeft <= 10 && timeLeft > 0) {
        timerDisplay.classList.add('warning');
    } else {
        timerDisplay.classList.remove('warning');
    }
}

// Drag & Drop Handlers
let draggedElement = null;

function setupTileDragEvents(tile) {
    tile.addEventListener('dragstart', (e) => {
        if (isSubmitted) { e.preventDefault(); return; }
        draggedElement = tile;
        e.dataTransfer.setData('text/plain', tile.id);
        e.dataTransfer.effectAllowed = 'move';
        // Make it slightly transparent while dragging
        setTimeout(() => tile.style.opacity = '0.5', 0);
    });

    tile.addEventListener('dragend', () => {
        draggedElement = null;
        tile.style.opacity = '1';
        document.querySelectorAll('.dragover').forEach(el => el.classList.remove('dragover'));
    });
}

function setupSlotDropEvents(container) {
    container.addEventListener('dragover', (e) => {
        if (isSubmitted) return;
        e.preventDefault(); // Necessary to allow dropping
        e.dataTransfer.dropEffect = 'move';
        
        // Visual feedback
        if (container.id !== 'source-pool' || draggedElement.parentElement.id !== 'source-pool') {
            container.classList.add('dragover');
        }
    });

    container.addEventListener('dragleave', () => {
        container.classList.remove('dragover');
    });

    container.addEventListener('drop', (e) => {
        if (isSubmitted) return;
        e.preventDefault();
        container.classList.remove('dragover');

        const tileId = e.dataTransfer.getData('text/plain');
        if (!tileId) return;
        
        const tile = document.getElementById(tileId);
        if (!tile) return;

        // If dropping into a specific slot
        if (container.classList.contains('drop-slot')) {
            // Check if slot already has a tile, send the old one back to source pool
            if (container.hasChildNodes()) {
                const existingTile = container.firstChild;
                sourcePool.appendChild(existingTile);
            }
            container.appendChild(tile); // Append new moving tile
        } 
        // If dropping back to the source pool
        else if (container.id === 'source-pool') {
            container.appendChild(tile);
        }
    });
}

// Game Logic
function handleSubmit(isTimeout = false) {
    if (isSubmitted) return;
    
    const allSlots = document.querySelectorAll('.drop-slot');
    
    // Check if slots are filled only if user clicked submit
    if (!isTimeout) {
        let allFilled = true;
        allSlots.forEach(slot => {
            if (!slot.hasChildNodes()) allFilled = false;
        });

        if (!allFilled) {
            alert("Vui lòng điền kín tất cả các ô chữ Hán trước khi nộp bài!");
            return;
        }
    }

    isSubmitted = true;
    submitBtn.style.display = 'none';
    nextBtn.style.display = 'inline-block';
    clearInterval(timerInterval); // Stop timer
    
    if (currentRound === maxRounds) {
        nextBtn.innerHTML = `Hoàn thành <i class="fa-solid fa-flag-checkered"></i>`;
    }

    let correctCount = 0;

    allSlots.forEach(slot => {
        const tile = slot.firstChild;
        const expectedWordId = slot.dataset.wordId;
        const expectedCharPos = slot.dataset.charPos;
        
        const targetWord = currentWords[expectedWordId].zh;
        const expectedCharText = Array.from(targetWord)[expectedCharPos];

        if (tile && tile.dataset.text === expectedCharText) {
            slot.classList.add('correct');
            correctCount++;
        } else {
            slot.classList.add('incorrect');
        }
    });

    // Score calculation
    const totalSlots = allSlots.length;
    let pointsEarned = 0;

    if (correctCount === totalSlots) {
        winSound.play();
        pointsEarned = 100; // Perfect score
        alert("Tuyệt vời! Bạn đã sắp xếp đúng tất cả các từ. (+100 điểm)");
    } else if (correctCount > 0) {
        correctSound.play();
        pointsEarned = Math.floor((correctCount / totalSlots) * 50); // Partial score
        if (isTimeout) {
            alert(`Hết giờ! Bạn làm đúng ${correctCount}/${totalSlots} ô chữ Hán. (+${pointsEarned} điểm)`);
        } else {
            alert(`Bạn đã làm đúng ${correctCount}/${totalSlots} ô chữ Hán. (+${pointsEarned} điểm)`);
        }
    } else {
        wrongSound.play();
        if (isTimeout) {
            alert("Hết giờ! Bạn chưa kéo đúng chữ nào cả.");
        } else {
            alert("Rất tiếc, các từ chưa được ghép chính xác. Hãy thử lại nhé!");
        }
    }

    sessionScore += pointsEarned;
}

function loadNextRound() {
    if (currentRound < maxRounds) {
        currentRound++;
        loadRound();
    } else {
        // End the entire session
        if (sessionScore > 0) {
            addScoreToUser(sessionScore);
        }
        alert(`Bạn đã hoàn thành 5 câu hỏi! Tổng điểm kiếm được: ${sessionScore} điểm.`);
        initSession(); 
    }
}

// Save History & Score
function addScoreToUser(points) {
    if (currentUser) {
        currentUser.totalScore = (currentUser.totalScore || 0) + points;
        localStorage.setItem('eduGameUser', JSON.stringify(currentUser));

        if (currentUser.email) {
            let usersDB = JSON.parse(localStorage.getItem('eduUsersDB') || '{}');
            let dbKey = currentUser.email; // In this system, email in the session maps to the primary key
            
            if (usersDB[dbKey]) {
                usersDB[dbKey].highScore = Math.max(usersDB[dbKey].highScore || 0, currentUser.totalScore);
                usersDB[dbKey].savedScore = currentUser.totalScore;
                
                if (!usersDB[dbKey].playHistory) {
                    usersDB[dbKey].playHistory = [];
                }
                usersDB[dbKey].playHistory.push({
                    date: new Date().toISOString(),
                    game: "Kéo Thả Chữ Hán",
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
