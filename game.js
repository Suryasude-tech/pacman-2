// Game constants and setup
const CELL_SIZE = 20;
const ROWS = 31;
const COLS = 28;
const PAC_MAN_SIZE = CELL_SIZE - 2;
const GHOST_SIZE = CELL_SIZE - 2;
const DOT_SIZE = 4;

// Initialize canvas and context
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Game state
let score = 0;
let lives = 3;
let gameRunning = false;
let dots = [];

// Canvas setup
let canvas;
let ctx;

// Wait for the DOM to be fully loaded
window.onload = function() {
    console.log('Window loaded');
    
    // Get canvas element
    canvas = document.getElementById('gameCanvas');
    if (!canvas) {
        console.error('Canvas element not found');
        return;
    }
    console.log('Canvas found');

    // Get drawing context
    ctx = canvas.getContext('2d');
    if (!ctx) {
        console.error('Could not get canvas context');
        return;
    }
    console.log('Context created');

    // Set canvas size
    canvas.width = COLS * CELL_SIZE;
    canvas.height = ROWS * CELL_SIZE;
    console.log('Canvas size set:', canvas.width, canvas.height);

    // Initialize game
    console.log('Initializing game...');
    initializeDots();
    drawMaze();
    drawDots();
    drawPacMan();
    drawGhosts();

    // Show UI elements
    document.getElementById('gameStatus').style.display = 'block';
    document.getElementById('startButton').style.display = 'block';
    console.log('Game initialized');
};

// Pac-Man state
const pacMan = {
    x: CELL_SIZE * 14,
    y: CELL_SIZE * 23,
    direction: 0, // 0: right, 1: up, 2: left, 3: down
    speed: 2,
    mouthOpen: true,
    mouthAngle: 0.2
};

// Ghosts state
const ghosts = [
    {
        x: CELL_SIZE * 14,
        y: CELL_SIZE * 11,
        direction: 0,
        speed: 1.5,
        color: '#F00'  // Red ghost
    },
    {
        x: CELL_SIZE * 12,
        y: CELL_SIZE * 11,
        direction: 0,
        speed: 1.5,
        color: '#F8B'  // Pink ghost
    },
    {
        x: CELL_SIZE * 16,
        y: CELL_SIZE * 11,
        direction: 0,
        speed: 1.5,
        color: '#0FF'  // Cyan ghost
    }
];

// Maze layout (0: empty, 1: wall, 2: dot)
const maze = [
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
    [1,2,2,2,2,2,2,2,2,2,2,2,2,1,1,2,2,2,2,2,2,2,2,2,2,2,2,1],
    [1,2,1,1,1,1,2,1,1,1,1,1,2,1,1,2,1,1,1,1,1,2,1,1,1,1,2,1],
    [1,2,1,1,1,1,2,1,1,1,1,1,2,1,1,2,1,1,1,1,1,2,1,1,1,1,2,1],
    [1,2,1,1,1,1,2,1,1,1,1,1,2,1,1,2,1,1,1,1,1,2,1,1,1,1,2,1],
    [1,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,1],
    [1,2,1,1,1,1,2,1,1,2,1,1,1,1,1,1,1,1,2,1,1,2,1,1,1,1,2,1],
    [1,2,1,1,1,1,2,1,1,2,1,1,1,1,1,1,1,1,2,1,1,2,1,1,1,1,2,1],
    [1,2,2,2,2,2,2,1,1,2,2,2,2,1,1,2,2,2,2,1,1,2,2,2,2,2,2,1],
    [1,1,1,1,1,1,2,1,1,1,1,1,0,1,1,0,1,1,1,1,1,2,1,1,1,1,1,1],
    [1,1,1,1,1,1,2,1,1,1,1,1,0,1,1,0,1,1,1,1,1,2,1,1,1,1,1,1],
    [1,1,1,1,1,1,2,1,1,0,0,0,0,0,0,0,0,0,0,1,1,2,1,1,1,1,1,1],
    [1,1,1,1,1,1,2,1,1,0,1,1,1,0,0,1,1,1,0,1,1,2,1,1,1,1,1,1],
    [1,1,1,1,1,1,2,1,1,0,1,0,0,0,0,0,0,1,0,1,1,2,1,1,1,1,1,1],
    [0,0,0,0,0,0,2,0,0,0,1,0,0,0,0,0,0,1,0,0,0,2,0,0,0,0,0,0],
    [1,1,1,1,1,1,2,1,1,0,1,0,0,0,0,0,0,1,0,1,1,2,1,1,1,1,1,1],
    [1,1,1,1,1,1,2,1,1,0,1,1,1,1,1,1,1,1,0,1,1,2,1,1,1,1,1,1],
    [1,1,1,1,1,1,2,1,1,0,0,0,0,0,0,0,0,0,0,1,1,2,1,1,1,1,1,1],
    [1,1,1,1,1,1,2,1,1,0,1,1,1,1,1,1,1,1,0,1,1,2,1,1,1,1,1,1],
    [1,2,2,2,2,2,2,2,2,2,2,2,2,1,1,2,2,2,2,2,2,2,2,2,2,2,2,1],
    [1,2,1,1,1,1,2,1,1,1,1,1,2,1,1,2,1,1,1,1,1,2,1,1,1,1,2,1],
    [1,2,1,1,1,1,2,1,1,1,1,1,2,1,1,2,1,1,1,1,1,2,1,1,1,1,2,1],
    [1,2,2,2,1,1,2,2,2,2,2,2,2,0,0,2,2,2,2,2,2,2,1,1,2,2,2,1],
    [1,1,1,2,1,1,2,1,1,2,1,1,1,1,1,1,1,1,2,1,1,2,1,1,2,1,1,1],
    [1,1,1,2,1,1,2,1,1,2,1,1,1,1,1,1,1,1,2,1,1,2,1,1,2,1,1,1],
    [1,2,2,2,2,2,2,1,1,2,2,2,2,1,1,2,2,2,2,1,1,2,2,2,2,2,2,1],
    [1,2,1,1,1,1,1,1,1,1,1,1,2,1,1,2,1,1,1,1,1,1,1,1,1,1,2,1],
    [1,2,1,1,1,1,1,1,1,1,1,1,2,1,1,2,1,1,1,1,1,1,1,1,1,1,2,1],
    [1,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,2,1],
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]
];

