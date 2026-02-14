/* ================= BOOT SEQUENCE ================= */
window.onload = function () {
    const bootScreen = document.getElementById('bootScreen');
    const memCheck = document.getElementById('mem-check');
    const bootLines = document.getElementById('boot-lines');
    const bootCursor = document.getElementById('boot-cursor');

    let mem = 0;
    // Simulate memory check
    const memInterval = setInterval(() => {
        mem += 1024;
        memCheck.innerText = `Memory Test: ${mem}K OK`;

        if (mem >= 32768) {
            clearInterval(memInterval);
            setTimeout(() => {
                bootLines.innerHTML += "<div>Detecting Primary Master ... QUANTUM FIREBALL</div>";
                setTimeout(() => {
                    bootLines.innerHTML += "<div>Detecting Primary Slave ... CD-ROM DRIVE</div>";
                    bootCursor.style.display = 'block';

                    // Blinking cursor effect
                    let v = true;
                    setInterval(() => {
                        bootCursor.innerText = v ? "Starting RetroOS..._" : "Starting RetroOS... ";
                        v = !v;
                    }, 500);

                    // Finish boot and start system
                    setTimeout(() => {
                        bootScreen.style.display = 'none';
                        initSystem();
                    }, 1500);
                }, 500);
            }, 500);
        }
    }, 20);
};

/* ================= SYSTEM INITIALIZATION ================= */
function initSystem() {
    initPaint();
    initMinesweeper();
    openWindow('win-about'); // Auto-open 'About Me'
}

/* ================= CLOCK ================= */
function updateClock() {
    const now = new Date();
    let hours = now.getHours();
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12;
    hours = hours ? hours : 12;
    document.getElementById('clock').innerText = `${hours}:${minutes} ${ampm}`;
}
setInterval(updateClock, 1000);
updateClock();

/* ================= WINDOW MANAGEMENT ================= */
let highestZ = 100;
let openWindows = [];

function openWindow(id) {
    const win = document.getElementById(id);
    win.style.display = 'flex';

    // Add to taskbar if new
    if (!openWindows.includes(id)) {
        openWindows.push(id);
        renderTaskbar();
    }
    bringToFront(id);
}

function minimizeWindow(id) {
    document.getElementById(id).style.display = 'none';
    renderTaskbar(); // Refresh active states
}

function closeWindow(id) {
    document.getElementById(id).style.display = 'none';
    openWindows = openWindows.filter(w => w !== id); // Remove from list
    renderTaskbar();
}

function toggleWindowFromTaskbar(id) {
    const win = document.getElementById(id);
    // If hidden, show it
    if (win.style.display === 'none') {
        win.style.display = 'flex';
        bringToFront(id);
    } else {
        // If it's already top, minimize. Else, bring to front.
        if (parseInt(win.style.zIndex) === highestZ) {
            minimizeWindow(id);
        } else {
            bringToFront(id);
        }
    }
}

function bringToFront(id) {
    const win = document.getElementById(id);
    highestZ++;
    win.style.zIndex = highestZ;

    // Visual feedback: inactive windows have gray title bars
    document.querySelectorAll('.window').forEach(w => w.classList.add('inactive'));
    win.classList.remove('inactive');

    renderTaskbar();
}

function renderTaskbar() {
    const container = document.getElementById('taskbarItems');
    container.innerHTML = '';

    openWindows.forEach(id => {
        const win = document.getElementById(id);
        const title = win.dataset.title;
        const icon = win.dataset.icon;

        // Determine if this window is currently "Active"
        const isActive = (win.style.display !== 'none') && (parseInt(win.style.zIndex) === highestZ);

        const btn = document.createElement('div');
        btn.className = `task-item ${isActive ? 'active' : ''}`;
        btn.onclick = () => toggleWindowFromTaskbar(id);
        btn.innerHTML = `<span>${icon}</span> <span>${title}</span>`;

        container.appendChild(btn);
    });
}

/* ================= DRAGGING LOGIC ================= */
let isDragging = false;
let dragOffsetX = 0;
let dragOffsetY = 0;
let currentDragWindow = null;

