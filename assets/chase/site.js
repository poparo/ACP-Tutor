// ตัวต่อระหว่างเว็บกับเกมหนีผี โหลดก่อนไฟล์ของเกมทุกไฟล์ (ไฟล์อื่นในโฟลเดอร์นี้มาจาก _tools/chase/import.py)
{
  const host = parent.ChaseHost;
  window.CHASE_KEY = 'chase:' + host.who + ':'; // ชั้นที่ไปถึง โหมด และเวลาที่ดีที่สุด จำตามเครื่อง แยกตามคน ไม่ปนกับข้อมูลของเว็บ
  document.getElementById('exit').onclick = () => host.exit();
  window.ChaseReady = () => { try { return !!G.test; } catch { return false; } }; // ไฟล์มาครบทุกไฟล์
  window.ChaseStop = () => { try { G.sound.pause(true); G.test.pause(true); G.test.renderer.forceContextLoss(); } catch {} }; // หยุดเสียงและคืนหน่วยความจำของภาพ 3 มิติ
  addEventListener('pagehide', window.ChaseStop);

  // หน้าหยุดเกม: ใช้หน้าตาและปุ่มเดิมของเกม สร้างจากไฟล์นี้เพราะ index.html ถูก import.py เขียนทับ
  document.head.insertAdjacentHTML('beforeend', '<style>#halt{display:flex;z-index:3;justify-content:center;gap:26px;background:#060a08e0;pointer-events:auto;touch-action:none}#halt .big_,#halt .calm{min-width:190px}#halt .calm{box-shadow:inset 0 0 0 1px #e3ddc655}</style>');
  document.body.insertAdjacentHTML('beforeend', '<div class="page" id="halt" role="dialog" aria-modal="true" aria-labelledby="hTitle" hidden><h1 id="hTitle">หยุดเกม</h1><div class="row"><button id="hGo" type="button" class="big_">เล่นต่อ</button><button id="hOut" type="button" class="calm">ออก</button></div></div>');
  const el = id => document.getElementById(id), halt = el('halt');
  const hold = p => { G.test.pause(p); G.sound.pause(p); }; // หยุดภาพ ผี เวลา มินิเกม และเสียงพร้อมกัน
  el('hGo').onclick = () => { halt.hidden = true; hold(false); };
  el('hOut').onclick = () => host.exit();
  // สลับแอปแล้วกลับมา main.js สั่งเล่นต่อเอง ถ้าหน้าหยุดยังเปิดอยู่ให้หยุดไว้ตามเดิม (ฟังที่ window จึงทำงานหลัง main.js)
  addEventListener('visibilitychange', () => { if (!halt.hidden) hold(true); });
  // ระหว่างหยุด คีย์บอร์ดและนิ้วที่ลากค้างไว้ต้องไม่ไปถึงเกม (ปล่อยปุ่มหรือยกนิ้วยังส่งต่อ ไม่งั้นเดินค้าง)
  for (const t of ['keydown', 'pointermove']) addEventListener(t, e => { if (!halt.hidden) e.stopImmediatePropagation(); }, true);

  // ปุ่ม Back ของ Android (คู่กับ chase.js) คืนค่า true = เกมรับไว้แล้ว ยังอยู่ในเกม, false = ออกไปหน้ารวมเกม
  for (const t of ['pointerup', 'click', 'keydown']) addEventListener(t, e => { if (e.isTrusted) host.tap(); }, true); // ไม่นับ .click() จากโค้ด
  window.ChaseBack = () => {
    const v = document.body.dataset.v;
    if (!halt.hidden || v === 'title') return false;
    if (v === 'hall' || v === 'lift') { hold(true); halt.hidden = false; el('hGo').focus(); } // มินิเกมอยู่ในหน้า hall
    else if (v === 'know') G.test.go('pick');
    else el('swap').click(); // เลือกตัวละคร แพ้ หรือชนะ: กลับหน้าแรกของเกม
    return true;
  };
}
