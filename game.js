const EMOJIS = ["🍎","🍊","🍋","🍇","🍓","🍉","🍑","🥝"];

let state = {
  cards: [],
  flipped: [],
  matched: 0,
  scores: [0, 0],
  currentPlayer: 0,
  locked: false,
};

function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function init() {
  const pairs = [...EMOJIS, ...EMOJIS];
  state = {
    cards: shuffle(pairs),
    flipped: [],
    matched: 0,
    scores: [0, 0],
    currentPlayer: 0,
    locked: false,
  };
  renderBoard();
  updateUI();
  document.getElementById("result-overlay").classList.add("hidden");
}

function renderBoard() {
  const board = document.getElementById("board");
  board.innerHTML = "";
  state.cards.forEach((emoji, idx) => {
    const card = document.createElement("div");
    card.className = "card";
    card.dataset.index = idx;
    card.innerHTML = `
      <div class="card-inner">
        <div class="card-face card-back"></div>
        <div class="card-face card-front">${emoji}</div>
      </div>`;
    card.addEventListener("click", () => onCardClick(idx));
    board.appendChild(card);
  });
}

function getCardEl(idx) {
  return document.querySelector(`.card[data-index="${idx}"]`);
}

function onCardClick(idx) {
  if (state.locked) return;
  if (state.flipped.includes(idx)) return;
  if (getCardEl(idx).classList.contains("matched")) return;

  getCardEl(idx).classList.add("flipped");
  state.flipped.push(idx);

  if (state.flipped.length === 2) {
    state.locked = true;
    checkMatch();
  }
}

function checkMatch() {
  const [a, b] = state.flipped;
  if (state.cards[a] === state.cards[b]) {
    getCardEl(a).classList.add("matched");
    getCardEl(b).classList.add("matched");
    state.scores[state.currentPlayer]++;
    state.matched += 2;
    state.flipped = [];
    state.locked = false;
    updateUI();
    if (state.matched === state.cards.length) {
      setTimeout(showResult, 400);
    }
  } else {
    setTimeout(() => {
      getCardEl(a).classList.remove("flipped");
      getCardEl(b).classList.remove("flipped");
      state.flipped = [];
      state.currentPlayer = 1 - state.currentPlayer;
      state.locked = false;
      updateUI();
    }, 1000);
  }
}

function updateUI() {
  document.getElementById("score1").textContent = state.scores[0];
  document.getElementById("score2").textContent = state.scores[1];
  document.getElementById("player1-info").classList.toggle("active", state.currentPlayer === 0);
  document.getElementById("player2-info").classList.toggle("active", state.currentPlayer === 1);
  document.getElementById("turn-msg").textContent =
    `Player ${state.currentPlayer + 1} のターン`;
}

function showResult() {
  const [s1, s2] = state.scores;
  let title, detail;
  if (s1 > s2) {
    title = "Player 1 の勝ち！";
  } else if (s2 > s1) {
    title = "Player 2 の勝ち！";
  } else {
    title = "引き分け！";
  }
  detail = `Player 1: ${s1} ペア　／　Player 2: ${s2} ペア`;
  document.getElementById("result-title").textContent = title;
  document.getElementById("result-detail").textContent = detail;
  document.getElementById("result-overlay").classList.remove("hidden");
}

document.getElementById("restart-btn").addEventListener("click", init);

init();
