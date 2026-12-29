// ตัวต่อระหว่างเว็บกับเกมหนีผี โหลดก่อนไฟล์ของเกมทุกไฟล์ (ไฟล์อื่นในโฟลเดอร์นี้มาจาก _tools/chase/import.py)
{
  const host = parent.ChaseHost;
  window.CHASE_KEY = 'chase:' + host.who + ':'; // ชั้นที่ไปถึง โหมด และเวลาที่ดีที่สุด จำตามเครื่อง แยกตามคน ไม่ปนกับข้อมูลของเว็บ
  document.getElementById('exit').onclick = () => host.exit();
  window.ChaseReady = () => { try { return !!G.test; } catch { return false; } }; // ไฟล์มาครบทุกไฟล์
  window.ChaseStop = () => { try { G.sound.pause(true); G.test.pause(true); G.test.renderer.forceContextLoss(); } catch {} }; // หยุดเสียงและคืนหน่วยความจำของภาพ 3 มิติ
  addEventListener('pagehide', window.ChaseStop);
}
