// audio.js — every sound is synthesised with WebAudio; the game ships no audio
// files. Short wooden clicks, brass clunks, dial ticks, keypad beeps, a chime
// arpeggio for each lock that opens, and a soft pendulum tick once the clock
// is wound. The context starts on the first click or keypress (browser rule),
// and M or the Sound button mutes everything.

let ctx = null;
let master = null;
let muted = false;
let tickTimer = null;
let tickHigh = false;

export function audioUnlock() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.5;
  master.connect(ctx.destination);
}

export function audioSetMuted(value) {
  muted = value;
  if (master) master.gain.value = muted ? 0 : 0.5;
  return muted;
}
export function audioIsMuted() { return muted; }

// One enveloped oscillator note; the building block for everything below.
function tone(freq, { type = 'sine', dur = 0.15, vol = 0.3, delay = 0, slideTo = null } = {}) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(vol, t0 + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

// A burst of filtered noise for wood, paper and the door's creak.
function noise({ dur = 0.12, vol = 0.2, delay = 0, freq = 900, q = 1 } = {}) {
  if (!ctx || muted) return;
  const t0 = ctx.currentTime + delay;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  filter.Q.value = q;
  const gain = ctx.createGain();
  gain.gain.value = vol;
  src.connect(filter).connect(gain).connect(master);
  src.start(t0);
}

export const sfx = {
  click()      { tone(660, { type: 'triangle', dur: 0.06, vol: 0.12 }); },
  hover()      { tone(880, { type: 'sine', dur: 0.04, vol: 0.04 }); },
  bookPull()   { noise({ dur: 0.18, vol: 0.25, freq: 500 }); tone(180, { type: 'triangle', dur: 0.16, vol: 0.18, slideTo: 120 }); },
  bookWrong()  { tone(196, { type: 'triangle', dur: 0.22, vol: 0.2 }); tone(185, { type: 'triangle', dur: 0.3, vol: 0.2, delay: 0.14 }); },
  compartment(){ noise({ dur: 0.4, vol: 0.2, freq: 320 }); tone(392, { dur: 0.3, vol: 0.15, delay: 0.1 }); tone(587, { dur: 0.4, vol: 0.15, delay: 0.22 }); },
  pickup()     { tone(784, { dur: 0.12, vol: 0.16 }); tone(1175, { dur: 0.22, vol: 0.16, delay: 0.08 }); },
  keyTurn()    { noise({ dur: 0.07, vol: 0.3, freq: 2400, q: 6 }); tone(320, { type: 'square', dur: 0.05, vol: 0.06, delay: 0.09 }); noise({ dur: 0.09, vol: 0.3, freq: 1700, q: 6, delay: 0.18 }); },
  drawerSlide(){ noise({ dur: 0.45, vol: 0.22, freq: 420 }); },
  paper()      { noise({ dur: 0.25, vol: 0.14, freq: 2600, q: 0.7 }); },
  dialTick()   { noise({ dur: 0.04, vol: 0.22, freq: 2000, q: 8 }); tone(520, { type: 'square', dur: 0.03, vol: 0.05 }); },
  safeClunk()  { tone(110, { type: 'triangle', dur: 0.35, vol: 0.4, slideTo: 70 }); noise({ dur: 0.2, vol: 0.3, freq: 300 }); },
  safeWrong()  { tone(147, { type: 'sawtooth', dur: 0.25, vol: 0.1 }); },
  gearFit()    { noise({ dur: 0.08, vol: 0.3, freq: 1500, q: 5 }); tone(440, { dur: 0.2, vol: 0.14, delay: 0.1 }); tone(660, { dur: 0.3, vol: 0.14, delay: 0.2 }); },
  clockStrike(){ for (let i = 0; i < 3; i++) tone(523, { dur: 1.1, vol: 0.16, delay: i * 0.55 }); tone(1046, { dur: 0.9, vol: 0.05 }); },
  keyBeep()    { tone(1046, { type: 'square', dur: 0.07, vol: 0.07 }); },
  keyWrong()   { tone(233, { type: 'square', dur: 0.16, vol: 0.1 }); tone(220, { type: 'square', dur: 0.22, vol: 0.1, delay: 0.16 }); },
  doorOpen()   { noise({ dur: 0.9, vol: 0.18, freq: 700, q: 2 }); [523, 659, 784, 1046].forEach((f, i) => tone(f, { dur: 0.5, vol: 0.16, delay: 0.35 + i * 0.13 })); },
  hint()       { tone(587, { dur: 0.14, vol: 0.12 }); tone(880, { dur: 0.24, vol: 0.12, delay: 0.1 }); },
};

// The wound clock's pendulum: a quiet alternating tick, started when the gear
// is fitted and stopped on restart or mute.
export function pendulumStart() {
  if (tickTimer || !ctx) return;
  tickTimer = setInterval(() => {
    tickHigh = !tickHigh;
    tone(tickHigh ? 1500 : 1200, { type: 'square', dur: 0.03, vol: 0.035 });
  }, 1000);
}
export function pendulumStop() {
  if (tickTimer) { clearInterval(tickTimer); tickTimer = null; }
}
