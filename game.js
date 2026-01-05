// ==========================
// Referências DOM
// ==========================
const board = document.getElementById("board");
const newGameBtn = document.getElementById("newGame");
const timerEl = document.getElementById("timer");
const modal = document.getElementById("winModal");
const finalTimeEl = document.getElementById("finalTime");
const playAgainBtn = document.getElementById("playAgain");
const winSound = document.getElementById("winSound");

let deferredPrompt = null; // Para PWA install prompt

// ==========================
// Configurações
// ==========================
const size = 4;
let tiles = [];
let timer = null;
let seconds = 0;
let started = false;
let isMoving = false; // 🔒 trava lógica para evitar múltiplos toques
const tileElements = new Map();

// ==========================
// Eventos
// ==========================
newGameBtn.addEventListener("click", startGame);

if (playAgainBtn) {
  playAgainBtn.addEventListener("click", () => {
    modal.classList.add("hidden");
    startGame();
  });
}

// ==========================
// Detectar evento beforeinstallprompt (Android)
// ==========================
window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  deferredPrompt = e;

  const installBtn = document.createElement("button");
  installBtn.textContent = "Instalar App";
  installBtn.id = "installBtn";
  installBtn.style.marginLeft = "10px";
  installBtn.style.padding = "6px 12px";
  installBtn.style.background = "#fff";
  installBtn.style.color = "#0b2a3a";
  installBtn.style.border = "none";
  installBtn.style.borderRadius = "4px";
  installBtn.style.cursor = "pointer";

  document.getElementById("info").appendChild(installBtn);

  installBtn.addEventListener("click", async () => {
    installBtn.remove();
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    deferredPrompt = null;
    console.log("Install result:", outcome);
  });
});

// ==========================
// Inicialização
// ==========================
startGame();

// ==========================
// Funções do jogo
// ==========================
function startGame() {
  stopTimer();
  seconds = 0;
  updateTimer();
  started = false;
  isMoving = false;

  board.innerHTML = "";
  tileElements.clear();

  tiles = solvedBoard();
  shuffleSolvable(300);
  renderBoard();
}

function solvedBoard() {
  const arr = [];
  for (let i = 1; i <= 15; i++) arr.push(i);
  arr.push(null);
  return arr;
}

function renderBoard() {
  tiles.forEach((value, index) => {
    if (value === null) return;

    let tile = tileElements.get(value);
    if (!tile) {
      tile = document.createElement("div");
      tile.className = "tile";
      tile.textContent = value;

      // ✅ EVENTO CORRETO PARA MOBILE + DESKTOP
      tile.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        moveTile(index);
      });

      board.appendChild(tile);
      tileElements.set(value, tile);
    }

    const x = index % size;
    const y = Math.floor(index / size);
    tile.style.transform = `translate(${x * 100}%, ${y * 100}%)`;
  });
}

function moveTile(index) {
  if (isMoving) return;
  isMoving = true;

  const emptyIndex = tiles.indexOf(null);
  if (!isAdjacent(index, emptyIndex)) {
    isMoving = false;
    return;
  }

  if (!started) {
    started = true;
    startTimer();
  }

  [tiles[index], tiles[emptyIndex]] = [tiles[emptyIndex], tiles[index]];
  renderBoard();

  if (checkWin()) {
    stopTimer();
    finalTimeEl.textContent = timerEl.textContent;
    modal.classList.remove("hidden");

    if (winSound) {
      winSound.currentTime = 0;
      winSound.play().catch(() => {});
    }
  }

  // 🔓 libera após repaint (evita travamento)
  setTimeout(() => {
    isMoving = false;
  }, 100);
}

function isAdjacent(i1, i2) {
  const x1 = i1 % size;
  const y1 = Math.floor(i1 / size);
  const x2 = i2 % size;
  const y2 = Math.floor(i2 / size);
  return Math.abs(x1 - x2) + Math.abs(y1 - y2) === 1;
}

function checkWin() {
  for (let i = 0; i < 15; i++) {
    if (tiles[i] !== i + 1) return false;
  }
  return tiles[15] === null;
}

function shuffleSolvable(moves) {
  for (let i = 0; i < moves; i++) {
    const emptyIndex = tiles.indexOf(null);
    const neighbors = getNeighbors(emptyIndex);
    const move = neighbors[Math.floor(Math.random() * neighbors.length)];
    [tiles[emptyIndex], tiles[move]] = [tiles[move], tiles[emptyIndex]];
  }
}

function getNeighbors(index) {
  const neighbors = [];
  const x = index % size;
  const y = Math.floor(index / size);
  if (x > 0) neighbors.push(index - 1);
  if (x < size - 1) neighbors.push(index + 1);
  if (y > 0) neighbors.push(index - size);
  if (y < size - 1) neighbors.push(index + size);
  return neighbors;
}

// ==========================
// Cronômetro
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
  const min = String(Math.floor(seconds / 60)).padStart(2, "0");
  const sec = String(seconds % 60).padStart(2, "0");
  timerEl.textContent = `${min}:${sec}`;
}

// ==========================
// Libera áudio em mobile
// ==========================
function unlockAudio() {
  const moveSound = document.getElementById("moveSound");
  [moveSound, winSound].forEach((sound) => {
    if (!sound) return;
    sound.muted = false;
    sound.volume = 0.6;
    sound.play()
      .then(() => {
        sound.pause();
        sound.currentTime = 0;
      })
      .catch(() => {});
  });
}

document.body.addEventListener("pointerdown", unlockAudio, { once: true });
