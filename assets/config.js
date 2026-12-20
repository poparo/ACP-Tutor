/* ตั้งค่าเว็บ: ใส่ URL ของ Google Apps Script (Web app) ที่ได้หลัง Deploy เพื่อส่งคะแนนเข้า Google Sheet
   ถ้าเว้นว่าง เว็บจะเก็บคะแนนไว้ในเครื่องอย่างเดียว */
window.SITE_CONFIG = {
  sheetUrl: 'https://mock.invalid/exec',
  // รหัสผู้ปกครอง 4 หลัก สำหรับติ๊ก "แสดงเฉลย" ที่หัวเว็บ (เปลี่ยนเองได้)
  parentPin: '0000',
  defaultKids: [{ en: 'Pune', th: 'ปุญญ์' }, { en: 'Pryn', th: 'ปริญ' }]
};
