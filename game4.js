/* game4.js */

// Global User State
let currentUser = null;

// Game State
let currentScore = 0;
let spinning = false;
let currentRotation = 0;
let targetWedge = null;
let selectedQuestion = null;

// Wheel configuration: 30 wedges
// Types: 'points', 'jackpot', 'bankrupt'
const wheelSlices = [
    { value: 100, label: "100" },
    { value: 200, label: "200" },
    { value: 300, label: "300" },
    { value: 400, label: "400" },
    { value: 500, label: "500" },
    { type: 'bankrupt', label: "Dừng Lượt" },
    { value: 600, label: "600" },
    { value: 700, label: "700" },
    { value: 800, label: "800" },
    { value: 900, label: "900" },
    { value: 1000, label: "1000" },
    { value: 200, label: "200" },
    { value: 300, label: "300" },
    { value: 400, label: "400" },
    { value: 500, label: "500" },
    { type: 'jackpot', label: "GIẢI LỚN", value: 5000 },
    { value: 600, label: "600" },
    { value: 700, label: "700" },
    { value: 800, label: "800" },
    { value: 900, label: "900" },
    { value: 100, label: "100" },
    { value: 200, label: "200" },
    { value: 300, label: "300" },
    { value: 400, label: "400" },
    { value: 500, label: "500" },
    { value: 600, label: "600" },
    { value: 700, label: "700" },
    { value: 800, label: "800" },
    { value: 900, label: "900" },
    { value: 1000, label: "1000" }
];

const totalSlices = wheelSlices.length;
const arc = Math.PI / (totalSlices / 2);

// Colors for the wheel (Repeating pattern)
const colors = ["#E3F2FD", "#BBDEFB", "#90CAF9", "#64B5F6", "#42A5F5", "#2196F3"];
const bankruptColor = "#000000";
const jackpotColor = "#FFD700";

// Dynamic Question Bank
let questionBank = [];

// DOM Elements
const canvas = document.getElementById("wheelCanvas");
const ctx = canvas.getContext("2d");
const spinBtn = document.getElementById("spin-btn");
const saveBtn = document.getElementById("save-btn");
const currentScoreEl = document.getElementById("current-score");

// Modals
const questionModal = document.getElementById("question-modal");
const qText = document.getElementById("q-text");
const optionsGrid = document.getElementById("options-grid");
const prizeAmount = document.getElementById("prize-amount");

const resultModal = document.getElementById("result-modal");
const resultIcon = document.getElementById("result-icon");
const resultTitle = document.getElementById("result-title");
const resultMessage = document.getElementById("result-message");
const nextBtn = document.getElementById("next-btn");

