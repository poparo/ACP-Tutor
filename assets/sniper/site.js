// ตัวต่อระหว่างเว็บกับเกมตำรวจสไนเปอร์ โหลดก่อนไฟล์ของเกมทุกไฟล์ (ไฟล์อื่นในโฟลเดอร์นี้มาจาก _tools/sniper/import.mjs)
// รับค่าความยากและสถิติจาก assets/sniper.js ผ่าน parent.SniperHost แล้ววางปุ่มออกกับ Score Board ทับบนเกม
const { CFG, PLACES, SITE } = (() => {
  const host = parent.SniperHost, $ = id => document.getElementById(id), who = host.who, TOP = 5;
  const store = { // สถิติมาจากบัญชีของเด็กที่ login ป้ายฉากที่ผ่านแล้วแยกตามคน ที่เหลือ (เต็มจอ ปิดเสียง) จำตามเครื่อง
    get(k) { if (k === 'ps-best') return String(host.best()); try { return localStorage.getItem(k === 'ps-won' ? k + ':' + who : k); } catch { return null; } },
    set(k, v) { if (k === 'ps-best') return; try { localStorage.setItem(k === 'ps-won' ? k + ':' + who : k, v); } catch {} },
  };
  let mode = '', saved = Promise.resolve(''), note = '', timer = 0, round = 0;
  const size = () => { const m = Math.min(innerWidth, innerHeight), port = innerHeight > innerWidth * 1.05; $('site').style.setProperty('--q', Math.max(.72, Math.min(m / 390, port ? 1.4 : 1.2))); }; // เท่ากับปุ่มของเกม
  function show() { $('out').hidden = $('cup').hidden = !(mode === 'home' || mode === 'over'); if (host.free) $('cup').hidden = true; $('cup').classList.toggle('home', mode === 'home'); if (mode === 'home') $('rank').textContent = ''; }
  function row(r) { const li = document.createElement('li'); if (r.me) li.className = 'me'; for (const t of [r.rank, r.nick, r.n + ' คน']) { const s = document.createElement('span'); s.textContent = t; li.append(s); } $('bdl').append(li); }
  function board() {
    $('bd').hidden = false; $('bdl').textContent = ''; $('bdn').textContent = 'กำลังโหลด…'; $('bdx').focus();
    saved.then(() => host.top()).then(t => {
      const l = t.rows.slice(0, TOP), me = t.rows.find(x => x.me); $('bdl').textContent = '';
      $('bdn').textContent = (mode === 'over' && note ? note + ' · ' : '') + (l.length ? 'จับคนร้ายได้มากที่สุดของ ' + t.name : 'ยังไม่มีใครใน ' + t.name + ' จับคนร้ายได้');
      l.forEach(row); if (me && !l.includes(me)) { const g = document.createElement('li'); g.className = 'gap'; g.textContent = '⋯'; $('bdl').append(g); row(me); }
    }).catch(() => { $('bdn').textContent = 'โหลด Score Board ไม่ได้ ลองใหม่'; });
  }
  const shut = () => { $('bd').hidden = true; $('cv').focus(); };
  $('out').onclick = () => host.exit(); $('cup').onclick = board; $('bdx').onclick = shut; $('bd').onclick = e => { if (e.target === $('bd')) shut(); };
  for (const n of ['touchstart', 'touchmove', 'keydown', 'pointerdown']) $('site').addEventListener(n, e => { if (e.key === 'Escape') shut(); e.stopPropagation(); }, { passive: true }); // เกมกันการแตะทั้งหน้า ยกเว้นปุ่มของเว็บ
  addEventListener('resize', size); size();
  const quiet = () => { try { Snd.suspend(); } catch {} try { speechSynthesis.cancel(); } catch {} };
  window.SniperStop = quiet; addEventListener('pagehide', quiet);
  // ปุ่ม Back ของ Android (คู่กับ assets/back.js ดูความหมายของค่าที่คืนที่นั่น)
  for (const n of ['pointerup', 'touchend', 'click', 'keydown']) addEventListener(n, e => { if (e.isTrusted) host.tap(); }, true); // ไม่นับ .click() จากโค้ด
  const playing = () => !['', 'home', 'over'].includes(mode) && !dbg.s.paused; // dbg setPause home มาจาก game.js
  window.GameSite = {
    back() {
      if (!$('bd').hidden) { shut(); return 'step'; }
      if (mode === 'over') { home(); return 'step'; }
      if (mode === 'home' || !mode) return 'home';
      if (dbg.s.paused) { setPause(false); return 'step'; } // หน้าหยุดของเกมเอง
      setPause(true); return 'play';
    },
    resume() { setPause(false); $('cv').focus(); },
    home() { setPause(false); home(); },
  };
  // ตอนเต็มจอ Android ใช้ Back ครั้งแรกเพื่อออกจากเต็มจอ เว็บไม่ได้รับ Back ครั้งนั้น จึงถามหรือปิด Score Board ตอนหลุดจากเต็มจอแทน (ไม่นับตอนกดปุ่มเต็มจอในเกมเอง)
  let own = 0; for (const n of ['exitFullscreen', 'webkitExitFullscreen']) { const f = document[n]; if (f) document[n] = function () { own = Date.now(); return f.apply(document, arguments); }; }
  for (const n of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(n, () => { if (!document.fullscreenElement && !document.webkitFullscreenElement && Date.now() - own > 1500 && (playing() || !$('bd').hidden)) host.unfull(); });
  return { CFG: host.cfg, PLACES: host.places, SITE: {
    store,
    mode(m) { mode = m; clearTimeout(timer); round++; $('bd').hidden = true; $('out').hidden = $('cup').hidden = true; if (m === 'over') timer = setTimeout(show, 1600); else show(); }, // หน้าจบเกมรอให้ตัวเลขขึ้นก่อน
    over(n) { // หัวใจหมด: จับไม่ได้เลยไม่บันทึก
      note = ''; $('rank').textContent = ''; if (!n) { saved = Promise.resolve(''); return; } const me = round;
      saved = host.save(n).catch(() => 'บันทึกสถิติไม่สำเร็จ').then(t => { note = t; });
      saved.then(() => host.top()).then(t => { const x = t.rows.find(r => r.me); if (x && me === round - 1) $('rank').textContent = 'อันดับ ' + x.rank; }).catch(() => {});
    },
    ready(setBest) { window.SniperReady = true; host.sync().then(setBest).catch(() => {}); }, // สถิติจากเครื่องอื่นมาถึงทีหลัง
  } };
})();
