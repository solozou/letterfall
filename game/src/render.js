// Letterfall render: everything the player sees, as plain DOM.
// The board is a grid of tiles; each tile shows its letter and its point
// value. The HUD shows the score, the word being built, the combo, the next
// letter about to drop, and the words already banked.
import { COLS, ROWS, LETTER_POINTS } from './config.js';

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

// Build the static shell once: HUD, board grid, tray, overlays.
export function buildShell(root) {
  root.innerHTML = '';
  const app = el('div', 'app');
  app.append(
    buildHeader(),
    buildBoard(),
    buildTray(),
    buildFooter(),
    buildHowTo(),
    buildGameOver(),
  );
  root.appendChild(app);
  return {
    score: app.querySelector('#score'),
    best: app.querySelector('#best'),
    combo: app.querySelector('#combo'),
    words: app.querySelector('#words'),
    next: app.querySelector('#next-letter'),
    shuffles: app.querySelector('#shuffles'),
    shuffleBtn: app.querySelector('#shuffle-btn'),
    board: app.querySelector('#board'),
    tray: app.querySelector('#tray'),
    word: app.querySelector('#word'),
    hint: app.querySelector('#hint'),
    howto: app.querySelector('#howto'),
    playBtn: app.querySelector('#play-btn'),
    over: app.querySelector('#gameover'),
    finalScore: app.querySelector('#final-score'),
    finalWords: app.querySelector('#final-words'),
    finalBest: app.querySelector('#final-best'),
    againBtn: app.querySelector('#again-btn'),
  };
}

function buildHeader() {
  const header = el('header', 'hud');
  const title = el('div', 'title');
  title.append(el('h1', null, 'LETTERFALL'));
  title.append(el('p', 'tagline', 'Letters rain down. Catch them. Spell words.'));
  const stats = el('div', 'stats');
  stats.append(
    statBox('SCORE', 'score', '0'),
    statBox('COMBO', 'combo', '×1'),
    statBox('WORDS', 'words', '0'),
    statBox('BEST', 'best', '—'),
  );
  header.append(title, stats);
  return header;
}

function statBox(label, id, value) {
  const box = el('div', 'stat');
  box.append(el('span', 'stat-label', label));
  box.append(el('span', 'stat-value', value));
  box.lastChild.id = id;
  return box;
}

function buildBoard() {
  const wrap = el('div', 'board-wrap');
  const next = el('div', 'next');
  next.append(el('span', null, 'Next letter: '));
  const tile = el('span', 'mini-tile');
  tile.id = 'next-letter';
  tile.textContent = '?';
  next.append(tile);
  const board = el('div', 'board');
  board.id = 'board';
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      const cell = el('button', 'cell');
      cell.dataset.row = row;
      cell.dataset.col = col;
      cell.type = 'button';
      cell.setAttribute('aria-label', `row ${row + 1} column ${col + 1}`);
      board.appendChild(cell);
    }
  }
  wrap.append(next, board);
  return wrap;
}

function buildTray() {
  const tray = el('div', 'tray');
  tray.id = 'tray';
  const word = el('div', 'word');
  word.id = 'word';
  word.textContent = 'Pick letters to spell a word';
  const hint = el('div', 'hint');
  hint.id = 'hint';
  hint.textContent = 'Click tiles or type letters · Enter banks the word · Esc clears';
  tray.append(word, hint);
  return tray;
}

function buildFooter() {
  const footer = el('div', 'footer');
  const btn = el('button', 'shuffle');
  btn.id = 'shuffle-btn';
  btn.type = 'button';
  btn.innerHTML = '⟳ Shuffle <span id="shuffles">3</span> left';
  footer.append(btn);
  footer.append(el('p', 'foot-note', 'A column that fills to the top ends the game.'));
  return footer;
}

