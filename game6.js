/* game6.js - Galaxian Chinese Vocabulary Game */

// Configuration & Word Bank with Meanings (Dynamic)
let wordMeanings = {};
let wordList = [];

function loadVocabForGame6() {
    let vocabList = getCurrentLevelVocab();
    // Strictly require exactly 2-character words for Galaga game mechanics
    vocabList = vocabList.filter(w => w.zh.length === 2);
    
    if (vocabList.length === 0) {
        vocabList = [
            {zh: "你好", vi: "Xin chào"}, 
            {zh: "再见", vi: "Tạm biệt"},
            {zh: "谢谢", vi: "Cảm ơn"},
            {zh: "老师", vi: "Giáo viên"}
        ];
    }
    
    wordMeanings = {};
    wordList = [];
    vocabList.forEach(w => {
        wordMeanings[w.zh] = w.vi;
        wordList.push(w.zh);
    });
}

// Global Gamestate
let currentUser = null;
let currentScore = 0;
let lives = 4;
let isPlaying = false;
let assembledWords = [];
let animationId;

// Entities
let player;
let bullets = [];
let enemies = [];
let stars = [];

// Track keyboard state
let keys = {
    ArrowLeft: false,
    ArrowRight: false,
    Space: false
};
let lastFire = 0;
const FIRE_RATE = 300; // ms

// Current Target Configuration
let targetWord = ""; // The full 2-char word
let playerChar = ""; // Char 1
let enemyCorrectChar = ""; // Char 2
let falseCharsPool = []; // Pool to generate random wrong chars

// DOM Elements
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const scoreEl = document.getElementById("score");
const livesDisplay = document.getElementById("lives-display");
const overlay = document.getElementById("game-overlay");
const startBtn = document.getElementById("start-game-btn");
const playerCharDisplay = document.getElementById("current-player-char");
const resultModal = document.getElementById("result-modal");
const finalScoreEl = document.getElementById("final-score");
const resultMessage = document.getElementById("result-message");
const saveBtn = document.getElementById("save-btn");

// Initialization
window.addEventListener("DOMContentLoaded", () => {
    loadUser();
    loadVocabForGame6();
    initFalseChars();
    initStars();
});

function loadUser() {
    currentUser = JSON.parse(localStorage.getItem('eduGameUser'));
    if (currentUser) {
        document.getElementById('display-username').textContent = currentUser.name;
        document.getElementById('master-score').textContent = currentUser.totalScore || 0;
    } else {
        window.location.href = 'index.html';
    }
}

// Extract distinct single characters from the wordList to use as "wrong" drop targets
function initFalseChars() {
    let allChars = wordList.join("");
    falseCharsPool = [...new Set(allChars.split(''))];
}

function initStars() {
    for (let i = 0; i < 100; i++) {
        stars.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            size: Math.random() * 2,
            speed: Math.random() * 3 + 1
        });
    }
}

function selectNewTarget() {
    const randomWord = wordList[Math.floor(Math.random() * wordList.length)];
    targetWord = randomWord;
    playerChar = randomWord.charAt(0);
    enemyCorrectChar = randomWord.charAt(1);

    playerCharDisplay.textContent = playerChar;

    // Clear out enemies whenever target changes to avoid confusion
    enemies = [];
}

// Game Loop Functions
function startGame() {
    currentScore = 0;
    lives = 4;
    isPlaying = true;
    bullets = [];
    enemies = [];
    assembledWords = [];

    updateScore();
    updateLives();

    player = {
        x: canvas.width / 2 - 25,
        y: canvas.height - 70,
        width: 50,
        height: 50,
        speed: 5
    };

    overlay.style.display = "none";
    resultModal.style.display = "none";

    selectNewTarget();

    lastTime = performance.now();
    gameLoop(lastTime);
}

let lastTime = 0;
let enemySpawnTimer = 0;

function gameLoop(timestamp) {
    if (!isPlaying) return;

    let deltaTime = timestamp - lastTime;
    lastTime = timestamp;

    update(deltaTime);
    draw();

    animationId = requestAnimationFrame(gameLoop);
}

