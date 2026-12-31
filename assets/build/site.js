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
  // เกมนี้ไม่มีคำสั่งหยุด จึงกักรอบวาดภาพไว้ระหว่างที่กล่องถามเปิดอยู่ (ไฟล์นี้โหลดก่อน game.js)
  const raf = window.requestAnimationFrame.bind(window); let held = false, wait = null;
  window.requestAnimationFrame = f => raf(t => { if (held) wait = f; else f(t); });
  const hold = p => { held = p; G.sound.pause(p || document.hidden); if (!p && wait) { const f = wait; wait = null; raf(f); } };
  addEventListener('visibilitychange', () => { if (held) G.sound.pause(true); }); // สลับแอปแล้วกลับมา game.js เปิดเสียงเอง (ฟังที่ window จึงทำงานหลัง game.js)
  for (const t of ['keydown', 'pointermove']) addEventListener(t, e => { if (held) e.stopImmediatePropagation(); }, true); // นิ้วที่ลากค้างไว้
  window.GameSite = {
    back() {
      const v = b.dataset.v;
      if (!b.classList.contains('ready') || v === 'title') return 'home';
      if (v === 'end') { el('homesbtn').click(); return 'step'; } // บ้านเสร็จแล้ว: กลับหน้าเลือกบ้าน
      if (el('ex').classList.contains('big')) { el('ex').click(); return 'step'; } // บ้านตัวอย่างที่ขยายอยู่
      hold(true); return 'play';
    },
    resume() { hold(false); },
    home() {
      hold(false);
      G.sound.mute(true); // หยุดเสียงพูด และไม่ให้มีเสียงระหว่างเร่งงานข้างล่าง
      for (let i = 0; i < 200 && G.tweens.length; i++) G.tick(.05); // ชิ้นที่กำลังลอยเข้าที่ หรือหลุมที่กำลังขุด/เท ยังไม่ถูกจำ เร่งให้เสร็จก่อน ไม่งั้นงานชิ้นนั้นหาย
      b.classList.remove('painting', 'decor');
      el('homesbtn').click(); // ปุ่ม "เลือกบ้าน" ของเกมเอง
      G.sound.mute(el('mute').getAttribute('aria-pressed') === 'true');
    },
  };
}
