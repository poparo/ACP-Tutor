/* ตั้งค่าเว็บ: ใส่ URL ของ Google Apps Script (Web app) ที่ได้หลัง Deploy เพื่อส่งคะแนนเข้า Google Sheet
   ถ้าเว้นว่าง เว็บจะเก็บคะแนนไว้ในเครื่องอย่างเดียว */
window.SITE_CONFIG = {
  sheetUrl: '',
  defaultKids: [{ en: 'Pune', th: 'ปุญญ์' }, { en: 'Pryn', th: 'ปริญ' }]
};