// Initialize dots
function initializeDots() {
    dots = [];
    for (let row = 0; row < ROWS; row++) {
        for (let col = 0; col < COLS; col++) {
            if (maze[row][col] === 2) {
                dots.push({ x: col * CELL_SIZE + CELL_SIZE / 2, y: row * CELL_SIZE + CELL_SIZE / 2 });
            }
        }
    }
}

// Draw functions
function drawMaze() {
    // Clear the canvas with black background
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    console.log('Drawing maze...');
    
    // Draw walls
    ctx.fillStyle = '#00F';
    for (let row = 0; row < ROWS; row++) {
        for (let col = 0; col < COLS; col++) {
            if (maze[row][col] === 1) {
                ctx.fillRect(col * CELL_SIZE, row * CELL_SIZE, CELL_SIZE, CELL_SIZE);
            }
        }
    }

    // Draw border to verify canvas size
    ctx.strokeStyle = '#00F';
    ctx.lineWidth = 2;
    ctx.strokeRect(0, 0, canvas.width, canvas.height);
    console.log('Maze drawn');
}

function drawDots() {
    ctx.fillStyle = '#FFB';
    dots.forEach(dot => {
        ctx.beginPath();
        ctx.arc(dot.x, dot.y, DOT_SIZE / 2, 0, Math.PI * 2);
        ctx.fill();
    });
}

function drawPacMan() {
    ctx.fillStyle = '#FF0';
    ctx.beginPath();
    const mouthAngle = pacMan.mouthOpen ? pacMan.mouthAngle : 0;
    ctx.arc(pacMan.x + PAC_MAN_SIZE/2, pacMan.y + PAC_MAN_SIZE/2, PAC_MAN_SIZE/2, 
            (pacMan.direction * Math.PI/2) + mouthAngle,
            (pacMan.direction * Math.PI/2) + (2 * Math.PI - mouthAngle));
    ctx.lineTo(pacMan.x + PAC_MAN_SIZE/2, pacMan.y + PAC_MAN_SIZE/2);
    ctx.fill();
}

function drawGhost(ghost) {
    ctx.fillStyle = ghost.color;
    ctx.beginPath();
    ctx.arc(ghost.x + GHOST_SIZE/2, ghost.y + GHOST_SIZE/2 - 5, GHOST_SIZE/2, Math.PI, 0, false);
    ctx.lineTo(ghost.x + GHOST_SIZE, ghost.y + GHOST_SIZE/2 + 5);
    
    // Draw the wavy bottom
    const waveHeight = 4;
    for (let i = 0; i < 3; i++) {
        ctx.quadraticCurveTo(
            ghost.x + GHOST_SIZE * (1 - i/3), ghost.y + GHOST_SIZE/2 + 5 + waveHeight,
            ghost.x + GHOST_SIZE * (2/3 - i/3), ghost.y + GHOST_SIZE/2 + 5
        );
    }
    
    ctx.lineTo(ghost.x, ghost.y + GHOST_SIZE/2 - 5);
    ctx.fill();

    // Draw eyes
    ctx.fillStyle = '#FFF';
    ctx.beginPath();
    ctx.arc(ghost.x + 6, ghost.y + GHOST_SIZE/2 - 4, 2, 0, Math.PI * 2);
    ctx.arc(ghost.x + 14, ghost.y + GHOST_SIZE/2 - 4, 2, 0, Math.PI * 2);
    ctx.fill();
}

