// ตัวต่อระหว่างเว็บกับ Monster Playground โหลดก่อนไฟล์ของเกมทุกไฟล์
{
  const host = parent.PlayHost;
  window.SITE = { key: 'playground:' + host.who, exit: () => host.exit() }; // ตัวละคร เวลา ความเก่ง และเสียงที่เลือกไว้ จำตามเครื่อง แยกตามคน
  document.getElementById('exit').onclick = () => host.exit();
  window.PlayReady = () => { try { return !!G.Play && !!G.net && !!G.renderer; } catch { return false; } }; // ไฟล์มาครบทุกไฟล์
  window.PlayStop = () => { try { G.mute(true); G.net.leave(); G.renderer.forceContextLoss(); } catch {} }; // ออกจากห้อง หยุดเสียง และคืนหน่วยความจำของภาพ 3 มิติ
  addEventListener('pagehide', window.PlayStop);

  // ปุ่ม Back ของ Android (คู่กับ assets/back.js) เกมมีหน้าหยุดและหน้ายืนยันของตัวเองครบทุกหน้า จึงแค่สั่งย้อน 1 ขั้น
  for (const t of ['pointerup', 'click', 'keydown']) addEventListener(t, e => { if (e.isTrusted) host.tap(); }, true); // ไม่นับ .click() จากโค้ด
  window.GameSite = { back() { if (!G.test) return 'out'; G.test.DO.back(); return 'step'; } };
}
