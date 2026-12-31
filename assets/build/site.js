// ตัวต่อระหว่างเว็บกับเกม Little Builder โหลดก่อนไฟล์ของเกมทุกไฟล์ (ไฟล์อื่นในโฟลเดอร์นี้มาจาก _tools/build/import.py)
{
  const host = parent.BuildHost;
  window.BUILD_KEY = 'build:' + host.who + ':'; // บ้านที่สร้างค้างไว้ จำตามเครื่อง แยกตามคน ไม่ปนกับข้อมูลของเว็บ
  document.getElementById('exit').onclick = () => host.exit();
  window.BuildReady = () => { try { return !!G.debug; } catch { return false; } }; // ไฟล์มาครบทุกไฟล์
  window.BuildStop = () => { try { G.sound.pause(true); G.renderer.forceContextLoss(); } catch {} }; // หยุดเสียงและคืนหน่วยความจำของภาพ 3 มิติ
  addEventListener('pagehide', window.BuildStop);

  // ปุ่ม Back ของ Android (คู่กับ build.js) คืนค่า true = เกมรับไว้แล้ว กลับไปหน้าเลือกบ้าน, false = ออกไปหน้ารวมเกม
  for (const t of ['pointerup', 'click', 'keydown']) addEventListener(t, e => { if (e.isTrusted) host.tap(); }, true); // ไม่นับ .click() จากโค้ด
  window.BuildBack = () => {
    const el = id => document.getElementById(id), b = document.body;
    if (!b.classList.contains('ready') || b.dataset.v === 'title') return false;
    G.sound.mute(true); // หยุดเสียงพูด และไม่ให้มีเสียงระหว่างเร่งงานข้างล่าง
    for (let i = 0; i < 200 && G.tweens.length; i++) G.tick(.05); // ชิ้นที่กำลังลอยเข้าที่ หรือหลุมที่กำลังขุด/เท ยังไม่ถูกจำ เร่งให้เสร็จก่อน ไม่งั้นงานชิ้นนั้นหาย
    b.classList.remove('painting', 'decor');
    el('homesbtn').click(); // ปุ่ม "เลือกบ้าน" ของเกมเอง
    G.sound.mute(el('mute').getAttribute('aria-pressed') === 'true');
    return true;
  };
}
