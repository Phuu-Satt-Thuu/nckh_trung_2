/* game3.js */

// Dynamic question bank loaded from vocabData.js
let questionBank = [];

const moneyLevels = [
    "200", "400", "600", "1,000", "2,000",
    "3,000", "6,000", "10,000", "14,000", "22,000",
    "30,000", "40,000", "60,000", "85,000", "150,000"
]; // 15 levels

let currentSessionQuestions = [];
let currentQuestionIndex = 0;
let isAnswerable = true;
let has5050 = true;
let hasSwap = true;

const qNumberEl = document.getElementById('q-number');
const qTextEl = document.getElementById('question-text');
const moneyListEl = document.getElementById('money-list');
const overlay = document.getElementById('overlay');
const overlayTitle = document.getElementById('overlay-title');
const overlayMessage = document.getElementById('overlay-message');

// Audio elements setup
const audioPaths = {
    start: new Audio('sounds/start.mp3'),
    suspense: new Audio('sounds/suspense.mp3'),
    final_answer: new Audio('sounds/final_answer.mp3'),
    correct: new Audio('sounds/correct.mp3'),
    wrong: new Audio('sounds/wrong.mp3')
};
// Loop suspense music
audioPaths.suspense.loop = true;

function stopAllAudio() {
    for (let key in audioPaths) {
        audioPaths[key].pause();
        audioPaths[key].currentTime = 0;
    }
}

function playSound(type) {
    stopAllAudio();
    if (audioPaths[type]) {
        audioPaths[type].play().catch(e => console.log("Audio not found or blocked: ", e));
    }
}

function shuffleArray(array) {
    let curId = array.length;
    while (0 !== curId) {
        let randId = Math.floor(Math.random() * curId);
        curId -= 1;
        let tmp = array[curId];
        array[curId] = array[randId];
        array[randId] = tmp;
    }
    return array;
}

function initGame() {
    overlay.style.display = 'none';
    currentQuestionIndex = 0;
    isAnswerable = true;
    has5050 = true;
    hasSwap = true;

    document.getElementById('ll-5050').classList.remove('used');
    document.getElementById('ll-5050').disabled = false;
    document.getElementById('ll-swap').classList.remove('used');
    document.getElementById('ll-swap').disabled = false;

    // Generate questions dynamically
    let vocabList = getCurrentLevelVocab();
    questionBank = generateQuestionsFromVocab(vocabList, 30); // generate plenty for swaps

    // Pick 15 random questions
    let shuffled = shuffleArray([...questionBank]);
    currentSessionQuestions = shuffled.slice(0, 15);

    renderMoneyTree();

    // Play start theme
    playSound('start');

    // Switch to suspense after 4 seconds
    setTimeout(() => {
        if (currentQuestionIndex === 0) playSound('suspense');
    }, 4000);

    showQuestion();
}

function renderMoneyTree() {
    moneyListEl.innerHTML = '';
    for (let i = moneyLevels.length - 1; i >= 0; i--) {
        let li = document.createElement('li');
        li.className = 'money-item';
        if (i === 4 || i === 9 || i === 14) {
            li.classList.add('milestone');
        }

        li.innerHTML = `<span>${i + 1}</span> <span>$ ${moneyLevels[i]}</span>`;
        li.id = `money-${i}`;
        moneyListEl.appendChild(li);
    }
}

function updateMoneyTree() {
    for (let i = 0; i < 15; i++) {
        let el = document.getElementById(`money-${i}`);
        el.classList.remove('active', 'passed');
        if (i < currentQuestionIndex) {
            el.classList.add('passed');
        } else if (i === currentQuestionIndex) {
            el.classList.add('active');
        }
    }
}

function showQuestion() {
    isAnswerable = true;
    updateMoneyTree();
    resetButtons();

    let q = currentSessionQuestions[currentQuestionIndex];
    qNumberEl.textContent = `第 ${currentQuestionIndex + 1} 题`;
    qTextEl.textContent = q.q;

    const btnIds = ['opt-A', 'opt-B', 'opt-C', 'opt-D'];
    const textIds = ['text-A', 'text-B', 'text-C', 'text-D'];

    for (let i = 0; i < 4; i++) {
        document.getElementById(textIds[i]).textContent = q.opts[i];
        document.getElementById(textIds[i]).style.visibility = 'visible';
    }
}

function resetButtons() {
    const btnIds = ['opt-A', 'opt-B', 'opt-C', 'opt-D'];
    btnIds.forEach(id => {
        let btn = document.getElementById(id);
        btn.className = 'option-btn';
        btn.disabled = false;
    });
}

