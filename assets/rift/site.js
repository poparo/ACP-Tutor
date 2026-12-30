// ตัวต่อระหว่างเว็บกับเกม Rift Monster Shooter โหลดก่อนไฟล์ของเกมทุกไฟล์ (ไฟล์อื่นในโฟลเดอร์นี้มาจาก _tools/rift/import.py)
{
  const host = parent.RiftHost;
  window.HUNT_KEY = 'rift:' + host.who + ':'; // เหรียญ อาวุธ และชั้นที่ไปถึง จำตามเครื่อง แยกตามคน ไม่ปนกับข้อมูลของเว็บ ห้ามเปลี่ยน ของที่เด็กสะสมไว้จะหาย
  document.getElementById('exit').onclick = () => host.exit();
  window.RiftReady = () => { try { return !!G.Sim && !!G.Draw && typeof boot === 'function'; } catch { return false; } }; // ไฟล์มาครบทุกไฟล์
  window.RiftStop = () => { try { G.mute(true); G.test.hold = true; G.test.D.renderer.forceContextLoss(); } catch {} }; // หยุดเสียงและคืนหน่วยความจำของภาพ 3 มิติ
  addEventListener('pagehide', window.RiftStop);
}
