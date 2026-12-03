// Letterfall sounds: tiny synthesized blips, no audio files.
// Everything is WebAudio oscillators, so the game ships no sound assets.
let context = null;

function audio() {
  if (typeof window === 'undefined') return null;
  if (!context) {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return null;
    context = new AudioContext();
  }
  if (context.state === 'suspended') context.resume();
  return context;
}

// One short tone: frequency in Hz, length in seconds, kind of wave.
export function blip(frequency, seconds = 0.07, kind = 'sine', volume = 0.08) {
  const ctx = audio();
  if (!ctx) return;
  const tone = ctx.createOscillator();
  const gain = ctx.createGain();
  tone.type = kind;
  tone.frequency.value = frequency;
  gain.gain.setValueAtTime(volume, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + seconds);
  tone.connect(gain).connect(ctx.destination);
  tone.start();
  tone.stop(ctx.currentTime + seconds);
}

export const sounds = {
  // Picking a letter: a rising tick, higher with each letter in the word.
  pick(step) {
    blip(420 + step * 60, 0.06, 'sine', 0.07);
  },
  // Banking a valid word: a bright two-note chime.
  good() {
    blip(523, 0.09, 'triangle', 0.09);
    setTimeout(() => blip(784, 0.12, 'triangle', 0.09), 70);
  },
  // An invalid word: a dull low buzz.
  bad() {
    blip(160, 0.14, 'sawtooth', 0.05);
  },
  // A new letter drops in: barely there.
  drop() {
    blip(300, 0.03, 'sine', 0.025);
  },
  // Game over: three falling notes.
  over() {
    blip(392, 0.15, 'triangle', 0.09);
    setTimeout(() => blip(311, 0.15, 'triangle', 0.09), 140);
    setTimeout(() => blip(233, 0.25, 'triangle', 0.09), 280);
  },
};
