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
  let held = false; // หน้าหยุดเปิดอยู่
  const hold = p => { held = p; G.test.pause(p); G.sound.pause(p); }; // หยุดภาพ ผี เวลา มินิเกม และเสียงพร้อมกัน
  // สลับแอปแล้วกลับมา main.js สั่งเล่นต่อเอง ถ้าหน้าหยุดยังเปิดอยู่ให้หยุดไว้ตามเดิม (ฟังที่ window จึงทำงานหลัง main.js)
  addEventListener('visibilitychange', () => { if (held) hold(true); });
  // ระหว่างหยุด คีย์บอร์ดและนิ้วที่ลากค้างไว้ต้องไม่ไปถึงเกม (ปล่อยปุ่มหรือยกนิ้วยังส่งต่อ ไม่งั้นเดินค้าง)
  for (const t of ['keydown', 'pointermove']) addEventListener(t, e => { if (held) e.stopImmediatePropagation(); }, true);
  // หน้าหยุดและหน้ายืนยัน: ใช้หน้าตาและปุ่มเดิมของเกม สร้างจากไฟล์นี้เพราะ index.html ถูก import.py เขียนทับ
  document.head.insertAdjacentHTML('beforeend', '<style>#halt{z-index:3;display:grid;grid-template-columns:minmax(0,1fr);place-items:center;place-content:center stretch;padding:16px;overflow:auto;background:#060a08e0;pointer-events:auto;touch-action:manipulation}#halt[hidden],#halt [hidden]{display:none}#halt>div{width:min(100%,360px);display:grid;gap:12px}#halt h1{font-size:clamp(34px,8vmin,52px);margin:0 0 6px}#halt p{margin:0 auto 6px}#halt .duo{display:grid;grid-template-columns:1fr 1fr;gap:10px}#halt .calm{margin:0;min-height:54px;padding:0 6px;font-size:16px;box-shadow:inset 0 0 0 1px #e3ddc655}</style>');
  document.body.insertAdjacentHTML('beforeend', '<div class="page" id="halt" role="dialog" aria-modal="true" aria-label="หยุดเกม" hidden><div data-pane="pause"><h1>หยุดเกม</h1><button type="button" class="big_" data-h="go" data-first>เล่นต่อ</button><div class="duo"><button type="button" class="calm" id="hSnd"></button><button type="button" class="calm" data-to="again">เริ่มใหม่จากชั้น 5</button></div><div class="duo"><button type="button" class="calm" data-h="home">กลับสู่เมนูหลัก</button><button type="button" class="calm" data-h="quit">ออกเกม</button></div></div>' +
    '<div data-pane="sure" hidden><h1>จะหนีออกไปเลยไหม</h1><p>ออกแล้วจะกลับไปหน้ารวมเกม</p><button type="button" class="big_" data-h="stay" data-first>เล่นต่อ</button><button type="button" class="calm" data-h="out">ยืนยัน</button></div>' +
    '<div data-pane="again" hidden><h1>เริ่มใหม่จากชั้น 5 ไหม</h1><p>ชั้นที่เล่นค้างอยู่จะหายไป</p><button type="button" class="big_" data-h="stay" data-first>ยกเลิก</button><button type="button" class="calm" data-h="again">เริ่มใหม่</button></div></div>');
  const halt = host.halt(el('halt'), { go: () => hold(false), stay: () => hold(false), home: () => { hold(false); el('swap').click(); }, again: () => { hold(false); G.test.newGame(5); } }); // newGame = คำสั่งเดียวกับปุ่ม "เริ่มใหม่จากชั้น 5" ที่หน้าแรก ใช้ตัวละครเดิม
  const snd = () => { el('hSnd').textContent = el('mute').textContent; }; snd();
  el('hSnd').onclick = () => { el('mute').click(); snd(); };
  window.GameSite = {
    back() {
      const v = document.body.dataset.v, map = el('map');
      if (halt.on) { halt.back(); return 'step'; }
      if (!window.ChaseReady()) return 'out';
      if (v === 'title') { hold(true); halt.ask(); return 'step'; }
      if (v === 'hall' && el('mini').hidden && map.classList.contains('big')) { map.click(); return 'step'; } // แผนที่ที่ขยายอยู่
      if (v === 'hall' || v === 'lift') { hold(true); snd(); halt.open(); return 'step'; } // มินิเกมอยู่ในหน้า hall
      if (v === 'know') G.test.go('pick'); else el('swap').click(); // เลือกตัวละคร แพ้ หรือชนะ: กลับหน้าแรกของเกม
      return 'step';
    },
  };
}