function update(deltaTime) {
    // Starfield
    stars.forEach(star => {
        star.y += star.speed;
        if (star.y > canvas.height) {
            star.y = 0;
            star.x = Math.random() * canvas.width;
        }
    });

    // Player Movement
    if (keys.ArrowLeft && player.x > 0) {
        player.x -= player.speed;
    }
    if (keys.ArrowRight && player.x < canvas.width - player.width) {
        player.x += player.speed;
    }

    // Shooting
    if (keys.Space && performance.now() - lastFire > FIRE_RATE) {
        bullets.push({
            x: player.x + player.width / 2 - 3,
            y: player.y,
            width: 6,
            height: 15,
            speed: 8
        });
        lastFire = performance.now();
    }

    // Update Bullets
    for (let i = bullets.length - 1; i >= 0; i--) {
        let b = bullets[i];
        b.y -= b.speed;
        if (b.y < -20) bullets.splice(i, 1);
    }

    // Enemy Spawning
    enemySpawnTimer += deltaTime;
    if (enemySpawnTimer > 1200) { // Spawn every 1.2s
        spawnEnemy();
        enemySpawnTimer = 0;
    }

    // Update Enemies
    for (let i = enemies.length - 1; i >= 0; i--) {
        let e = enemies[i];
        if (!e) continue;

        e.y += e.speed;

        // Passed screen bottom
        if (e.y > canvas.height) {
            enemies.splice(i, 1);
            continue;
        }

        let destroyed = false;
        // Check weapon collision
        for (let j = bullets.length - 1; j >= 0; j--) {
            let b = bullets[j];
            if (isColliding(b, e)) {
                handleHit(e);
                bullets.splice(j, 1);
                let idx = enemies.indexOf(e);
                if (idx > -1) enemies.splice(idx, 1);
                destroyed = true;
                break; // Enemy destroyed, stop checking bullets for this enemy
            }
        }

        if (enemies.length === 0) break;
        if (destroyed) continue;

        // Check player ramming collision
        if (isColliding(player, e)) {
            // Ramming into any enemy always causes a loss of life
            handleHit({ isCorrect: false });
            let idx = enemies.indexOf(e);
            if (idx > -1) enemies.splice(idx, 1);
        }

        if (enemies.length === 0) break;
    }
}

function spawnEnemy() {
    // 30% chance to spawn the correct answer, 70% for a wrong one
    let isCorrect = Math.random() < 0.3;
    let charToSpawn = "";

    if (isCorrect) {
        charToSpawn = enemyCorrectChar;
    } else {
        // Pick random wrong char
        let wrongChar = falseCharsPool[Math.floor(Math.random() * falseCharsPool.length)];
        while (wrongChar === enemyCorrectChar) {
            wrongChar = falseCharsPool[Math.floor(Math.random() * falseCharsPool.length)];
        }
        charToSpawn = wrongChar;
    }

    enemies.push({
        x: Math.random() * (canvas.width - 40),
        y: -40,
        width: 40,
        height: 40,
        speed: Math.random() * 2 + 1.5,
        char: charToSpawn,
        isCorrect: isCorrect
    });
}

function isColliding(rect1, rect2) {
    return (
        rect1.x < rect2.x + rect2.width &&
        rect1.x + rect1.width > rect2.x &&
        rect1.y < rect2.y + rect2.height &&
        rect1.y + rect1.height > rect2.y
    );
}

