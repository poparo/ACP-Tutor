/* ตัวช่วยและเสียงเท่าที่มินิเกมใช้ คัดจาก util.js และ audio.js ของเกมผี ไม่มีเสียงลม เสียงหึ่ง หรือเสียงตกใจ */
const G = {};
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t, smooth = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
const rand = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a), pick = a => a[Math.random() * a.length | 0];
const canvas = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d', { willReadFrequently: true }), w, h); return c; };
G.calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
G.sound = (() => {
  let ac, out, nb, muted = false; const now = () => ac.currentTime;
  const start = () => { if (ac) { ac.resume(); return; } const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; ac = new AC(); out = ac.createGain(); out.gain.value = .8; const l = ac.createDynamicsCompressor(); out.connect(l); l.connect(ac.destination); nb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; };
  const hiss = (f0, f1, dur, vol, Q = 1, type = 'bandpass') => { const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), t = now(); s.buffer = nb; s.loop = true; f.type = type; f.Q.value = Q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + Math.min(.02, dur * .2)); g.gain.exponentialRampToValueAtTime(.0008, t + dur); s.connect(f); f.connect(g); g.connect(out); s.start(t); s.stop(t + dur + .05); };
  const tone = (type, f0, f1, dur, vol, at = 0, attack = .005) => { const o = ac.createOscillator(), g = ac.createGain(), t = now() + at; o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(.0008, t + dur); o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + .05); };
  const play = fn => (...a) => { if (ac && !muted && ac.state === 'running') fn(...a); };
  // ผิด = ตุ๊บเบาๆ สองเสียงลง ไม่ตกใจ
  const oops = play(() => { tone('sine', 330, 300, .16, .16); tone('sine', 262, 240, .24, .16, .14); });
  return { start, get muted() { return muted; }, mute(m) { muted = m; }, rest() { if (ac) ac.suspend(); },
    click: play(() => { hiss(2600, 1500, .025, .3, 2); tone('sine', 420, 360, .04, .08); }), turn: play(() => { hiss(1400, 700, .05, .2, 3); tone('sine', 300, 240, .06, .1); }),
    note: play(i => { const f = [262, 330, 392, 494, 587, 740][i]; tone('triangle', f, f, .5, .28); }), good: play((n = 1) => { const f = 392 * Math.pow(1.122, n); tone('sine', f, f, .3, .2); tone('sine', f * 1.5, f * 1.5, .5, .18, .08); }),
    chime: play(() => [523, 659, 784, 1046].forEach((f, i) => tone('sine', f, f, 1.1, .1, i * .13, .01))), slosh: play((v = .12) => hiss(620, 200, .2, v, .8, 'lowpass')), thud: play((v = .3) => tone('sine', 180, 120, .12, v * .5)),
    spark: oops, spray: oops, squeak: oops, buzz: oops };
})();