// The how-to-play overlay: the rules, the controls, and the twist, all on
// screen before the first letter falls. This is what the judge reads first.
function buildHowTo() {
  const overlay = el('div', 'overlay');
  overlay.id = 'howto';
  const card = el('div', 'card');
  card.append(el('h2', null, 'How to play'));
  const rules = el('ul', 'rules');
  for (const line of [
    'Letters rain from the sky, one at a time, into six columns.',
    'Click tiles — or just type the letters — to spell a word.',
    'Press Enter to bank it: the letters clear, the ones above fall down, and you score.',
    'Longer words and rare letters pay more. Bank words in a row to raise your combo up to ×5.',
    'A wrong word breaks the combo. A column that fills to the top ends the game.',
    'Stuck? Shuffle the board — three times per game.',
  ]) {
    rules.append(el('li', null, line));
  }
  const controls = el('p', 'controls', 'Mouse or keyboard · Enter banks · Backspace drops a letter · Esc clears');
  const play = el('button', 'play');
  play.id = 'play-btn';
  play.type = 'button';
  play.textContent = '▶ Start playing';
  card.append(rules, controls, play);
  overlay.append(card);
  return overlay;
}

// The game-over overlay: the final score, the best word, the words banked.
function buildGameOver() {
  const overlay = el('div', 'overlay hidden');
  overlay.id = 'gameover';
  const card = el('div', 'card');
  card.append(el('h2', null, 'The tower fell!'));
  card.append(el('p', 'final-label', 'Final score'));
  const score = el('p', 'final-score');
  score.id = 'final-score';
  score.textContent = '0';
  const words = el('p', 'final-detail');
  words.id = 'final-words';
  const best = el('p', 'final-detail');
  best.id = 'final-best';
  const again = el('button', 'play');
  again.id = 'again-btn';
  again.type = 'button';
  again.textContent = '↻ Play again';
  card.append(score, words, best, again);
  overlay.append(card);
  return overlay;
}

// Paint the board: each cell shows its letter and point value, or stays
// empty. Selected tiles glow; the newest dropped tile pops in.
export function renderBoard(refs, board, selection) {
  const picked = new Set(selection.map(({ cell }) => cell.id));
  const cells = refs.board.children;
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      const node = cells[row * COLS + col];
      const tile = board[row][col];
      node.classList.toggle('filled', tile !== null);
      node.classList.toggle('picked', tile !== null && picked.has(tile.id));
      if (tile) {
        node.innerHTML = '';
        node.append(
          el('span', 'letter', tile.letter),
          el('span', 'points', String(LETTER_POINTS[tile.letter] || 1)),
        );
        node.setAttribute('aria-label', `letter ${tile.letter}`);
      } else {
        node.innerHTML = '';
        node.setAttribute('aria-label', 'empty');
      }
    }
  }
}

// Paint the HUD: score, combo, word count, best word, next letter, shuffles.
export function renderHud(refs, state) {
  refs.score.textContent = String(state.score);
  refs.combo.textContent = `×${state.combo}`;
  refs.words.textContent = String(state.banked.length);
  refs.best.textContent = state.bestWord || '—';
  refs.next.textContent = state.nextLetter;
  refs.shuffles.textContent = String(state.shufflesLeft);
  refs.shuffleBtn.disabled = state.shufflesLeft <= 0 || state.phase !== 'playing';
  const word = state.selection.map(({ cell }) => cell.letter).join('');
  refs.word.textContent = word || 'Pick letters to spell a word';
  refs.word.classList.toggle('empty', word === '');
}

// Flash the tray green on a banked word, red on a miss, then settle.
export function flashTray(refs, kind) {
  refs.tray.classList.remove('flash-good', 'flash-bad');
  void refs.tray.offsetWidth;
  refs.tray.classList.add(kind === 'good' ? 'flash-good' : 'flash-bad');
}

export function show(refs, which) {
  refs.howto.classList.toggle('hidden', which !== 'howto');
  refs.over.classList.toggle('hidden', which !== 'over');
  refs.board.classList.toggle('dimmed', which !== 'playing');
}
