/* game9.js - Rắn Leo Thang */

let currentUser = null;
let allVocab = [];
let isPlayerTurn = true; // true = Player, false = Bot
let isRolling = false;
let isAnimating = false;

// 100 tiles board
const TOTAL_TILES = 100;
let tilesElements = [];

// Players State
const players = {
    p1: { pos: 1, element: null, marker: '👦' },
    bot: { pos: 1, element: null, marker: '🤖' }
};

// Ladders: bottom -> top. Snakes: head -> tail
const ladders = { 4: 14, 9: 31, 20: 38, 28: 84, 40: 59, 51: 67, 63: 81, 71: 91 };
const snakes = { 17: 7, 54: 34, 62: 19, 64: 60, 87: 24, 93: 73, 95: 75, 99: 78 };

// Modals
const resultModal = document.getElementById('result-modal');
const settingsModal = document.getElementById('settings-modal');
const questionModal = document.getElementById('question-modal');

// DOM Elements
const masterScoreEl = document.getElementById('master-score');
const logContent = document.getElementById('log-content');
const diceEl = document.getElementById('cube');
const rollBtn = document.getElementById('roll-btn');
const turnIndicator = document.getElementById('turn-indicator');
const boardEl = document.getElementById('board');

// Quick Audio
const rollSound = new Audio('sounds/correct.mp3'); // placeholder
const slideSound = new Audio('sounds/wrong.mp3'); // placeholder
const winSound = new Audio('sounds/win.wav');

// Init
window.addEventListener("DOMContentLoaded", () => {
    loadUser();
    allVocab = getCurrentLevelVocab();
    
    // Ensure vocab has enough words
    if (!allVocab || allVocab.length < 5) {
        allVocab = [
            {zh: "你好", py: "nǐ hǎo", vi: "Xin chào"}, {zh: "再见", py: "zàijiàn", vi: "Tạm biệt"},
            {zh: "谢谢", py: "xièxie", vi: "Cảm ơn"}, {zh: "老师", py: "lǎoshī", vi: "Giáo viên"},
            {zh: "学生", py: "xuésheng", vi: "Học sinh"}
        ];
    }
    
    initBoard();
    initGame();
    
    rollBtn.addEventListener('click', handleRollClick);
    document.addEventListener('keydown', (e) => {
        if (e.code === 'Space' && !settingsModal.classList.contains('active') && !questionModal.classList.contains('active') && !resultModal.classList.contains('active')) {
            e.preventDefault();
            handleRollClick();
        }
    });

    // Handle theme/avatar from saved settings if any
    const savedTheme = localStorage.getItem('g9_theme');
    if (savedTheme) applyThemeToBoard(savedTheme);
});

function loadUser() {
    const userStr = localStorage.getItem('eduGameUser');
    if (userStr) {
        currentUser = JSON.parse(userStr);
        document.getElementById('username-display').textContent = currentUser.name;
        if (masterScoreEl) masterScoreEl.textContent = currentUser.totalScore || 0;
    }
}

// ---------------------------------------------------------
// BOARD SETUP
// ---------------------------------------------------------
function initBoard() {
    boardEl.innerHTML = '';
    tilesElements = [];
    
    // Create 100 tiles. Grid is 10x10. To make a zigzag pattern from bottom-left (1) to top-left (100)
    for (let i = 0; i < TOTAL_TILES; i++) {
        let tileRow = Math.floor(i / 10); // 0 to 9
        let tileCol = i % 10;             // 0 to 9
        
        let visualRow = 9 - tileRow; // 9 is bottom row, 0 is top row
        let visualCol = (tileRow % 2 === 0) ? tileCol : (9 - tileCol); // Zigzag
        
        let num = i + 1; // 1 to 100
        
        let tile = document.createElement('div');
        tile.className = 'tile';
        tile.textContent = num;
        tile.dataset.num = num;
        
        // Quick checkerboard
        if ((visualRow + visualCol) % 2 === 0) {
            tile.style.backgroundColor = "rgba(255,255,255,0.4)";
        } else {
            tile.style.backgroundColor = "rgba(0,0,0,0.1)";
        }
        
        // Push to mapping array
        tilesElements[num] = tile;
        boardEl.appendChild(tile);
    }
    
    // Sort visually using CSS Grid order since we appended 1..100 directly. 
    // Actually, appending them 1 by 1 makes 1 top-left if we don't style order.
    // Let's use CSS grid-row and grid-column directly for reliable placement.
    for (let num = 1; num <= 100; num++) {
        let i = num - 1;
        let tileRow = Math.floor(i / 10);
        let tileCol = i % 10;
        let gridRow = 10 - tileRow;
        let gridCol = (tileRow % 2 === 0) ? tileCol + 1 : 10 - tileCol;
        
        tilesElements[num].style.gridRow = gridRow;
        tilesElements[num].style.gridColumn = gridCol;
    }
    
    // Create Vectors
    players.p1.element = document.createElement('div');
    players.p1.element.className = 'player-token';
    players.bot.element = document.createElement('div');
    players.bot.element.className = 'bot-token';
    
    // Draw visual ladders and snakes using SVG overlay
    drawConnections();
}

