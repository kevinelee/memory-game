let audioCtx = null;

function getCtx() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  return audioCtx;
}

// Pentatonic scale frequencies (C4, D4, E4, G4, A4, C5, D5, E5, G5, A5...)
const PENTATONIC = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25, 784.0, 880.0, 1046.5, 1174.66];

function playTone(freq, duration = 0.3, type = 'sine', gainVal = 0.3, delay = 0) {
  const ctx = getCtx();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ctx.currentTime + delay);
  gain.gain.setValueAtTime(gainVal, ctx.currentTime + delay);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + delay + duration);
  osc.start(ctx.currentTime + delay);
  osc.stop(ctx.currentTime + delay + duration + 0.05);
}

export function playRoundTone(round) {
  const freq = PENTATONIC[(round - 1) % PENTATONIC.length];
  playTone(freq, 0.4, 'sine', 0.35);
}

export function playClickTone() {
  playTone(180, 0.12, 'triangle', 0.2);
}

export function playSuccessChime() {
  playTone(523.25, 0.15, 'sine', 0.3, 0);
  playTone(659.25, 0.15, 'sine', 0.3, 0.15);
  playTone(784.0, 0.2, 'sine', 0.3, 0.3);
}

export function playFailureSound() {
  playTone(300, 0.2, 'sawtooth', 0.25, 0);
  playTone(220, 0.2, 'sawtooth', 0.25, 0.2);
  playTone(150, 0.35, 'sawtooth', 0.3, 0.4);
}

export function resumeCtx() {
  if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
}
