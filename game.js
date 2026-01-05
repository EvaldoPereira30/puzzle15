// ==========================
// Referências DOM
// ==========================
const board = document.getElementById("board");
const newGameBtn = document.getElementById("newGame");
const timerEl = document.getElementById("timer");
const modal = document.getElementById("winModal");
const finalTimeEl = document.getElementById("finalTime");
const playAgainBtn = document.getElementById("playAgain");
const moveSound = document.getElementById("moveSound");
const winSound = document.getElementById("winSound");

// ==========================
// Configurações
// ==========================
const size = 4;

// ==========================
// Estado
// ==========================
let tiles = [];
let timer = null;
let seconds = 0;
let started = false;
const tileElements = new Map();

// ==========================
// Eventos
// ==========================
newGameBtn.addEventListener("click", startGame);
playAgainBtn?.addEventListener("click", () => {
  modal.classList.add("hidden");
  startGame();
});

// ==========================
// Inicialização
// ==========================
startGame();

// ==========================
// Jogo
// ==========================
function startGame() {
  stopTimer();
  seconds = 0;
  updateTimer();
  started = false;

  board.innerHTML = "";
  tileElements.clear();

  tiles = solvedBoard();
  shuffleSolvable(300);
  renderBoard();
}

function solvedBoard() {
  return [...Array(15).keys()].map(i => i + 1).concat(null);
}

// ==========================
// Renderização
// ==========================
function renderBoard() {
  tiles.forEach((value, index) => {
    if (value === null) return;

    let tile = tileElements.get(value);

    if (!tile) {
      tile = document.createElement("div");
      tile.className = "tile";
      tile.textContent = value;
      tile.dataset.value = value;

      tile.addEventListener("click", () => {
        const currentIndex = tiles.indexOf(value);
        moveTile(currentIndex);
      });

      board.appendChild(tile);
      tileElements.set(value, tile);
    }

    const x = index % size;
    const y = Math.floor(index / size);
    tile.style.transform = `translate(${x * 100}%, ${y * 100}%)`;
  });
}

// ==========================
// Movimento
// ==========================
function moveTile(index) {
  const emptyIndex = tiles.indexOf(null);
  if (!isAdjacent(index, emptyIndex)) return;

  if (!started) {
    started = true;
    startTimer();
  }

  [tiles[index], tiles[emptyIndex]] = [tiles[emptyIndex], tiles[index]];

  if (moveSound) {
    moveSound.currentTime = 0;
    moveSound.play().catch(() => {});
  }

  renderBoard();

  if (checkWin()) {
    stopTimer();
    finalTimeEl.textContent = timerEl.textContent;
    modal.classList.remove("hidden");
    winSound?.play().catch(() => {});
  }
}

function isAdjacent(i1, i2) {
  const x1 = i1 % size;
  const y1 = Math.floor(i1 / size);
  const x2 = i2 % size;
  const y2 = Math.floor(i2 / size);
  return Math.abs(x1 - x2) + Math.abs(y1 - y2) === 1;
}

function checkWin() {
  return tiles.slice(0, 15).every((v, i) => v === i + 1);
}

// ==========================
// Embaralhamento
// ==========================
function shuffleSolvable(moves) {
  for (let i = 0; i < moves; i++) {
    const empty = tiles.indexOf(null);
    const neighbors = getNeighbors(empty);
    const move = neighbors[Math.floor(Math.random() * neighbors.length)];
    [tiles[empty], tiles[move]] = [tiles[move], tiles[empty]];
  }
}

function getNeighbors(i) {
  const n = [];
  const x = i % size;
  const y = Math.floor(i / size);
  if (x > 0) n.push(i - 1);
  if (x < size - 1) n.push(i + 1);
  if (y > 0) n.push(i - size);
  if (y < size - 1) n.push(i + size);
  return n;
}

// ==========================
// Timer
// ==========================
function startTimer() {
  if (timer) return;
  timer = setInterval(() => {
    seconds++;
    updateTimer();
  }, 1000);
}

function stopTimer() {
  clearInterval(timer);
  timer = null;
}

function updateTimer() {
  timerEl.textContent =
    `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
}
