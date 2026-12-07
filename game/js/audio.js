// audio.js — tiny sounds generated with WebAudio, no audio files at all.
// Everything is synthesized in code, so the game stays fully offline.
// The context is created on the first user gesture (browsers require that).

var AudioFX = (function () {
  var ctx = null;
  var windOn = false;

  function ensure() {
    if (!ctx) {
      try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ctx = null; }
    }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type, vol, when) {
    const c = ensure();
    if (!c) return;
    const t0 = c.currentTime + (when || 0);
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol || 0.08, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(c.destination);
    o.start(t0); o.stop(t0 + dur + 0.05);
  }

  function blip() { tone(660, 0.07, 'triangle', 0.05); }
  function step() { tone(180 + Math.random() * 40, 0.05, 'sine', 0.03); }
  function pickup() { tone(523, 0.1, 'triangle', 0.07); tone(784, 0.14, 'triangle', 0.07, 0.08); }
  function success() {
    tone(523, 0.12, 'triangle', 0.07);
    tone(659, 0.12, 'triangle', 0.07, 0.1);
    tone(784, 0.22, 'triangle', 0.08, 0.2);
  }
  function fanfare() {
    const notes = [523, 659, 784, 1047, 784, 1047];
    notes.forEach(function (f, i) { tone(f, 0.24, 'triangle', 0.08, i * 0.13); });
  }

  // Gentle storm wind: looped filtered noise, started once, kept very quiet.
  function startWind() {
    const c = ensure();
    if (!c || windOn) return;
    windOn = true;
    const len = c.sampleRate * 2;
    const buf = c.createBuffer(1, len, c.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const src = c.createBufferSource();
    src.buffer = buf; src.loop = true;
    const filt = c.createBiquadFilter();
    filt.type = 'lowpass'; filt.frequency.value = 320;
    const g = c.createGain(); g.gain.value = 0.018;
    src.connect(filt); filt.connect(g); g.connect(c.destination);
    src.start();
  }

  return { blip: blip, step: step, pickup: pickup, success: success, fanfare: fanfare, startWind: startWind, ensure: ensure };
})();
