// Letterfall input: picking letters with mouse or keyboard.
// A selection is an ordered list of { row, col, cell } tiles. Clicking a tile
// selects it; clicking the last selected tile unselects it; Backspace drops
// the last letter; Enter banks the word; Escape clears the selection.
// Typing a letter selects the lowest free tile showing it.
import { lowestCellWith } from './board.js';

export function createSelection() {
  return [];
}

export function selectedWord(selection) {
  return selection.map(({ cell }) => cell.letter).join('');
}

// Click a tile: select it, or unselect it when it is the last one picked.
export function clickTile(selection, row, col, cell) {
  if (!cell) return false;
  const last = selection[selection.length - 1];
  if (last && last.cell.id === cell.id) {
    selection.pop();
    return true;
  }
  if (selection.some(({ cell: picked }) => picked.id === cell.id)) {
    return false;
  }
  selection.push({ row, col, cell });
  return true;
}

// Type a letter: take the lowest free tile showing it.
export function typeLetter(board, selection, letter) {
  const picked = new Set(selection.map(({ cell }) => cell.id));
  const found = lowestCellWith(board, letter, picked);
  if (!found) return false;
  selection.push(found);
  return true;
}

export function dropLast(selection) {
  selection.pop();
}

export function clearSelection(selection) {
  selection.length = 0;
}
