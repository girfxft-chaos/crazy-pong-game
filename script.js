// Canvas setup
const canvas = document.getElementById('pongCanvas');
const ctx = canvas.getContext('2d');

// Game objects
const paddle = {
    width: 10,
    height: 80,
    speed: 6,
    x: 10,
    y: canvas.height / 2 - 40
};

const computerPaddle = {
    width: 10,
    height: 80,
    speed: 4,
    x: canvas.width - 20,
    y: canvas.height / 2 - 40
};

const ball = {
    x: canvas.width / 2,
    y: canvas.height / 2,
    radius: 7,
    speedX: 5,
    speedY: 5,
    maxSpeed: 8
};

const game = {
    playerScore: 0,
    computerScore: 0,
    isRunning: false,
    winScore: 5
};

// Input handling
const keys = {};
let mouseY = canvas.height / 2;

// Keyboard events
window.addEventListener('keydown', (e) => {
    keys[e.key] = true;

    if (e.key === ' ') {
        e.preventDefault();
        if (!game.isRunning) {
            startGame();
        }
    }
});

window.addEventListener('keyup', (e) => {
    keys[e.key] = false;
});

// Mouse tracking
document.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    mouseY = e.clientY - rect.top;
});

// Game functions
function startGame() {
    game.isRunning = true;
    updateGameStatus('');
    ball.speedX = (Math.random() > 0.5 ? 1 : -1) * 5;
    ball.speedY = (Math.random() - 0.5) * 5;
}

function updateGameStatus(message) {
    document.getElementById('gameStatus').textContent = message;
}

function updateScore() {
    document.getElementById('playerScore').textContent = game.playerScore;
    document.getElementById('computerScore').textContent = game.computerScore;
}

function resetBall() {
    ball.x = canvas.width / 2;
    ball.y = canvas.height / 2;
    ball.speedX = (Math.random() > 0.5 ? 1 : -1) * 5;
    ball.speedY = (Math.random() - 0.5) * 5;
}

function handlePlayerInput() {
    // Arrow keys
    if (keys['ArrowUp'] && paddle.y > 0) {
        paddle.y -= paddle.speed;
    }
    if (keys['ArrowDown'] && paddle.y < canvas.height - paddle.height) {
        paddle.y += paddle.speed;
    }

    // Mouse control (optional, in addition to arrow keys)
    if (mouseY > 0 && mouseY < canvas.height) {
        const targetY = mouseY - paddle.height / 2;
        if (Math.abs(targetY - paddle.y) > 2) {
            if (targetY < paddle.y && paddle.y > 0) {
                paddle.y = Math.max(0, paddle.y - paddle.speed);
            } else if (targetY > paddle.y && paddle.y < canvas.height - paddle.height) {
                paddle.y = Math.min(canvas.height - paddle.height, paddle.y + paddle.speed);
            }
        }
    }
}

function handleComputerAI() {
    const computerCenter = computerPaddle.y + computerPaddle.height / 2;
    const difficulty = 0.6; // Adjust this value (0-1) for harder/easier AI

    // AI tracks the ball with some imperfection
    if (computerCenter < ball.y - 35) {
        if (Math.random() < difficulty && computerPaddle.y < canvas.height - computerPaddle.height) {
            computerPaddle.y += computerPaddle.speed;
        }
    } else if (computerCenter > ball.y + 35) {
        if (Math.random() < difficulty && computerPaddle.y > 0) {
            computerPaddle.y -= computerPaddle.speed;
        }
    }

    // Keep paddle in bounds
    computerPaddle.y = Math.max(0, Math.min(canvas.height - computerPaddle.height, computerPaddle.y));
}

function updateBall() {
    ball.x += ball.speedX;
    ball.y += ball.speedY;

    // Top and bottom collision
    if (ball.y - ball.radius <= 0 || ball.y + ball.radius >= canvas.height) {
        ball.speedY = -ball.speedY;
        ball.y = Math.max(ball.radius, Math.min(canvas.height - ball.radius, ball.y));
    }

    // Left paddle collision
    if (
        ball.x - ball.radius <= paddle.x + paddle.width &&
        ball.y >= paddle.y &&
        ball.y <= paddle.y + paddle.height &&
        ball.speedX < 0
    ) {
        ball.speedX = -ball.speedX;
        ball.x = paddle.x + paddle.width + ball.radius;

        // Add spin based on paddle contact point
        const hitPos = (ball.y - paddle.y) / paddle.height - 0.5;
        ball.speedY += hitPos * 3;
        ball.speedY = Math.max(-ball.maxSpeed, Math.min(ball.maxSpeed, ball.speedY));
    }

    // Right paddle collision
    if (
        ball.x + ball.radius >= computerPaddle.x &&
        ball.y >= computerPaddle.y &&
        ball.y <= computerPaddle.y + computerPaddle.height &&
        ball.speedX > 0
    ) {
        ball.speedX = -ball.speedX;
        ball.x = computerPaddle.x - ball.radius;

        // Add spin based on paddle contact point
        const hitPos = (ball.y - computerPaddle.y) / computerPaddle.height - 0.5;
        ball.speedY += hitPos * 3;
        ball.speedY = Math.max(-ball.maxSpeed, Math.min(ball.maxSpeed, ball.speedY));
    }

    // Score points
    if (ball.x < 0) {
        game.computerScore++;
        updateScore();
        if (game.computerScore >= game.winScore) {
            endGame('Computer Wins!');
        } else {
            resetBall();
        }
    }

    if (ball.x > canvas.width) {
        game.playerScore++;
        updateScore();
        if (game.playerScore >= game.winScore) {
            endGame('You Win!');
        } else {
            resetBall();
        }
    }
}

function endGame(winner) {
    game.isRunning = false;
    updateGameStatus(`${winner} - Press SPACE to Play Again`);
    game.playerScore = 0;
    game.computerScore = 0;
    updateScore();
    resetBall();
}

function draw() {
    // Clear canvas
    ctx.fillStyle = '#1a1a1a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw center line (dashed)
    ctx.strokeStyle = '#00ff00';
    ctx.setLineDash([10, 10]);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(canvas.width / 2, 0);
    ctx.lineTo(canvas.width / 2, canvas.height);
    ctx.stroke();
    ctx.setLineDash([]);

    // Draw paddles
    ctx.fillStyle = '#00ff00';
    ctx.shadowColor = 'rgba(0, 255, 0, 0.5)';
    ctx.shadowBlur = 10;
    ctx.fillRect(paddle.x, paddle.y, paddle.width, paddle.height);
    ctx.fillRect(computerPaddle.x, computerPaddle.y, computerPaddle.width, computerPaddle.height);
    ctx.shadowBlur = 0;

    // Draw ball
    ctx.fillStyle = '#ff0000';
    ctx.shadowColor = 'rgba(255, 0, 0, 0.8)';
    ctx.shadowBlur = 15;
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
}

function gameLoop() {
    if (game.isRunning) {
        handlePlayerInput();
        handleComputerAI();
        updateBall();
    }

    draw();
    requestAnimationFrame(gameLoop);
}

// Initialize and start
updateScore();
updateGameStatus('Press SPACE to Start');
gameLoop();