function startDrag(e, id) {
    isDragging = true;
    currentDragWindow = document.getElementById(id);
    bringToFront(id);

    const rect = currentDragWindow.getBoundingClientRect();
    dragOffsetX = e.clientX - rect.left;
    dragOffsetY = e.clientY - rect.top;

    document.addEventListener('mousemove', onDrag);
    document.addEventListener('mouseup', stopDrag);
}

function onDrag(e) {
    if (!isDragging || !currentDragWindow) return;
    e.preventDefault();
    const x = e.clientX - dragOffsetX;
    const y = e.clientY - dragOffsetY;
    currentDragWindow.style.left = `${x}px`;
    currentDragWindow.style.top = `${y}px`;
}

function stopDrag() {
    isDragging = false;
    currentDragWindow = null;
    document.removeEventListener('mousemove', onDrag);
    document.removeEventListener('mouseup', stopDrag);
}

/* ================= DESKTOP & MENUS ================= */
function selectIcon(element) {
    document.querySelectorAll('.icon').forEach(icon => icon.classList.remove('selected'));
    element.classList.add('selected');
}

// Clicking empty space deselects items
document.getElementById('desktop').addEventListener('click', function (e) {
    if (e.target === this) {
        document.querySelectorAll('.icon').forEach(icon => icon.classList.remove('selected'));
        document.getElementById('startMenu').classList.remove('show');
        document.getElementById('startBtn').classList.remove('open');
    }
});

function toggleStart() {
    const menu = document.getElementById('startMenu');
    const btn = document.getElementById('startBtn');
    menu.classList.toggle('show');
    btn.classList.toggle('open');
}

// Background Changer Logic
function changeBg(type) {
    const body = document.getElementById('mainBody');
    body.className = '';
    body.style.background = ''; // Clear any inline colors

    if (type === 'teal') body.style.backgroundColor = '#008080';
    else if (type === 'black') body.style.backgroundColor = '#000000';
    else if (type === 'pattern') body.classList.add('bg-dither');
    else if (type === 'animated') body.classList.add('bg-animated');
}

/* ================= MINESWEEPER LOGIC ================= */
const MINE_ROWS = 9;
const MINE_COLS = 9;
const TOTAL_MINES = 10;
let board = [];
let gameOver = false;
let flags = 0;

function initMinesweeper() {
    const grid = document.getElementById('mine-grid');
    grid.innerHTML = '';
    board = [];
    gameOver = false;
    flags = 0;

    document.getElementById('mine-face').innerText = '😊';
    document.getElementById('mine-count').innerText = '010';

    // Init cells
    for (let r = 0; r < MINE_ROWS; r++) {
        let row = [];
        for (let c = 0; c < MINE_COLS; c++) {
            const cell = document.createElement('div');
            cell.className = 'mine-cell';
            cell.onclick = () => clickCell(r, c);
            cell.oncontextmenu = (e) => { e.preventDefault(); flagCell(r, c); };
            grid.appendChild(cell);
            row.push({ isMine: false, revealed: false, flagged: false, count: 0, element: cell });
        }
        board.push(row);
    }

    // Place Mines
    let minesPlaced = 0;
    while (minesPlaced < TOTAL_MINES) {
        let r = Math.floor(Math.random() * MINE_ROWS);
        let c = Math.floor(Math.random() * MINE_COLS);
        if (!board[r][c].isMine) {
            board[r][c].isMine = true;
            minesPlaced++;
        }
    }

    // Calculate Numbers
    for (let r = 0; r < MINE_ROWS; r++) {
        for (let c = 0; c < MINE_COLS; c++) {
            if (board[r][c].isMine) continue;
            let count = 0;
            for (let i = -1; i <= 1; i++) {
                for (let j = -1; j <= 1; j++) {
                    if (r + i >= 0 && r + i < MINE_ROWS && c + j >= 0 && c + j < MINE_COLS && board[r + i][c + j].isMine) {
                        count++;
                    }
                }
            }
            board[r][c].count = count;
        }
    }
}

