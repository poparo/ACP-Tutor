// The music, made in code and written for this game, so there is no file to fetch and nothing to license. A tune is 16 bars of 8 steps; notes are handed to the sound system a moment before they are due.
{
  const SEMI = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 }, hz = n => { const m = /^([a-g])([#b]?)(\d)$/.exec(n); return 440 * 2 ** ((SEMI[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (m[3] - 4) * 12 - 9) / 12); };
  const CH = { C: 'c3 g3 e4 g4', F: 'f3 c3 f4 a4', G: 'g3 d3 d4 g4', Am: 'a3 e3 e4 a4', Dm: 'd3 a3 f4 a4', Gm: 'g3 d3 d4 g4', Bb: 'bb2 f3 d4 f4', A: 'a2 e3 c#4 e4', Eb: 'eb3 bb2 g4 bb4' };
  const tune = (chords, song) => { const c = chords.split(' ').map(k => CH[k].split(' ').map(hz)), m = song.trim().split(/\s+/).map(n => n === '.' ? 0 : hz(n)); if (m.length !== c.length * 8) throw new Error('music: ' + m.length + ' steps'); return { c, m }; };
  // by day: bouncy, in C. By night: on tiptoe, in D minor, more cheeky than scary
  const DAY = tune('C F G C Am F G C F C G Am F G C C', `
    e5 . g5 . e5 c5 d5 .   f5 . a5 . f5 d5 c5 .   d5 . g5 . b4 d5 f5 .   e5 . c5 . . g4 c5 .
    a4 c5 e5 . c5 . a4 .   a4 c5 f5 . e5 . d5 .   g4 b4 d5 . g5 f5 d5 .  c5 . e5 . c5 . . .
    a5 . . g5 f5 . a5 .    g5 . . e5 c5 . e5 .    d5 . e5 . f5 . d5 .    e5 . . c5 a4 . . .
    f5 g5 a5 . f5 . c5 .   d5 e5 f5 . g5 . b5 .   c6 . g5 . e5 . g5 .    c6 . . . . g4 a4 b4`);
  const NIGHT = tune('Dm Dm Bb A Dm Gm A Dm Gm Dm Eb A Gm Dm A Dm', `
    d5 . . f5 . e5 d5 .    . a4 . d5 . . . .      bb4 . . d5 . f5 e5 .   . c#5 . . e5 . . .
    d5 . f5 . a5 . g#5 .   g5 . . d5 . bb4 . .    a4 . c#5 . e5 . g5 .   f5 . e5 . d5 . . .
    bb5 . . a5 g5 . . d5   a5 . . f5 d5 . . .     g5 . bb5 . eb5 . . .   e5 . . . c#5 . a4 .
    g4 bb4 d5 . g5 . . .   f5 . d5 . a4 . . .     c#5 . e5 . g5 . bb5 .  a5 . . . d5 . . .`);
  // beat = steps a minute
  const TUNES = { menu: { ...DAY, beat: 208, vol: .75, soft: true }, day: { ...DAY, beat: 264, vol: 1.1 }, night: { ...NIGHT, beat: 196, vol: 1.2, dark: true } };
  const AHEAD = .3; let on = true, want = null, fast = false, now = null, step = 0, next = 0, bus = null, low = null, air = null, home = null;
  const note = (type, f, t, len, vol, to = low) => { const o = home.createOscillator(), g = home.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.0006, t + len); o.connect(g).connect(to); o.start(t); o.stop(t + len + .02); return o; };
  const tap = (t, len, vol) => { const s = home.createBufferSource(), g = home.createGain(); s.buffer = air; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0006, t + len); s.connect(g).connect(bus); s.start(t, Math.random() * .3); s.stop(t + len); };
  const play = (T, i, t, d) => {
    const k = i % 8, bar = Math.floor(i / 8), c = T.c[bar], m = T.m[i];
    if (T.dark) {
      if (m) { note('sine', m, t, .7, .16); note('sine', m * 3, t, .18, .03); } if (k === 0 || k === 3 || k === 6) note('triangle', c[k === 6 ? 1 : 0], t, .24, .24);
      if (k === 4) { note('triangle', c[2], t, .12, .05); note('triangle', c[3], t, .12, .05); } if (k % 2) tap(t, .03, .018);
      if (i === 60 || i === 124) for (const [a, b] of [[0, .3], [.42, .7]]) { const o = note('sine', 392, t + a, b, .07); o.frequency.linearRampToValueAtTime(330, t + a + b); } // an owl, far away
      return;
    }
    if (m) { note('triangle', m, t, d * 1.7, .2); if (!T.soft) note('square', m, t, .07, .022); } if (k % 4 === 0) note('triangle', c[k ? 1 : 0], t, .26, .26);
    if (k % 4 === 2) { note('triangle', c[2], t, .13, .07); note('triangle', c[3], t, .13, .07); } if (!T.soft) { if (k % 2) tap(t, .04, .04); if (k === 4) tap(t, .1, .09); }
  };
  const fill = () => {
    if (!home || home.state !== 'running') return; const w = on ? want : null, t0 = home.currentTime;
    if (w !== now) { now = w; step = 0; next = t0 + .12; const g = bus.gain; g.cancelScheduledValues(t0); g.setTargetAtTime(w ? TUNES[w].vol : 0, t0, w ? .05 : .08); }
    if (!now) return; const T = TUNES[now]; if (next < t0) next = t0 + .03; // the phone was busy: go on from here, do not catch up
    while (next < t0 + AHEAD) { const d = 60 / T.beat / (fast ? 1.28 : 1); play(T, step, next, d); next += d; step = (step + 1) % T.m.length; }
  };
  G.music = {
    TUNES, get now() { return now; },
    // the sound system is ready (js/sound.js)
    start(ac, out) { if (home) return; home = ac; bus = ac.createGain(); bus.gain.value = 0; low = ac.createBiquadFilter(); low.type = 'lowpass'; low.frequency.value = 3600; low.connect(bus); bus.connect(out); air = ac.createBuffer(1, ac.sampleRate / 2, ac.sampleRate); const d = air.getChannelData(0); let p = 0; for (let i = 0; i < d.length; i++) { const v = Math.random() * 2 - 1; d[i] = v - p; p = v; } setInterval(fill, 90); fill(); },
    on(v) { on = v; fill(); }, want(w, hurry) { const c = w !== want; want = w; fast = !!hurry; if (c) fill(); },
    // step back for a moment, so that a warning is heard
    duck() { if (!now) return; const g = bus.gain, t = home.currentTime, v = TUNES[now].vol; g.cancelScheduledValues(t); g.setTargetAtTime(v * .4, t, .03); g.setTargetAtTime(v, t + .4, .15); }
  };
}
