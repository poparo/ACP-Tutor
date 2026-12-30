// ตัวต่อระหว่างเว็บกับเกม Little Builder โหลดก่อนไฟล์ของเกมทุกไฟล์ (ไฟล์อื่นในโฟลเดอร์นี้มาจาก _tools/build/import.py)
{
  const host = parent.BuildHost;
  window.BUILD_KEY = 'build:' + host.who + ':'; // บ้านที่สร้างค้างไว้ จำตามเครื่อง แยกตามคน ไม่ปนกับข้อมูลของเว็บ
  document.getElementById('exit').onclick = () => host.exit();
  window.BuildReady = () => { try { return !!G.debug; } catch { return false; } }; // ไฟล์มาครบทุกไฟล์
  window.BuildStop = () => { try { G.sound.pause(true); G.renderer.forceContextLoss(); } catch {} }; // หยุดเสียงและคืนหน่วยความจำของภาพ 3 มิติ
  addEventListener('pagehide', window.BuildStop);
}
