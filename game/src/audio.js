// Ember Sigil — tiny synthesized sound effects (WebAudio, no audio files).
// The context is created lazily on the first user gesture, as browsers ask.

let ctx = null;

function tone(freq, dur, type = 'sine', gain = 0.08, slideTo = null) {
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ctx.currentTime);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + dur);
  amp.gain.setValueAtTime(gain, ctx.currentTime);
  amp.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
  osc.connect(amp).connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + dur);
}

export function unlockAudio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
}

// Named cues the input layer fires: card play, hits, gold, victory, defeat.
export function playCue(name, muted) {
  if (muted || !ctx) return;
  if (name === 'card') tone(520, 0.09, 'triangle', 0.06, 760);
  else if (name === 'hit') tone(160, 0.14, 'sawtooth', 0.07, 70);
  else if (name === 'block') tone(300, 0.1, 'square', 0.04, 220);
  else if (name === 'gold') { tone(880, 0.09, 'sine', 0.06); setTimeout(() => tone(1320, 0.12, 'sine', 0.06), 70); }
  else if (name === 'win') [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.22, 'triangle', 0.08), i * 130));
  else if (name === 'lose') [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.26, 'triangle', 0.08), i * 160));
  else if (name === 'click') tone(660, 0.05, 'triangle', 0.04);
}
