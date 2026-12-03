// Letterfall board: the grid of falling letters, gravity, and word clearing.
// A cell is either null (empty) or { letter, id }. Each letter gets a unique
// id so the renderer can track it as it falls and as it is selected.
import { COLS, ROWS, LETTER_WEIGHTS } from './config.js';

let nextId = 1;

// Pick a letter by weight: common letters fall more often.
export function randomLetter(random = Math.random) {
  const entries = Object.entries(LETTER_WEIGHTS);
  const total = entries.reduce((sum, [, weight]) => sum + weight, 0);
  let roll = random() * total;
  for (const [letter, weight] of entries) {
    roll -= weight;
    if (roll <= 0) return letter;
  }
  return 'E';
}

// A fresh empty board: ROWS rows, each COLS cells of null.
export function emptyBoard() {
  return Array.from({ length: ROWS }, () => Array(COLS).fill(null));
}

// Drop one letter into a column: it lands on the lowest empty cell.
// Returns the row it landed on, or -1 when the column is already full.
export function dropLetter(board, col, letter) {
  for (let row = ROWS - 1; row >= 0; row--) {
    if (board[row][col] === null) {
      board[row][col] = { letter, id: nextId++ };
      return row;
    }
  }
  return -1;
}

// Is any column full to the top row? That ends the game.
export function isToppedOut(board) {
  return board[0].some((cell) => cell !== null);
}

// Count the letters currently on the board.
export function letterCount(board) {
  let count = 0;
  for (const row of board) {
    for (const cell of row) if (cell !== null) count++;
  }
  return count;
}

// Remove the cells of a banked word (given as {row, col} positions) and let
// every letter above fall down to fill the gaps. Gravity, column by column.
export function clearCells(board, positions) {
  for (const { row, col } of positions) board[row][col] = null;
  for (let col = 0; col < COLS; col++) {
    let write = ROWS - 1;
    for (let row = ROWS - 1; row >= 0; row--) {
      if (board[row][col] !== null) {
        if (write !== row) {
          board[write][col] = board[row][col];
          board[row][col] = null;
        }
        write--;
      }
    }
  }
}

// Shuffle the board's letters into new positions, keeping the same count.
// Letters are dealt back bottom-up so no column ends up floating.
export function shuffleBoard(board, random = Math.random) {
  const letters = [];
  for (const row of board) {
    for (const cell of row) if (cell !== null) letters.push(cell);
  }
  for (let i = letters.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [letters[i], letters[j]] = [letters[j], letters[i]];
  }
  const fresh = emptyBoard();
  let index = 0;
  for (let col = 0; col < COLS && index < letters.length; col++) {
    const height = Math.ceil((letters.length - index) / (COLS - col));
    for (let k = 0; k < height && index < letters.length; k++) {
      fresh[ROWS - 1 - k][col] = letters[index++];
    }
  }
  return fresh;
}

// The lowest unselected cell holding a given letter, for keyboard play:
// typing a letter selects the lowest tile showing it.
export function lowestCellWith(board, letter, selectedIds) {
  for (let row = ROWS - 1; row >= 0; row--) {
    for (let col = 0; col < COLS; col++) {
      const cell = board[row][col];
      if (cell && cell.letter === letter && !selectedIds.has(cell.id)) {
        return { row, col, cell };
      }
    }
  }
  return null;
}