function drawConnections() {
    const existingSvg = document.querySelector('.svg-layer');
    if (existingSvg) existingSvg.remove();
    
    const svgLayer = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svgLayer.setAttribute("class", "svg-layer");
    boardEl.appendChild(svgLayer);
    
    // Quick helper to get center coordinates of a tile relative to board
    const getCoords = (num) => {
        const tile = tilesElements[num];
        const tRect = tile.getBoundingClientRect();
        const bRect = boardEl.getBoundingClientRect();
        return {
            x: (tRect.left - bRect.left) + tRect.width / 2,
            y: (tRect.top - bRect.top) + tRect.height / 2
        };
    };
    
    // We defer drawing slightly to ensure layout is complete
    setTimeout(() => {
        for (const [start, end] of Object.entries(ladders)) {
            const c1 = getCoords(start);
            const c2 = getCoords(end);
            const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
            line.setAttribute("x1", c1.x); line.setAttribute("y1", c1.y);
            line.setAttribute("x2", c2.x); line.setAttribute("y2", c2.y);
            line.setAttribute("stroke", "rgba(255,255,255,0.7)");
            line.setAttribute("stroke-width", "8");
            line.setAttribute("stroke-dasharray", "10,5"); // look like ladder rungs
            svgLayer.appendChild(line);
        }
        
        for (const [start, end] of Object.entries(snakes)) {
            const c1 = getCoords(start);
            const c2 = getCoords(end);
            // Draw a subtle red snake curve
            const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
            
            // Generate a bezier curve curve
            const midX = (c1.x + c2.x) / 2 + 30; // offset curve
            const midY = (c1.y + c2.y) / 2;
            path.setAttribute("d", `M ${c1.x} ${c1.y} Q ${midX} ${midY} ${c2.x} ${c2.y}`);
            path.setAttribute("stroke", "rgba(244, 67, 54, 0.8)");
            path.setAttribute("stroke-width", "6");
            path.setAttribute("fill", "transparent");
            svgLayer.appendChild(path);
        }
    }, 100);
}

// ---------------------------------------------------------
// GAME LOOP
// ---------------------------------------------------------
function initGame() {
    players.p1.pos = 1;
    players.bot.pos = 1;
    isPlayerTurn = true;
    isRolling = false;
    isAnimating = false;
    
    resultModal.classList.remove('active');
    questionModal.classList.remove('active');
    
    players.p1.element.textContent = players.p1.marker;
    players.bot.element.textContent = players.bot.marker;
    
    updateTokenPosition('p1');
    updateTokenPosition('bot');
    
    logContent.innerHTML = '';
    addLog("Trò chơi bắt đầu!");
    updateUI();
}

function updateUI() {
    document.getElementById('pos-p1').textContent = players.p1.pos;
    document.getElementById('pos-bot').textContent = players.bot.pos;
    
    const pStatus = document.getElementById('status-player');
    const bStatus = document.getElementById('status-bot');
    
    if (isPlayerTurn) {
        pStatus.classList.add('active');
        bStatus.classList.remove('active');
        turnIndicator.innerHTML = "Lượt của BẠN";
        turnIndicator.style.color = "#1a73e8";
        rollBtn.disabled = false;
    } else {
        bStatus.classList.add('active');
        pStatus.classList.remove('active');
        turnIndicator.innerHTML = "Lượt của MÁY";
        turnIndicator.style.color = "#ea4335";
        rollBtn.disabled = true;
    }
}

function addLog(msg, type = '') {
    const item = document.createElement('div');
    item.className = 'log-item ' + type;
    item.innerHTML = msg;
    logContent.appendChild(item);
    logContent.scrollTop = logContent.scrollHeight;
}

function handleRollClick() {
    if (!isPlayerTurn || isRolling || isAnimating) return;
    performTurn('p1');
}

