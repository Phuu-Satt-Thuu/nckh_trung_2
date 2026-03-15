/* game8.js - Đập Chuột (Whack-a-Mole) */

let currentUser = null;
let currentWords = [];      // The 5 target words for the session
let allVocab = [];          // All words from the lesson for distractors
let sessionScore = 0;       // Total score across 5 rounds
let currentRound = 1;       
const maxRounds = 5;
let lives = 5;

// Round State
let currentQuestionObj = null;
let activeDistractors = []; // Distractors that haven't been eliminated yet
let timeLeft = 30;
let timerInterval = null;
let moleInterval = null;
let isRoundActive = false;
let spawnedMoles = []; // Track currently up moles

// DOM Elements
const gridContainer = document.getElementById('hole-grid');
const questionBoard = document.getElementById('question-board');
const livesDisplay = document.getElementById('lives-display');
const timerDisplay = document.getElementById('timer-display');
const roundIndicator = document.getElementById('round-indicator');
const nextBtn = document.getElementById('next-btn');
const masterScoreEl = document.getElementById('master-score');

// Modals
const resultModal = document.getElementById('result-modal');
const modalTitle = document.getElementById('modal-title');
const modalIcon = document.getElementById('modal-icon');
const modalMessage = document.getElementById('modal-message');

// Sounds
const correctSound = new Audio('sounds/correct.mp3');
const wrongSound = new Audio('sounds/wrong.mp3');
const winSound = new Audio('sounds/win.wav');
const loseSound = new Audio('sounds/lose.wav');

// Init
window.addEventListener("DOMContentLoaded", () => {
    loadUser();
    document.getElementById('restart-btn').addEventListener('click', initSession);
    nextBtn.addEventListener('click', loadNextRound);
    
    // Generate grid
    createGrid(6); 
    
    initSession();
});

function loadUser() {
    const userStr = localStorage.getItem('eduGameUser');
    if (userStr) {
        currentUser = JSON.parse(userStr);
        document.getElementById('username-display').textContent = currentUser.name;
        if (masterScoreEl) masterScoreEl.textContent = currentUser.totalScore || 0;
    }
}

function createGrid(numHoles) {
    gridContainer.innerHTML = '';
    for (let i = 0; i < numHoles; i++) {
        const wrapper = document.createElement('div');
        wrapper.className = 'hole-wrapper';

        const hole = document.createElement('div');
        hole.className = 'dirt-hole';

        const mole = document.createElement('div');
        mole.className = 'mole';
        mole.id = `mole-${i}`;
        
        const wordWrap = document.createElement('div');
        wordWrap.className = 'mole-word';
        mole.appendChild(wordWrap);

        // Click Event (Hit detection)
        mole.addEventListener('mousedown', () => smackMole(mole));

        wrapper.appendChild(hole);
        wrapper.appendChild(mole); // Mole DOM is after hole so it visually slides up behind the dirt if z-index is set right, but we fixed z-index natively
        gridContainer.appendChild(wrapper);
    }
}

function initSession() {
    allVocab = getCurrentLevelVocab();
    
    if (!allVocab || allVocab.length < 5) {
        allVocab = [
            {zh: "你好", vi: "Xin chào"}, {zh: "再见", vi: "Tạm biệt"},
            {zh: "谢谢", vi: "Cảm ơn"}, {zh: "老师", vi: "Giáo viên"},
            {zh: "学生", vi: "Học sinh"}, {zh: "朋友", vi: "Bạn bè"},
            {zh: "妈妈", vi: "Mẹ"}, {zh: "爸爸", vi: "Bố"},
            {zh: "中国", vi: "Trung Quốc"}, {zh: "美国", vi: "Nước Mỹ"}
        ];
    }

    // Pick 5 distinct words for the rounds
    const shuffled = [...allVocab].sort(() => 0.5 - Math.random());
    currentWords = shuffled.slice(0, maxRounds);
    
    currentRound = 1;
    sessionScore = 0;
    lives = 5;
    
    resultModal.classList.remove('active');
    updateLivesUI();
    loadRound();
}

function loadRound() {
    isRoundActive = true;
    nextBtn.style.display = 'none';
    roundIndicator.textContent = `Câu hỏi: ${currentRound} / ${maxRounds}`;
    
    // Setup question
    currentQuestionObj = currentWords[currentRound - 1];
    questionBoard.textContent = currentQuestionObj.vi; // Show Vietnamese meaning
    questionBoard.style.background = "linear-gradient(to bottom, #4fc3f7, #0288d1)";

    // Prepare distractors (all other words, extracting just their Chinese)
    activeDistractors = allVocab
        .filter(w => w.zh !== currentQuestionObj.zh)
        .map(w => w.zh);

    // Shuffle distractors
    activeDistractors.sort(() => 0.5 - Math.random());
    
    // Clear any stuck moles
    document.querySelectorAll('.mole').forEach(m => {
        m.classList.remove('up', 'hit-wrong', 'hit-correct');
    });

    startTimer();
    startMoleSpawns();
}

