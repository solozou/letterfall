// Letterfall configuration: every tunable number of the game in one place.
// The board is COLS wide and ROWS tall. Letters drop from the top; a column
// that fills to the top ends the game.
export const COLS = 6;
export const ROWS = 8;

// How fast letters drop: one new letter every DROP_MS milliseconds at the
// start, speeding up a little with every word banked, never faster than
// DROP_MIN_MS. DROP_STEP_MS is shaved off after each banked word.
export const DROP_MS = 1900;
export const DROP_MIN_MS = 950;
export const DROP_STEP_MS = 25;

// A word must be at least this many letters to bank.
export const MIN_WORD = 3;

// Letter points, Scrabble-style: rare letters pay more.
export const LETTER_POINTS = {
  A: 1, B: 3, C: 3, D: 2, E: 1, F: 4, G: 2, H: 4, I: 1, J: 8, K: 5,
  L: 1, M: 3, N: 1, O: 1, P: 3, Q: 10, R: 1, S: 1, T: 1, U: 1, V: 4,
  W: 4, X: 8, Y: 4, Z: 10,
};

// How often each letter drops, as weights. Common letters fall more often,
// and vowels are kept frequent so words stay formable.
export const LETTER_WEIGHTS = {
  A: 9, B: 2, C: 3, D: 4, E: 12, F: 2, G: 3, H: 3, I: 9, J: 1, K: 1,
  L: 5, M: 3, N: 6, O: 8, P: 2, Q: 1, R: 6, S: 7, T: 9, U: 3, V: 2,
  W: 2, X: 1, Y: 2, Z: 1,
};

// Combo: each valid word in a row without a miss adds one to the multiplier,
// up to COMBO_MAX. A miss (an invalid word) resets it to one.
export const COMBO_MAX = 5;

// Long words pay a bonus on top of their letter points.
export const LENGTH_BONUS = { 5: 5, 6: 10, 7: 20, 8: 40 };

// Shuffle: how many times the player may reshuffle the board per game.
export const SHUFFLES = 3;

// The board starts with this many letters already on it.
export const START_LETTERS = 10;