function performTurn(playerKey) {
    isRolling = true;
    rollBtn.disabled = true;
    
    const diceroll = Math.floor(Math.random() * 6) + 1;
    rollDiceAnimation(diceroll, () => {
        isRolling = false;
        
        let oldPos = players[playerKey].pos;
        let newPos = oldPos + diceroll;
        if (newPos > 100) {
            newPos = 100 - (newPos - 100); // bounce back if overshoot
        }
        
        addLog(`${playerKey === 'p1' ? 'Bạn' : 'Máy'} tung được <strong>${diceroll}</strong>`, playerKey);
        
        moveTokenSequentially(playerKey, oldPos, newPos, () => {
             // Handle Question for Player
             if (playerKey === 'p1' && newPos !== 100) {
                 triggerVocabularyQuestion(oldPos, newPos, (success) => {
                     if (success) {
                         checkSnakesLadders(playerKey, newPos);
                     } else {
                         addLog("❌ Bạn trả lời sai, phải lùi lại ô " + oldPos, 'p1');
                         moveTokenSequentially(playerKey, newPos, oldPos, () => {
                             endTurn();
                         });
                     }
                 });
             } else {
                 // Bot assumes auto correct, or Player reached 100
                 if (playerKey === 'bot') {
                     addLog(`Máy tự động giải đúng câu hỏi ở ô ${newPos}.`, 'bot');
                 }
                 checkSnakesLadders(playerKey, newPos);
             }
        });
    });
}

function checkSnakesLadders(playerKey, currentPos) {
    let finalPos = currentPos;
    let didSL = false;
    
    if (ladders[currentPos]) {
        finalPos = ladders[currentPos];
        addLog(`🎉 Lên thang tới ô ${finalPos}!`, 'laddered');
        didSL = true;
        slideSound.play();
    } else if (snakes[currentPos]) {
        finalPos = snakes[currentPos];
        addLog(`🐍 Bị rắn cắn! Tuột xuống ô ${finalPos}!`, 'snaked');
        didSL = true;
        slideSound.play();
    }
    
    if (didSL) {
        moveTokenDirectly(playerKey, finalPos, () => {
            checkWinState(playerKey, finalPos);
        });
    } else {
        checkWinState(playerKey, finalPos);
    }
}

function checkWinState(playerKey, pos) {
    if (pos === 100) {
        const isWin = playerKey === 'p1';
        let earnedPoints = 0;
        
        if (isWin) {
            winSound.play();
            earnedPoints = 150;
            addScoreToUser(earnedPoints);
            showResultModal("CHIẾN THẮNG!", "win", `Chúc mừng! Bạn vượt qua Bot và nhận ${earnedPoints} điểm.`);
        } else {
            showResultModal("THUA CUỘC", "lose", "Rất tiếc, Máy đã về đích trước. Bạn không nhận được điểm.");
        }
    } else {
        endTurn();
    }
}

function endTurn() {
    isPlayerTurn = !isPlayerTurn;
    updateUI();
    
    if (!isPlayerTurn) {
        // Trigger Bot after slight delay
        setTimeout(() => {
            performTurn('bot');
        }, 1500);
    }
}

// ---------------------------------------------------------
// MOVEMENT & ANIMATION
// ---------------------------------------------------------
function updateTokenPosition(playerKey) {
    const pos = players[playerKey].pos;
    const tile = tilesElements[pos];
    if (tile) {
        tile.appendChild(players[playerKey].element);
    }
}

function moveTokenDirectly(playerKey, newPos, callback) {
    isAnimating = true;
    players[playerKey].pos = newPos;
    updateTokenPosition(playerKey);
    setTimeout(() => {
        isAnimating = false;
        if(callback) callback();
    }, 400); // Match CSS transition time
}

function moveTokenSequentially(playerKey, startPos, endPos, callback) {
    isAnimating = true;
    let currentStep = startPos;
    const dir = endPos > startPos ? 1 : -1;
    
    const stepInterval = setInterval(() => {
        if (currentStep === endPos) {
            clearInterval(stepInterval);
            isAnimating = false;
            updateUI(); // Update UI numbers
            if(callback) callback();
            return;
        }
        currentStep += dir;
        players[playerKey].pos = currentStep;
        updateTokenPosition(playerKey);
    }, 300); // 300ms per tile step
}

function rollDiceAnimation(result, callback) {
    diceEl.classList.add('rolling');
    // Simulate roll sound
    
    setTimeout(() => {
        diceEl.classList.remove('rolling');
        setDiceFace(result);
        if(callback) setTimeout(callback, 500); // wait a bit after stopped
    }, 1000);
}

function setDiceFace(num) {
    const rX = [0, -90, 0, 0, 90, 180];
    const rY = [0, 0, -90, 90, 0, 0];
    
    diceEl.style.transform = `rotateX(${rX[num-1]}deg) rotateY(${rY[num-1]}deg)`;
}

// ---------------------------------------------------------
// VOCABULARY QUESTION LOGIC
// ---------------------------------------------------------
let questionTimer = null;

