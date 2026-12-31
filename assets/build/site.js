// ตัวต่อระหว่างเว็บกับเกม Little Builder โหลดก่อนไฟล์ของเกมทุกไฟล์ (ไฟล์อื่นในโฟลเดอร์นี้มาจาก _tools/build/import.py)
{
  const host = parent.BuildHost;
  window.BUILD_KEY = 'build:' + host.who + ':'; // บ้านที่สร้างค้างไว้ จำตามเครื่อง แยกตามคน ไม่ปนกับข้อมูลของเว็บ
  document.getElementById('exit').onclick = () => host.exit();
  window.BuildReady = () => { try { return !!G.debug; } catch { return false; } }; // ไฟล์มาครบทุกไฟล์
  window.BuildStop = () => { try { G.sound.pause(true); G.renderer.forceContextLoss(); } catch {} }; // หยุดเสียงและคืนหน่วยความจำของภาพ 3 มิติ
  addEventListener('pagehide', window.BuildStop);

  // ปุ่ม Back ของ Android (คู่กับ assets/back.js ดูความหมายของค่าที่คืนที่นั่น)
  for (const t of ['pointerup', 'click', 'keydown']) addEventListener(t, e => { if (e.isTrusted) host.tap(); }, true); // ไม่นับ .click() จากโค้ด
  const el = id => document.getElementById(id), b = document.body;
  // เกมนี้ไม่มีคำสั่งหยุด จึงกักรอบวาดภาพไว้ระหว่างที่หน้าหยุดเปิดอยู่ (ไฟล์นี้โหลดก่อน game.js)
  const raf = window.requestAnimationFrame.bind(window); let held = false, wait = null;
  window.requestAnimationFrame = f => raf(t => { if (held) wait = f; else f(t); });
  const hold = p => { held = p; G.sound.pause(p || document.hidden); if (!p && wait) { const f = wait; wait = null; raf(f); } };
  addEventListener('visibilitychange', () => { if (held) G.sound.pause(true); }); // สลับแอปแล้วกลับมา game.js เปิดเสียงเอง (ฟังที่ window จึงทำงานหลัง game.js)
  let turn = 0; addEventListener('resize', () => { clearTimeout(turn); turn = setTimeout(() => { if (held) G.draw(); }, 120); }); // หมุนจอตอนหยุดอยู่ ภาพถูกล้าง ต้องวาดใหม่ 1 ครั้ง
  for (const t of ['keydown', 'pointermove']) addEventListener(t, e => { if (held) e.stopImmediatePropagation(); }, true); // นิ้วที่ลากค้างไว้
  // หน้าหยุดและหน้ายืนยัน: ใช้สีและไอคอนของเกม สร้างจากไฟล์นี้เพราะ index.html ถูก import.py เขียนทับ
  document.head.insertAdjacentHTML('beforeend', '<style>#halt{position:fixed;inset:0;z-index:5;display:grid;place-items:center;padding:14px;overflow:auto;background:rgba(43,35,32,.5)}#halt[hidden],#halt [hidden]{display:none}#halt>div{box-sizing:border-box;width:min(100%,360px);padding:20px;display:grid;gap:14px;text-align:center;border-radius:28px;background:var(--paper);box-shadow:0 7px 0 var(--line)}#halt h1{margin:0;font-size:30px;line-height:1.3;color:var(--ink);text-shadow:none;-webkit-text-stroke:0}#halt p{margin:0;font-size:18px}#halt button{display:flex;align-items:center;justify-content:center;gap:10px;min-height:58px;padding:0 16px;border-radius:20px;font-size:20px;font-weight:700;background:var(--sun);box-shadow:0 5px 0 var(--sun2)}#halt button svg{width:32px;height:32px;flex:none}#halt [data-first]{color:#fff;background:var(--go);box-shadow:0 5px 0 var(--go2)}#halt [data-h=quit],#halt [data-h=out]{background:#fff;box-shadow:inset 0 0 0 3px var(--line),0 5px 0 var(--line)}#halt .trio{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}#halt .trio button{flex-direction:column;gap:2px;min-height:72px;padding:6px 2px;font-size:15px;line-height:1.2;background:#e4f3fb;box-shadow:0 5px 0 #b9d6e6}#halt .duo{display:grid;gap:14px}#halt #hSay{font-size:16px}#halt [data-pane=house]{position:fixed;inset:0;width:auto;padding:0;background:none;box-shadow:none;border-radius:0}#halt [data-pane=house] button{position:absolute;left:50%;bottom:calc(18px + var(--b));transform:translateX(-50%);padding:0 28px}.hexample #halt{background:none}.hexample #halt [data-pane=house]{background:rgba(43,35,32,.18)}.hexample #ex{z-index:4}.hexample #mute,.hexample #exit,.hexample .rb,.hexample #stick,.hexample #bar{visibility:hidden}#halt button:active{transform:translateY(4px);box-shadow:none}@media(max-height:560px){#halt>div{width:min(100%,520px);padding:12px 18px;gap:10px}#halt .duo{grid-template-columns:1.25fr 1fr;gap:10px}#halt .duo button{font-size:17px;padding:0 6px}#halt [data-pane=house] button{left:calc(18px + var(--l));transform:none}#halt .trio button{min-height:62px}#halt button{min-height:50px}#halt h1{font-size:24px}}</style>');
  const X = '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M12 12l24 24M36 12L12 36" fill="none" stroke="#2b2320" stroke-width="7" stroke-linecap="round"/></svg>', ICO = n => `<svg viewBox="0 0 48 48" aria-hidden="true"><use href="#i-${n}"/></svg>`;
  const TALK = '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M8 9h32a3 3 0 0 1 3 3v19a3 3 0 0 1-3 3H24l-9 8v-8H8a3 3 0 0 1-3-3V12a3 3 0 0 1 3-3z" fill="#2b2320"/><path d="M13 18h22M13 25h14" stroke="#fff" stroke-width="4" stroke-linecap="round"/></svg>';
  b.insertAdjacentHTML('beforeend', `<div id="halt" role="dialog" aria-modal="true" aria-label="พักก่อน" hidden><div data-pane="pause"><h1>พักก่อน</h1><button type="button" data-h="go" data-first>${ICO('play')}เล่นต่อ</button><div class="trio"><button type="button" id="hSnd"></button><button type="button" id="hHint">${TALK}ฟังคำบอก<br>อีกครั้ง</button><button type="button" data-to="house">${ICO('home')}ดูบ้าน<br>ตัวอย่าง</button></div><p id="hSay" role="status" hidden></p><div class="duo"><button type="button" data-h="home">${ICO('home')}กลับสู่เมนูหลัก</button><button type="button" data-h="quit">${X}ออกเกม</button></div></div>` +
    `<div data-pane="sure" hidden><h1>เลิกสร้างแล้วเหรอ</h1><p>บ้านที่สร้างไว้ยังอยู่ กลับมาทำต่อได้</p><button type="button" data-h="stay" data-first>${ICO('play')}เล่นต่อ</button><button type="button" data-h="out">${X}ยืนยัน</button></div><div data-pane="house" hidden><button type="button" data-h="stay" data-first>กลับ</button></div></div>`);
  const finish = () => { // ชิ้นที่กำลังลอยเข้าที่ หรือหลุมที่กำลังขุด/เท ยังไม่ถูกจำ เร่งให้เสร็จก่อน ไม่งั้นงานชิ้นนั้นหาย
    G.sound.mute(true); // หยุดเสียงพูด และไม่ให้มีเสียงระหว่างเร่งงาน
    for (let i = 0; i < 200 && G.tweens.length; i++) G.tick(.05);
  };
  const halt = host.halt(el('halt'), { go: () => hold(false), stay: () => hold(false), home() {
    hold(false); finish(); b.classList.remove('painting', 'decor');
    el('homesbtn').click(); // ปุ่ม "เลือกบ้าน" ของเกมเอง
    G.sound.mute(el('mute').getAttribute('aria-pressed') === 'true');
  } });
  el('halt').addEventListener('click', e => { if (e.target.closest('[data-h=out]')) finish(); }, true);
  // option ของหน้าหยุด ใช้ปุ่มเดิมของเกมทั้งหมด (ปุ่มเดิมเปิดเสียงเกมให้เอง จึงต้องพักเสียงกลับ)
  const snd = () => { const off = el('mute').getAttribute('aria-pressed') === 'true'; el('hSnd').innerHTML = el('mute').innerHTML + (off ? 'เปิดเสียง' : 'ปิดเสียง'); el('hSnd').className = off ? 'off' : ''; };
  document.head.insertAdjacentHTML('beforeend', '<style>#hSnd .x,#hSnd.off .w{display:none}#hSnd.off .x{display:block}</style>');
  el('hSnd').onclick = () => { el('mute').click(); G.sound.pause(true); snd(); };
  el('hHint').onclick = () => { el('hint').click(); G.sound.engine(null, 0); el('hSay').textContent = el('hint').textContent; el('hSay').hidden = false; }; // เครื่องที่ไม่มีเสียงไทยหรือปิดเสียงอยู่ ยังอ่านได้
  // บ้านตัวอย่างขยายเฉพาะตอนเปิดหน้านั้น ดูจาก pane เพราะปิดได้ทั้งปุ่มกลับ แตะที่ว่าง และ Back
  const house = el('halt').querySelector('[data-pane=house]'); house.addEventListener('click', e => { if (e.target === house) halt.back(); });
  new MutationObserver(() => { const on = !house.hidden && halt.on; if (on === b.classList.contains('hexample')) return; b.classList.toggle('hexample', on); el('ex').classList.toggle('big', on); G.layout(); G.draw(); }).observe(el('halt'), { attributes: true, subtree: true, attributeFilter: ['hidden'] });
  window.GameSite = {
    back() {
      const v = b.dataset.v;
      if (halt.on) { halt.back(); return 'step'; }
      if (!b.classList.contains('ready')) return 'out';
      if (v === 'title') { hold(true); halt.ask(); return 'step'; }
      if (v === 'end') { el('homesbtn').click(); return 'step'; } // บ้านเสร็จแล้ว: กลับหน้าเลือกบ้าน
      if (el('ex').classList.contains('big')) { el('ex').click(); return 'step'; } // บ้านตัวอย่างที่ขยายอยู่
      hold(true); snd(); el('hSay').hidden = true; halt.open(); return 'step';
    },
  };
}
