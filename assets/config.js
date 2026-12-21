/* ตั้งค่าเว็บ: ใส่ URL ของ Google Apps Script (Web app) ที่ได้หลัง Deploy เพื่อส่งคะแนนเข้า Google Sheet
   ถ้าเว้นว่าง เว็บจะเก็บคะแนนไว้ในเครื่องอย่างเดียว */
window.SITE_CONFIG = {
  sheetUrl: 'https://script.google.com/macros/s/AKfycbzZHP_EJcXxBtcG037EwiRuLRDaU-9SgtYfagr9OBioClZgrLdqU3ZecOW3ruyKPFd73w/exec',
  // รหัสผู้ปกครอง 4 หลัก สำหรับติ๊ก "แสดงเฉลย" ที่หัวเว็บ (เปลี่ยนเองได้)
  parentPin: '0000',
  // ชื่อเล่นภาษาไทยที่โชว์ในหน้าเลือกชื่อของลิงก์เดิม (รายชื่อจริงอยู่ในชีต Kids List)
  thNames: { pune: 'ปุญญ์' }
};
