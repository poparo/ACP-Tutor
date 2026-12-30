// All sounds are made here, no files. Nothing plays before the first touch.
{
  let ac, out, on = true, eng, noiseBuf; const S = G.sound = {};
  S.start = () => {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return; try { ac = new A(); } catch (_) { return; }
    out = ac.createGain(); out.gain.value = on ? .8 : 0; const c = ac.createDynamicsCompressor(); out.connect(c); c.connect(ac.destination);
    noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const f = ac.createBiquadFilter(), g = ac.createGain(), a = ac.createOscillator(), b = ac.createOscillator(); f.type = 'lowpass'; f.frequency.value = 320; g.gain.value = 0; a.type = 'sawtooth'; b.type = 'square'; a.connect(f); b.connect(f); f.connect(g); g.connect(out); a.start(); b.start(); eng = { a, b, f, g };
  };
  S.mute = v => { on = !v; if (out) out.gain.value = on ? .8 : 0; if (v && window.speechSynthesis) speechSynthesis.cancel(); };
  S.pause = v => { if (v && window.speechSynthesis) speechSynthesis.cancel(); if (ac) (v ? ac.suspend() : ac.resume()).catch(() => {}); };
  const tone = (f, t, d, v = .2, type = 'sine', to) => { if (!ac) return; const o = ac.createOscillator(), g = ac.createGain(), s = ac.currentTime + t; o.type = type; o.frequency.setValueAtTime(f, s); if (to) o.frequency.exponentialRampToValueAtTime(to, s + d); g.gain.setValueAtTime(.0001, s); g.gain.exponentialRampToValueAtTime(v, s + .012); g.gain.exponentialRampToValueAtTime(.0001, s + d); o.connect(g); g.connect(out); o.start(s); o.stop(s + d + .05); };
  const hiss = (t, d, v, f, q = 1, to) => { if (!ac) return; const o = ac.createBufferSource(), g = ac.createGain(), b = ac.createBiquadFilter(), s = ac.currentTime + t; o.buffer = noiseBuf; b.type = 'bandpass'; b.frequency.setValueAtTime(f, s); if (to) b.frequency.exponentialRampToValueAtTime(to, s + d); b.Q.value = q; g.gain.setValueAtTime(v, s); g.gain.exponentialRampToValueAtTime(.0001, s + d); o.connect(b); b.connect(g); g.connect(out); o.start(s, Math.random() * .5, d + .05); };
  S.engine = (car, v) => { if (!eng) return; const t = ac.currentTime, base = { dozer: 44, tractor: 58, crane: 50, digger: 47, dump: 40, mixer: 42 }[car] || 50; eng.g.gain.setTargetAtTime(car ? .07 + .05 * clamp(v / 5) : 0, t, .12); eng.a.frequency.setTargetAtTime(base * (1 + v * .11), t, .1); eng.b.frequency.setTargetAtTime(base * .5 * (1 + v * .11), t, .1); eng.f.frequency.setTargetAtTime(260 + v * 70, t, .1); };
  S.step = () => hiss(0, .07, .1, 900, 1.2); S.jump = () => tone(300, 0, .22, .16, 'triangle', 640);
  S.slide = () => { tone(980, 0, .75, .14, 'sine', 240); hiss(0, .7, .12, 1400, .8, 500); };
  S.pick = () => { tone(520, 0, .1, .18, 'triangle'); tone(780, .08, .14, .18, 'triangle'); };
  S.put = big => { tone(big ? 110 : 190, 0, .28, .5, 'sine', 48); hiss(0, .16, .35, big ? 420 : 900, .8); tone(660, .12, .16, .13, 'triangle'); tone(990, .2, .22, .13, 'triangle'); };
  S.dig = () => hiss(0, .16, .16, 300, .7); S.done = () => [523, 659, 784, 1047].forEach((f, i) => { tone(f, i * .11, .3, .17, 'triangle'); tone(f * 2, i * .11, .2, .05); });
  S.arm = () => tone(120, 0, .7, .1, 'sawtooth', 210); S.rocks = (d, t = 0) => { for (let i = 0; i < d * 16; i++) hiss(t + i / 16 + Math.random() * .04, .08, .2, rand(500, 1500), 1.6); };
  S.pour = d => { hiss(.3, d, .28, 420, .8, 260); for (let i = 0; i < d * 5; i++) tone(rand(150, 240), .3 + i / 5, .12, .1, 'sine', 90); };
  S.win = () => [523, 523, 659, 784, 659, 784, 1047, 1319].forEach((f, i) => { tone(f, i * .15, .4, .17, 'triangle'); tone(f / 2, i * .15, .4, .1, 'triangle'); });
  S.horn = k => { const f = { dozer: 210, tractor: 330, crane: 165, digger: 260, dump: 140, mixer: 185 }[k]; for (const [t, d] of [[0, .16], [.22, .36]]) { tone(f, t, d, .13, 'square'); tone(f * 1.26, t, d, .11, 'square'); } };
  S.enter = () => { hiss(0, .4, .2, 160, 1, 500); tone(70, 0, .5, .3, 'sawtooth', 120); }; S.leave = () => tone(420, 0, .16, .14, 'triangle', 260); S.no = () => tone(200, 0, .16, .12, 'triangle', 150);
  S.bark = () => { for (const t of [0, .2]) { tone(520, t, .11, .2, 'square', 230); hiss(t, .09, .16, 900, 1); } }; S.turn = () => tone(440, 0, .1, .15, 'triangle', 620);
  S.paint = () => { hiss(0, .32, .3, 700, 1.4, 2600); tone(rand(500, 800), .04, .18, .1, 'sine', 1200); };
  // reads the hint aloud for a child who can't read yet, when the device has a Thai voice
  S.say = text => { try { const s = window.speechSynthesis; if (!on || !s) return; const v = s.getVoices().find(q => /^th/i.test(q.lang)); if (!v) return; s.cancel(); const u = new SpeechSynthesisUtterance(text); u.voice = v; u.lang = v.lang; u.rate = .95; s.speak(u); } catch (_) {} };
}
