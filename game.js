const GRID_SIZE = 20;
const TILE_COUNT = 20; // 400 / 20
const STEP_MS = 110;
const HIGHSCORE_KEY = "snake-highscore";

const canvas = document.getElementById("board");
const ctx = canvas.getContext("2d");
const scoreEl = document.getElementById("score");
const highscoreEl = document.getElementById("highscore");
const overlay = document.getElementById("overlay");
const overlayText = document.getElementById("overlay-text");

let snake, direction, nextDirection, food, score, gameOver, running, paused, timer;

function loadHighscore() {
  return Number(localStorage.getItem(HIGHSCORE_KEY)) || 0;
}

function saveHighscore(value) {
  localStorage.setItem(HIGHSCORE_KEY, String(value));
}

function randomFood() {
  let pos;
  do {
    pos = {
      x: Math.floor(Math.random() * TILE_COUNT),
      y: Math.floor(Math.random() * TILE_COUNT),
    };
  } while (snake.some((s) => s.x === pos.x && s.y === pos.y));
  return pos;
}

function resetGame() {
  snake = [
    { x: 9, y: 10 },
    { x: 8, y: 10 },
    { x: 7, y: 10 },
  ];
  direction = { x: 1, y: 0 };
  nextDirection = direction;
  food = randomFood();
  score = 0;
  gameOver = false;
  running = false;
  paused = false;
  scoreEl.textContent = "0";
  highscoreEl.textContent = String(loadHighscore());
  draw();
  showOverlay("Drücke eine Pfeiltaste, um zu starten");
}

function showOverlay(text) {
  overlayText.textContent = text;
  overlay.classList.remove("hidden");
}

function hideOverlay() {
  overlay.classList.add("hidden");
}

function step() {
  if (paused || gameOver) return;

  direction = nextDirection;
  const head = {
    x: snake[0].x + direction.x,
    y: snake[0].y + direction.y,
  };

  const hitsWall =
    head.x < 0 || head.x >= TILE_COUNT || head.y < 0 || head.y >= TILE_COUNT;
  const hitsSelf = snake.some((s) => s.x === head.x && s.y === head.y);

  if (hitsWall || hitsSelf) {
    endGame();
    return;
  }

  snake.unshift(head);

  if (head.x === food.x && head.y === food.y) {
    score += 10;
    scoreEl.textContent = String(score);
    food = randomFood();
  } else {
    snake.pop();
  }

  draw();
}

function endGame() {
  gameOver = true;
  running = false;
  clearInterval(timer);
  const highscore = loadHighscore();
  if (score > highscore) {
    saveHighscore(score);
    highscoreEl.textContent = String(score);
  }
  showOverlay(`Game Over — Score: ${score}. Leertaste zum Neustart`);
}

function draw() {
  ctx.fillStyle = "#222";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = "#ff5252";
  ctx.fillRect(
    food.x * GRID_SIZE + 1,
    food.y * GRID_SIZE + 1,
    GRID_SIZE - 2,
    GRID_SIZE - 2
  );

  snake.forEach((segment, i) => {
    ctx.fillStyle = i === 0 ? "#3ddc84" : "#2ea86b";
    ctx.fillRect(
      segment.x * GRID_SIZE + 1,
      segment.y * GRID_SIZE + 1,
      GRID_SIZE - 2,
      GRID_SIZE - 2
    );
  });
}

function startLoop() {
  clearInterval(timer);
  timer = setInterval(step, STEP_MS);
}

function setDirection(x, y) {
  // Prevent reversing directly into the snake's own body.
  if (snake.length > 1 && direction.x === -x && direction.y === -y) return;
  nextDirection = { x, y };
}

const KEY_MAP = {
  ArrowUp: [0, -1],
  ArrowDown: [0, 1],
  ArrowLeft: [-1, 0],
  ArrowRight: [1, 0],
  w: [0, -1],
  s: [0, 1],
  a: [-1, 0],
  d: [1, 0],
};

document.addEventListener("keydown", (e) => {
  if (e.key === " ") {
    e.preventDefault();
    if (gameOver) {
      resetGame();
      return;
    }
    if (!running) {
      running = true;
      hideOverlay();
      startLoop();
      return;
    }
    paused = !paused;
    showOverlayIfPaused();
    return;
  }

  const dir = KEY_MAP[e.key];
  if (!dir) return;
  e.preventDefault();

  if (gameOver) {
    resetGame();
  }

  if (!running) {
    running = true;
    paused = false;
    hideOverlay();
    startLoop();
  } else if (paused) {
    paused = false;
    hideOverlay();
  }

  setDirection(dir[0], dir[1]);
});

function showOverlayIfPaused() {
  if (paused) {
    showOverlay("Pausiert — Leertaste zum Weiterspielen");
  } else {
    hideOverlay();
  }
}

resetGame();