function drawGhosts() {
    ghosts.forEach(ghost => drawGhost(ghost));
}

// Game logic
function checkCollision(x, y) {
    const row = Math.floor(y / CELL_SIZE);
    const col = Math.floor(x / CELL_SIZE);
    return maze[row][col] === 1;
}

function movePacMan() {
    let newX = pacMan.x;
    let newY = pacMan.y;

    switch (pacMan.direction) {
        case 0: newX += pacMan.speed; break; // Right
        case 1: newY -= pacMan.speed; break; // Up
        case 2: newX -= pacMan.speed; break; // Left
        case 3: newY += pacMan.speed; break; // Down
    }

    if (!checkCollision(newX, newY)) {
        pacMan.x = newX;
        pacMan.y = newY;
    }

    // Check for dot collection
    dots = dots.filter(dot => {
        const distance = Math.hypot(
            (pacMan.x + PAC_MAN_SIZE/2) - dot.x,
            (pacMan.y + PAC_MAN_SIZE/2) - dot.y
        );
        if (distance < PAC_MAN_SIZE/2) {
            score += 10;
            document.getElementById('score').textContent = score;
            return false;
        }
        return true;
    });
}

function moveGhost(ghost) {
    // Simple ghost AI - move towards Pac-Man
    const dx = pacMan.x - ghost.x;
    const dy = pacMan.y - ghost.y;
    
    if (Math.abs(dx) > Math.abs(dy)) {
        ghost.x += Math.sign(dx) * ghost.speed;
        if (checkCollision(ghost.x, ghost.y)) {
            ghost.x -= Math.sign(dx) * ghost.speed;
            ghost.y += Math.sign(dy) * ghost.speed;
        }
    } else {
        ghost.y += Math.sign(dy) * ghost.speed;
        if (checkCollision(ghost.x, ghost.y)) {
            ghost.y -= Math.sign(dy) * ghost.speed;
            ghost.x += Math.sign(dx) * ghost.speed;
        }
    }
}

function moveGhosts() {
    ghosts.forEach(ghost => moveGhost(ghost));
}

function checkGhostCollision() {
    for (const ghost of ghosts) {
        const distance = Math.hypot(
            (pacMan.x + PAC_MAN_SIZE/2) - (ghost.x + GHOST_SIZE/2),
            (pacMan.y + PAC_MAN_SIZE/2) - (ghost.y + GHOST_SIZE/2)
        );
        
        if (distance < (PAC_MAN_SIZE/2 + GHOST_SIZE/2)) {
            lives--;
            document.getElementById('lives').textContent = lives;
            
            if (lives <= 0) {
                gameOver();
            } else {
                resetPositions();
            }
            break;
        }
    }
}

function resetPositions() {
    pacMan.x = CELL_SIZE * 14;
    pacMan.y = CELL_SIZE * 23;
    
    // Reset ghosts to their starting positions
    ghosts[0].x = CELL_SIZE * 14;
    ghosts[0].y = CELL_SIZE * 11;
    ghosts[1].x = CELL_SIZE * 12;
    ghosts[1].y = CELL_SIZE * 11;
    ghosts[2].x = CELL_SIZE * 16;
    ghosts[2].y = CELL_SIZE * 11;
}

function gameOver() {
    gameRunning = false;
    const gameStatus = document.getElementById('gameStatus');
    gameStatus.textContent = 'GAME OVER';
    gameStatus.style.display = 'block';
}

function checkWin() {
    if (dots.length === 0) {
        gameRunning = false;
        const gameStatus = document.getElementById('gameStatus');
        gameStatus.textContent = 'YOU WIN!';
        gameStatus.style.display = 'block';
    }
}

function gameLoop() {
    if (!gameRunning) return;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Update game state
    movePacMan();
    moveGhosts();
    checkGhostCollision();
    checkWin();

    // Draw everything
    drawMaze();
    drawDots();
    drawPacMan();
    drawGhosts();

    // Animate Pac-Man's mouth
    pacMan.mouthOpen = !pacMan.mouthOpen;

    requestAnimationFrame(gameLoop);
}

// Event listeners
document.addEventListener('keydown', (e) => {
    if (!gameRunning) return;

    switch (e.key) {
        case 'ArrowRight': pacMan.direction = 0; break;
        case 'ArrowUp': pacMan.direction = 1; break;
        case 'ArrowLeft': pacMan.direction = 2; break;
        case 'ArrowDown': pacMan.direction = 3; break;
    }
});

document.getElementById('startButton').addEventListener('click', () => {
    if (!gameRunning) {
        gameRunning = true;
        document.getElementById('gameStatus').style.display = 'none';
        document.getElementById('startButton').style.display = 'none';
        initializeDots();
        resetPositions();
        gameLoop();
    }
});

// Game is initialized in the DOMContentLoaded event listener