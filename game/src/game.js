// Letterfall game: the loop, the scoring, and the three phases.
// Phases: 'howto' (rules on screen) -> 'playing' -> 'over'.
// A drop timer adds one letter per tick. Banking a word clears its tiles,
// drops the letters above, and scores letter points times the combo, plus a
// length bonus. A miss resets the combo. A topped-out column ends the game.
import {
  COLS, ROWS, DROP_MS, DROP_MIN_MS, DROP_STEP_MS, MIN_WORD, LETTER_POINTS,
  LENGTH_BONUS, COMBO_MAX, SHUFFLES, START_LETTERS,
} from './config.js';
import {
  emptyBoard, randomLetter, dropLetter, isToppedOut, clearCells,
  shuffleBoard, letterCount,
} from './board.js';
import { isWord } from './words.js';
import {
  createSelection, selectedWord, clickTile, typeLetter, dropLast,
  clearSelection,
} from './input.js';
import { sounds } from './audio.js';

export function createGame() {
  return {
    phase: 'howto',
    board: emptyBoard(),
    selection: createSelection(),
    score: 0,
    combo: 1,
    banked: [],
    bestWord: '',
    nextLetter: randomLetter(),
    shufflesLeft: SHUFFLES,
    dropTimer: null,
    dropInterval: DROP_MS,
    // Set by the UI: called after every change, so the screen stays in sync.
    onChange: null,
  };
}

// Tell the UI something changed.
function notify(game) {
  if (typeof game.onChange === 'function') game.onChange(game);
}

// Score a word: letter points, a length bonus, then the combo multiplier.
export function scoreWord(word, combo) {
  let points = 0;
  for (const letter of word) points += LETTER_POINTS[letter] || 1;
  points += LENGTH_BONUS[word.length] || 0;
  return points * combo;
}

// Start a game: a fresh board with a few letters already on it, and the
// drop timer running. The first tick comes quickly so the board fills.
export function startGame(game) {
  game.phase = 'playing';
  game.board = emptyBoard();
  game.selection = createSelection();
  game.score = 0;
  game.combo = 1;
  game.banked = [];
  game.bestWord = '';
  game.nextLetter = randomLetter();
  game.shufflesLeft = SHUFFLES;
  game.dropInterval = DROP_MS;
  for (let i = 0; i < START_LETTERS; i++) {
    dropLetter(game.board, Math.floor(Math.random() * COLS), randomLetter());
  }
  stopTimer(game);
  game.dropTimer = setInterval(() => dropTick(game), game.dropInterval);
  notify(game);
}

export function stopTimer(game) {
  if (game.dropTimer !== null) {
    clearInterval(game.dropTimer);
    game.dropTimer = null;
  }
}

// One drop tick: the previewed letter falls into a random column.
export function dropTick(game) {
  if (game.phase !== 'playing') return;
  const col = Math.floor(Math.random() * COLS);
  const landed = dropLetter(game.board, col, game.nextLetter);
  game.nextLetter = randomLetter();
  sounds.drop();
  if (landed === -1 || isToppedOut(game.board)) {
    endGame(game);
    return;
  }
  notify(game);
}

// Bank the selected word. Returns 'good', 'short', or 'bad'.
export function bankWord(game) {
  const word = selectedWord(game.selection);
  if (word.length < MIN_WORD) return 'short';
  if (!isWord(word)) {
    game.combo = 1;
    clearSelection(game.selection);
    sounds.bad();
    notify(game);
    return 'bad';
  }
  const earned = scoreWord(word, game.combo);
  game.score += earned;
  game.banked.push({ word, points: earned });
  if (word.length > game.bestWord.length) game.bestWord = word;
  clearCells(game.board, game.selection);
  clearSelection(game.selection);
  game.combo = Math.min(game.combo + 1, COMBO_MAX);
  game.dropInterval = Math.max(DROP_MIN_MS, game.dropInterval - DROP_STEP_MS);
  stopTimer(game);
  game.dropTimer = setInterval(() => dropTick(game), game.dropInterval);
  sounds.good();
  notify(game);
  return 'good';
}

// Shuffle the board, if any shuffles remain.
export function shuffle(game) {
  if (game.phase !== 'playing' || game.shufflesLeft <= 0) return false;
  game.shufflesLeft--;
  clearSelection(game.selection);
  game.board = shuffleBoard(game.board);
  notify(game);
  return true;
}

function endGame(game) {
  game.phase = 'over';
  stopTimer(game);
  clearSelection(game.selection);
  sounds.over();
  notify(game);
}

// Wire a click on a board cell into the selection.
export function onTileClick(game, row, col) {
  if (game.phase !== 'playing') return false;
  const cell = game.board[row][col];
  const changed = clickTile(game.selection, row, col, cell);
  if (changed) sounds.pick(game.selection.length);
  return changed;
}

// Wire a typed letter into the selection.
export function onTypeLetter(game, letter) {
  if (game.phase !== 'playing') return false;
  const changed = typeLetter(game.board, game.selection, letter);
  if (changed) sounds.pick(game.selection.length);
  return changed;
}

export function onBackspace(game) {
  dropLast(game.selection);
}

export function onEscape(game) {
  clearSelection(game.selection);
}

// How full the board is, for the danger tint on the top row.
export function boardFill(game) {
  return letterCount(game.board) / (COLS * ROWS);
}
