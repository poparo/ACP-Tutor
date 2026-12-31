// ตัวต่อระหว่างเว็บกับเกมหนีผี โหลดก่อนไฟล์ของเกมทุกไฟล์ (ไฟล์อื่นในโฟลเดอร์นี้มาจาก _tools/chase/import.py)
{
  const host = parent.ChaseHost;
  window.CHASE_KEY = 'chase:' + host.who + ':'; // ชั้นที่ไปถึง โหมด และเวลาที่ดีที่สุด จำตามเครื่อง แยกตามคน ไม่ปนกับข้อมูลของเว็บ
  document.getElementById('exit').onclick = () => host.exit();
  window.ChaseReady = () => { try { return !!G.test; } catch { return false; } }; // ไฟล์มาครบทุกไฟล์
  window.ChaseStop = () => { try { G.sound.pause(true); G.test.pause(true); G.test.renderer.forceContextLoss(); } catch {} }; // หยุดเสียงและคืนหน่วยความจำของภาพ 3 มิติ
  addEventListener('pagehide', window.ChaseStop);

  // ปุ่ม Back ของ Android (คู่กับ assets/back.js ดูความหมายของค่าที่คืนที่นั่น)
  for (const t of ['pointerup', 'click', 'keydown']) addEventListener(t, e => { if (e.isTrusted) host.tap(); }, true); // ไม่นับ .click() จากโค้ด
  const el = id => document.getElementById(id);
  let held = false; // กล่องถามเปิดอยู่
  const hold = p => { held = p; G.test.pause(p); G.sound.pause(p); }; // หยุดภาพ ผี เวลา มินิเกม และเสียงพร้อมกัน
  // สลับแอปแล้วกลับมา main.js สั่งเล่นต่อเอง ถ้ากล่องถามยังเปิดอยู่ให้หยุดไว้ตามเดิม (ฟังที่ window จึงทำงานหลัง main.js)
  addEventListener('visibilitychange', () => { if (held) hold(true); });
  // ระหว่างหยุด คีย์บอร์ดและนิ้วที่ลากค้างไว้ต้องไม่ไปถึงเกม (ปล่อยปุ่มหรือยกนิ้วยังส่งต่อ ไม่งั้นเดินค้าง)
  for (const t of ['keydown', 'pointermove']) addEventListener(t, e => { if (held) e.stopImmediatePropagation(); }, true);
  window.GameSite = {
    back() {
      const v = document.body.dataset.v, map = el('map');
      if (v === 'title') return 'home';
      if (v === 'hall' && el('mini').hidden && map.classList.contains('big')) { map.click(); return 'step'; } // แผนที่ที่ขยายอยู่
      if (v === 'hall' || v === 'lift') { hold(true); return 'play'; } // มินิเกมอยู่ในหน้า hall
      if (v === 'know') G.test.go('pick'); else el('swap').click(); // เลือกตัวละคร แพ้ หรือชนะ: กลับหน้าแรกของเกม
      return 'step';
    },
    resume() { hold(false); },
    home() { hold(false); el('swap').click(); },
  };
}