// Initialization
window.addEventListener('DOMContentLoaded', () => {
    loadUser();
    let vocabList = getCurrentLevelVocab();
    questionBank = generateQuestionsFromVocab(vocabList, 30);
    drawWheel();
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

// Drawing the wheel
function drawWheel() {
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const radius = centerX - 10;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (let i = 0; i < totalSlices; i++) {
        let angle = currentRotation + i * arc;
        let slice = wheelSlices[i];

        ctx.beginPath();
        // Offset angle by -PI/2 so that 0 starts at the top
        ctx.arc(centerX, centerY, radius, angle - Math.PI / 2, angle + arc - Math.PI / 2, false);
        ctx.lineTo(centerX, centerY);

        // Fill color
        if (slice.type === 'bankrupt') {
            ctx.fillStyle = bankruptColor;
        } else if (slice.type === 'jackpot') {
            ctx.fillStyle = jackpotColor;
        } else {
            ctx.fillStyle = colors[i % colors.length];
        }

        ctx.fill();
        ctx.save();

        // Draw border
        ctx.lineWidth = 2;
        ctx.strokeStyle = "#fff";
        ctx.stroke();

        // Draw text
        ctx.fillStyle = (slice.type === 'bankrupt') ? "#fff" : (slice.type === 'jackpot' ? "#000" : "#333");
        ctx.translate(centerX + Math.cos(angle + arc / 2 - Math.PI / 2) * (radius - 50),
            centerY + Math.sin(angle + arc / 2 - Math.PI / 2) * (radius - 50));

        // Rotate text to align with the slice
        ctx.rotate(angle + arc / 2);

        let fontSize = slice.type ? "14px" : "18px";
        let fontWeight = slice.type ? "bold" : "bold";
        ctx.font = `${fontWeight} ${fontSize} Quicksand, sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";

        // For special wedges, break into two lines sometimes, or just print
        if (slice.type === 'bankrupt') {
            ctx.fillText("MẤT", 0, -10);
            ctx.fillText("LƯỢT", 0, 10);
        } else if (slice.type === 'jackpot') {
            ctx.fillText("GIẢI", 0, -10);
            ctx.fillText("ĐẶC BIỆT", 0, 10);
        } else {
            ctx.fillText(slice.label, 0, 0);
        }

        ctx.restore();
    }
}

// Spin logic
spinBtn.addEventListener("click", () => {
    if (spinning) return;
    spinning = true;
    spinBtn.disabled = true;
    saveBtn.disabled = true;

    // Choose a random winning slice
    const winIndex = Math.floor(Math.random() * totalSlices);
    targetWedge = wheelSlices[totalSlices - 1 - winIndex]; // the one that stops at the top

    // Calculate rotation to stop exactly at winIndex
    // We basically want to rotate so that the arrow (top center) points to our target.
    // Base 0 index is at top if currentRotation = 0.
    const revolutions = 5 + Math.floor(Math.random() * 3); // 5 to 7 full spins
    const targetRotation = revolutions * 2 * Math.PI + (winIndex * arc);

    animateSpin(targetRotation);
});

function animateSpin(targetSpin) {
    let start = performance.now();
    const duration = 5000; // 5 seconds
    const startRotation = currentRotation;

    function easing(t) {
        // easeOutQuart
        return 1 - Math.pow(1 - t, 4);
    }

    function step(timestamp) {
        if (!start) start = timestamp;
        let progress = (timestamp - start) / duration;

        if (progress > 1) progress = 1;

        currentRotation = startRotation + easing(progress) * targetSpin;

        // Keep it within 2 PI after finish drawing
        drawWheel();

        if (progress < 1) {
            requestAnimationFrame(step);
        } else {
            currentRotation = currentRotation % (2 * Math.PI); // Normalize
            spinning = false;
            handleSpinEnd();
        }
    }

    requestAnimationFrame(step);
}

function handleSpinEnd() {
    if (targetWedge.type === 'bankrupt') {
        // Lose turn / GameOver logic
        showResult("Dừng Cuộc Chơi", "Rất tiếc! Bạn đã quay trúng ô mất lượt. Điểm ván này của bạn sẽ bằng 0 và trò chơi kết thúc.", "error");
        currentScore = 0;
        updateScoreBoard();
        return;
    }

    // Prompt question
    let qIndex = Math.floor(Math.random() * questionBank.length);
    selectedQuestion = questionBank[qIndex];
    let prize = targetWedge.value;

    prizeAmount.textContent = prize;
    qText.textContent = selectedQuestion.q;

    optionsGrid.innerHTML = '';
    selectedQuestion.opts.forEach((opt, idx) => {
        let btn = document.createElement('button');
        btn.className = 'option-btn';
        btn.textContent = opt;
        btn.onclick = () => submitAnswer(idx, prize);
        optionsGrid.appendChild(btn);
    });

    questionModal.style.display = 'flex';
}

function submitAnswer(idx, prize) {
    questionModal.style.display = 'none';

    if (idx === selectedQuestion.ans) {
        // Correct
        currentScore += prize;
        updateScoreBoard();
        showResult("Chính Xác!", `Làm tốt lắm. Bạn đã nhận được ${prize} điểm.`, "success");
    } else {
        // Wrong
        showResult("Sai rồi!", `Đáng tiếc! Bạn không nhận được ${prize} điểm vì câu trả lời chưa đúng.`, "warning");
    }
}

function updateScoreBoard() {
    currentScoreEl.textContent = currentScore.toLocaleString();
}

function showResult(title, msg, type) {
    resultTitle.textContent = title;
    resultMessage.textContent = msg;

    if (type === 'success') {
        resultIcon.className = "result-icon success";
        resultIcon.innerHTML = '<i class="fa-solid fa-circle-check"></i>';
        resultTitle.style.color = "#4CAF50";
        nextBtn.onclick = () => {
            resultModal.style.display = 'none';
            resetButtons();
        };
    } else if (type === 'error') {
        resultIcon.className = "result-icon error";
        resultIcon.innerHTML = '<i class="fa-solid fa-circle-xmark"></i>';
        resultTitle.style.color = "#f44336";
        nextBtn.innerHTML = '<i class="fa-solid fa-rotate-right"></i> Chơi Lại';
        nextBtn.onclick = () => {
            resultModal.style.display = 'none';
            resetButtons();
        };
    } else {
        // warning (wrong answer)
        resultIcon.className = "result-icon warning";
        resultIcon.innerHTML = '<i class="fa-solid fa-triangle-exclamation"></i>';
        resultTitle.style.color = "#ff9800";
        nextBtn.onclick = () => {
            resultModal.style.display = 'none';
            resetButtons();
        };
    }

    resultModal.style.display = 'flex';
}

function resetButtons() {
    spinBtn.disabled = false;
    saveBtn.disabled = false;
}

// Save & Exit
saveBtn.addEventListener("click", () => {
    if (currentScore > 0 && currentUser) {
        currentUser.totalScore = (currentUser.totalScore || 0) + currentScore;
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
                    game: "Chiếc Nón Kỳ Diệu",
                    score: points
                });
                
                localStorage.setItem('eduUsersDB', JSON.stringify(usersDB));
            }
        }

        alert(`Bạn đã lưu thành công ${currentScore} điểm vào bộ nhớ!`);
    } else if (currentScore === 0) {
        alert("Bạn chưa kiếm được điểm nào trong ván này.");
    }
    window.location.href = 'index.html';
});