function handleHit(enemy) {
    if (enemy.isCorrect) {
        // Correct Hit!
        currentScore += 20;
        updateScore();
        if (!assembledWords.includes(targetWord)) assembledWords.push(targetWord);
        // Move to next word
        selectNewTarget();
    } else {
        // Wrong Hit!
        lives--;
        updateLives();
        if (lives <= 0) {
            gameOver();
        }
        // Feedback effect: Flash red
        ctx.fillStyle = "rgba(255, 0, 0, 0.4)";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
}

function gameOver() {
    isPlaying = false;
    cancelAnimationFrame(animationId);

    // Add score to storage
    addScoreToUser(currentScore);

    finalScoreEl.textContent = currentScore;
    resultMessage.textContent = "Bạn đã hết máy bay trinh sát!";

    const vocabContainer = document.getElementById('vocab-container');
    const modalBox = document.getElementById('result-modal-box');

    if (vocabContainer) {
        if (assembledWords.length > 0) {
            vocabContainer.style.display = 'block';
            vocabContainer.innerHTML = '<h3 style="margin-bottom: 15px; font-size: 1.1rem; color: #fff; text-align: left; border-bottom: 2px solid #66fcf1; padding-bottom: 5px;">Từ vựng bạn đã ghép:</h3>';
            let vocabHTML = '';
            assembledWords.forEach(w => {
                vocabHTML += `<div class="vocab-item"><span class="vocab-word">${w}</span><span class="vocab-meaning">${wordMeanings[w] || ""}</span></div>`;
            });
            vocabContainer.innerHTML += vocabHTML;
            if (modalBox) modalBox.classList.add('wide');
        } else {
            vocabContainer.style.display = 'none';
            if (modalBox) modalBox.classList.remove('wide');
        }
    }

    resultModal.style.display = "flex";
}

function draw() {
    // Clear canvas
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw Stars
    ctx.fillStyle = "#fff";
    stars.forEach(star => {
        ctx.fillRect(star.x, star.y, star.size, star.size);
    });

    // Draw Player Ship (Triangle shape)
    ctx.fillStyle = "#66fcf1";
    ctx.beginPath();
    ctx.moveTo(player.x + player.width / 2, player.y);
    ctx.lineTo(player.x + player.width, player.y + player.height);
    ctx.lineTo(player.x, player.y + player.height);
    ctx.fill();
    // Player Character Label
    ctx.fillStyle = "#0b0c10";
    ctx.font = "bold 24px Quicksand";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(playerChar, player.x + player.width / 2, player.y + player.height - 15);

    // Draw Bullets
    ctx.fillStyle = "#f44336"; // Red laser
    bullets.forEach(b => {
        ctx.fillRect(b.x, b.y, b.width, b.height);
    });

    // Draw Enemies (Hexagon/Circle base + text)
    enemies.forEach(e => {
        ctx.fillStyle = "#45a29e";
        ctx.beginPath();
        ctx.arc(e.x + e.width / 2, e.y + e.height / 2, e.width / 2, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#fff";
        ctx.font = "bold 22px Quicksand";
        ctx.fillText(e.char, e.x + e.width / 2, e.y + e.height / 2);
    });
}

// UI Updaters
function updateScore() {
    scoreEl.textContent = currentScore;
}

function updateLives() {
    let heartsHTML = "";
    for (let i = 0; i < 4; i++) {
        if (i < lives) {
            heartsHTML += '<i class="fa-solid fa-heart life-icon on"></i> ';
        } else {
            heartsHTML += '<i class="fa-solid fa-heart-crack life-icon" style="color:#555"></i> ';
        }
    }
    livesDisplay.innerHTML = heartsHTML;
}

// Event Listeners
window.addEventListener("keydown", (e) => {
    if (e.code === "ArrowLeft") keys.ArrowLeft = true;
    if (e.code === "ArrowRight") keys.ArrowRight = true;
    if (e.code === "Space") {
        keys.Space = true;
        e.preventDefault(); // Prevent page scroll
    }
});

window.addEventListener("keyup", (e) => {
    if (e.code === "ArrowLeft") keys.ArrowLeft = false;
    if (e.code === "ArrowRight") keys.ArrowRight = false;
    if (e.code === "Space") keys.Space = false;
});

startBtn.addEventListener("click", () => {
    startGame();
});

saveBtn.addEventListener("click", () => {
    if (isPlaying) {
        isPlaying = false;
        cancelAnimationFrame(animationId);
        addScoreToUser(currentScore);
        alert(`Đã lưu ${currentScore} điểm!`);
        window.location.href = 'index.html';
    } else {
        window.location.href = 'index.html';
    }
});

// Database logic
function addScoreToUser(points) {
    if (currentUser && points > 0) {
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
                    game: "Chiến Cơ Không Gian",
                    score: points
                });
                
                localStorage.setItem('eduUsersDB', JSON.stringify(usersDB));
            }
        }

        document.getElementById('master-score').textContent = currentUser.totalScore;
    }
}
