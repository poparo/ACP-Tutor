// เสียงทั้งหมดสังเคราะห์สด ไม่มีไฟล์เสียง
const Snd = (() => {
  let ac, out, noise, muted = false, nextT = 0, step = 0, music = null;
  try { muted = localStorage.getItem('ps-mute') === '1'; } catch {}
  function unlock() {
    if (!ac) {
      const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
      ac = new C(); out = ac.createGain(); out.gain.value = muted ? 0 : .8;
      const comp = ac.createDynamicsCompressor(); out.connect(comp); comp.connect(ac.destination);
      noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
      const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ac.state !== 'running') ac.resume().catch(() => {});
  }
  const hz = m => 440 * 2 ** ((m - 69) / 12);
  function tone(type, f0, f1, dur, vol, at = 0) {
    const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + .02);
  }
  function hiss(f0, f1, dur, vol, q = 1.2, at = 0) {
    const t = ac.currentTime + at, s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = noise; b.type = 'bandpass'; b.Q.value = q; b.frequency.setValueAtTime(f0, t); b.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    s.connect(b); b.connect(g); g.connect(out); s.start(t, Math.random() * .5); s.stop(t + dur + .02);
  }
  const fx = {
    tap() { tone('sine', 520, 820, .09, .22); },
    poster() { hiss(500, 200, .12, .5, .7); tone('sine', 150, 60, .16, .5); [0, 3, 6].forEach((n, i) => tone('triangle', hz(57 + n), hz(57 + n), .3, .18, .12 + i * .1)); },
    zoomIn() { tone('sine', 300, 950, .2, .16); hiss(1800, 3600, .16, .08); },
    zoomOut() { tone('sine', 900, 320, .18, .14); },
    lock() { tone('sine', 1250, 1250, .05, .12); tone('sine', 1650, 1650, .06, .1, .06); },
    shoot() { tone('triangle', 200, 60, .18, .5); hiss(1500, 400, .22, .45, .6); tone('sine', 700, 1500, .22, .1, .04); },
    miss() { tone('sine', 260, 150, .18, .2); hiss(500, 250, .12, .2, .7); },
    wrong() { tone('triangle', 330, 300, .16, .3); tone('triangle', 247, 200, .3, .3, .19); [.5, .6, .7].forEach((a, i) => tone('sine', 700 + i * 80, 900 + i * 80, .07, .1, a)); },
    caught() { hiss(900, 2600, .18, .35, .8); [0, 4, 7, 12, 16].forEach((n, i) => tone('triangle', hz(67 + n), hz(67 + n), .26, .24, .05 + i * .07)); for (let i = 0; i < 4; i++) tone('triangle', i % 2 ? 740 : 560, i % 2 ? 560 : 740, .26, .13, .5 + i * .26); },
    clang() { [523, 1187, 1730, 2410].forEach((f, i) => tone('triangle', f, f * .98, .7 - i * .1, .2 / (i + 1))); hiss(2500, 900, .1, .4); },
    item() { [0, 5, 9].forEach((n, i) => tone('sine', hz(79 + n), hz(79 + n), .22, .18, i * .07)); },
    snatch() { hiss(2200, 700, .13, .4, .8); tone('square', 900, 300, .12, .1); },
    help() { [[880, 1320, 0], [1320, 880, .16], [880, 1400, .34]].forEach(([a, b, t]) => tone('triangle', a, b, .15, .22, t)); },
    bonk() { tone('sine', 420, 120, .14, .4); hiss(800, 300, .08, .3, .8); },
    danger() { [0, 1, 0, 1].forEach((n, i) => tone('square', hz(58 + n), hz(58 + n), .15, .07, i * .16)); },
    runner() { for (let i = 0; i < 6; i++) hiss(i % 2 ? 900 : 700, 400, .05, .35, 1, i * .09); tone('triangle', 500, 900, .3, .12); },
    bark() { for (const d of [0, .2]) tone('sawtooth', 520, 260, .09, .16, d); },
    horn() { tone('square', 370, 370, .16, .08); tone('square', 466, 466, .16, .08); tone('square', 370, 370, .26, .08, .22); tone('square', 466, 466, .26, .08, .22); },
    chop() { hiss(1800, 600, .05, .16, .7); },
    bell() { tone('sine', 1568, 1568, .4, .2); tone('sine', 1245, 1245, .5, .2, .16); },
    escape() { [7, 5, 3, 0].forEach((n, i) => tone('triangle', hz(60 + n), hz(59 + n), .2, .24, i * .13)); },
    back() { [0, 4, 7].forEach((n, i) => tone('sine', hz(76 + n), hz(76 + n), .18, .16, i * .06)); },
    over() { [[7, 0], [4, .2], [5, .4], [2, .6], [0, .85], [7, 1.15], [12, 1.3]].forEach(([n, a]) => { tone('triangle', hz(60 + n), hz(60 + n), .32, .24, a); tone('sine', hz(48 + n), hz(48 + n), .3, .12, a); }); },
    win() { [[0, 0], [4, .13], [7, .26], [12, .4], [7, .58], [12, .7], [16, .82], [19, .94]].forEach(([n, a]) => { tone('triangle', hz(67 + n), hz(67 + n), .36, .24, a); tone('square', hz(55 + n), hz(55 + n), .22, .05, a); }); },
  };
  // เพลงย่องๆ แบบนักสืบ เบสเดินวน 4 ห้อง
  const bas = [0, null, 7, null, 10, null, 7, 6, 5, null, 8, null, 7, null, 3, null, 0, null, 7, null, 12, null, 10, 7, 8, null, 7, null, 5, 3, 2, null],
        mel = [null, null, null, null, null, 12, 15, null, null, null, null, 14, null, 12, null, null, null, null, null, null, null, 19, 18, 15, null, null, 12, null, null, null, null, null];
  function tick() {
    if (!ac || !music || ac.state !== 'running') return;
    const sp = 60 / music.bpm / 2; if (nextT < ac.currentTime) nextT = ac.currentTime + .05;
    while (nextT < ac.currentTime + .15) {
      const i = step % 32, a = nextT - ac.currentTime + (i % 2 ? sp * .22 : 0), r = music.root;
      if (bas[i] != null) tone('triangle', hz(r - 12 + bas[i]), hz(r - 12 + bas[i]), .2, .13, a);
      if (mel[i] != null) tone('square', hz(r + 12 + mel[i]), hz(r + 12 + mel[i]), .09, .022, a);
      if (i % 4 === 2) hiss(6500, 5000, .04, .05, 1, a);
      nextT += sp; step++;
    }
  }
  return {
    unlock, tick,
    play(n) { if (ac && ac.state === 'running' && !muted) fx[n](); },
    music(m) { music = m; step = 0; }, pace(bpm) { if (music) music = { ...music, bpm }; },
    suspend() { ac?.suspend().catch(() => {}); try { speechSynthesis.cancel(); } catch {} },
    get muted() { return muted; }, get state() { return ac ? ac.state : 'none'; },
    toggle() { muted = !muted; if (out) out.gain.value = muted ? 0 : .8; try { localStorage.setItem('ps-mute', muted ? '1' : '0'); } catch {} if (muted) try { speechSynthesis.cancel(); } catch {} },
    say(s) { if (muted) return; try { const u = new SpeechSynthesisUtterance(s); u.lang = 'th-TH'; u.pitch = 1.3; u.rate = 1.05; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch {} },
  };
})();
