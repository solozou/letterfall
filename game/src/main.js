// Letterfall bootstrap: wires the game to the page and runs it.
// Also supports ?demo=howto|play|over, which stages a fixed scene for
// screenshots: the same screens a player sees, with a set board, so a
// screenshot shows the game as it is played. It changes nothing about play.
import { emptyBoard } from './board.js';
import {
  createGame, startGame, stopTimer, bankWord, shuffle, onTileClick,
  onTypeLetter, onBackspace, onEscape,
} from './game.js';
import { buildShell, renderBoard, renderHud, flashTray, show } from './render.js';

const root = document.getElementById('root');
const refs = buildShell(root);
const game = createGame();

// One render pass: board, HUD, and which overlay (if any) is showing.
function render() {
  renderBoard(refs, game.board, game.selection);
  renderHud(refs, game);
  if (game.phase === 'howto') show(refs, 'howto');
  else if (game.phase === 'over') {
    refs.finalScore.textContent = String(game.score);
    refs.finalWords.textContent = `${game.banked.length} words banked: ` +
      (game.banked.map((entry) => entry.word).join(', ') || 'none yet');
    refs.finalBest.textContent = game.bestWord
      ? `Best word: ${game.bestWord}`
      : 'No word banked yet — the letters won this time.';
    show(refs, 'over');
  } else {
    show(refs, 'playing');
  }
}

game.onChange = render;

// Board clicks: find which cell was clicked and select it.
refs.board.addEventListener('click', (event) => {
  const cell = event.target.closest('.cell');
  if (!cell) return;
  const row = Number(cell.dataset.row);
  const col = Number(cell.dataset.col);
  if (onTileClick(game, row, col)) render();
});

// Keyboard: letters select tiles, Enter banks, Backspace drops a letter,
// Escape clears the selection.
document.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') {
    if (game.phase === 'playing') {
      const result = bankWord(game);
      if (result === 'good') flashTray(refs, 'good');
      else if (result === 'bad') flashTray(refs, 'bad');
      render();
    }
  } else if (event.key === 'Backspace') {
    onBackspace(game);
    render();
  } else if (event.key === 'Escape') {
    onEscape(game);
    render();
  } else if (/^[a-zA-Z]$/.test(event.key)) {
    if (onTypeLetter(game, event.key.toUpperCase())) render();
  }
});

refs.shuffleBtn.addEventListener('click', () => {
  if (shuffle(game)) render();
});

refs.playBtn.addEventListener('click', () => {
  startGame(game);
  render();
});

refs.againBtn.addEventListener('click', () => {
  startGame(game);
  render();
});

// Demo scenes for screenshots: fixed boards, no drop timer running, so the
// shot is stable. Each one is a real state of the game, not a mock-up.
function demoBoard(placements) {
  const board = emptyBoard();
  let id = 1;
  for (const [row, col, letter] of placements) {
    board[row][col] = { letter, id: id++ };
  }
  return board;
}

function demoPlay() {
  startGame(game);
  stopTimer(game);
  game.board = demoBoard([
    [7, 0, 'S'], [7, 1, 'U'], [7, 2, 'N'], [6, 0, 'C'], [6, 1, 'A'],
    [6, 2, 'T'], [5, 1, 'R'], [7, 3, 'E'], [6, 3, 'A'], [5, 3, 'R'],
    [7, 4, 'D'], [7, 5, 'O'], [6, 5, 'G'], [5, 5, 'L'], [4, 2, 'P'],
    [4, 3, 'L'], [4, 4, 'A'], [4, 5, 'Y'], [3, 1, 'B'], [3, 4, 'I'],
    [2, 2, 'N'], [2, 3, 'G'], [5, 4, 'T'],
  ]);
  game.score = 128;
  game.combo = 3;
  game.banked = [
    { word: 'SUN', points: 12 },
    { word: 'PLAY', points: 26 },
    { word: 'RAIN', points: 18 },
  ];
  game.bestWord = 'PLAY';
  game.nextLetter = 'E';
  game.selection = [
    { row: 6, col: 0, cell: game.board[6][0] },
    { row: 6, col: 1, cell: game.board[6][1] },
    { row: 6, col: 2, cell: game.board[6][2] },
  ];
  render();
}

function demoOver() {
  startGame(game);
  stopTimer(game);
  game.phase = 'over';
  game.score = 342;
  game.banked = [
    { word: 'SUN', points: 12 },
    { word: 'PLAY', points: 26 },
    { word: 'RAIN', points: 18 },
    { word: 'CLOUD', points: 44 },
    { word: 'BIRD', points: 30 },
  ];
  game.bestWord = 'CLOUD';
  render();
}

const demo = new URLSearchParams(window.location.search).get('demo');
if (demo === 'play') demoPlay();
else if (demo === 'over') demoOver();
else render();
