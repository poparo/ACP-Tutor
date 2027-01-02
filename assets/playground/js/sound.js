// Short, soft sounds made in code, after the ones in Rift. The music is in js/music.js.
{
  let ac, out, on = true, tunes = true; const last = {};
  const tone = (type, a, b, len, vol, at = 0) => { if (!ac || !on) return; const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(a, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, b), t + len); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0008, t + len); o.connect(g).connect(out); o.start(t); o.stop(t + len + .02); };
  let nb; const hiss = (f, len, vol, q = 1, at = 0) => { if (!ac || !on) return; const t = ac.currentTime + at, s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); if (!nb) { nb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } s.buffer = nb; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0008, t + len); s.connect(b).connect(g).connect(out); s.start(t, Math.random() * .5); s.stop(t + len); };
  const S = {
    freeze() { tone('sine', 1600, 620, .22, .16); tone('triangle', 2200, 1400, .18, .08, .04); hiss(2600, .25, .16, .9); tone('sine', 190, 70, .2, .25); },
    thaw() { [523, 784, 1047].forEach((f, i) => tone('triangle', f, f * 1.02, .2, .15, i * .07)); hiss(1700, .2, .1, .7); },
    shoes() { [392, 523, 659, 1047].forEach((f, i) => tone('triangle', f, f * 1.1, .1, .14, i * .05)); }, shield() { tone('sine', 420, 840, .25, .16); tone('triangle', 840, 1260, .3, .08, .1); }, block() { tone('triangle', 900, 300, .16, .2); tone('sine', 240, 90, .2, .25); },
    jump() { tone('sine', 260, 520, .13, .12); }, duck() { tone('sine', 380, 210, .1, .1); }, leaf() { hiss(3200, .16, .1, .6); hiss(2100, .14, .08, .6, .08); },
/* the small speaker of a phone cannot play the low thump alone */ beat() { tone('sine', 78, 46, .13, .5); tone('sine', 70, 42, .15, .4, .17); tone('triangle', 250, 130, .11, .3); tone('triangle', 220, 115, .12, .24, .17); G.music.duck(); }, call() { tone('triangle', 660, 880, .14, .16); tone('triangle', 880, 660, .2, .16, .17); },
    tick() { tone('triangle', 620, 620, .08, .15); }, go() { tone('triangle', 784, 784, .1, .16); tone('triangle', 1175, 1175, .3, .16, .1); }, hurry() { tone('square', 990, 990, .06, .05); },
    won() { [392, 523, 659, 784, 1047].forEach((f, i) => tone('triangle', f, f, .4, .15, i * .1)); }, lost() { [440, 370, 294, 220].forEach((f, i) => tone('triangle', f, f * .97, .3, .15, i * .15)); },
    zombie() { tone('sawtooth', 150, 62, .55, .16); tone('sawtooth', 113, 52, .6, .12, .05); tone('triangle', 420, 190, .3, .1); }, dash() { hiss(900, .3, .2, .7); tone('sawtooth', 110, 210, .22, .08); }, throw() { tone('sine', 300, 720, .14, .12); hiss(1500, .12, .08); }, splash() { hiss(1300, .28, .24, .6); hiss(3000, .18, .12, .7, .03); tone('sine', 520, 150, .16, .12); },
    lights() { tone('square', 120, 40, .5, .1); tone('triangle', 700, 90, .6, .12); hiss(600, .3, .12); }, poof() { hiss(900, .4, .22, .6); tone('sine', 600, 180, .35, .14); }, thud() { tone('sine', 150, 45, .22, .32); hiss(500, .18, .2, .8); tone('triangle', 900, 500, .1, .07, .05); },
    click() { tone('triangle', 520, 690, .06, .12); }, no() { tone('triangle', 220, 160, .18, .16); }
  };
  G.sound = new Proxy(S, { get: (o, k) => (...a) => { const n = performance.now(); if (n - (last[k] || 0) < 45) return; last[k] = n; o[k] && o[k](...a); } });
  // A phone lets a page make sound only from inside a finished touch (pointerup, click), not from the finger coming down. An iPhone with its silent switch on also needs to be told that this is a game to be heard; the game has its own sound button.
  G.wake = () => { if (document.hidden) return; if (!ac) { try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (_) {} try { ac = new (window.AudioContext || webkitAudioContext)(); out = ac.createDynamicsCompressor(); const g = ac.createGain(); g.gain.value = .8; out.connect(g).connect(ac.destination); } catch (_) { return; } G.music.start(ac, out); } if (ac.state !== 'running') ac.resume().catch(() => {}); };
  document.addEventListener('visibilitychange', () => { if (!ac) return; if (document.hidden) ac.suspend().catch(() => {}); else G.wake(); });
  G.mute = v => { on = !v; G.music.on(on && tunes); }; G.tunes = v => { tunes = v; G.music.on(on && tunes); };
}
