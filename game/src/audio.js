// Sound: tiny WebAudio oscillator blips, no audio files. The context is
// created on the first user gesture, so the game stays silent until played.
let audioCtx = null;
let muted = false;

export function isMuted() {
  return muted;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

function ctx() {
  if (muted) return null;
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') void audioCtx.resume();
    return audioCtx;
  } catch {
    return null;
  }
}

function blip(freq, dur, type, vol, when = 0) {
  const ac = ctx();
  if (!ac) return;
  const t = ac.currentTime + when;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(vol, t + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(gain);
  gain.connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

export function playClick() {
  blip(520, 0.08, 'triangle', 0.12);
}

export function playPickup() {
  blip(660, 0.1, 'sine', 0.15);
  blip(880, 0.14, 'sine', 0.15, 0.09);
}

export function playTalk() {
  blip(330, 0.09, 'triangle', 0.1);
  blip(392, 0.09, 'triangle', 0.1, 0.08);
}

export function playUnlock() {
  blip(392, 0.1, 'square', 0.08);
  blip(523, 0.16, 'square', 0.08, 0.1);
}

export function playFlame() {
  blip(220, 0.25, 'sawtooth', 0.05);
  blip(440, 0.3, 'sine', 0.12, 0.12);
}

export function playWin() {
  const notes = [523, 659, 784, 1047];
  notes.forEach((n, i) => blip(n, 0.35, 'sine', 0.16, i * 0.16));
}
