// ส่วนกลางของหน้าเว็บแบบใหม่: ไอคอน สีวิชา หน้าต่างลอย ข้อความสั้น และแถบหัวเว็บ
(function () {
  'use strict';
  var LANG = window.LANG, tl = LANG.t;
  var P = {
   book:'<path d="M3 5.5c3-1 6-1 9 .8v13c-3-1.7-6-1.7-9-.7zM21 5.5c-3-1-6-1-9 .8v13c3-1.7 6-1.7 9-.7z"/>',
   english:'<path d="M3 19L8 6l5 13M4.7 14.7h6.6M21 12v7M21 15.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0z"/>',
   'numline':'<path d="M2.5 15h19M5 12.5v5M9.7 12.5v5M14.3 12.5v5M19 12.5v5M5 9c.6-3.4 4-3.4 4.7 0M9.7 9c.6-3.4 4-3.4 4.6 0"/>',
  'tenframe':'<rect x="2.5" y="6.5" width="19" height="11" rx="1.6"/><path d="M2.5 12h19M6.3 6.5v11M10.1 6.5v11M13.9 6.5v11M17.7 6.5v11"/>',
  'numbond':'<circle cx="12" cy="6" r="3.5"/><circle cx="6" cy="18" r="3.5"/><circle cx="18" cy="18" r="3.5"/><path d="M10.4 9.1 7.6 14.9M13.6 9.1l2.8 5.8"/>',
  'math-ep':'<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M7 8.5h4M9 6.5v4M14 8.5h3.5M7.3 14l3.4 3.4M10.7 14l-3.4 3.4M14 14.5h3.5M14 17h3.5"/>',
   math:'<path d="M4 20L20 20 4 5z"/><path d="M8 16h3l-3-3z"/>',
   social:'<path d="M3 11l6-5 6 5M5 9.5V19h8V9.5M8 19v-4h2v4M15 19h6v-7l-3-2.5-3 2.5"/>',
   science:'<path d="M9 17.5h6M10 20.5h4M12 3.5a6 6 0 0 0-3.6 10.8c.6.5 1 1.2 1 2.2h5.2c0-1 .4-1.7 1-2.2A6 6 0 0 0 12 3.5z"/>',
   'science-ep':'<circle cx="12" cy="12" r="4"/><path d="M12 3v2.5M12 18.5V21M3 12h2.5M18.5 12H21M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M5.6 18.4l1.8-1.8M16.6 7.4l1.8-1.8"/>',
   history:'<path d="M3 9l9-5 9 5zM5 9v9M9.7 9v9M14.3 9v9M19 9v9M3 20h18"/>',
   thai:'<path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM9 9h6M9 13h6"/>',
   user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c.8-4.5 4-6.500 8-6.500s7.200 2 8 6.500"/>',
   users:'<circle cx="9" cy="8.500" r="3.500"/><path d="M2.500 20c.6-4 3.200-5.700 6.500-5.700s5.900 1.700 6.500 5.700M16 5.300a3.500 3.500 0 0 1 0 6.400M18 14.800c2 .7 3.200 2.500 3.600 5.200"/>',
   home:'<path d="M3.500 11.500L12 4l8.500 7.500M6 9.500V20h12V9.500M10 20v-5.500h4V20"/>',
   pad:'<path d="M7.500 7h9a5 5 0 0 1 4.900 4.100l.9 4.700a2.600 2.600 0 0 1-4.500 2.200L15.600 15.500H8.400L6.200 18a2.600 2.600 0 0 1-4.500-2.200l.9-4.700A5 5 0 0 1 7.500 7zM8 9.500v3.500M6.250 11.250h3.500M15 12.500h.01M17.500 10h.01"/>',
   cards:'<rect x="3" y="5" width="8" height="12" rx="1.500"/><rect x="13" y="7" width="8" height="12" rx="1.500"/><path d="M7 9.500v3M17 11.500v3"/>',
   shape:'<circle cx="6" cy="12" r="3"/><rect x="11" y="9" width="6" height="6" rx="1"/><path d="M20 12h2"/>',
   sound:'<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>',
   moon:'<path d="M20 14.500A8.500 8.500 0 0 1 9.500 4 8.500 8.500 0 1 0 20 14.500z"/>',
   sun:'<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.600 5.600L7 7M17 17l1.400 1.400M5.600 18.400L7 17M17 7l1.400-1.400"/>',
   star:'<path d="M12 3.5l2.6 5.4 5.9.8-4.300 4.100 1 5.900-5.200-2.800-5.200 2.800 1-5.900L3.500 9.700l5.900-.8z"/>',
   add:'<circle cx="9.500" cy="8" r="3.700"/><path d="M2.500 20c.6-4 3.500-6 7-6s6.400 2 7 6M19 7v6M16 10h6"/>',
   print:'<path d="M7 8.500V3.500h10v5M7 17H4.500A1.500 1.500 0 0 1 3 15.500v-5A2 2 0 0 1 5 8.500h14a2 2 0 0 1 2 2v5a1.500 1.500 0 0 1-1.500 1.500H17M7 14h10v6.500H7z"/>',
   copy:'<rect x="8.500" y="8.500" width="12" height="12" rx="2.500"/><path d="M15.500 8.500V6A2.500 2.500 0 0 0 13 3.500H6A2.500 2.500 0 0 0 3.500 6v7A2.500 2.500 0 0 0 6 15.500h2.500"/>', check:'<path d="M5 12.500l4.500 4.500L19 7.500"/>',
   down:'<path d="M6 9l6 6 6-6"/>', go:'<path d="M9 5l7 7-7 7"/>', cal:'<rect x="3.500" y="5" width="17" height="15.500" rx="2.500"/><path d="M3.500 10h17M8 3v4M16 3v4"/>',
   grid:'<rect x="3.500" y="4" width="7.500" height="7" rx="1.500"/><rect x="13.500" y="4" width="7.500" height="7" rx="1.500"/><rect x="3.500" y="13.500" width="7.500" height="7" rx="1.500"/><rect x="13.500" y="13.500" width="7.500" height="7" rx="1.500"/>',
   list:'<path d="M9 6h11M9 12h11M9 18h11M4.500 6h.01M4.500 12h.01M4.500 18h.01"/>', dots:'<path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="3.500"/>',
   bars:'<path d="M5 20v-5M12 20V10M19 20V4M3 20h18"/>', case:'<rect x="3" y="8" width="18" height="12" rx="2.500"/><path d="M9 8V5.500A1.500 1.500 0 0 1 10.500 4h3A1.500 1.500 0 0 1 15 5.500V8M8 8v12M16 8v12"/>',
   detect:'<circle cx="10" cy="10" r="6.500"/><path d="M10 6.800V10l2.200 1.500M14.800 14.800L20.500 20.500"/>',
   train:'<rect x="5" y="3.500" width="14" height="13" rx="3"/><path d="M5 10.500h14M12 3.500v7M8.500 13.500h.01M15.500 13.500h.01M8 16.500L6 20.500M16 16.500l2 4"/>',
   solid:'<path d="M12 3l7.500 4.200v8.600L12 20l-7.500-4.200V7.200zM4.500 7.200L12 11.500l7.500-4.300M12 11.500V20"/>',
   jug:'<path d="M4 4l2 1.500V18.500A2 2 0 0 0 8 20.500h7a2 2 0 0 0 2-2V5H5.500M17 8.500h1.500a2.500 2.500 0 0 1 2.500 2.500v2.500a2.500 2.500 0 0 1-2.500 2.500H17M6 12h4M6 16h4"/>',
   coin:'<circle cx="9" cy="10" r="6"/><path d="M9 7.500v5M15.500 7.200a6 6 0 1 1-5.800 9.800"/>',
   scale:'<path d="M12 4v16M8 20h8M5 7h14M5 7l-3 6.500a3 3 0 0 0 6 0zM19 7l-3 6.500a3 3 0 0 0 6 0z"/>', ruler:'<path d="M3 15.500L15.500 3 21 8.500 8.500 21zM7 11.500l2 2M10 8.500l3 3M13 5.500l2 2"/>',
   sdiv:'<path d="M9.500 5c1.500 3 1.500 7 0 10H21M3.500 7.500h3.500v5h-3.500zM13 7v5M17 7v5M13 18.500h.01M17 18.500h.01"/>',
   decimal:'<path d="M3.500 7.500a2.500 3 0 0 1 5 0v6a2.500 3 0 0 1-5 0zM15 9.500a2.500 2.500 0 1 1 3.500 2.300 2.700 2.700 0 1 1-3.700 2.600M11.700 16.300h.01"/>',
   area:'<path d="M4 4h9v9H4zM16.500 10l5 9.500H11zM4 8.500h9M8.500 4v9"/>',
   plot:'<path d="M4 3.500V20h17M8 16l4-5 3.500 2.500L20 7M8 16h.01M12 11h.01M15.500 13.500h.01M20 7h.01"/>',
   percent:'<path d="M18.500 5.500l-13 13M7.500 5a2.500 2.500 0 1 1 0 5 2.500 2.500 0 0 1 0-5zM16.500 14a2.500 2.500 0 1 1 0 5 2.500 2.500 0 0 1 0-5z"/>',
   fracadd:'<path d="M2.500 12h6M15.500 12h6M12 9.700v4.600M9.700 12h4.600M5.500 6v2.500M5.500 15.500V18M18.500 6v2.500M18.500 15.500V18"/>',
   lift:'<rect x="4" y="6.500" width="16" height="14.500" rx="1.500"/><path d="M12 6.500V21M10 3.500L12 2l2 1.500M8.500 12v3.500M15.500 12v3.500"/>',
   sniper:'<circle cx="12" cy="12" r="7.500"/><path d="M12 2v5M12 17v5M2 12h5M17 12h5M12 12h.01"/>',
   mini:'<rect x="3" y="3" width="8" height="8" rx="2"/><circle cx="17" cy="7" r="4"/><path d="M7 13.500l4 7H3z"/><path d="M17 13v8M13 17h8"/>',
   build:'<path d="M3 11.500L12 4l9 7.500M5.500 9.800V20h13V9.800"/><path d="M10 20v-5.500h4V20"/>',
   chase:'<path d="M5 20.500V11a7 7 0 0 1 14 0v9.500l-2.300-2-2.400 2-2.300-2-2.300 2-2.400-2zM9.500 10.500h.01M14.500 10.500h.01M10.500 14.500h3"/>',
   rift:'<path d="M12 2.500l5 5-2 4.500 2 4.500-5 5-5-5 2-4.500-2-4.500zM3 7v3h2M21 7v3h-2M3 17v-3h2M21 17v-3h-2M12 9.500v5"/>',
   playground:'<path d="M12 2.500v19M3.800 7.200l16.400 9.500M20.200 7.200L3.800 16.700M9.500 4l2.500 2.300L14.500 4M9.500 20l2.500-2.300 2.500 2.300M3.700 10.200l3.300-1-.800-3.300M20.300 13.800l-3.300 1 .800 3.300M20.300 10.200l-3.300-1 .800-3.300M3.700 13.800l3.300 1-.800 3.300"/>',
   play:'<rect x="3" y="5" width="18" height="13" rx="2"/><path d="M10.500 9v5l4-2.500z"/>', clock:'<circle cx="12" cy="12" r="8.500"/><path d="M12 7v5l3.500 2"/>', pie:'<path d="M12 12V3.500A8.500 8.500 0 1 0 20.500 12zM15.500 3.800a8.500 8.500 0 0 1 4.700 4.700h-4.700z"/>'
  };
  function clock(s) { s = Math.floor(s); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); } // 65 → 1:05
  function dur(s, dec) { // 65 → 1:05 นาที, dec = ทศนิยม 1 ตำแหน่ง
    if (s < 60) return (dec ? s.toFixed(1) : String(s)) + ' วินาที';
    return clock(s) + (dec ? '.' + Math.round(s * 10) % 10 : '') + ' นาที';
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function $(s) { return document.querySelector(s); }
  function svg(k) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + (P[k] || '') + '</svg>'; }
  // สีวิชาในโหมดมืด: ผสมขาวให้อ่านออก
  function lift(h) { return '#' + [1, 3, 5].map(function (i) { return ('0' + Math.round(parseInt(h.substr(i, 2), 16) * 0.55 + 255 * 0.45).toString(16)).slice(-2); }).join(''); }
  function sty(color) { var c = /^#[0-9a-f]{6}$/i.test(color || '') ? color : '#1d5bbf'; return ' style="--c:' + c + ';--cd:' + lift(c) + ';--t:' + c + '26"'; }
  var PRI = ' style="--c:var(--pri);--cd:var(--pri);--t:var(--sel)"'; // ใช้สีหลักของเว็บแทนสีวิชา
  function icon(k, name) { return '<span class="u-ic">' + (P[k] ? svg(k) : esc(name == null ? k : String(name).charAt(0))) + '</span>'; }
  var RBX = '<img class="u-rbx" alt="" src="assets/roblox.png">';

  /* ---------- หน้าต่างลอย + ข้อความสั้น ---------- */
  var ov = $('#ov'), back = null, canClose = true;
  function dlg(html, must) { // must = ต้องกดปุ่มในหน้าต่าง ปิดด้วย Esc ไม่ได้
    if (ov.hidden) back = document.activeElement;
    canClose = !must; ov.innerHTML = '<div class="u-dlg" role="dialog" aria-modal="true" aria-labelledby="dlgt">' + html + '</div>'; ov.hidden = false;
    var b = ov.querySelector('.u-p') || ov.querySelector('button'); if (b) b.focus({ preventScroll: true });
    return ov;
  }
  function close() { if (ov.hidden) return; ov.hidden = true; ov.innerHTML = ''; if (back && back.focus && document.contains(back)) back.focus({ preventScroll: true }); back = null; }
  document.addEventListener('keydown', function (e) {
    if (ov.hidden) { if (e.key === 'Escape' && pop) popOff(true); return; }
    if (e.key === 'Escape' && canClose) { e.preventDefault(); close(); return; }
    if (e.key !== 'Tab') return;
    var l = ov.querySelectorAll('button,a[href],input,select'); if (!l.length) return;
    var a = l[0], z = l[l.length - 1], f = document.activeElement;
    if (!ov.contains(f)) { e.preventDefault(); a.focus(); }
    else if (e.shiftKey && f === a) { e.preventDefault(); z.focus(); }
    else if (!e.shiftKey && f === z) { e.preventDefault(); a.focus(); }
  });
  var tt; function toast(m) { var t = $('#toast'); t.textContent = m; t.hidden = false; clearTimeout(tt); tt = setTimeout(function () { t.hidden = true; }, 2600); }

  /* ---------- แถบหัวเว็บ ----------
     o = { v, inn, home, nav: [[route, ชื่อ, ไอคอน html]], levels: [{ label, items: [[ค่า, ชื่อ]] }], lv, speeds: [[ตัวคูณ, คำ]], speed, dark, fonts: [[family, ชื่อ]], font }
     UI.on = { level(ค่า), speed(i), theme(), lang(), font(family) } */
  var top = $('#top'), pop = '', cur = null, on = {};
  // เลขเวอร์ชันข้างชื่อเว็บ: อ่านจาก ?v= ที่ pages.yml เติมท้ายไฟล์นี้ตอน deploy เปิดในเครื่องไม่มี ?v= = ไม่แสดง
  var ver = (/[?&]v=(v\d+\.\d+\.\d+)$/.exec((document.currentScript || {}).src || '') || [])[1] || '';
  function popBtn(id, tip, face, head, items) {
    return '<span class="u-fw"><button type="button" class="u-hb" id="' + id + '" data-pop="' + id + '" aria-label="' + esc(tip) + '" title="' + esc(tip) + '" aria-haspopup="true" aria-expanded="' + (pop === id) + '">' + face + '</button>' +
      (pop === id ? '<span class="u-menu"><b>' + head + '</b>' + items.join('') + '</span>' : '') + '</span>';
  }
  // ปุ่ม TH / EN: ภาษาที่ใช้อยู่เป็นตัวเข้ม ป้ายบอกเป็นภาษาที่จะเปลี่ยนไป ให้คนที่อ่านอีกภาษาเข้าใจ
  function langFace() { var en = LANG.get() === 'en'; return '<span' + (en ? '' : ' class="on"') + '>TH</span>/<span' + (en ? ' class="on"' : '') + '>EN</span>'; }
  function langAttr() { var t = LANG.get() === 'en' ? 'เปลี่ยนเป็นภาษาไทย' : 'Switch to English'; return ' aria-label="TH / EN ' + t + '" title="' + t + '"'; }
  function popOff(focus) { var id = pop; pop = ''; if (cur) header(cur); var b = id && document.getElementById(id); if (focus && b) b.focus(); }
  function seek() { // เลื่อนแถบเมนูให้เห็นแท็บที่เปิดอยู่เต็มแท็บ
    var nv = top.querySelector('.u-nav'), a = nv && nv.querySelector('[aria-current]'); if (!a) return;
    var r = a.getBoundingClientRect(), n = nv.getBoundingClientRect(); if (r.left < n.left || r.right > n.right) nv.scrollLeft += r.left - n.left - 16;
  }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(seek); // font มาทีหลังทำให้แท็บกว้างขึ้น
  function barH() { var b = top.querySelector('.u-bar'); if (b && b.offsetHeight) top.style.setProperty('--bar', b.offsetHeight + 'px'); } // มือถือ: ui.css ใช้เลื่อนแถบปุ่มพ้นจอพอดี ให้เหลือแต่เมนู
  if (window.ResizeObserver) new ResizeObserver(barH).observe(top); // หมุนจอ หรือ font มาทีหลัง
  function header(o) {
    cur = o;
    var nv = top.querySelector('.u-nav'), sx = nv ? nv.scrollLeft : 0, was = nv && nv.getAttribute('data-at'),
      at = [location.hash, o.v, o.nav.length, o.font, LANG.get()].join(' '); // เปิดหน้าใหม่ หรือแท็บเปลี่ยนจำนวน/ขนาด (เช่น เพิ่งรู้ว่าเป็น VIP) = ต้องเลื่อนไปหาแท็บที่เปิดอยู่
    top.innerHTML = '<div class="u-bar"><a class="u-brand" href="' + (o.inn ? '#/' : '#/login') + '" aria-label="' + tl('หน้าแรก') + '"><img src="assets/logo/logo-96.png" alt="" width="36" height="36"><span>ACP-Tutor</span>' + (ver ? '<small class="u-ver">' + ver + '</small>' : '') + '</a>' +
      (o.inn && o.levels.length ? '<label class="u-lv"><select id="lv" aria-label="' + tl('เปลี่ยนระดับ') + '">' + (o.lv ? '' : '<option value="" selected>' + tl('เลือกระดับ') + '</option>') + o.levels.map(function (g) {
        return '<optgroup label="' + esc(g.label) + '">' + g.items.map(function (x) { return '<option value="' + esc(x[0]) + '"' + (x[0] === o.lv ? ' selected' : '') + '>' + esc(x[1]) + '</option>'; }).join('') + '</optgroup>';
      }).join('') + '</select>' + svg('down') + '</label>' : '<span style="flex:1"></span>') +
      (o.inn ? '<a class="u-hb u-me" href="#/me" aria-label="' + tl('ข้อมูลของฉัน') + '" title="' + tl('ข้อมูลของฉัน') + '">' + svg('user') + '<span>' + tl('ข้อมูลของฉัน') + '</span></a>' : '') +
      popBtn('snd', tl('ความเร็วเสียงอ่าน') + ' ' + o.speeds[o.speed][1], svg('sound') + o.speeds[o.speed][0], tl('ความเร็วเสียงอ่าน'), o.speeds.map(function (x, i) { return '<button type="button" data-sp="' + i + '" aria-pressed="' + (o.speed === i) + '">' + x[1] + ' <small>' + x[0] + '</small></button>'; })) +
      '<button type="button" class="u-hb" id="thm" aria-label="' + (o.dark ? tl('เปลี่ยนเป็นโหมดสว่าง') : tl('เปลี่ยนเป็นโหมดมืด')) + '" title="' + (o.dark ? tl('โหมดสว่าง') : tl('โหมดมืด')) + '">' + svg(o.dark ? 'sun' : 'moon') + '</button>' +
      '<button type="button" class="u-hb u-lng" id="lng"' + langAttr() + '>' + langFace() + '</button>' +
      popBtn('fnt', tl('เลือก font'), 'Aa', tl('Font ของฉัน'), o.fonts.map(function (f) { return '<button type="button" data-ft="' + f[0] + '" aria-pressed="' + (o.font === f[0]) + '" style="font-family:\'' + f[0] + '\',sans-serif">กขค Abc <small>' + f[1] + '</small></button>'; })) + '</div>' +
      (o.inn ? '<nav class="u-nav" data-at="' + esc(at) + '" aria-label="' + tl('เมนู') + '">' + o.nav.map(function (n) { return '<a href="#/' + n[0] + '"' + (n[0] === o.v ? ' aria-current="page"' : '') + '>' + (n[2] || '') + esc(n[1]) + '</a>'; }).join('') + '</nav>' : '');
    barH();
    nv = top.querySelector('.u-nav'); if (!nv) return;
    nv.scrollLeft = sx; // วาดซ้ำในหน้าเดิม = อยู่ตรงที่เด็กปัดไว้
    if (was !== at) seek();
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('button') : null;
    if (pop && !(e.target.closest && e.target.closest('.u-fw'))) popOff();
    if (!b || !top.contains(b)) return;
    if (b.id === 'thm') { on.theme(); $('#thm').focus(); return; }
    if (b.id === 'lng') { pop = ''; on.lang(); $('#lng').focus(); return; }
    var id = b.getAttribute('data-pop'), sp = b.getAttribute('data-sp'), ft = b.getAttribute('data-ft');
    if (id) { pop = pop === id ? '' : id; header(cur); document.getElementById(id).focus(); return; }
    if (sp != null) { pop = ''; on.speed(Number(sp)); $('#snd').focus(); }
    if (ft) { pop = ''; on.font(ft); $('#fnt').focus(); }
  });
  top.addEventListener('change', function (e) { if (e.target.id === 'lv' && e.target.value) on.level(e.target.value); });

  // จบข้อแล้วมีปุ่ม "ข้อถัดไป" ขึ้นตรงที่เดิมของปุ่มตรวจ calm() = ไม่รับการแตะครู่หนึ่ง กันแตะรัวแล้วข้ามข้อ
  var quiet = 0;
  function calm() { quiet = Date.now() + 450; }
  document.addEventListener('click', function (e) { if (Date.now() < quiet) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
  function reach(b) { // เลือกปุ่มให้พร้อมกด และเลื่อนจอให้เห็นถ้าปุ่มอยู่ใต้ขอบจอ
    if (!b) return;
    b.focus({ preventScroll: true }); var d = b.getBoundingClientRect().bottom + 12 - window.innerHeight; if (d > 0) window.scrollBy(0, d);
  }

  window.UI = { calm: calm, reach: reach, esc: esc, svg: svg, sty: sty, PRI: PRI, icon: icon, has: function (k) { return !!P[k]; }, RBX: RBX, dlg: dlg, close: close, toast: toast, clock: clock, dur: dur, header: header, langFace: langFace, langAttr: langAttr, on: on };
})();