function checkAnswer(selectedIndex) {
    if (!isAnswerable) return;
    isAnswerable = false;

    let q = currentSessionQuestions[currentQuestionIndex];
    const btnIds = ['opt-A', 'opt-B', 'opt-C', 'opt-D'];
    let selectedBtn = document.getElementById(btnIds[selectedIndex]);
    let correctBtn = document.getElementById(btnIds[q.ans]);

    selectedBtn.classList.add('selected');

    // Play final answer suspense
    playSound('final_answer');

    // Simulate suspense
    setTimeout(() => {
        selectedBtn.classList.remove('selected');

        if (selectedIndex === q.ans) {
            correctBtn.classList.add('correct');
            playSound('correct');

            setTimeout(() => {
                if (currentQuestionIndex === 14) {
                    gameOver(true);
                } else {
                    currentQuestionIndex++;
                    playSound('suspense');
                    showQuestion();
                }
            }, 3000);
        } else {
            selectedBtn.classList.add('wrong');
            correctBtn.classList.add('correct');
            playSound('wrong');

            setTimeout(() => {
                gameOver(false);
            }, 4000);
        }
    }, 2500); // 2.5s suspense
}

function gameOver(isWin) {
    stopAllAudio();
    let prize = "0";
    if (isWin) {
        prize = moneyLevels[14];
    } else {
        if (currentQuestionIndex >= 9) prize = moneyLevels[9];
        else if (currentQuestionIndex >= 4) prize = moneyLevels[4];
    }

    let numericPrize = parseInt(prize.replace(/,/g, ''));
    if (!isNaN(numericPrize) && numericPrize > 0) {
        addScoreToUser(numericPrize);
    }

    overlayTitle.textContent = isWin ? "恭喜你！" : "很抱歉！";
    overlayTitle.style.color = isWin ? "#4CAF50" : "#f44336";

    if (isWin) {
        overlayMessage.innerHTML = `你回答了15个问题，成为了中文百万富翁！<br>奖金：<b>$ ${prize}</b>`;
    } else {
        overlayMessage.innerHTML = `你在第 ${currentQuestionIndex + 1} 题被淘汰了。<br>奖金：<b>$ ${prize}</b>`;
    }

    // Reset music for next play is handled in initGame
    overlay.style.display = 'flex';
}

// Lifelines
document.getElementById('ll-5050').addEventListener('click', function () {
    if (!has5050 || !isAnswerable) return;
    has5050 = false;
    this.classList.add('used');
    this.disabled = true;

    let q = currentSessionQuestions[currentQuestionIndex];
    let wrongIndices = [0, 1, 2, 3].filter(idx => idx !== q.ans);
    wrongIndices = shuffleArray(wrongIndices);

    const textIds = ['text-A', 'text-B', 'text-C', 'text-D'];
    const btnIds = ['opt-A', 'opt-B', 'opt-C', 'opt-D'];

    document.getElementById(textIds[wrongIndices[0]]).style.visibility = 'hidden';
    document.getElementById(btnIds[wrongIndices[0]]).disabled = true;

    document.getElementById(textIds[wrongIndices[1]]).style.visibility = 'hidden';
    document.getElementById(btnIds[wrongIndices[1]]).disabled = true;
});

document.getElementById('ll-swap').addEventListener('click', function () {
    if (!hasSwap || !isAnswerable) return;
    hasSwap = false;
    this.classList.add('used');
    this.disabled = true;

    let remainingBank = questionBank.filter(q => !currentSessionQuestions.includes(q));
    if (remainingBank.length > 0) {
        let newQ = remainingBank[Math.floor(Math.random() * remainingBank.length)];
        currentSessionQuestions[currentQuestionIndex] = newQ;
        showQuestion();
    }
});

// Create sounds directory if not exists to guide the user
console.log("Looking for sounds in /sounds folder...");

initGame();

// Add score to local storage helper
function addScoreToUser(points) {
    let user = JSON.parse(localStorage.getItem('eduGameUser'));
    if (user) {
        user.totalScore = (user.totalScore || 0) + points;
        localStorage.setItem('eduGameUser', JSON.stringify(user));

        if (user.email) {
            let usersDB = JSON.parse(localStorage.getItem('eduUsersDB') || '{}');
            if (usersDB[user.email]) {
                usersDB[user.email].highScore = Math.max(usersDB[user.email].highScore || 0, user.totalScore);
                
                if (!usersDB[user.email].playHistory) {
                    usersDB[user.email].playHistory = [];
                }
                usersDB[user.email].playHistory.push({
                    date: new Date().toISOString(),
                    game: "Ai Là Triệu Phú",
                    score: points
                });
                
                localStorage.setItem('eduUsersDB', JSON.stringify(usersDB));
            }
        }

        // Update top right score inline (if exists in game3 context)
        const ms = document.getElementById('master-score');
        if (ms) ms.textContent = user.totalScore;
    }
}
