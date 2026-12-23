/* เสียงทั้งหมดสังเคราะห์ในเบราว์เซอร์ ไม่มีไฟล์เสียง เริ่มหลังแตะจอครั้งแรกเท่านั้น */
(function () {
  'use strict';
  var A = null, out, noise, wet, bite, drone = null, muted = false, mode = 'kid', beat = 0, beatT = 0;
  try { muted = localStorage.getItem('lift-mute') === '1'; } catch (e) {}

  function init() {
    if (!A) {
      var C = window.AudioContext || window.webkitAudioContext; if (!C) return;
      A = new C(); out = A.createGain(); out.gain.value = muted ? 0 : .8;
      var k = A.createDynamicsCompressor(); k.threshold.value = -14; k.ratio.value = 8; out.connect(k); k.connect(A.destination);
      // ห้องก้องกับเสียงแตก ใช้กับโหมดหลอนเต็มที่
      var ir = A.createBuffer(2, A.sampleRate * 2.4 | 0, A.sampleRate), n;
      for (var ch = 0; ch < 2; ch++) { var q = ir.getChannelData(ch); for (n = 0; n < q.length; n++) q[n] = (Math.random() * 2 - 1) * Math.pow(1 - n / q.length, 3.2); }
      wet = A.createConvolver(); wet.buffer = ir; var wg = A.createGain(); wg.gain.value = .5; wet.connect(wg); wg.connect(out);
      bite = A.createWaveShaper(); var cu = new Float32Array(257); for (n = 0; n < 257; n++) cu[n] = Math.tanh((n / 128 - 1) * 5);
      bite.curve = cu; var bg = A.createGain(); bg.gain.value = .34; bite.connect(bg); bg.connect(out); bg.connect(wet);
      noise = A.createBuffer(1, A.sampleRate * 2, A.sampleRate);
      var d = noise.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (A.state !== 'running') A.resume().catch(function () {});
  }
  function env(g, t, a, peak, dur) { g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + dur); }
  function send(g, to, pan) { // โหมดหลอน: เสียงก้องและแยกซ้ายขวาได้
    if (to) { g.connect(to); return; }
    if (pan && A.createStereoPanner) { var p = A.createStereoPanner(); p.pan.value = pan; g.connect(p); g = p; }
    g.connect(out); if (mode === 'full') g.connect(wet);
  }
  function tone(type, f, dur, vol, at, a, to, pan) { // f = ความถี่เดียว หรือ [[เวลา, ความถี่], ...]
    var t = A.currentTime + (at || 0), o = A.createOscillator(), g = A.createGain(); o.type = type;
    if (typeof f === 'number') o.frequency.value = f;
    else f.forEach(function (p, i) { o.frequency[i ? 'exponentialRampToValueAtTime' : 'setValueAtTime'](p[1], t + p[0]); });
    env(g, t, a || .01, vol, dur); o.connect(g); send(g, to, pan); o.start(t); o.stop(t + dur + .05); return o;
  }
  function hiss(type, f, q, dur, vol, at, a, f2, to, pan) {
    var t = A.currentTime + (at || 0), s = A.createBufferSource(), b = A.createBiquadFilter(), g = A.createGain();
    s.buffer = noise; s.loop = true; b.type = type; b.frequency.setValueAtTime(f, t); if (f2) b.frequency.exponentialRampToValueAtTime(f2, t + dur); b.Q.value = q;
    env(g, t, a || .01, vol, dur); s.connect(b); b.connect(g); send(g, to, pan); s.start(t, Math.random()); s.stop(t + dur + .05);
  }
  var FX = {
    tap: function () { tone('square', 520, .05, .06); },
    good: function () { tone('triangle', 660, .14, .2); tone('triangle', 990, .2, .18, .08); },
    bad: function () { tone('sawtooth', [[0, 190], [.25, 90]], .28, .16); },
    step: function () { hiss('lowpass', 240, 1, .11, .4); },
    // เท้าผีตามมาตอนรอลิฟต์ v = ใกล้แค่ไหน 0 ถึง 1
    near: function (v) { var k = mode === 'kid' ? .45 : 1; hiss('lowpass', 150 + 170 * v, 1, .2, k * (.2 + .75 * v)); tone('sine', [[0, 78], [.12, 44]], .22, k * (.12 + .5 * v)); },
    // โผล่ระหว่างวิ่ง โหมดหลอนเบากว่าตอนตาย โหมดเด็กเป็นเสียงจ๊ะเอ๋
    sting: function () { [1, 1.06, 1.5].forEach(function (m, i) { tone('sawtooth', [[0, 520 * m], [.05, 1240 * m], [.5, 620 * m]], .6, .19 - i * .03, 0, .006, bite); }); hiss('bandpass', 2600, .8, .5, .4, 0, .006, 900, bite); tone('sine', [[0, 100], [.35, 36]], .6, .7); },
    peek: function () { tone('triangle', [[0, 330], [.14, 590]], .22, .2, 0, .02); tone('triangle', [[0, 590], [.2, 700]], .34, .2, .24, .02); },
    crash: function () { hiss('bandpass', 900, .8, .3, .5); tone('triangle', [[0, 160], [.2, 50]], .25, .4); },
    ding: function () { tone('sine', 1046, 1.1, .22); tone('sine', 784, 1.4, .2, .22); },
    door: function () { hiss('lowpass', 300, 2, 1, .35, 0, .2, 160); tone('sawtooth', 48, .9, .08, 0, .2); },
    creak: function () { tone('sawtooth', [[0, 210], [.3, 150], [.6, 260], [.9, 130]], 1, .06, 0, .2); },
    whisper: function () { var side = Math.random() < .5 ? -1 : 1; for (var i = 0; i < 6; i++) hiss('bandpass', 1500 + Math.random() * 2200, 5, .2, .22, i * .17 + Math.random() * .05, .06, 0, null, side * (i < 3 ? .9 : -.9)); }, // กระซิบหูหนึ่งแล้วย้ายไปอีกหู
    call: function () { if (mode === 'kid') { tone('triangle', [[0, 420], [.25, 560], [.7, 400]], .8, .16, 0, .1); } else { tone('sawtooth', [[0, 205], [.4, 235], [1.1, 170]], 1.2, .06, 0, .2); FX.whisper(); } },
    giggle: function () { for (var i = 0; i < 5; i++) tone('triangle', [[0, 820 - i * 40], [.07, 620 - i * 40]], .1, .13, i * .11); },
    sniff: function () { hiss('bandpass', 1100, 2, .28, .26, 0, .12, 2100); hiss('bandpass', 1100, 2, .22, .24, .36, .1, 2300); },
    fall: function () { hiss('bandpass', 400, 1, 1.3, .5, 0, .3, 1800); tone('sine', [[0, 500], [1.2, 70]], 1.25, .25); hiss('lowpass', 180, 1, .4, .9, 1.25); },
    scare: function () {
      if (mode === 'kid') { tone('triangle', [[0, 240], [.12, 620], [.55, 300]], .65, .34, 0, .02); tone('sine', [[0, 120], [.3, 60]], .4, .3); return; }
      [1, 1.06, 1.49, .53].forEach(function (m, i) { tone('sawtooth', [[0, 420 * m], [.07, 1180 * m], [.22, 1010 * m], [.4, 1290 * m], [.62, 940 * m], [1.25, 300 * m]], 1.3, .3 - i * .04, 0, .008, bite); });
      hiss('bandpass', 2900, .8, 1.1, .7, 0, .006, 900, bite); hiss('highpass', 5200, .7, .5, .3, 0, .005);
      tone('sine', [[0, 110], [.5, 31]], 1.1, .95); tone('square', [[0, 61], [.9, 38]], 1, .25, 0, .01, bite);
    },
    // จอแตก v = ขั้นที่เท่าไร
    glass: function (v) { var k = (mode === 'kid' ? .5 : 1) * (.7 + .06 * (v || 1)); hiss('highpass', 5200, 1, .09, k * .4, 0, .002); hiss('bandpass', 3100, 3, .16, k * .3, .02, .002); for (var i = 0; i < 5; i++) tone('triangle', 2400 + Math.random() * 2600, .12 + Math.random() * .12, k * .05, .03 + i * .035 + Math.random() * .03, .002); },
    // ประตูปิดกระแทก และลิฟต์กระตุกตอนไฟตก
    bang: function () { var k = mode === 'kid' ? .5 : 1; hiss('lowpass', 420, 1, .22, k * .7); tone('sine', [[0, 120], [.18, 42]], .3, k * .6); tone('triangle', [[0, 310], [.1, 190]], .16, k * .12); },
    jolt: function () { var k = mode === 'kid' ? .5 : 1; hiss('lowpass', 260, 1, .5, k * .8); tone('sine', [[0, 90], [.4, 34]], .6, k * .7); tone('sawtooth', [[0, 240], [.75, 38]], .8, k * .09, .05, .02); },
    light: function () { tone('square', 120, .12, .05); hiss('highpass', 4000, 1, .06, .12); },
    // เสียงดูดขึ้นแล้วเงียบกริบ ก่อนผีโผล่
    swell: function () {
      var t = A.currentTime, o = A.createOscillator(), g = A.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(58, t); o.frequency.linearRampToValueAtTime(74, t + .45);
      g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.2, t + .42); g.gain.linearRampToValueAtTime(.0001, t + .45); o.connect(g); g.connect(out); o.start(t); o.stop(t + .5);
    },
    breath: function () { var p = Math.random() < .5 ? -.8 : .8; hiss('bandpass', 620, 1.6, 1.1, .16, 0, .7, 980, null, p); hiss('bandpass', 760, 1.4, 1.5, .2, 1.25, .25, 330, null, p); hiss('bandpass', 95, 6, 1.3, .4, 1.25, .3, 0, null, p); },
    scrape: function () { for (var i = 0; i < 9; i++) hiss('bandpass', 1700 + Math.random() * 1500, 14, .16, .2, i * .1 + Math.random() * .05, .03); tone('sawtooth', [[0, 1310], [.5, 1190], [1, 1420]], 1, .02, 0, .3); },
    win: function () { [523, 659, 784, 1046].forEach(function (f, i) { tone('triangle', f, .7, .2, i * .15); }); }
  };
  (window.LiftGame = window.LiftGame || {}).snd = {
    init: init,
    mode: function (m) { mode = m; },
    play: function (n, v) { if (A && !muted && A.state === 'running') FX[n](v); },
    muted: function () { return muted; },
    mute: function (v) { muted = v; try { localStorage.setItem('lift-mute', v ? '1' : '0'); } catch (e) {} if (A) out.gain.setTargetAtTime(v ? 0 : .8, A.currentTime, .03); },
    // เสียงบรรยากาศ: ระดับ 0 ถึง 1 เรียกซ้ำได้ทุกเฟรม
    ambient: function (level) {
      if (!A) return;
      if (!drone) {
        drone = A.createGain(); drone.gain.value = 0; drone.connect(out);
        [[41, .5], [43.5, .4], [61.7, .2]].forEach(function (p) { var o = A.createOscillator(), g = A.createGain(); o.type = 'sawtooth'; o.frequency.value = p[0]; g.gain.value = p[1] * .35; var f = A.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 170; o.connect(f); f.connect(g); g.connect(drone); o.start(); });
        var s = A.createBufferSource(), b = A.createBiquadFilter(), g2 = A.createGain(); s.buffer = noise; s.loop = true; b.type = 'bandpass'; b.frequency.value = 330; b.Q.value = 6; g2.gain.value = .12; s.connect(b); b.connect(g2); g2.connect(drone); s.start();
      }
      drone.gain.setTargetAtTime(level * (mode === 'kid' ? .55 : .95), A.currentTime, .4);
    },
    // หัวใจ: danger 0 ถึง 1 ยิ่งใกล้ยิ่งเต้นเร็ว
    heart: function (danger, dt) {
      if (danger <= .05) { beatT = .2; return 0; }
      beatT -= dt; beat = Math.max(0, beat - dt * 4);
      if (beatT <= 0) { beatT = 1.05 - danger * .62; beat = 1; if (A && !muted) { var v = (.25 + danger * .45); tone('sine', [[0, 72], [.12, 44]], .16, v); tone('sine', [[0, 62], [.12, 38]], .16, v * .7, .19); } }
      return beat;
    },
    sleep: function (s) { if (A) A[s ? 'suspend' : 'resume']().catch(function () {}); }
  };
})();