function startTimer() {
    clearInterval(timerInterval);
    timeLeft = 30; // 30 seconds per round
    updateTimerDisplay();
    
    timerInterval = setInterval(() => {
        timeLeft--;
        updateTimerDisplay();
        
        if (timeLeft <= 0) {
            handleTimeout();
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

function updateLivesUI() {
    const hearts = livesDisplay.querySelectorAll('.fa-heart');
    hearts.forEach((heart, index) => {
        if (index < lives) {
            heart.classList.remove('lost');
        } else {
            heart.classList.add('lost');
        }
    });
}

// Spawning Logic
function startMoleSpawns() {
    clearInterval(moleInterval);
    
    // Spawn a mole every ~1 to 2 seconds depending on randomness
    moleInterval = setInterval(() => {
        if (!isRoundActive) return;

        const allMoles = Array.from(document.querySelectorAll('.mole'));
        // Find sleeping moles
        const sleepingMoles = allMoles.filter(m => !m.classList.contains('up'));
        
        if (sleepingMoles.length > 0) {
            const randomMole = sleepingMoles[Math.floor(Math.random() * sleepingMoles.length)];
            popMole(randomMole);
        }

    }, 1200); 
}

function popMole(mole) {
    if (!isRoundActive || mole.classList.contains('up')) return;

    // Decide what word this mole carries (30% chance correct, 70% chance distractor)
    // But if we run out of distractors, force correct
    let isCorrect = Math.random() < 0.3 || activeDistractors.length === 0;
    let wordText = "";

    if (isCorrect) {
        wordText = currentQuestionObj.zh;
        mole.dataset.isCorrect = "true";
    } else {
        // Pick a distractor
        wordText = activeDistractors[Math.floor(Math.random() * activeDistractors.length)];
        mole.dataset.isCorrect = "false";
    }
    
    mole.dataset.word = wordText;
    mole.querySelector('.mole-word').textContent = wordText;
    
    // Reset visual hit states
    mole.classList.remove('hit-wrong', 'hit-correct');
    mole.classList.add('up');

    // How long does the mole stay up? (between 1.5s to 2.5s)
    const stayTime = Math.random() * 1000 + 1500;
    
    setTimeout(() => {
        // Only hide if it hasn't been hit and round is active
        if (mole.classList.contains('up') && isRoundActive) {
            mole.classList.remove('up');
        }
    }, stayTime);
}

// Hit Logic
function smackMole(mole) {
    if (!isRoundActive || !mole.classList.contains('up')) return;

    const isCorrect = mole.dataset.isCorrect === "true";
    const hitWord = mole.dataset.word;

    // Give visual feedback
    if (isCorrect) {
        mole.classList.add('hit-correct');
        handleCorrectHit();
    } else {
        mole.classList.add('hit-wrong');
        handleWrongHit(hitWord);
    }
    
    // Force it down quickly after being hit
    setTimeout(() => {
        mole.classList.remove('up', 'hit-wrong', 'hit-correct');
    }, 300);
}

function handleCorrectHit() {
    isRoundActive = false;
    clearInterval(timerInterval);
    clearInterval(moleInterval);
    correctSound.play();

    // Calculate score based on time remaining (max 100 per round)
    const timeBonus = timeLeft * 2; 
    const basePoints = 40;
    const pointsEarned = basePoints + timeBonus;
    sessionScore += pointsEarned;
    
    questionBoard.textContent = "Chính xác! (+ " + pointsEarned + "đ)";
    questionBoard.style.background = "linear-gradient(to bottom, #69f0ae, #00c853)";
    
    prepareNextTransition();
}

function handleWrongHit(hitWord) {
    wrongSound.play();
    
    // Deduct Life
    lives--;
    updateLivesUI();
    
    if (lives <= 0) {
        triggerGameOver();
        return;
    }
    
    // Eliminate this distractor from spawning again this round
    activeDistractors = activeDistractors.filter(w => w !== hitWord);
}

function handleTimeout() {
    if (!isRoundActive) return;
    isRoundActive = false;
    clearInterval(timerInterval);
    clearInterval(moleInterval);
    wrongSound.play();

    // Deduct life on timeout
    lives--;
    updateLivesUI();

    if (lives <= 0) {
        triggerGameOver();
        return;
    }

    questionBoard.textContent = "Hết giờ! Đáp án là: " + currentQuestionObj.zh;
    questionBoard.style.background = "linear-gradient(to bottom, #ff5252, #d50000)";
    
    prepareNextTransition();
}

function prepareNextTransition() {
    // Hide all remaining moles
    document.querySelectorAll('.mole').forEach(m => m.classList.remove('up'));
    
    if (currentRound < maxRounds) {
        nextBtn.style.display = 'inline-block';
        nextBtn.innerHTML = `Câu ${currentRound + 1} <i class="fa-solid fa-forward-step"></i>`;
    } else {
        // Finished all rounds and still alive
        setTimeout(triggerVictory, 1500);
    }
}

function loadNextRound() {
    if (currentRound < maxRounds) {
        currentRound++;
        loadRound();
    }
}

// End States
function triggerGameOver() {
    isRoundActive = false;
    clearInterval(timerInterval);
    clearInterval(moleInterval);
    document.querySelectorAll('.mole').forEach(m => m.classList.remove('up'));
    
    loseSound.play();
    showModal("THUA CUỘC", "lose", "Bạn đã hết mạng! Điểm phiên bản này sẽ không được lưu.");
}

function triggerVictory() {
    winSound.play();
    if (sessionScore > 0) {
        addScoreToUser(sessionScore);
    }
    showModal("HOÀN THÀNH", "win", `Bạn đã vượt qua 5 vòng chơi!<br>Điểm kiếm được: <strong>${sessionScore}</strong> điểm.`);
}

function showModal(title, type, msg) {
    modalTitle.textContent = title;
    modalMessage.innerHTML = msg;
    
    if (type === "lose") {
        modalIcon.innerHTML = '<i class="fa-solid fa-skull-crossbones"></i>';
        modalIcon.className = "result-icon lose";
    } else {
        modalIcon.innerHTML = '<i class="fa-solid fa-trophy"></i>';
        modalIcon.className = "result-icon";
    }
    
    resultModal.classList.add('active');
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
                    game: "Đập Chuột",
                    score: points
                });

                localStorage.setItem('eduUsersDB', JSON.stringify(usersDB));
            }
        }

        // Update top right score inline
        if (masterScoreEl) masterScoreEl.textContent = currentUser.totalScore;
    }
}
