// All sound is made here in code. Nothing plays until the viewer taps the start button.
G.sound = (() => {
  let ac, out, wet, noiseBuf, motor, drone, muted = false, lastPaw = -9;
  const now = () => ac.currentTime;
  function start() {
    if (ac) { ac.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    ac = new AC(); out = ac.createGain(); out.gain.value = muted ? 0 : .9;
    const lim = ac.createDynamicsCompressor(); lim.threshold.value = -10; lim.ratio.value = 8; out.connect(lim); lim.connect(ac.destination);
    noiseBuf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const ir = ac.createBuffer(2, ac.sampleRate * 2.4, ac.sampleRate); for (let c = 0; c < 2; c++) { const a = ir.getChannelData(c); for (let i = 0; i < a.length; i++) a[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / a.length, 3.2); }
    wet = ac.createConvolver(); wet.buffer = ir; const wg = ac.createGain(); wg.gain.value = .5; wet.connect(wg); wg.connect(out);
    drone = ac.createGain(); drone.gain.value = .0; drone.connect(out);
    for (const [f, t, g] of [[41, 'sawtooth', .10], [41.6, 'sawtooth', .10], [61.7, 'sine', .22]]) { const o = ac.createOscillator(), l = ac.createBiquadFilter(), a = ac.createGain(); o.type = t; o.frequency.value = f; l.type = 'lowpass'; l.frequency.value = 170; a.gain.value = g; o.connect(l); l.connect(a); a.connect(drone); o.start(); }
    const wind = ac.createBufferSource(), wf = ac.createBiquadFilter(), wa = ac.createGain(), lfo = ac.createOscillator(), lg = ac.createGain();
    wind.buffer = noiseBuf; wind.loop = true; wf.type = 'bandpass'; wf.frequency.value = 320; wf.Q.value = 2.5; wa.gain.value = .11; lfo.frequency.value = .09; lg.gain.value = 170; lfo.connect(lg); lg.connect(wf.frequency); wind.connect(wf); wf.connect(wa); wa.connect(drone); wind.start(); lfo.start();
    drone.gain.linearRampToValueAtTime(.8, now() + 3);
  }
  function chain(pan = 0, rev = .5) {
    const g = ac.createGain(), p = ac.createStereoPanner ? ac.createStereoPanner() : ac.createGain(); if (p.pan) p.pan.value = clamp(pan, -1, 1);
    g.connect(p); p.connect(out); if (rev) { const r = ac.createGain(); r.gain.value = rev; p.connect(r); r.connect(wet); } return g;
  }
  function hiss(dst, f0, f1, dur, vol, Q = 1, type = 'bandpass', at = 0) {
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), t = now() + at; s.buffer = noiseBuf; s.loop = true; f.type = type; f.Q.value = Q;
    f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + Math.min(.02, dur * .2)); g.gain.exponentialRampToValueAtTime(.0008, t + dur);
    s.connect(f); f.connect(g); g.connect(dst); s.start(t, Math.random()); s.stop(t + dur + .05);
  }
  function tone(dst, type, f0, f1, dur, vol, at = 0, attack = .005) {
    const o = ac.createOscillator(), g = ac.createGain(), t = now() + at; o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + attack); g.gain.exponentialRampToValueAtTime(.0008, t + dur); o.connect(g); g.connect(dst); o.start(t); o.stop(t + dur + .05);
  }
  const play = fn => (...a) => { if (ac && !muted && ac.state === 'running') fn(...a); };
  return {
    start, get muted() { return muted; },
    mute(m) { muted = m; if (ac) out.gain.setTargetAtTime(m ? 0 : .9, now(), .03); },
    pause(p) { if (ac) p ? ac.suspend() : ac.resume(); },
    // far = 0 next to you .. 1 at the far end
    // a heavy hand on the floor, low and soft, with a short dull drag now and then; no high notes, silent beyond the next room
    scrape: play((far = 0, pan = 0) => { const t = now(), near = 1 - far; if (near < .4 || t - lastPaw < .17) return; lastPaw = t; const c = chain(pan, .35), v = (near - .4) / .6; tone(c, 'sine', rand(78, 98), rand(34, 44), rand(.13, .2), .12 + v * .5); tone(c, 'triangle', rand(190, 230), rand(95, 115), .1, .06 + v * .24); hiss(c, rand(480, 620), 160, .12, .12 + v * .42, .7, 'lowpass'); if (Math.random() < .18) hiss(c, rand(300, 420), 170, rand(.25, .45), .04 + v * .12, .8, 'lowpass', .06); }),
    breath: play((v = .12) => { const c = chain(0, .4); hiss(c, 500, 1300, .7, v, 1.4); hiss(c, 1100, 380, .9, v * .8, 1.4, 'bandpass', .8); }),
    scream: play((low = false) => {
      const c = chain(0, .7), sh = ac.createWaveShaper(), g = ac.createGain(); const cv = new Float32Array(257); for (let i = 0; i < 257; i++) cv[i] = Math.tanh((i / 128 - 1) * 5); sh.curve = cv; g.gain.value = .5; g.connect(sh); sh.connect(c); const k = low ? .45 : 1;
      for (const f of [620, 655, 932, 1390]) { const o = ac.createOscillator(), m = ac.createOscillator(), mg = ac.createGain(), a = ac.createGain(), t = now(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f * k * .6, t); o.frequency.linearRampToValueAtTime(f * k * 1.5, t + .09); o.frequency.linearRampToValueAtTime(f * k * .8, t + 1); m.frequency.value = rand(35, 75); mg.gain.value = f * k * .22; m.connect(mg); mg.connect(o.frequency); a.gain.setValueAtTime(.0001, t); a.gain.linearRampToValueAtTime(.22, t + .02); a.gain.setValueAtTime(.22, t + .55); a.gain.exponentialRampToValueAtTime(.0008, t + 1.15); o.connect(a); a.connect(g); o.start(); m.start(); o.stop(t + 1.2); m.stop(t + 1.2); }
      hiss(c, 2600, 900, 1, .5, .8); tone(c, 'sine', 95, 30, .9, .9);
    }),
    // the mother: a real shriek, high and shaking; then the ghost goes off like a big firework
    shriek: play((dur = 1) => {
      const c = chain(0, .8), t = now(), mix = ac.createGain(), am = ac.createOscillator(), ag = ac.createGain(), vib = ac.createOscillator(), vg = ac.createGain(); mix.gain.setValueAtTime(.0001, t); mix.gain.linearRampToValueAtTime(.42, t + .05); mix.gain.setValueAtTime(.42, t + dur * .7); mix.gain.exponentialRampToValueAtTime(.001, t + dur); am.frequency.value = 62; ag.gain.value = .12; am.connect(ag); ag.connect(mix.gain); vib.frequency.value = 7.5; vg.gain.value = 46; vib.connect(vg);
      for (const [f, q, v] of [[1250, 3, 1], [2100, 4, .8], [3300, 5, .5]]) { const b = ac.createBiquadFilter(), g = ac.createGain(); b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; g.gain.value = v; mix.connect(b); b.connect(g); g.connect(c); }
      for (const d of [1, 1.008]) { const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(620 * d, t); o.frequency.exponentialRampToValueAtTime(1180 * d, t + .11); o.frequency.linearRampToValueAtTime(1240 * d, t + dur * .6); o.frequency.exponentialRampToValueAtTime(760 * d, t + dur); vg.connect(o.frequency); o.connect(mix); o.start(t); o.stop(t + dur + .05); } am.start(t); am.stop(t + dur + .05); vib.start(t); vib.stop(t + dur + .05); hiss(c, 2400, 3400, dur * .8, .07, 1.2);
    }),
    boom: play(() => { const c = chain(0, .9); tone(c, 'sine', 130, 27, 1, .95); tone(c, 'triangle', 210, 40, .35, .5); hiss(c, 2600, 80, 1.1, .75, .6, 'lowpass'); for (let i = 0; i < 12; i++) hiss(c, rand(1500, 4200), rand(700, 1500), rand(.02, .05), rand(.08, .2), 2, 'bandpass', .12 + rand(.8)); }),
    // the cockroach: small dry ticks of its feet, only when it is close
    skitter: play((v = .5, pan = 0) => { const c = chain(pan, .25); for (let i = 0; i < 3; i++) { hiss(c, rand(900, 1300), 480, .02, v * .13, 1.4, 'bandpass', i * .018 + rand(.008)); } tone(c, 'triangle', rand(170, 220), 110, .025, v * .06); }),
    swell: play((dur = 2.5) => { const c = chain(0, .6); for (const f of [138, 146, 207, 220]) tone(c, 'sawtooth', f, f * 1.35, dur, .035, 0, dur * .9); hiss(c, 300, 2400, dur, .06, 2); }),
    whisper: play((k = .5) => { const c = chain(rand(-.8, .8), .9), v = lerp(.05, .16, k); for (let i = 0; i < 5; i++) hiss(c, rand(2200, 4200), rand(1500, 3000), rand(.09, .2), v * rand(.5, 1), 3, 'bandpass', i * .13 + rand(.05)); }),
    sting: play((k = .5) => { const c = chain(0, .9), v = lerp(.03, .085, k); for (const f of [523, 554, 739, 1108]) tone(c, 'sawtooth', f, f * .985, 1.1, v, 0, .01); tone(c, 'sine', 70, 38, .7, .3 + k * .4); }),
    splash: play((v = .2) => { const c = chain(0, .7); hiss(c, 900, 2600, .16, v, 1.1); hiss(c, 380, 160, .2, v * 1.2, 1, 'lowpass'); tone(c, 'sine', rand(300, 500), rand(700, 1000), .08, v * .3, .06); }),
    crawl: play(() => { const c = chain(0, .4); hiss(c, 700, 300, .22, .09, .8); }),
    hush: play(() => { const c = chain(0, .8); hiss(c, 5200, 2600, .8, .12, 1.2); tone(c, 'sine', 330, 220, .9, .05, 0, .2); }),
    flash: play(() => { const c = chain(0, .6); hiss(c, 5000, 1800, .3, .2, 1); for (const f of [880, 1320, 1760]) tone(c, 'sine', f, f * 1.06, .7, .06, 0, .01); }),
    chime: play(() => { const c = chain(0, .8); [523, 659, 784, 1046].forEach((f, i) => tone(c, 'sine', f, f, 1.2, .09, i * .13, .01)); }),
    pop: play(() => { const c = chain(0, .2); tone(c, 'sine', 420, 640, .09, .08); }),
    heart: play(() => { const c = chain(0, .1); tone(c, 'sine', 62, 38, .16, .6); tone(c, 'sine', 55, 34, .2, .45, .22); }),
    click: play(() => { const c = chain(0, .15); hiss(c, 2600, 1500, .025, .5, 2); tone(c, 'square', 190, 130, .03, .12); }),
    ding: play((off = false) => { const c = chain(0, .6), k = off ? .82 : 1; for (const [f, v, t] of [[1318, .26, 0], [2637, .08, 0], [1046, .24, .32], [2093, .07, .32]]) tone(c, 'sine', f * k, f * k * (off ? .93 : 1), 1.3, v, t, .003); }),
    bell: play(() => { const c = chain(0, .5); for (let i = 0; i < 13; i++) { tone(c, 'square', 1180, 1170, .07, .06, i * .055, .001); tone(c, 'sine', 2950, 2930, .12, .09, i * .055, .001); } }),
    door: play(() => { const c = chain(0, .4); hiss(c, 190, 420, 1.6, .3, 1.5); hiss(c, 2300, 1700, 1.5, .03, 9); }),
    thud: play((v = .8) => { const c = chain(0, .7); tone(c, 'sine', 88, 32, .35, v); hiss(c, 700, 90, .22, v * .7, .7, 'lowpass'); }),
    creak: play(() => { const c = chain(rand(-.6, .6), .8); const f = rand(180, 320); tone(c, 'sawtooth', f, f * rand(1.2, 1.7), rand(.5, 1), .035, 0, .2); }),
    drip: play(() => { const c = chain(rand(-.9, .9), 1); tone(c, 'sine', rand(420, 560), rand(260, 340), .07, .05); }),
    slosh: play((v = .12) => { const c = chain(0, .5); hiss(c, 620, 180, .2, v * .9, .8, 'lowpass'); hiss(c, 900, 420, .13, v * .2, 1.2); }),
    step: play((v = .12) => { const c = chain(0, .5); hiss(c, 520, 140, .08, v, .8, 'lowpass'); hiss(c, 2500, 1500, .03, v * .2, 2); }),
    buzz: play(() => { const c = chain(0, .3); tone(c, 'sawtooth', 118, 100, rand(.05, .2), .12); }),
    note: play(i => { const c = chain(0, .5), f = [262, 330, 392, 494, 587, 740][i]; tone(c, 'triangle', f, f, .5, .28, 0, .005); tone(c, 'sine', f * 2.01, f * 2, .35, .08); }),
    good: play((n = 1) => { const c = chain(0, .5), f = 392 * Math.pow(1.122, n); tone(c, 'sine', f, f, .3, .2); tone(c, 'sine', f * 1.5, f * 1.5, .5, .18, .08); hiss(c, 2200, 1200, .03, .4, 2); }),
    spark: play(() => { const c = chain(0, .9); for (let i = 0; i < 7; i++) hiss(c, rand(3000, 7000), rand(1500, 3000), rand(.02, .07), .5, 1, 'bandpass', i * .045 + rand(.03)); tone(c, 'sawtooth', 110, 70, .45, .35); tone(c, 'sine', 90, 30, .5, .7); }),
    spray: play(() => { const c = chain(0, .9); hiss(c, 3800, 1500, 1.2, .4, .7); tone(c, 'sine', 80, 30, .5, .7); tone(c, 'sawtooth', 900, 620, .5, .06, .1); }),
    squeak: play(() => { const c = chain(0, .6); tone(c, 'sawtooth', 520, 840, .22, .05, 0, .05); tone(c, 'sawtooth', 700, 480, .2, .04, .2, .05); }),
    turn: play(() => { const c = chain(0, .4); hiss(c, 1400, 700, .06, .35, 3); tone(c, 'square', 160, 120, .05, .1); }),
    power: play(() => { const c = chain(0, .8); tone(c, 'sine', 50, 100, 1.6, .5, 0, .8); tone(c, 'sawtooth', 100, 200, 1.6, .06, 0, .8); hiss(c, 700, 90, .3, .6, .7, 'lowpass'); }),
    gate: play(() => { const c = chain(.2, 1); for (let i = 0; i < 6; i++) tone(c, 'square', i % 2 ? 620 : 490, i % 2 ? 620 : 490, .34, .07, i * .36, .02); hiss(c, 160, 500, 2.4, .4, 1.4); tone(c, 'sine', 70, 34, 1, .8, 2.2); }),
    motor(v) { // v: speed 0..1, called every frame while the lift view is open
      if (!ac) return;
      if (!motor) { const g = ac.createGain(), l = ac.createBiquadFilter(), n = ac.createBufferSource(), nf = ac.createBiquadFilter(), ng = ac.createGain(); g.gain.value = 0; l.type = 'lowpass'; l.frequency.value = 420; const os = [['sawtooth', 1, .3], ['square', 2.02, .07], ['sine', .5, .5]].map(([t, k, a]) => { const o = ac.createOscillator(), h = ac.createGain(); o.type = t; h.gain.value = a; o.connect(h); h.connect(l); o.start(); return [o, k]; }); n.buffer = noiseBuf; n.loop = true; nf.type = 'lowpass'; nf.frequency.value = 260; ng.gain.value = .5; n.connect(nf); nf.connect(ng); ng.connect(l); n.start(); l.connect(g); g.connect(out); motor = { g, os }; }
      motor.g.gain.setTargetAtTime(v > .01 ? .12 + v * .3 : 0, now(), .12); for (const [o, k] of motor.os) o.frequency.setTargetAtTime((38 + v * 30) * k, now(), .15);
    }
  };
})();