function triggerVocabularyQuestion(oldPos, newPos, callback) {
    // Generate a quick multiple choice question
    const qData = generateQuestionsFromVocab(allVocab, 1)[0];
    
    document.getElementById('q-text').textContent = qData.q;
    const optsContainer = document.getElementById('q-options');
    optsContainer.innerHTML = '';
    
    let answered = false;
    
    // Timeout logic - 10 seconds to answer
    const timeFill = document.getElementById('q-time-fill');
    
    questionModal.classList.add('active');
    
    // reset animation
    timeFill.style.transition = 'none';
    timeFill.style.width = '100%';
    
    // trigger reflow
    void timeFill.offsetWidth; 
    
    timeFill.style.transition = 'width linear 10s';
    timeFill.style.width = '0%';
    
    questionTimer = setTimeout(() => {
        if (!answered) {
            answered = true;
            questionModal.classList.remove('active');
            callback(false); // timeout = wrong
        }
    }, 10000);
    
    // Buttons
    qData.opts.forEach((optStr, idx) => {
        const btn = document.createElement('button');
        btn.className = 'opt-btn';
        btn.textContent = optStr;
        btn.onclick = () => {
            if (answered) return;
            answered = true;
            clearTimeout(questionTimer);
            
            const isCorrect = idx === qData.ans;
            if (isCorrect) {
                btn.classList.add('correct');
            } else {
                btn.classList.add('wrong');
                // highlight correct one
                optsContainer.children[qData.ans].classList.add('correct');
            }
            
            setTimeout(() => {
                questionModal.classList.remove('active');
                callback(isCorrect);
            }, 1000);
        };
        optsContainer.appendChild(btn);
    });
}
// ---------------------------------------------------------
// SETTINGS
// ---------------------------------------------------------
function openSettingsModal() {
    settingsModal.classList.add('active');
}
function closeSettingsModal() {
    settingsModal.classList.remove('active');
}

function setTheme(themeName, el) {
    // Update active UI
    document.querySelectorAll('.theme-swatch').forEach(s => s.classList.remove('active'));
    el.classList.add('active');
    
    applyThemeToBoard(themeName);
    localStorage.setItem('g9_theme', themeName);
}

function applyThemeToBoard(themeName) {
    switch (themeName) {
        case 'ocean':
            document.documentElement.style.setProperty('--board-bg', '#81d4fa');
            document.documentElement.style.setProperty('--board-border', '#0288d1');
            break;
        case 'magic':
            document.documentElement.style.setProperty('--board-bg', '#ce93d8');
            document.documentElement.style.setProperty('--board-border', '#7b1fa2');
            break;
        case 'desert':
            document.documentElement.style.setProperty('--board-bg', '#ffcc80');
            document.documentElement.style.setProperty('--board-border', '#e65100');
            break;
        default: // forest
            document.documentElement.style.setProperty('--board-bg', '#aed581');
            document.documentElement.style.setProperty('--board-border', '#558b2f');
            break;
    }
}

function setAvatar(emoji, el) {
    document.querySelectorAll('.avatar-pick').forEach(a => a.classList.remove('active'));
    el.classList.add('active');
    
    players.p1.marker = emoji;
    document.getElementById('mark-p1').textContent = emoji;
    players.p1.element.textContent = emoji;
}

// ---------------------------------------------------------
// UTILS
// ---------------------------------------------------------
function showResultModal(title, type, msg) {
    const modalTitle = document.getElementById('modal-title');
    const modalIcon = document.getElementById('modal-icon');
    const modalMessage = document.getElementById('modal-message');

    modalTitle.textContent = title;
    modalMessage.innerHTML = msg;
    
    if (type === "lose") {
        modalIcon.innerHTML = '<i class="fa-solid fa-face-frown"></i>';
        modalIcon.className = "result-icon lose";
    } else {
        modalIcon.innerHTML = '<i class="fa-solid fa-trophy"></i>';
        modalIcon.className = "result-icon win";
    }
    
    resultModal.classList.add('active');
}

function addScoreToUser(points) {
    if (currentUser) {
        currentUser.totalScore = (currentUser.totalScore || 0) + points;
        localStorage.setItem('eduGameUser', JSON.stringify(currentUser));

        if (currentUser.email) {
            let usersDB = JSON.parse(localStorage.getItem('eduUsersDB') || '{}');
            let dbKey = currentUser.email; 
            
            if (usersDB[dbKey]) {
                usersDB[dbKey].highScore = Math.max(usersDB[dbKey].highScore || 0, currentUser.totalScore);
                usersDB[dbKey].savedScore = currentUser.totalScore;
                
                if (!usersDB[dbKey].playHistory) {
                    usersDB[dbKey].playHistory = [];
                }
                usersDB[dbKey].playHistory.push({
                    date: new Date().toISOString(),
                    game: "Rắn Leo Thang",
                    score: points
                });

                localStorage.setItem('eduUsersDB', JSON.stringify(usersDB));
            }
        }

        if (masterScoreEl) masterScoreEl.textContent = currentUser.totalScore;
    }
}