function resetMinesweeper() {
    initMinesweeper();
}

function clickCell(r, c) {
    if (gameOver || board[r][c].revealed || board[r][c].flagged) return;

    const cell = board[r][c];
    cell.revealed = true;
    cell.element.classList.add('revealed');

    if (cell.isMine) {
        cell.element.classList.add('mine');
        cell.element.innerText = '💣';
        document.getElementById('mine-face').innerText = '😵';
        gameOver = true;
        revealAll();
    } else {
        if (cell.count > 0) {
            cell.element.innerText = cell.count;
            cell.element.classList.add(`c${cell.count}`);
        } else {
            // Flood Fill
            for (let i = -1; i <= 1; i++) {
                for (let j = -1; j <= 1; j++) {
                    if (r + i >= 0 && r + i < MINE_ROWS && c + j >= 0 && c + j < MINE_COLS) {
                        clickCell(r + i, c + j);
                    }
                }
            }
        }
    }
    checkWin();
}

function flagCell(r, c) {
    if (gameOver || board[r][c].revealed) return;
    const cell = board[r][c];

    if (cell.flagged) {
        cell.flagged = false;
        cell.element.innerText = '';
        flags--;
    } else {
        if (flags < TOTAL_MINES) {
            cell.flagged = true;
            cell.element.innerText = '🚩';
            flags++;
        }
    }
    document.getElementById('mine-count').innerText = String(TOTAL_MINES - flags).padStart(3, '0');
}

function revealAll() {
    for (let r = 0; r < MINE_ROWS; r++) {
        for (let c = 0; c < MINE_COLS; c++) {
            if (board[r][c].isMine) {
                board[r][c].element.classList.add('revealed', 'mine');
                board[r][c].element.innerText = '💣';
            }
        }
    }
}

function checkWin() {
    let revealedCount = 0;
    for (let r = 0; r < MINE_ROWS; r++) {
        for (let c = 0; c < MINE_COLS; c++) {
            if (board[r][c].revealed) revealedCount++;
        }
    }
    if (revealedCount === (MINE_ROWS * MINE_COLS - TOTAL_MINES)) {
        gameOver = true;
        document.getElementById('mine-face').innerText = '😎';
        alert("YOU WIN!");
    }
}

/* ================= PAINT APP LOGIC ================= */
let canvas, ctx, painting = false, paintColor = "black";

function initPaint() {
    canvas = document.getElementById("paintCanvas");
    ctx = canvas.getContext("2d");

    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    canvas.addEventListener("mousedown", startPosition);
    canvas.addEventListener("mouseup", finishedPosition);
    canvas.addEventListener("mousemove", draw);

    // Touch support for mobile
    canvas.addEventListener("touchstart", (e) => {
        const touch = e.touches[0];
        const mouseEvent = new MouseEvent("mousedown", { clientX: touch.clientX, clientY: touch.clientY });
        canvas.dispatchEvent(mouseEvent);
    });
    canvas.addEventListener("touchend", () => {
        const mouseEvent = new MouseEvent("mouseup", {});
        canvas.dispatchEvent(mouseEvent);
    });
    canvas.addEventListener("touchmove", (e) => {
        const touch = e.touches[0];
        const mouseEvent = new MouseEvent("mousemove", { clientX: touch.clientX, clientY: touch.clientY });
        canvas.dispatchEvent(mouseEvent);
    });
}

function startPosition(e) { painting = true; draw(e); }
function finishedPosition() { painting = false; ctx.beginPath(); }

function draw(e) {
    if (!painting) return;
    e.preventDefault();
    const rect = canvas.getBoundingClientRect();

    ctx.lineWidth = 3;
    ctx.lineCap = "square";
    ctx.strokeStyle = paintColor;

    ctx.lineTo(e.clientX - rect.left, e.clientY - rect.top);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(e.clientX - rect.left, e.clientY - rect.top);
}

function setColor(color, btn) {
    paintColor = color;
    document.querySelectorAll('.color-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
}

function clearCanvas() {
    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

}
