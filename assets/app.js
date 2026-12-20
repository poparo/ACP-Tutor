/* เว็บทบทวนบทเรียน — static SPA. เนื้อหาอยู่ใน data/*.json แก้ไฟล์ JSON ได้เลยโดยไม่ต้องแตะโค้ด
   (แก้ JSON แล้วรัน python _tools/build_data.py เพื่อให้เปิดแบบดับเบิลคลิกได้ด้วย)

   โครงข้อมูลวิชาแบบรายบท:
   subject.chapters[] = { id, title, icon, explain:[หัวข้อ], mindmap:{label, children:[...]},
                          summary:[ข้อความ], quiz:[ข้อ], links:[{label, href}] }
   ข้อปรนัย  = { q, choices:[...], answer: index, explain }
   ข้อเติมเลข = { q, type:'number', answer: 12 | '8.30' | [ค่าที่รับได้...], unit, explain }
   subject.exam = { title, size }  → สอบรวมทุกบท สุ่ม size ข้อ (ข้ามบทที่ตั้ง chapter.inExam = false)
   วิชาแบบเก่า (topics + quiz) ยังใช้ได้ตามเดิม */
(function () {
  'use strict';
  var app = document.getElementById('app');
  var crumbs = document.getElementById('crumbs');
  var cache = {};
  var KEYS_TH = ['ก', 'ข', 'ค', 'ง', 'จ'], KEYS_EN = ['a', 'b', 'c', 'd', 'e'];
  function keysFor(lang) { return lang === 'en' ? KEYS_EN : KEYS_TH; }
  var TABS = [
    { id: 'slides', label: '🎞️ สไลด์', need: 'slides' },
    { id: 'explain', label: '📖 อธิบาย' },
    { id: 'games', label: '🎮 เกม', chap: 'games' },
    { id: 'mindmap', label: '🧠 Mindmap' },
    { id: 'summary', label: '📝 สรุป' },
    { id: 'quiz', label: '✏️ แบบฝึกหัด' },
    { id: 'answers', label: '🔑 เฉลย' }
  ];
  var quiz = null; // current quiz state

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  // allow **bold** in content
  function rich(s) { return esc(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>'); }
  /* รูปประกอบโจทย์: fig = รูปวาด SVG ใน figs.js, img = รูปถ่าย/ไอคอน ใน assets/story (ใส่ได้หลายรูป พร้อมคำบรรยาย) */
  function figHtml(o) {
    if (!o) return '';
    var h = '', f = o.fig && ((window.FIGS && window.FIGS[o.fig]) || (window.FIGFN && window.FIGFN(o.fig)));
    if (f) h += '<div class="fig">' + f + '</div>';
    if (o.img) {
      h += '<div class="fig pics">' + [].concat(o.img).map(function (p) {
        if (typeof p === 'string') p = { src: p };
        var src = /^(assets|https?:)\//.test(p.src) ? p.src : 'assets/story/' + p.src;
        return '<figure><img src="' + esc(src) + '" alt="' + esc(p.cap || '') + '" loading="lazy">' + (p.cap ? '<figcaption>' + esc(p.cap) + '</figcaption>' : '') + '</figure>';
      }).join('') + '</div>';
    }
    return h;
  }
  function plain(s) { return String(s == null ? '' : s).replace(/\*\*/g, ''); }

  function load(path) {
    if (cache[path]) return Promise.resolve(cache[path]);
    // opened by double-click (file://): use the bundled copy in assets/data.js
    if (location.protocol === 'file:' && window.SITE_DATA && window.SITE_DATA[path]) {
      cache[path] = window.SITE_DATA[path];
      return Promise.resolve(cache[path]);
    }
    return fetch(path, { cache: 'no-cache' }).then(function (r) {
      if (!r.ok) throw new Error(path + ' ' + r.status);
      return r.json();
    }).then(function (j) { cache[path] = j; return j; });
  }

  function setCrumbs(list) {
    crumbs.innerHTML = list.map(function (c, i) {
      return (i ? '<span class="sep">›</span>' : '') + (c.href ? '<a href="' + c.href + '">' + esc(c.label) + '</a>' : '<span>' + esc(c.label) + '</span>');
    }).join('');
  }

  // Make each story book exactly one screen tall (below the sticky tabs) and shrink a page's text until it fits.
  function fitPage(pg, maxZ) {
    var tx = pg.querySelector('.ptext'); if (!tx) return;
    var was = pg.style.display, vis = pg.style.visibility;
    if (!pg.classList.contains('on')) { pg.style.display = 'flex'; pg.style.visibility = 'hidden'; }
    pg.style.overflowY = ''; tx.style.zoom = '';
    var art = pg.querySelector('.art'), cs = getComputedStyle(pg);
    var inner = pg.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
    var room = art ? inner * 0.66 : inner, z = 1;
    while (z > 0.5 && (tx.getBoundingClientRect().height > room || pg.scrollHeight > pg.clientHeight + 1)) { z -= 0.06; tx.style.zoom = z.toFixed(2); }
    if (pg.scrollHeight > pg.clientHeight + 1) pg.style.overflowY = 'auto';
    pg.style.display = was; pg.style.visibility = vis;
  }
  function fitBooks() {
    var books = document.querySelectorAll('.book'); if (!books.length) return;
    var tabs = document.querySelector('.ctabs'), top = 0;
    if (tabs && getComputedStyle(tabs).position === 'sticky') top = tabs.offsetHeight + (parseFloat(getComputedStyle(tabs).top) || 0);
    [].forEach.call(books, function (bk) {
      var full = document.fullscreenElement || document.webkitFullscreenElement;
      if (!full) { bk.style.height = Math.max(340, Math.round(window.innerHeight - top - 14)) + 'px'; bk.style.maxHeight = 'none'; bk.style.minHeight = '0'; }
      else { bk.style.height = ''; bk.style.maxHeight = ''; bk.style.minHeight = ''; }
      [].forEach.call(bk.querySelectorAll('.page'), function (pg) { fitPage(pg); });
    });
  }
  var fitT; function fitSoon() { clearTimeout(fitT); fitT = setTimeout(fitBooks, 150); }
  window.addEventListener('resize', fitSoon);
  document.addEventListener('fullscreenchange', fitSoon);
  document.addEventListener('webkitfullscreenchange', fitSoon);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitSoon);
  // Turning a page brings the whole book into view, just under the sticky tabs.
  document.addEventListener('click', function (e) {
    var bb = e.target.closest && e.target.closest('.book .bprev, .book .bnext'); if (!bb) return;
    var bk = bb.closest('.book'), tabs = document.querySelector('.ctabs'), top = tabs && getComputedStyle(tabs).position === 'sticky' ? tabs.getBoundingClientRect().bottom : 0, r = bk.getBoundingClientRect();
    if (r.top < top - 2 || r.bottom > window.innerHeight + 2) window.scrollBy({ top: r.top - top - 6, behavior: 'smooth' });
  });

  function render(html) {
    app.innerHTML = parentBanner() + html;
    window.scrollTo(0, 0);
    fitBooks();
    var first = app.querySelector('[data-autofocus]') || app.querySelector('.tile,.btn,.choice');
    if (first && matchMedia('(min-width:1600px)').matches) first.focus();
  }

  function badge(status) {
    if (status === 'school') return '<span class="badge b-school">ตามโรงเรียน</span>';
    if (status === 'starter') return '<span class="badge b-starter">เนื้อหาตั้งต้น</span>';
    if (status === 'outline') return '<span class="badge b-empty">มีแค่หัวข้อ รอเนื้อหา</span>';
    return '<span class="badge b-empty">ยังไม่มีเนื้อหา</span>';
  }

  var CFG = window.SITE_CONFIG || { sheetUrl: '', defaultKids: [] };
  /* ลิงก์ฝึกสอบให้เพื่อนๆ (#/practice) ใช้หน้าตาแบบแอปสอบ คนละชื่อ/ธีมกับหน้าของลูก (ไป๊ 20 ธ.ค.) */
  function pmode() { return /^#\/?practice(\/|$)/.test(location.hash); }
  function ic(e) { return pmode() ? '' : e + ' '; } // อีโมจิในปุ่ม/หัวข้อ: ลิงก์ฝึกสอบไม่ใช้
  function lsGet(k, d) { try { var v = JSON.parse(localStorage.getItem(k)); return v === null ? d : v; } catch (e) { return d; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  /* ---------- โหมดผู้ปกครอง (เห็นเฉลยทุกที่ และไม่ส่งคะแนน) ---------- */
  function ssGet(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }
  function ssSet(k, v) { try { if (v == null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, v); } catch (e) {} }
  function isParent() { return !pmode() && ssGet('parentMode') === '1'; }
  function parentBanner() {
    return isParent() ? '<div class="parentbar">👀 โหมดผู้ปกครอง: เห็นเฉลยทุกข้อ และไม่บันทึกคะแนน</div>' : '';
  }
  function parentToggle() {
    var el = document.getElementById('parentbox');
    if (!el) {
      el = document.createElement('label');
      el.id = 'parentbox'; el.className = 'parentbox';
      el.innerHTML = '<input type="checkbox" id="parentchk"> <span>แสดงเฉลย (ผู้ปกครอง)</span>';
      var bar = document.querySelector('.topbar');
      if (bar) bar.appendChild(el);
      var chk = el.querySelector('input');
      chk.onchange = function () {
        if (chk.checked) {
          var pin = prompt('ใส่รหัสผู้ปกครอง 4 หลัก');
          if (pin === null || String(pin).trim() !== String(CFG.parentPin == null ? '0000' : CFG.parentPin)) {
            chk.checked = false;
            if (pin !== null) alert('รหัสไม่ถูกต้อง');
            return;
          }
          ssSet('parentMode', '1');
        } else ssSet('parentMode', null);
        if (quiz && app.querySelector('.qcard')) drawQuestion(); else route();
      };
    }
    el.querySelector('input').checked = isParent();
    el.style.display = pmode() ? 'none' : ''; // ลิงก์ฝึกสอบ: ไม่มีโหมดผู้ปกครอง
  }

  function kid() { return lsGet(pmode() ? 'pkid' : 'kid', null); }
  function kids() {
    var out = [], seen = {};
    (CFG.defaultKids || []).concat(lsGet('kidsExtra', [])).forEach(function (k) {
      if (k && k.en && !seen[k.en.toLowerCase()]) { seen[k.en.toLowerCase()] = 1; out.push(k); }
    });
    return out;
  }
  /* รายชื่อลูกเก็บใน Google Sheet "Kids List" ด้วย: เพิ่มชื่อในเครื่องไหน เครื่องอื่นก็เห็น */
  function postSheet(obj) {
    if (!CFG.sheetUrl) return;
    try { fetch(CFG.sheetUrl, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(obj) }).catch(function () {}); } catch (e) {}
  }
  var kidsSynced = false, kidsSheetOk = false; // kidsSheetOk: สคริปต์ในชีตเป็นรุ่นใหม่ที่รับรายชื่อได้
  function syncKids(onChange) {
    if (kidsSynced || !CFG.sheetUrl || !window.fetch) return;
    kidsSynced = true;
    fetch(CFG.sheetUrl + (CFG.sheetUrl.indexOf('?') < 0 ? '?' : '&') + 'action=kids')
      .then(function (r) { return r.json(); })
      .then(function (list) {
        if (!Array.isArray(list)) return;
        kidsSheetOk = true;
        var before = JSON.stringify(kids());
        var remote = {}, ex = [], cls = [];
        list.forEach(function (k) {
          if (k && k.en && k.group === 'class') cls.push(String(k.en).trim().toLowerCase());
          if (!k || !k.en || k.group === 'class') return; // เพื่อนที่เพิ่มชื่อจากลิงก์ฝึกสอบ ไม่ขึ้นในหน้าเลือกคนของลูก (แต่ขึ้นในกระดานคะแนน)
          var en = String(k.en).trim().slice(0, 20), th = String(k.th || k.en).trim().slice(0, 20);
          remote[en.toLowerCase()] = 1; ex.push({ en: en, th: th });
        });
        // ชีตคือรายชื่อจริง: ชื่อที่ลบในชีตจะหายจากทุกเครื่องหลังรีเฟรช
        // เก็บไว้เฉพาะชื่อที่เพิ่งเพิ่มในเครื่องนี้ไม่เกิน 2 นาที (เผื่อชีตยังบันทึกไม่ทัน) และไม่ส่งซ้ำขึ้นชีต
        lsGet('kidsExtra', []).forEach(function (k) {
          if (k && k.en && !remote[k.en.toLowerCase()] && k.at && Date.now() - k.at < 120000) ex.push(k);
        });
        lsSet('kidsSeen', null);
        lsSet('kidsExtra', ex);
        lsSet('kidsClass', cls);
        if (classGo()) return;
        if (kid() && !kids().some(function (x) { return x.en === kid(); })) lsSet('kid', null);
        if (JSON.stringify(kids()) !== before && onChange) onChange();
      }).catch(function () {}); // ออฟไลน์หรือสคริปต์รุ่นเก่า: ใช้รายชื่อในเครื่องต่อไป
  }
  /* หน้าเดิม: เลือกชื่อต้องใส่รหัส 4 หลัก (เครื่องที่เคยใส่รหัสของชื่อนั้นแล้วไม่ต้องใส่ซ้ำ) */
  function oldPick(en) {
    pinFlow = OLD_FLOW;
    var saved = lsGet(pinKey(en), null);
    render('<p class="sub">กำลังตรวจรายชื่อ…</p>');
    prKidsGet(true).then(function (K) {
      var k = K.list.filter(function (x) { return x.en.toLowerCase() === String(en).toLowerCase(); })[0];
      if (k) return prLogin(k);
      var me = kids().filter(function (x) { return x.en === en; })[0];
      oldAddKid(en, me ? me.th : en); // ยังไม่มีในชีต: เพิ่มชื่อพร้อมตั้งรหัส
    }, function () {
      if (saved) return OLD_FLOW.enter(en); // ออฟไลน์: เชื่อรหัสที่จำไว้ในเครื่อง
      render('<div class="notice">เชื่อมต่อไม่ได้ ตรวจอินเทอร์เน็ตแล้วลองใหม่</div><div class="actions"><a class="btn" href="#/" data-back>กลับ</a></div>');
      app.querySelector('[data-back]').onclick = function (e) { e.preventDefault(); kidPicker(); };
    });
  }
  // เพิ่มชื่อจากหน้าเดิม: ตั้งรหัส 2 ครั้ง แล้วส่งชื่อขึ้นชีต (ไม่ใส่กลุ่ม class) ตามด้วยรหัส
  function oldAddKid(en, th) {
    pinFlow = OLD_FLOW;
    prPinPad({ title: 'ตั้งรหัสให้ ' + th, sub: 'รหัส 4 หลัก ใช้ทุกครั้งที่เลือกชื่อนี้จากเครื่องอื่น', note: PR.pinNote, onPin: function (first) {
      prPinPad({ title: 'ใส่รหัสอีกครั้ง', sub: 'ใส่รหัสเดิมอีกครั้งเพื่อยืนยัน', note: PR.pinNote, onPin: function (pin, ui) {
        if (pin !== first) return ui.err('รหัสไม่ตรงกับครั้งแรก กด ยกเลิก แล้วตั้งใหม่ หรือใส่ให้ตรง');
        ui.wait('กำลังบันทึก…');
        prHash(en, pin).then(function (h) {
          postSheet({ type: 'addKid', en: en, th: th });
          var tries = 0;
          (function setPin() {
            prGet('action=setPin&en=' + encodeURIComponent(en) + '&pin=' + h).then(function (r) {
              r = String(r).trim();
              if (r === 'nokid' && ++tries < 6) return setTimeout(setPin, 1500); // รอชีตบันทึกชื่อ
              if (r === 'ok') {
                var ex = lsGet('kidsExtra', []);
                if (!ex.some(function (x) { return x.en.toLowerCase() === en.toLowerCase(); })) ex.push({ en: en, th: th, at: Date.now() });
                lsSet('kidsExtra', ex); lsSet(pinKey(en), h); prKids = null;
                return OLD_FLOW.enter(en);
              }
              if (r === 'taken') return prAskPin(en);
              ui.err('บันทึกไม่สำเร็จ ลองใหม่อีกครั้ง');
            }).catch(function () { ui.err('เชื่อมต่อไม่ได้ ลองใหม่อีกครั้ง'); });
          })();
        }).catch(function () { ui.err('เชื่อมต่อไม่ได้ ลองใหม่อีกครั้ง'); });
      } });
    } });
  }
  // เพื่อนที่เข้าหน้าฝึกสอบในเครื่องนี้ (กลุ่ม class) เปิดลิงก์เดิม: พาไปหน้าฝึกสอบ
  function classGo() {
    var p = String(lsGet('pkid', '') || '').toLowerCase();
    if (!p || /^#\/practice/.test(location.hash) || lsGet('kidsClass', []).indexOf(p) < 0) return false;
    if ((CFG.defaultKids || []).some(function (k) { return k.en.toLowerCase() === p; })) return false; // ลูกของผู้ดูแลใช้หน้าเดิมเสมอ
    location.replace(location.href.split('#')[0] + '#/practice');
    return true;
  }
  function kidTh(en) { var k = kids().filter(function (x) { return x.en === en; })[0]; return k ? k.th : en; }
  function kidBar() {
    var el = document.getElementById('kidbar'); if (!el) return;
    var k = kid();
    if (pmode()) {
      el.innerHTML = k ? '<span class="pm-who">' + esc(k) + '</span> ' + editBtnHtml(k) + '<button class="btn alt small" id="chgkid">ออก</button>' : '';
      var o = document.getElementById('chgkid');
      if (o) o.onclick = function () { clearNow(); lsSet('pkid', null); location.hash = '#/practice'; route(); };
      wireEdit();
      return;
    }
    el.innerHTML = k ? '<span>👦 ' + esc(kidTh(k)) + '</span> ' + editBtnHtml(k) + '<button class="btn alt small" id="chgkid">เปลี่ยนคน</button>' : '';
    var b = document.getElementById('chgkid');
    if (b) b.onclick = function () { clearNow(); lsSet('kid', null); location.hash = '#/'; route(); };
    wireEdit();
  }
  /* ปุ่ม Edit (ไป๊ 20 ธ.ค.): คนที่เข้าชื่อแล้วเปลี่ยนชื่อหรือลบชื่อตัวเองได้ ทั้งสองลิงก์ ใช้ชื่อภาษาอังกฤษชื่อเดียว
     - เปลี่ยนชื่อ: พิมพ์ชื่อใหม่ + รหัสเดิม Apps Script ตรวจรหัส แก้ชื่อในชีต Kids List (ทับทั้งสองคอลัมน์) และย้ายแถวคะแนนไปชื่อใหม่
     - ลบชื่อ: พิมพ์ชื่อ + รหัส Apps Script ตรวจรหัสแล้วลบแถวใน Kids List คะแนนยังอยู่ในชีต แต่ Score Board ซ่อนชื่อที่ไม่อยู่ในรายชื่อ
     - ชื่อที่ตั้งไว้ในโค้ด (Pune) ไม่มีปุ่มนี้ เพราะแก้จากชีตไม่ได้ และบอร์ดซ่อน Pune ตามชื่อ */
  var EN_RE = /^[A-Za-z][A-Za-z .'-]{0,19}$/;
  function isCodeKid(en) { return (CFG.defaultKids || []).some(function (x) { return x.en.toLowerCase() === String(en || '').toLowerCase(); }); }
  function editBtnHtml(k) { return CFG.sheetUrl && !isCodeKid(k) ? '<button class="btn alt small" id="editkid">Edit</button> ' : ''; }
  function wireEdit() { var d = document.getElementById('editkid'); if (d) d.onclick = editDialog; }
  function afterNameChange() { prKids = null; weakRows = null; prRows = null; scoreCache = null; kidsSynced = false; }
  function editDialog() {
    var me = kid(); if (!me) return;
    var ov = document.createElement('div');
    ov.className = 'delov';
    document.body.appendChild(ov);
    function close() { if (ov.parentNode) ov.parentNode.removeChild(ov); document.removeEventListener('keydown', escKey); }
    function escKey(e) { if (e.key === 'Escape') close(); }
    document.addEventListener('keydown', escKey);
    ov.addEventListener('click', function (e) { if (e.target === ov) close(); });
    function show(html, wire) {
      ov.innerHTML = '<form class="delbox" role="dialog" aria-modal="true" aria-labelledby="deltitle">' + html + '</form>';
      var f = ov.querySelector('form');
      var c = f.querySelector('[data-cancel]'); if (c) c.onclick = close;
      var b = f.querySelector('[data-back]'); if (b) b.onclick = menu;
      wire(f);
    }
    var pinField = '<label>รหัส 4 หลัก<input name="pin" type="password" inputmode="numeric" pattern="[0-9]*" maxlength="4" autocomplete="off"></label>';
    function nameField(lab) { return '<label>' + lab + '<input name="en" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="20"></label>'; }
    function menu() {
      show('<h2 id="deltitle">Edit: ' + esc(me) + '</h2><p>เลือกสิ่งที่ต้องการทำ</p>' +
        '<div class="delmenu"><button type="button" class="btn" data-ren>เปลี่ยนชื่อ</button><button type="button" class="btn delgo" data-del>ลบชื่อ</button></div>' +
        '<div class="delact"><button type="button" class="btn alt" data-cancel>ยกเลิก</button></div>', function (f) {
        f.querySelector('[data-ren]').onclick = renameForm;
        f.querySelector('[data-del]').onclick = deleteForm;
        f.onsubmit = function (e) { e.preventDefault(); };
        f.querySelector('[data-ren]').focus();
      });
    }
    function renameForm() {
      show('<h2 id="deltitle">เปลี่ยนชื่อ</h2><p>ชื่อเดิม <b>' + esc(me) + '</b> คะแนนที่ทำไว้จะย้ายไปอยู่ใต้ชื่อใหม่ รหัสยังเหมือนเดิม</p>' +
        '<p>พิมพ์ชื่อใหม่ภาษาอังกฤษและรหัส 4 หลักเดิมเพื่อยืนยัน</p>' + nameField('ชื่อใหม่ (ภาษาอังกฤษ)') + pinField +
        '<p class="delmsg" role="alert"></p><div class="delact"><button type="submit" class="btn" data-go>เปลี่ยนชื่อ</button><button type="button" class="btn alt" data-back>กลับ</button></div>', function (f) {
        var msg = f.querySelector('.delmsg'), go = f.querySelector('[data-go]');
        f.elements.en.focus();
        f.onsubmit = function (e) {
          e.preventDefault();
          var to = String(f.elements.en.value || '').trim().replace(/\s+/g, ' '), pin = String(f.elements.pin.value || '').trim();
          var say = function (s) { msg.textContent = s; go.disabled = false; };
          if (!EN_RE.test(to)) return say('ชื่อต้องเป็นภาษาอังกฤษ ไม่เกิน 20 ตัว');
          if (to === me) return say('ชื่อใหม่ต้องไม่เหมือนชื่อเดิม');
          if (!/^\d{4}$/.test(pin)) return say('รหัสไม่ถูกต้อง');
          if (isCodeKid(to)) return say('ชื่อนี้มีคนใช้แล้ว');
          go.disabled = true; msg.textContent = 'กำลังเปลี่ยนชื่อ…';
          Promise.all([prHash(me, pin), prHash(to, pin)]).then(function (h) {
            return prGet('action=renameKid&en=' + encodeURIComponent(me) + '&pin=' + h[0] + '&to=' + encodeURIComponent(to) + '&npin=' + h[1]).then(function (r) {
              r = String(r).trim();
              if (r === 'ok') { close(); return renamedLocal(me, to, h[1]); }
              if (r === 'exists') return say('ชื่อนี้มีคนใช้แล้ว');
              if (r === 'bad' || r === 'nokid') return say('รหัสไม่ถูกต้อง');
              say('ระบบเปลี่ยนชื่อยังไม่พร้อม ลองใหม่ภายหลัง'); // สคริปต์ในชีตยังเป็นรุ่นเก่า
            });
          }).catch(function () { say('เชื่อมต่อไม่ได้ ลองใหม่อีกครั้ง'); });
        };
      });
    }
    function deleteForm() {
      show('<h2 id="deltitle">ลบชื่อออกจากเว็บ</h2>' +
        '<p>ชื่อ <b>' + esc(me) + '</b> จะหายจากหน้าเลือกชื่อและ Score Board คะแนนที่ทำไว้ยังเก็บไว้ ถ้าเพิ่มชื่อเดิมกลับมา คะแนนจะกลับมาด้วย</p>' +
        '<p>พิมพ์ชื่อภาษาอังกฤษและรหัส 4 หลักเพื่อยืนยัน</p>' + nameField('ชื่อภาษาอังกฤษ') + pinField +
        '<p class="delmsg" role="alert"></p><div class="delact"><button type="submit" class="btn delgo" data-go>ลบชื่อ</button><button type="button" class="btn alt" data-back>กลับ</button></div>', function (f) {
        var msg = f.querySelector('.delmsg'), go = f.querySelector('[data-go]');
        f.elements.en.focus();
        f.onsubmit = function (e) {
          e.preventDefault();
          var en = String(f.elements.en.value || '').trim(), pin = String(f.elements.pin.value || '').trim();
          var bad = function () { msg.textContent = 'ชื่อหรือรหัสไม่ถูกต้อง'; go.disabled = false; };
          if (en.toLowerCase() !== String(me).toLowerCase() || !/^\d{4}$/.test(pin)) return bad();
          go.disabled = true; msg.textContent = 'กำลังลบ…';
          prHash(me, pin).then(function (h) {
            return prGet('action=deleteKid&en=' + encodeURIComponent(me) + '&pin=' + h).then(function (r) {
              r = String(r).trim();
              if (r === 'ok') { close(); return deletedLocal(me); }
              if (r === 'bad' || r === 'nokid') return bad();
              msg.textContent = 'ระบบลบชื่อยังไม่พร้อม ลองใหม่ภายหลัง'; go.disabled = false;
            });
          }).catch(function () { msg.textContent = 'เชื่อมต่อไม่ได้ ลองใหม่อีกครั้ง'; go.disabled = false; });
        };
      });
    }
    menu();
  }
  // ลบชื่อสำเร็จ: ล้างชื่อนี้ออกจากเครื่อง แล้วกลับหน้าเลือกชื่อ
  function deletedLocal(me) {
    clearNow();
    var low = String(me).toLowerCase();
    lsSet('kidsExtra', lsGet('kidsExtra', []).filter(function (x) { return x && String(x.en).toLowerCase() !== low; }));
    lsSet('kidsClass', lsGet('kidsClass', []).filter(function (x) { return x !== low; }));
    lsSet(pinKey(me), null); lsSet(pinKey(me) + ':ok', null);
    afterNameChange();
    if (pmode()) { lsSet('pkid', null); location.hash = '#/practice'; } else { lsSet('kid', null); location.hash = '#/'; }
    route();
  }
  // เปลี่ยนชื่อสำเร็จ: ย้ายข้อมูลในเครื่อง (คะแนน ความคืบหน้า รหัสที่จำไว้) ไปชื่อใหม่ แล้วเข้าชื่อใหม่ต่อเลย
  function renamedLocal(me, to, h) {
    var low = String(me).toLowerCase(), tl = to.toLowerCase();
    lsSet('kidsExtra', lsGet('kidsExtra', []).map(function (x) { return x && String(x.en).toLowerCase() === low ? { en: to, th: to, at: x.at } : x; }));
    lsSet('kidsClass', lsGet('kidsClass', []).map(function (x) { return x === low ? tl : x; }));
    try {
      var keys = [];
      for (var i = 0; i < localStorage.length; i++) keys.push(localStorage.key(i));
      keys.forEach(function (k) {
        if (!k || /^ppin:/.test(k)) return;
        var parts = k.split(':');
        if (parts.indexOf(me) < 0) return;
        var nk = parts.map(function (x) { return x === me ? to : x; }).join(':');
        if (localStorage.getItem(nk) === null) localStorage.setItem(nk, localStorage.getItem(k));
        localStorage.removeItem(k);
      });
    } catch (e) {}
    lsSet(pinKey(me), null); lsSet(pinKey(me) + ':ok', null);
    lsSet(pinKey(to), h); lsSet(pinKey(to) + ':ok', true);
    lsSet(pmode() ? 'pkid' : 'kid', to);
    afterNameChange(); kidBar(); route();
  }
  function kidPicker() {
    setCrumbs([]);
    var CS = ['c-en', 'c-ma', 'c-so', 'c-sc'];
    var list = kids().map(function (n, i) { return '<button class="kid ' + CS[i % 4] + '" data-kid="' + esc(n.en) + '"><span class="av">' + esc(String(n.en).charAt(0).toUpperCase()) + '</span><span class="kt"><span class="nm">' + esc(n.th) + '</span>' + (n.th !== n.en ? '<span class="en">' + esc(n.en) + '</span>' : '') + '</span></button>'; }).join('');
    render('<div class="kpick"><h1>ใครจะมาทบทวนบทเรียน?</h1><p class="sub">กดที่ชื่อของหนู</p>' +
      '<div class="ksubj"><span class="sj c-en"><i></i>English</span><span class="sj c-ma"><i></i>Math</span><span class="sj c-so"><i></i>สังคมศึกษา</span><span class="sj c-sc"><i></i>วิทยาศาสตร์</span></div>' +
      '<div class="kgrid">' + list +
      '<button class="kid add" data-addkid><span class="av">+</span><span class="kt"><span class="nm">เพิ่มชื่อ</span><span class="en">ตั้งรหัส 4 หลัก</span></span></button></div></div>');
    app.querySelectorAll('[data-kid]').forEach(function (b) { b.onclick = function () { oldPick(b.getAttribute('data-kid')); }; });
    app.querySelector('[data-addkid]').onclick = function () {
      var en = (prompt('ชื่อเล่นภาษาอังกฤษ') || '').trim().replace(/\s+/g, ' '); // ไป๊ 20 ธ.ค.: ใช้ชื่ออังกฤษชื่อเดียว
      if (!en) return;
      if (!EN_RE.test(en)) return alert('ชื่อต้องเป็นภาษาอังกฤษ ไม่เกิน 20 ตัว');
      var found = kids().filter(function (x) { return x.en.toLowerCase() === en.toLowerCase(); })[0];
      if (found) return oldPick(found.en);
      oldAddKid(en, en);
    };
    syncKids(function () { if (!kid() && app.querySelector('[data-addkid]')) kidPicker(); });
  }
  function logResult(rec) {
    if (isParent()) return; // โหมดผู้ปกครองไม่บันทึกคะแนน
    var h = lsGet('history', []); h.push(rec); if (h.length > 500) h = h.slice(-500); lsSet('history', h);
    // ใส่ ' นำหน้าเลขข้อที่ผิด ให้ชีตเก็บเป็นข้อความ ไม่งั้น "3, 12" จะกลายเป็นวันที่
    var out = rec;
    if (rec && rec.wrong && String(rec.wrong).charAt(0) !== "'") { out = {}; for (var k in rec) out[k] = rec[k]; out.wrong = "'" + rec.wrong; }
    postSheet(out);
    weakRows = null; prRows = null;
  }
  window.SiteLog = logResult; window.SiteKid = kid; window.SiteParent = isParent;

  function scoreKey(g, p, s) { return 'score:' + (kid() || '') + ':' + g + ':' + p + ':' + s; }
  function getScore(g, p, s) { try { return JSON.parse(localStorage.getItem(scoreKey(g, p, s))); } catch (e) { return null; } }
  function saveScore(g, p, s, right, total) {
    try {
      var old = getScore(g, p, s);
      var best = old && old.best > right ? old.best : right;
      localStorage.setItem(scoreKey(g, p, s), JSON.stringify({ last: right, best: best, total: total, at: Date.now() }));
    } catch (e) {}
  }
  function scoreText(sc) { return sc ? 'ล่าสุด ' + sc.last + '/' + sc.total + (sc.best === sc.total ? ' ⭐' : '') : ''; }

  var SPEECH_RATE = 0.9;
  /* ความเร็วเสียง: ผู้ใช้เลือกเองได้ จำไว้ในเครื่อง คูณกับความเร็วพื้นฐานของแต่ละหน้า */
  var SPEEDS = [{ f: 0.75, t: '🐢 ช้า' }, { f: 1, t: '🔈 ปกติ' }, { f: 1.25, t: '🐇 เร็ว' }, { f: 1.5, t: '🚀 เร็วมาก' }];
  function speedIdx() { var i = 1; try { i = parseInt(localStorage.getItem('speechSpeed'), 10); } catch (e) {} return (i >= 0 && i < SPEEDS.length) ? i : 1; }
  /* คำย่อภาษาไทยที่เสียงอ่านเครื่องอ่านผิด (เช่น พ.ศ. อ่านเป็น "พอ-พาน สอ-สา-ลา") เปลี่ยนเป็นคำอ่านก่อนพูด */
  var TH_ABBR = [
    [/พ\.\s?ศ\./g, 'พอศอ'], [/ค\.\s?ศ\./g, 'คอศอ'], [/ร\.\s?(\d+)/g, 'รัชกาลที่ $1'],
    [/ม\.ค\./g, 'มกราคม'], [/ก\.พ\./g, 'กุมภาพันธ์'], [/มี\.ค\./g, 'มีนาคม'], [/เม\.ย\./g, 'เมษายน'],
    [/พ\.ค\./g, 'พฤษภาคม'], [/มิ\.ย\./g, 'มิถุนายน'], [/ก\.ค\./g, 'กรกฎาคม'], [/ส\.ค\./g, 'สิงหาคม'],
    [/ก\.ย\./g, 'กันยายน'], [/ต\.ค\./g, 'ตุลาคม'], [/พ\.ย\./g, 'พฤศจิกายน'], [/ธ\.ค\./g, 'ธันวาคม'],
    [/ป\.\s?(\d)/g, 'ประถม $1']
  ];
  /* ช่องเติมคำ ___ : อ่านว่า blank (ภาษาไทยอ่าน "เว้นว่าง") ไม่ให้เครื่องอ่านว่า underscore (ไป๊ 20 ธ.ค.) */
  function blankFix(text, lang) {
    var th = !lang || lang.indexOf('th') === 0;
    return String(text == null ? '' : text).replace(/_{2,}|…{2,}|\.{4,}/g, th ? ' เว้นว่าง ' : ' blank ').replace(/_/g, ' ');
  }
  function sayFix(text, lang) {
    text = blankFix(text, lang);
    if (lang && lang.indexOf('th') !== 0) return text;
    TH_ABBR.forEach(function (r) { text = text.replace(r[0], r[1]); });
    return text;
  }
  function rateOf(base) { return Math.min(2, (base || SPEECH_RATE) * SPEEDS[speedIdx()].f); }
  window.SayTools = { fix: sayFix, rate: rateOf }; // ให้ book.js (นิทานภาพ) ใช้ความเร็วและคำอ่านเดียวกัน
  // วิชาภาษาอังกฤษ: ตัดคำไทยในโจทย์/ตัวเลือกออกมาอ่านด้วยเสียงไทย ที่เหลืออ่านเสียงอังกฤษ (เช่น "numerator แปลว่า ____")
  function langRuns(text, lang) {
    if (lang.indexOf('en') !== 0 || !/[\u0E00-\u0E7F]/.test(text)) return [{ t: text, l: lang }];
    return String(text).split(/([\u0E00-\u0E7F][\u0E00-\u0E7F\s()\/.,]*[\u0E00-\u0E7F)]|[\u0E00-\u0E7F])/).map(function (t) {
      return { t: t.trim(), l: /[\u0E00-\u0E7F]/.test(t) ? 'th-TH' : lang };
    }).filter(function (r) { return /[A-Za-z0-9\u0E00-\u0E7F]/.test(r.t); });
  }
  // text may be an array: each part is spoken as its own sentence, so there is a pause between them
  function speak(text, lang, rate) {
    if (!('speechSynthesis' in window)) return;
    speechSynthesis.cancel(); sayReset();
    var parts = [].concat(text).filter(Boolean).reduce(function (a, p) { return a.concat(langRuns(blankFix(p, lang || 'th-TH'), lang || 'th-TH')); }, []);
    var gen = stopShow(parts.length);
    parts.forEach(function (run) {
      var part = run.t;
      var u = new SpeechSynthesisUtterance(sayFix(part, run.l));
      u.lang = run.l;
      u.rate = rateOf(rate);
      u.onend = u.onerror = function () { stopDone(gen); };
      speechSynthesis.speak(u);
    });
  }

  /* ปุ่มหยุดเสียงลอยมุมจอ โผล่เฉพาะตอนกำลังอ่าน ใช้ได้ทุกหน้า */
  var stopGen = 0, stopLeft = 0, stopEl = null;
  function stopBtn() {
    if (!stopEl) {
      stopEl = document.createElement('button');
      stopEl.id = 'stopSay'; stopEl.className = 'stopsay'; stopEl.hidden = true;
      stopEl.textContent = '⏹ หยุดเสียง';
      stopEl.addEventListener('click', stopSpeech);
      document.body.appendChild(stopEl);
    }
    return stopEl;
  }
  function stopShow(n) { stopGen++; stopLeft = n; stopBtn().hidden = !n; return stopGen; }
  function stopDone(gen) { if (gen !== stopGen) return; if (--stopLeft <= 0) stopBtn().hidden = true; }
  function stopSpeech() {
    if ('speechSynthesis' in window) speechSynthesis.cancel();
    sayReset(); stopGen++; stopLeft = 0; stopBtn().hidden = true;
  }

  /* ปุ่มฟังเนื้อเรื่อง: กดอีกครั้งเพื่อหยุด */
  var sayBtn = null;
  function sayReset() {
    if (sayBtn) { sayBtn.textContent = sayBtn.getAttribute('data-label') || '🔊 ฟัง'; sayBtn.classList.remove('on'); }
    sayBtn = null;
  }
  function sayToggle(btn, text, lang) {
    if (!('speechSynthesis' in window)) { alert('เครื่องนี้อ่านออกเสียงไม่ได้'); return; }
    var again = sayBtn === btn;
    speechSynthesis.cancel(); sayReset();
    if (again) { stopShow(0); return; }
    var u = new SpeechSynthesisUtterance(sayFix(text, lang || 'en-US'));
    u.lang = lang || 'en-US'; u.rate = rateOf();
    var gen = stopShow(1);
    u.onend = u.onerror = function () { stopDone(gen); if (sayBtn === btn) sayReset(); };
    sayBtn = btn; btn.textContent = '⏹ หยุด'; btn.classList.add('on');
    speechSynthesis.speak(u);
  }
  function storyText(s) { return plain(s).replace(/^\s*📖\s*/, ''); }
  function sayButton(text, lang, label) {
    label = label || '🔊 ฟัง';
    return '<button class="speak say" data-say="' + esc(storyText(text)) + '" data-lang="' + (lang === 'th' ? 'th-TH' : 'en-US') + '" data-label="' + esc(label) + '">' + esc(label) + '</button>';
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-say]');
    if (b) sayToggle(b, b.getAttribute('data-say'), b.getAttribute('data-lang'));
  });

  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }

  /* ---------- คำถามและการตรวจ ---------- */
  function isNum(q) { return q.type === 'number'; }
  function norm(v) { return String(v == null ? '' : v).replace(/[\s,]/g, '').replace(/[๐-๙]/g, function (d) { return '๐๑๒๓๔๕๖๗๘๙'.indexOf(d); }).replace(/:/g, '.'); }
  function isRight(q, pick) {
    if (pick === null || pick === undefined || pick === '') return false;
    if (!isNum(q)) return pick === q.answer;
    var p = norm(pick), list = [].concat(q.answer);
    return list.some(function (a) {
      var t = norm(a);
      if (t === p) return true;
      var x = Number(t), y = Number(p);
      return t !== '' && p !== '' && isFinite(x) && isFinite(y) && x === y;
    });
  }
  function answerText(q) {
    if (isNum(q)) return esc([].concat(q.answer)[0]) + (q.unit ? ' ' + esc(q.unit) : '');
    return rich(q.choices[q.answer]);
  }
  function pickText(q, pick) {
    if (pick === null || pick === undefined || pick === '') return 'ไม่ได้ตอบ';
    if (isNum(q)) return esc(pick) + (q.unit ? ' ' + esc(q.unit) : '');
    return rich(q.choices[pick]);
  }

  /* ---------- เกมฝึกทักษะ ----------
     ปุ่มเล็กบนหน้าแรก และแถบบนสุดของทุกเกม (กลับหน้าแรก + เกมอื่นๆ) กดแล้วเข้าหน้าเกมเดิม (ใน ป.2 ยังมีลิงก์เดิมอยู่) */
  var GAMES = [['add', '➕', 'บวกเลข', 'ป.1'], ['sub', '➖', 'ลบเลข', 'ป.1'], ['mul', '✖️', 'คูณเลข', 'ป.2'],
    ['hanyao', '➗', 'หารยาว', 'ป.2'], ['clock', '🕒', 'นาฬิกา', 'ป.2'], ['fraction', '🍕', 'เศษส่วน', 'ป.2']];
  function gameChip(x) {
    return '<a class="chip" href="#/game/' + x[0] + '"><span class="ci">' + x[1] + '</span><span class="cn">' + x[2] + '</span><small>' + x[3] + '</small></a>';
  }
  function gameBar(id) {
    return '<div class="gamebar"><a class="btn alt gb-back" href="#/">↩ กลับหน้าแรก</a>' +
      '<details class="gb-more"><summary>🎮 เกมอื่นๆ</summary><div class="chips">' +
      GAMES.filter(function (x) { return x[0] !== id; }).map(gameChip).join('') + '</div></details></div>';
  }

  /* ---------- pages ---------- */
  function home(cat) {
    setCrumbs([]);
    var tiles = cat.grades.map(function (g) {
      var n = g.periods.filter(function (p) { return p.status === 'school' || p.status === 'starter'; }).length;
      /* locked: true ใน data/catalog.json = แสดงชั้นไว้แต่ยังกดเข้าไม่ได้ */
      if (g.locked) return '<div class="tile disabled" title="ยังไม่เปิด" style="border-color:' + g.color + '">' +
        '<span class="big">' + g.icon + '</span><span class="name">' + esc(g.name) + '</span>' +
        '<span class="meta">🔒 ยังไม่เปิด</span></div>';
      return '<a class="tile" href="#/' + g.id + '" style="border-color:' + g.color + '">' +
        '<span class="big">' + g.icon + '</span><span class="name">' + esc(g.name) + '</span>' +
        '<span class="meta">' + (n ? 'มีเนื้อหา ' + n + ' จาก 4 ช่วงสอบ' : 'มีแค่หัวข้อ รอเนื้อหา') + '</span></a>';
    }).join('');
    var games = '<section class="skillbar" aria-label="เกมฝึกทักษะ"><h2>🎮 เกมฝึกทักษะ</h2><div class="chips">' + GAMES.map(gameChip).join('') + '</div></section>';
    var board = '<h2>🏆 แข่งกัน</h2><div class="grid"><a class="tile" href="#/scores" style="border-color:#E9C46A"><span class="big">🏆</span><span class="name">กระดานคะแนน</span><span class="meta">ใครทำไปกี่บทแล้ว</span></a></div>';
    render(games + '<h1>เลือกชั้นเรียน</h1><p class="sub">กดที่ชั้นของหนู แล้วเลือกช่วงสอบ</p><div class="grid homegrid">' + tiles + '</div>' + board);
  }

  function gradePage(cat, gid) {
    var g = cat.grades.filter(function (x) { return x.id === gid; })[0];
    if (!g || g.locked) return notFound();
    setCrumbs([{ label: g.name }]);
    /* จัดกลุ่มตามเทอม: t1-mid → เทอม 1 / Midterm */
    var terms = [];
    g.periods.forEach(function (p) {
      var m = /^t(\d+)-(mid|final)$/.exec(p.id);
      var key = m ? m[1] : p.id, t = terms.filter(function (x) { return x.key === key; })[0];
      if (!t) { t = { key: key, name: m ? 'เทอม ' + m[1] : p.name, items: [] }; terms.push(t); }
      t.items.push({ p: p, label: m ? (m[2] === 'mid' ? 'Midterm' : 'Final') : p.name });
    });
    var groups = terms.map(function (t) {
      return '<section class="term"><h2>📘 ' + esc(t.name) + '</h2><div class="grid termgrid">' + t.items.map(function (it) {
        var p = it.p, dis = p.status === 'empty';
        return '<' + (dis ? 'div' : 'a href="#/' + g.id + '/' + p.id + '"') + ' class="tile' + (dis ? ' disabled' : '') + '" title="' + esc(p.name) + '">' +
          '<span class="big">' + p.icon + '</span><span class="name">' + esc(it.label) + '</span>' +
          '<span class="meta">' + badge(p.status) + esc(p.note || '') + '</span></' + (dis ? 'div' : 'a') + '>';
      }).join('') + '</div></section>';
    }).join('');
    render('<h1>' + g.icon + ' ' + esc(g.name) + '</h1><p class="sub">เลือกเทอมและช่วงสอบ</p><div class="terms">' + groups + '</div>');
  }

  function periodData(cat, gid, pid) {
    var g = cat.grades.filter(function (x) { return x.id === gid; })[0];
    var p = g && g.periods.filter(function (x) { return x.id === pid; })[0];
    if (!p || p.status === 'empty' || g.locked) return Promise.resolve(null);
    return load('data/' + gid + '/' + pid + '.json').then(function (d) { return { g: g, p: p, d: d }; });
  }

  function chapterQCount(s) { return (s.chapters || []).reduce(function (n, c) { return n + (c.quiz || []).length; }, 0); }
  // บทที่ตั้ง inExam: false (เช่น บทคำศัพท์) ฝึกในบทได้ แต่ไม่สุ่มเข้าข้อสอบรวม
  function examChapters(s) { return (s.chapters || []).filter(function (c) { return c.inExam !== false; }); }
  function examQCount(s) { return examChapters(s).reduce(function (n, c) { return n + (c.quiz || []).length; }, 0); }

  function periodPage(ctx) {
    var g = ctx.g, p = ctx.p, d = ctx.d;
    setCrumbs([{ label: g.name, href: '#/' + g.id }, { label: p.name }]);
    var tiles = d.subjects.map(function (s) {
      var meta;
      if (s.chapters && s.chapters.length) {
        meta = s.chapters.length + ' บท • แบบฝึกหัด ' + chapterQCount(s) + ' ข้อ';
      } else {
        var sc = getScore(g.id, p.id, s.id);
        meta = s.quiz && s.quiz.length ? 'แบบฝึกหัด ' + s.quiz.length + ' ข้อ' : (p.status === 'outline' ? 'หัวข้อ ' + (s.topics || []).length + ' เรื่อง' : 'มีแต่สรุป');
        if (sc) meta += ' • ' + scoreText(sc);
      }
      if (s.examDay) meta = s.examDay + ' • ' + meta;
      return '<a class="tile" href="#/' + g.id + '/' + p.id + '/' + s.id + '" style="border-color:' + (s.color || '#ddd') + '">' +
        '<span class="big">' + s.icon + '</span><span class="name">' + esc(s.name) + '</span>' +
        '<span class="meta">' + (s.status ? badge(s.status) : '') + esc(meta) + '</span></a>';
    }).join('');
    var note = d.notice ? '<div class="notice">' + rich(d.notice) + '</div>' : '';
    render('<h1>' + esc(g.name) + ' ' + esc(p.name) + '</h1>' + note + '<p class="sub">เลือกวิชา</p><div class="grid">' + tiles + '</div>');
  }

  function subjectOf(ctx, sid) { return ctx.d.subjects.filter(function (s) { return s.id === sid; })[0]; }
  function chapterOf(s, cid) { return (s.chapters || []).filter(function (c) { return c.id === cid; })[0]; }

  function topicHtml(t, color, lang) {
    var listen = t.listen && t.text;
    var h = '<section class="topic" style="--c:' + (color || '#4C6EF5') + '">' +
      (listen ? '<div class="topichead"><h3>' + rich(t.title) + '</h3>' + sayButton(t.text, lang) + '</div>' : '<h3>' + rich(t.title) + '</h3>');
    h += figHtml(t);
    if (t.link) h += '<div class="actions"><a class="btn" href="' + esc(t.link.href) + '">' + esc(t.link.label) + '</a></div>';
    if (t.text) h += '<p>' + rich(t.text) + '</p>';
    if (t.th) h += '<details class="trans"><summary>🇹🇭 ดูคำแปล</summary><p>' + rich(t.th) + '</p></details>';
    if (t.points && t.points.length) h += '<ul>' + t.points.map(function (x) { return '<li>' + rich(x) + '</li>'; }).join('') + '</ul>';
    if (t.steps && t.steps.length) h += '<ol class="steps">' + t.steps.map(function (x) { return '<li>' + rich(x) + '</li>'; }).join('') + '</ol>';
    if (t.table) {
      h += '<div class="tablewrap"><table class="table"><tr>' + t.table.head.map(function (x) { return '<th>' + rich(x) + '</th>'; }).join('') + '</tr>' +
        t.table.rows.map(function (r) { return '<tr>' + r.map(function (x) { return '<td>' + rich(x) + '</td>'; }).join('') + '</tr>'; }).join('') + '</table></div>';
    }
    if (t.examples && t.examples.length) {
      h += t.examples.map(function (ex) {
        var lines = [].concat(ex.lines || ex);
        return '<div class="example"><b>' + rich(ex.title || 'ตัวอย่าง') + '</b><div class="exlines">' + lines.map(function (l) { return '<div>' + rich(l) + '</div>'; }).join('') + '</div></div>';
      }).join('');
    }
    if (t.tip) h += '<div class="tip">💡 ' + rich(t.tip) + '</div>';
    return h + '</section>';
  }

  /* นิทานภาพ: ภาพเยอะ ตัวหนังสือน้อย กด 🔊 ฟังทีละภาพ */
  // พระบรมฉายาลักษณ์โหลดไม่ได้ (ออฟไลน์) ให้แสดงรูปมงกุฎแทน
  document.addEventListener('error', function (e) {
    var t = e.target;
    if (t && t.classList && t.classList.contains('photo') && !t.dataset.fb) { t.dataset.fb = '1'; t.className = 'pic'; t.src = 'assets/story/crown.png'; }
  }, true);
  function storyPics(names, cls) {
    return (names || []).map(function (n) { return '<img class="' + cls + '" src="assets/story/' + esc(n) + '.png" alt="" loading="lazy" width="144" height="144">'; }).join('');
  }
  /* กิจกรรมในหน้านิทาน: เลือกคำเติมช่องว่าง (แตะ ไม่ต้องพิมพ์) และจับคู่ */
  function actsHtml(acts) {
    return '<div class="acts">' + acts.map(function (a) {
      if (a.type === 'match') {
        var n = a.pairs.length, order = a.pairs.map(function (_, i) { return (i * 2 + 1) % n; });
        if (order.some(function (v, i) { return order.indexOf(v) !== i; })) order = a.pairs.map(function (_, i) { return (i + 1) % n; });
        return '<div class="act match">' + (a.q ? '<div class="aq">' + rich(a.q) + '</div>' : '<div class="aq">🔗 แตะซ้าย แล้วแตะขวาที่คู่กัน</div>') +
          '<div class="mcols"><div class="mcol">' + a.pairs.map(function (pr, i) { return '<button class="mb l" data-k="' + i + '">' + rich(pr[0]) + '</button>'; }).join('') + '</div>' +
          '<div class="mcol">' + order.map(function (i) { return '<button class="mb r" data-k="' + i + '" data-say-en="' + esc(plain(/[\u0E00-\u0E7F]/.test(a.pairs[i][1]) && !/[\u0E00-\u0E7F]/.test(a.pairs[i][0]) ? a.pairs[i][0] : a.pairs[i][0] + ' ' + a.pairs[i][1])) + '">' + rich(a.pairs[i][1]) + '</button>'; }).join('') + '</div></div></div>';
      }
      if (a.type === 'order') {
        var ix = a.items.map(function (_, i) { return i; }), sh = shuffle(ix), tries = 0;
        while (ix.length > 1 && sh.join() === ix.join() && tries++ < 5) sh = shuffle(ix);
        return '<div class="act order" data-next="0" data-n="' + a.items.length + '">' +
          '<div class="aq">' + rich(a.q || 'แตะเรียงลำดับ 1, 2, 3 …') + '</div>' + (a.th ? '<div class="ath">' + rich(a.th) + '</div>' : '') +
          '<ol class="oslots">' + a.items.map(function () { return '<li>…</li>'; }).join('') + '</ol>' +
          '<div class="pch">' + sh.map(function (i) { return '<button class="ob" data-k="' + i + '">' + rich(a.items[i]) + '</button>'; }).join('') + '</div></div>';
      }
      if (a.type === 'sort') {
        return '<div class="act sort">' + '<div class="aq">' + rich(a.q || 'แตะว่าอยู่กลุ่มไหน') + '</div>' + (a.th ? '<div class="ath">' + rich(a.th) + '</div>' : '') +
          a.items.map(function (it) {
            return '<div class="srow" data-g="' + it[1] + '"><span class="sit">' + rich(it[0]) + '</span><span class="sbs">' +
              a.groups.map(function (g, gi) { return '<button class="sb" data-g="' + gi + '">' + rich(g) + '</button>'; }).join('') + '</span></div>';
          }).join('') + '</div>';
      }
      var parts = String(a.q).split('___');
      return '<div class="act pick" data-ans="' + a.answer + '" data-full="' + esc(plain(parts.join(a.choices[a.answer]))) + '">' +
        '<div class="aq">' + rich(parts[0]) + '<span class="blank">?</span>' + rich(parts[1] || '') + '</div>' +
        (a.th ? '<div class="ath">' + rich(a.th) + '</div>' : '') +
        '<div class="pch">' + a.choices.map(function (c, i) { return '<button class="pc" data-i="' + i + '">' + esc(c) + '</button>'; }).join('') + '</div></div>';
    }).join('') + '</div>';
  }
  document.addEventListener('click', function (e) {
    var j = e.target.closest && e.target.closest('[data-jump]');
    if (!j) return;
    var el = document.getElementById(j.getAttribute('data-jump'));
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
  function actSay(t) {
    try { if (!window.speechSynthesis || !t) return; speechSynthesis.cancel(); var u = new SpeechSynthesisUtterance(t); var th = /[\u0E00-\u0E7F]/.test(t); t = sayFix(t, th ? 'th-TH' : 'en-US'); u.text = t; u.lang = th ? 'th-TH' : 'en-US'; u.rate = rateOf(); speechSynthesis.speak(u); } catch (e) {}
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.act .pc, .act .mb, .act .ob, .act .sb');
    if (!b) return;
    var act = b.closest('.act');
    function nope() { b.classList.add('no'); setTimeout(function () { b.classList.remove('no'); }, 600); }
    if (act.classList.contains('order')) {
      if (b.classList.contains('done')) return;
      var nx = +act.getAttribute('data-next');
      if (+b.getAttribute('data-k') === nx) {
        b.classList.add('done'); act.querySelectorAll('.oslots li')[nx].innerHTML = b.innerHTML; act.querySelectorAll('.oslots li')[nx].className = 'ok';
        act.setAttribute('data-next', nx + 1); actSay(plain(b.textContent));
        if (nx + 1 >= +act.getAttribute('data-n')) act.classList.add('alldone');
      } else nope();
      return;
    }
    if (act.classList.contains('sort')) {
      var row = b.closest('.srow');
      if (row.classList.contains('done')) return;
      if (b.getAttribute('data-g') === row.getAttribute('data-g')) {
        row.classList.add('done'); b.classList.add('ok'); actSay(plain(row.querySelector('.sit').textContent + ' ' + b.textContent));
        if (!act.querySelector('.srow:not(.done)')) act.classList.add('alldone');
      } else nope();
      return;
    }
    if (act.classList.contains('pick')) {
      if (act.classList.contains('done')) return;
      if (b.getAttribute('data-i') === act.getAttribute('data-ans')) {
        act.classList.add('done'); b.classList.add('ok');
        act.querySelector('.blank').textContent = b.textContent;
        actSay(act.getAttribute('data-full'));
      } else { b.classList.add('no'); setTimeout(function () { b.classList.remove('no'); }, 600); }
      return;
    }
    if (b.classList.contains('done')) return;
    if (b.classList.contains('l')) { act.querySelectorAll('.mb.l').forEach(function (x) { x.classList.remove('sel'); }); b.classList.add('sel'); return; }
    var sel = act.querySelector('.mb.l.sel');
    if (!sel) { b.classList.add('no'); setTimeout(function () { b.classList.remove('no'); }, 500); return; }
    if (sel.getAttribute('data-k') === b.getAttribute('data-k')) {
      sel.classList.remove('sel'); sel.classList.add('done'); b.classList.add('done'); actSay(b.getAttribute('data-say-en'));
      if (!act.querySelector('.mb:not(.done)')) act.classList.add('alldone');
    } else { b.classList.add('no'); setTimeout(function () { b.classList.remove('no'); }, 600); }
  });
  function isGamePanel(p) { return /^🎮/.test(p.chip || ''); }
  function gamesOf(c) {
    var out = (c.games || []).map(function (g) { return { title: g.title, acts: g.acts }; });
    if (c.story) c.story.panels.forEach(function (p) {
      if (isGamePanel(p) && p.acts) out.push({ title: p.chip, text: /^tap the answer\.?$/i.test(plain(p.text || '')) ? '' : p.text, th: p.th, acts: p.acts });
    });
    return out;
  }
  function gamesHtml(c, s) {
    var gs = gamesOf(c);
    return '<section class="games" style="--c:' + (s.color || '#4C6EF5') + '"><h2>🎮 เกมในบท (' + gs.length + ' ด่าน)</h2><p class="sub">แตะชื่อด่านเพื่อเปิดเกม แตะคำตอบได้เลย ไม่ต้องพิมพ์</p>' +
      gs.map(function (g, i) {
        var t = String(g.title || '').replace(/^🎮\s*(เกม|Game)\s*\d+\s*:\s*/i, '').replace(/^ด่าน\s*\d+\s*:\s*/, '');
        return '<details class="game"' + (i ? '' : ' open') + '><summary>🎮 ด่าน ' + (i + 1) + ': ' + rich(t) + '</summary><div class="gbody">' +
          (g.text ? '<p>' + rich(g.text) + '</p>' : '') + (g.th ? '<p class="gth">🇹🇭 ' + rich(g.th) + '</p>' : '') + actsHtml(g.acts) + '</div></details>';
      }).join('') + '</section>';
  }
  document.addEventListener('toggle', function (e) {
    var d = e.target; if (!d.classList || !d.classList.contains('game') || !d.open) return;
    [].forEach.call(document.querySelectorAll('details.game[open]'), function (o) { if (o !== d) o.open = false; });
  }, true);
  function storyHtml(st, s, num) {
    var panels = st.panels.filter(function (p) { return !isGamePanel(p); });
    var S = window.STORY || { photos: {}, svg: {} }, lang = s.lang || 'th', n = panels.length;
    var h = '<section class="story" style="--c:' + (s.color || '#4C6EF5') + '">' +
      '<div class="storyhead"><h2>📖 ' + esc(st.title) + '</h2>' +
      '<button class="speak bookplay" data-bookplay data-label="🔊 ฟังทั้งเรื่อง (พลิกหน้าเอง)">🔊 ฟังทั้งเรื่อง (พลิกหน้าเอง)</button></div>' +
      (st.intro ? '<p class="sub">' + rich(st.intro) + '</p>' : '') +
      '<div class="book" data-page="0" data-lang="' + (lang === 'th' ? 'th-TH' : 'en-US') + '" aria-roledescription="หนังสือภาพ"><div class="bpages">';
    panels.forEach(function (p, i) {
      var art = '', cls = 'art', keys = [].concat(p.photo || []).filter(function (k) { return S.photos[k]; });
      if (keys.length) {
        var credits = [];
        art = keys.map(function (k) {
          var ph = S.photos[k]; if (credits.indexOf(ph.credit) < 0) credits.push(ph.credit);
          return '<div class="ph"><img class="photo" src="' + esc(ph.src) + '" alt="' + esc(ph.alt) + '" loading="lazy" referrerpolicy="no-referrer"></div>';
        }).join('');
        cls += ' gal g' + Math.min(keys.length, 4);
        art = '<div class="' + cls + '">' + art + '</div><div class="credit">' + esc(credits.join(' · ')) + '</div>';
      } else if (p.svg && S.svg[p.svg]) art = '<div class="art' + (p.pics && p.pics.length ? ' withpics' : '') + '">' +
        (p.pics && p.pics.length ? '<div class="pcol">' + storyPics(p.pics.slice(0, 3), 'pic sm') + '</div>' : '') +
        '<div class="psvg">' + S.svg[p.svg] + '</div></div>';
      else if (p.fig) {
        var fg = (window.FIGS && window.FIGS[p.fig]) || (window.FIGFN && window.FIGFN(p.fig)) || '';
        art = '<div class="art">' + (p.pics && p.pics.length ? storyPics(p.pics.slice(0, 1), 'pic sm') : '') + '<div class="psvg fig">' + fg + '</div></div>';
      }
      else if (p.acts && !(p.pics && p.pics.length)) art = '';
      else art = '<div class="art' + (p.acts ? ' small' : '') + '">' + storyPics(p.pics, 'pic') + '</div>';
      var say = p.say || plain(p.text);
      // บทครูสอน (teach): ปุ่มฟังอ่านบทนี้แทนข้อความบนหน้า {…} = อ่านเป็นภาษาอังกฤษ ⏸ = หยุดให้คิด
      h += '<figure class="panel page' + (i ? '' : ' on') + '" data-text="' + esc(storyText(p.teach || say)) + '"' + (p.teach ? ' data-teach' : '') + (i ? ' aria-hidden="true"' : '') + '>' +
        '<div class="pnum">หน้า ' + (i + 1) + '</div>' +
        (p.exam === false ? '<div class="ptag extra">⭐ เสริม</div>' : '<div class="ptag">📝 ออกสอบ</div>') +
        art +
        '<div class="ptext"><div class="chip">' + rich(p.chip) + '</div>' +
        (p.ex && p.ex.length ? '<div class="exrow">' + storyPics(p.ex, 'mini') + '</div>' : '') +
        '<figcaption>' + rich(p.text) + '</figcaption>' +
        (p.th ? '<div class="pth">🇹🇭 ' + rich(p.th) + '</div>' : '') +
        (p.note ? '<div class="pnote">' + rich(p.note) + '</div>' : '') +
        (p.acts ? actsHtml(p.acts) : '') +
        '<div class="psay">' + (p.teach ? '<button class="speak say" data-psay data-label="🧑‍🏫 ฟังครูสอน">🧑‍🏫 ฟังครูสอน</button> ' + sayButton(say, lang, '🔤 อ่านข้อความ') :
          '<button class="speak say" data-psay data-label="🔊 ฟังหน้านี้">🔊 ฟังหน้านี้</button>' +
          (p.th && lang !== 'th' ? ' ' + sayButton(p.sayTh || p.th, 'th', '🔊 ฟังภาษาไทย') : '')) + '</div></div>' +
        (i === n - 1 ? '<div class="theend" aria-hidden="true">🎉 จบเรื่องแล้ว เก่งมาก! 🎉</div>' : '') +
        '</figure>';
    });
    return h + '</div><div class="bnav">' +
      '<button class="bbtn bprev" aria-label="หน้าก่อน" disabled>◀</button>' +
      '<div class="bcount"><b>1</b> / ' + n + '</div>' +
      '<button class="bbtn bnext" aria-label="หน้าถัดไป">▶</button>' +
      '<button class="bbtn bfull" aria-label="เต็มจอ" title="เต็มจอ">⛶</button>' +
      '</div><div class="bbar"><i style="width:' + (100 / n) + '%"></i></div></div></section>';
  }
  // ค่อย ๆ โผล่ทีละภาพตอนเลื่อนลงมา
  function storyReveal() {
    var ps = document.querySelectorAll('.panel:not(.seen)');
    if (!ps.length) return;
    if (!('IntersectionObserver' in window)) { ps.forEach(function (p) { p.classList.add('seen'); }); return; }
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('seen'); io.unobserve(e.target); } });
    }, { threshold: 0.15 });
    ps.forEach(function (p) { p.classList.add('hid'); io.observe(p); });
  }

  function crumbsFor(ctx, s, extra) {
    var g = ctx.g, p = ctx.p;
    if (pmode()) return [{ label: 'หน้าหลัก', href: '#/practice' }].concat(s ? [{ label: s.name }] : [], (extra || []).filter(function (x) { return !x.href || /^#\/practice/.test(x.href); }));
    var list = [{ label: g.name, href: '#/' + g.id }, { label: p.name, href: '#/' + g.id + '/' + p.id }];
    if (s) list.push(extra ? { label: s.name, href: '#/' + g.id + '/' + p.id + '/' + s.id } : { label: s.name });
    return list.concat(extra || []);
  }

  function subjectPage(ctx, sid) {
    var s = subjectOf(ctx, sid); if (!s) return notFound();
    if (s.chapters && s.chapters.length) return chapterListPage(ctx, s);
    var g = ctx.g, p = ctx.p, base = '#/' + g.id + '/' + p.id + '/' + s.id;
    setCrumbs(crumbsFor(ctx, s));
    var warn = (s.status === 'starter' || (!s.status && p.status === 'starter'))
      ? '<div class="notice">เนื้อหาตั้งต้นจากหลักสูตรแกนกลาง ยังไม่ใช่เนื้อหาสอบของโรงเรียน ควรเทียบกับหนังสือเรียนก่อนใช้</div>' : '';
    if (p.status === 'outline') warn = '<div class="notice">ตอนนี้มีแค่หัวข้อตามหลักสูตรแกนกลาง รอใส่เนื้อหาและแบบฝึกหัดเมื่อถึงชั้นนี้</div>';
    var links = (s.links || []).map(function (l) { return '<a class="btn" href="' + esc(l.href) + '">' + esc(l.label) + '</a>'; }).join('');
    var quizBtn = s.quiz && s.quiz.length ? '<a class="btn green" href="' + base + '/quiz" data-autofocus>✏️ ทำแบบฝึกหัด ' + s.quiz.length + ' ข้อ</a>' + lastBtn(base + '/quiz/last', lastOf(ctx.g.id, ctx.p.id, s.id)) : '';
    render('<h1>' + s.icon + ' ' + esc(s.name) + '</h1>' + (s.scope ? '<p class="sub">' + rich(s.scope) + '</p>' : '') + warn +
      '<div class="actions">' + quizBtn + links + '</div>' +
      (s.topics || []).map(function (t) { return topicHtml(t, s.color, s.lang); }).join('') +
      '<div class="actions">' + quizBtn + '<a class="btn alt" href="#/' + g.id + '/' + p.id + '">↩ เลือกวิชาอื่น</a></div>');
  }

  /* สไลด์: ฝัง Google Slides ของวิชา (s.slides = [{title, id}]) */
  function slideSrc(id) { return 'https://docs.google.com/presentation/d/' + encodeURIComponent(id) + '/embed?start=false&loop=false&delayms=60000'; }
  function slidesHtml(s) {
    var decks = (s.slides || []).filter(function (d) { return /^[A-Za-z0-9_-]+$/.test(d.id); });
    if (!decks.length) return '<p class="sub">วิชานี้ยังไม่มีสไลด์</p>';
    var pick = decks.length > 1 ? '<div class="actions deckpick">' + decks.map(function (d, i) {
      return '<button class="btn' + (i ? ' alt' : '') + '" data-deck="' + i + '">🎞️ ' + esc(d.title) + '</button>';
    }).join('') + '</div>' : '<p class="sub">🎞️ ' + esc(decks[0].title) + '</p>';
    return pick + '<div class="slidewrap" id="slidewrap"><iframe id="slideframe" title="สไลด์" src="' + slideSrc(decks[0].id) + '" allowfullscreen mozallowfullscreen webkitallowfullscreen loading="lazy"></iframe></div>' +
      '<div class="actions"><button class="btn" data-slidefull>⛶ เต็มจอ</button>' +
      '<a class="btn alt" id="slideopen" href="https://docs.google.com/presentation/d/' + encodeURIComponent(decks[0].id) + '/present" target="_blank" rel="noopener">เปิดใน Google Slides ↗</a></div>' +
      '<p class="sub slidehint">ถ้าสไลด์ไม่ขึ้น ให้เข้าสู่ระบบ Google ด้วยบัญชีที่ดูไฟล์นี้ได้ หรือให้ผู้ปกครองเปิดสิทธิ์ดูไฟล์</p>';
  }
  function bindSlides(s) {
    var decks = (s.slides || []).filter(function (d) { return /^[A-Za-z0-9_-]+$/.test(d.id); });
    var fr = app.querySelector('#slideframe'); if (!fr) return;
    app.querySelectorAll('[data-deck]').forEach(function (b) {
      b.onclick = function () {
        var d = decks[+b.getAttribute('data-deck')];
        fr.src = slideSrc(d.id);
        app.querySelector('#slideopen').href = 'https://docs.google.com/presentation/d/' + encodeURIComponent(d.id) + '/present';
        app.querySelectorAll('[data-deck]').forEach(function (x) { x.classList.toggle('alt', x !== b); });
      };
    });
    var full = app.querySelector('[data-slidefull]');
    if (full) full.onclick = function () {
      var w = app.querySelector('#slidewrap');
      var fn = w.requestFullscreen || w.webkitRequestFullscreen;
      if (fn) fn.call(w);
    };
  }
  function subjectSlidesPage(ctx, s) {
    var g = ctx.g, p = ctx.p, base = '#/' + g.id + '/' + p.id + '/' + s.id;
    setCrumbs(crumbsFor(ctx, s, [{ label: 'สไลด์' }]));
    render('<h1>🎞️ สไลด์ ' + esc(s.name) + '</h1>' + slidesHtml(s) +
      '<div class="actions"><a class="btn alt" href="' + base + '">📚 รายชื่อบท</a></div>');
    bindSlides(s);
  }

  function chapterListPage(ctx, s) {
    var g = ctx.g, p = ctx.p, base = '#/' + g.id + '/' + p.id + '/' + s.id;
    setCrumbs(crumbsFor(ctx, s));
    var tiles = s.chapters.map(function (c, i) {
      var sc = getScore(g.id, p.id, s.id + '/' + c.id);
      var meta = 'แบบฝึกหัด ' + (c.quiz || []).length + ' ข้อ' + (sc ? ' • ' + scoreText(sc) : '');
      return '<a class="tile" href="' + base + '/c/' + c.id + '" style="border-color:' + (s.color || '#ddd') + '"' + (i ? '' : ' data-autofocus') + '>' +
        '<span class="big">' + (c.icon || '📘') + '</span><span class="name">' + esc(c.title) + '</span>' + (c.topics ? '<span class="topics">' + esc(c.topics) + '</span>' : '') + '<span class="meta">' + esc(meta) + '</span></a>';
    }).join('');
    var exam = '';
    if (s.exam) {
      var total = examQCount(s), size = Math.min(s.exam.size || total, total);
      var esc2 = getScore(g.id, p.id, s.id + '/exam');
      exam = '<h2>🏁 สอบรวมทุกบท</h2><div class="grid"><a class="tile" href="' + base + '/exam" style="border-color:#2F9E44">' +
        '<span class="big">🏁</span><span class="name">' + esc(s.exam.title || 'ข้อสอบรวม') + '</span>' +
        '<span class="meta">สุ่ม ' + size + ' ข้อ จากทุกบท' + (esc2 ? ' • ' + scoreText(esc2) : '') + '</span></a>' +
        (function (L) { return L ? '<a class="tile" href="' + base + '/exam/last" style="border-color:#2F9E44"><span class="big">📋</span><span class="name">ดูผลสอบรวมครั้งล่าสุด</span><span class="meta">ได้ ' + L.right + '/' + L.items.length + ' • ดูข้อที่ผิด</span></a>' : ''; })(lastOf(g.id, p.id, s.id + '/exam')) + '</div>';
    }
    exam += '<h2>🎯 ทบทวนข้อที่เคยทำผิด</h2><div class="grid"><a class="tile" href="' + base + '/weak" style="border-color:#E8590C"><span class="big">🎯</span>' +
      '<span class="name">ฝึกเฉพาะข้อที่เคยผิด</span><span class="meta">รวมข้อที่ผิดรอบแรกของทุกบทในวิชานี้</span></a></div>';
    var links = (s.links || []).map(function (l) { return '<a class="btn" href="' + esc(l.href) + '">' + esc(l.label) + '</a>'; }).join('');
    render('<h1>' + s.icon + ' ' + esc(s.name) + '</h1>' + (s.scope ? '<p class="sub">' + rich(s.scope) + '</p>' : '') +
      (s.notice ? '<div class="notice">' + rich(s.notice) + '</div>' : '') +
      (s.slides && s.slides.length || s.tools || CFG.sheetUrl ? '<div class="grid">' + (s.slides && s.slides.length ? '<a class="tile" href="' + base + '/slides" style="border-color:#7048E8"><span class="big">🎞️</span><span class="name">สไลด์สอน</span><span class="meta">' + s.slides.length + ' ชุด • เปิดบน TV ได้</span></a>' : '') +
        (s.tools || []).map(function (t) { return '<a class="tile" href="' + esc(t.href) + '" style="border-color:#F08C00"><span class="big">' + esc(t.icon || '🧩') + '</span><span class="name">' + esc(t.name) + '</span><span class="meta">' + esc(t.meta || '') + '</span></a>'; }).join('') +
        (CFG.sheetUrl ? '<a class="tile" href="#/scores/' + g.id + '/' + p.id + '/' + s.id + '" style="border-color:#E9C46A"><span class="big">🏆</span><span class="name">กระดานคะแนน</span><span class="meta">ดูอันดับวิชานี้</span></a>' : '') + '</div>' : '') +
      '<p class="sub">เลือกบทที่จะทบทวน</p><div class="grid">' + tiles + '</div>' + exam +
      (links ? '<div class="actions">' + links + '</div>' : '') +
      '<div class="actions"><a class="btn alt" href="#/' + g.id + '/' + p.id + '">↩ เลือกวิชาอื่น</a></div>');
  }

  function doneKey(ctx, s, c) { return 'done:' + (kid() || '') + ':' + ctx.g.id + ':' + ctx.p.id + ':' + s.id + '/' + c.id; }
  function answersOpen(ctx, s, c) { return isParent() || !!lsGet(doneKey(ctx, s, c), false); }

  /* ----- mindmap จาก JSON: กิ่งพับ/กางได้ ----- */
  function mmNode(n, depth) {
    var kids = n.children || [];
    var label = '<span class="mm-label">' + rich(n.label || n) + '</span>';
    if (!kids.length) return '<li class="mm-leaf">' + label + '</li>';
    return '<li><details' + (depth < 2 ? ' open' : '') + '><summary>' + label + '</summary><ul>' +
      kids.map(function (k) { return mmNode(typeof k === 'string' ? { label: k } : k, depth + 1); }).join('') + '</ul></details></li>';
  }
  var MM_COLORS = ['#E76F51', '#2A9D8F', '#4C6EF5', '#F4A261', '#9B5DE5', '#2F9E44', '#E64980', '#1098AD'];
  function mindmapHtml(m) {
    if (!m) return '<p class="sub">บทนี้ยังไม่มี mindmap</p>';
    var branches = (m.children || []).map(function (b, i) {
      b = typeof b === 'string' ? { label: b } : b;
      return '<div class="mm-branch" style="--c:' + (b.color || MM_COLORS[i % MM_COLORS.length]) + '"><details open><summary class="mm-head">' + rich(b.label) + '</summary>' +
        ((b.children || []).length ? '<ul class="mm-tree">' + b.children.map(function (k) { return mmNode(typeof k === 'string' ? { label: k } : k, 1); }).join('') + '</ul>' : '') +
        '</details></div>';
    }).join('');
    return '<div class="actions small"><button class="btn alt small" data-mm="open">กางทั้งหมด</button><button class="btn alt small" data-mm="close">พับทั้งหมด</button></div>' +
      '<div class="mindmap"><div class="mm-root">' + rich(m.label) + '</div><div class="mm-branches">' + branches + '</div></div>';
  }

  function answerListHtml(c, lang) {
    var KEYS = keysFor(lang);
    return (c.quiz || []).map(function (q, i) {
      var ch = isNum(q) ? '' : '<ol class="ans-choices">' + q.choices.map(function (x, k) {
        return '<li class="' + (k === q.answer ? 'ok' : '') + '"><span class="k">' + KEYS[k] + '</span> ' + rich(x) + (k === q.answer ? ' ✅' : '') + '</li>';
      }).join('') + '</ol>';
      return '<div class="rev"><div class="q">ข้อ ' + (i + 1) + '. ' + rich(q.q) + '</div>' + figHtml(q) + ch +
        '<div class="line">คำตอบ: <span class="ok">' + answerText(q) + '</span></div>' +
        (q.explain ? '<div class="why">' + ic('💡') + rich(q.explain) + '</div>' : '') + '</div>';
    }).join('');
  }

  function chapterPage(ctx, sid, cid, tab) {
    var s = subjectOf(ctx, sid); if (!s) return notFound();
    var c = chapterOf(s, cid); if (!c) return notFound();
    tab = tab || 'explain';
    var g = ctx.g, p = ctx.p, sbase = '#/' + g.id + '/' + p.id + '/' + s.id, base = sbase + '/c/' + c.id;
    setCrumbs(crumbsFor(ctx, s, [{ label: c.title }]));
    var idx = s.chapters.indexOf(c), prev = s.chapters[idx - 1], next = s.chapters[idx + 1];
    var open = answersOpen(ctx, s, c);
    var tabs = '<div class="ctabs" role="tablist">' + TABS.filter(function (t) { return (!t.need || (s[t.need] && s[t.need].length)) && (!t.chap || gamesOf(c).length); }).map(function (t) {
      var lock = t.id === 'answers' && !open ? ' 🔒' : '';
      return '<a role="tab" class="ctab' + (t.id === tab ? ' on' : '') + '" href="' + base + '/' + t.id + '"' + (t.id === tab ? ' aria-selected="true" data-autofocus' : '') + '>' + t.label + lock + '</a>';
    }).join('') + '</div>';
    var body = '';
    if (tab === 'slides' && s.slides && s.slides.length) {
      body = slidesHtml(s);
    } else if (tab === 'explain') {
      var detail = (c.explain || []).map(function (t) { return topicHtml(t, s.color, s.lang); }).join('');
      body = c.story
        ? storyHtml(c.story, s, idx + 1) + (detail ? '<details class="more"><summary>📚 อ่านแบบละเอียด (ทบทวนกับพ่อแม่)</summary>' + detail + '</details>' : '')
        : (detail || '<p class="sub">บทนี้ยังไม่มีคำอธิบาย</p>');
      var ng = gamesOf(c).length;
      if (ng) body = '<p><a class="btn green jumpg" href="' + base + '/games">🎮 เล่นเกมในบท (' + ng + ' ด่าน)</a></p>' + body;
    } else if (tab === 'games' && gamesOf(c).length) {
      body = gamesHtml(c, s);
    } else if (tab === 'mindmap') {
      body = mindmapHtml(c.mindmap);
    } else if (tab === 'summary') {
      body = c.summary && c.summary.length
        ? '<section class="topic summary" style="--c:' + (s.color || '#4C6EF5') + '"><h3>สรุปสั้น ๆ ก่อนสอบ</h3><ul>' + c.summary.map(function (x) { return '<li>' + rich(x) + '</li>'; }).join('') + '</ul></section>'
        : '<p class="sub">บทนี้ยังไม่มีสรุป</p>';
    } else if (tab === 'quiz') {
      var sc = getScore(g.id, p.id, s.id + '/' + c.id), n = (c.quiz || []).length;
      body = n ? '<div class="qintro"><div class="big">✏️</div><h2>แบบฝึกหัด ' + n + ' ข้อ</h2>' +
        '<p class="sub">ตอบให้ครบทุกข้อ แล้วกด "ส่งคำตอบ" จะเห็นคะแนนและเฉลยทันที' + (c.quiz.some(isNum) ? ' (บางข้อให้พิมพ์ตัวเลขคำตอบ)' : '') + '</p>' +
        (sc ? '<p>ครั้งล่าสุดได้ <b>' + sc.last + '/' + sc.total + '</b> • ดีที่สุด ' + sc.best + '/' + sc.total + '</p>' : '') +
        '<div class="actions" style="justify-content:center"><a class="btn green" href="' + base + '/quiz/go" data-autofocus>เริ่มทำแบบฝึกหัด ▶</a>' +
        lastBtn(base + '/quiz/last', lastOf(g.id, p.id, s.id + '/' + c.id)) + '</div></div>' : '<p class="sub">บทนี้ยังไม่มีแบบฝึกหัด</p>';
    } else if (tab === 'answers') {
      body = open ? '<h2>เฉลยแบบฝึกหัด</h2>' + answerListHtml(c, s.lang)
        : '<div class="qintro"><div class="big">🔒</div><h2>เฉลยจะเปิดหลังส่งคำตอบ</h2><p class="sub">ลองทำแบบฝึกหัดบทนี้ให้เสร็จก่อนนะ แล้วเฉลยจะเปิดให้ดู</p>' +
          '<a class="btn green" href="' + base + '/quiz">ไปทำแบบฝึกหัด ▶</a></div>';
    } else return notFound();
    var links = (c.links || []).map(function (l) { return '<a class="btn" href="' + esc(l.href) + '">' + esc(l.label) + '</a>'; }).join('');
    var chNav = '<div class="actions">' +
      (prev ? '<a class="btn alt" href="' + sbase + '/c/' + prev.id + '">◀ ' + esc(prev.title) + '</a>' : '') +
      '<a class="btn alt" href="' + sbase + '">📚 รายชื่อบท</a>' +
      (next ? '<a class="btn alt" href="' + sbase + '/c/' + next.id + '">' + esc(next.title) + ' ▶</a>' : '') + '</div>';
    render('<h1>' + (c.icon || s.icon) + ' ' + esc(c.title) + '</h1><p class="sub">' + esc(s.name) + (c.topics ? ' • ' + esc(c.topics) : c.scope ? ' • ' + rich(c.scope) : '') + '</p>' +
      tabs + (links ? '<div class="actions">' + links + '</div>' : '') + '<div class="tabbody">' + body + '</div>' + chNav);
    app.querySelectorAll('[data-mm]').forEach(function (b) {
      b.onclick = function () {
        var o = b.getAttribute('data-mm') === 'open';
        app.querySelectorAll('.mindmap details').forEach(function (d) { d.open = o; });
      };
    });
    if (tab === 'slides' && s.slides && s.slides.length) bindSlides(s);
  }

  /* ---------- quiz ---------- */
  // src = { ctx, s, title, questions, size, scoreId, logSubject, kind, crumbs, back, backLabel, again, doneKey }
  /* จำแบบฝึกหัดที่ทำค้าง/ผลที่เพิ่งส่ง ไว้ในเครื่อง (แยกตามคน) กดรีเฟรชแล้วกลับมาที่เดิม
     ไป๊ (20 ธ.ค.): ลูกเผลอกดรีเฟรชตอนดูผล แล้วไม่รู้ว่าผิดข้อไหน
     ล้างเมื่อออกจากหน้าแบบฝึกหัด, กดทำใหม่, หรือเปลี่ยนคน */
  function quizSig(qs) {
    var t = qs.length + '|' + qs.map(function (q) { return q.q + '#' + (q.choices || []).length; }).join('|'), h = 0;
    for (var i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) | 0;
    return qs.length + ':' + h;
  }
  function nowKey() { return 'quizNow:' + (kid() || ''); }
  function saveNow() {
    if (!quiz) return;
    lsSet(nowKey(), { hash: location.hash, sig: quizSig(quiz.src.questions), cur: quiz.cur, retry: quiz.retry, done: !!quiz.done, right: quiz.right || 0, at: Date.now(),
      items: quiz.items.map(function (x) { return { qi: x.qi, order: x.order, pick: x.pick }; }) });
  }
  function clearNow() { try { localStorage.removeItem(nowKey()); } catch (e) {} }
  function validItems(items, qs) {
    return Array.isArray(items) && items.length > 0 && items.every(function (x) {
      var q = x && qs[x.qi];
      return q && Array.isArray(x.order) && (isNum(q) || x.order.length === q.choices.length);
    });
  }
  function resumeQuiz(src) {
    var st = lsGet(nowKey(), null);
    if (!st || st.hash !== location.hash || !(Date.now() - st.at < 864e5) || st.sig !== quizSig(src.questions) || !validItems(st.items, src.questions)) return false;
    quiz = { src: src, cur: Math.max(0, Math.min(st.cur || 0, st.items.length - 1)), retry: !!st.retry, items: st.items, done: !!st.done, right: st.right || 0 };
    if (quiz.done) drawResult(quiz.right);
    else if (quiz.items.some(hasPick)) askResume(); // รีเฟรชระหว่างทำ: ถามก่อนว่าจะทำต่อหรือเริ่มใหม่ (ไป๊ 20 ธ.ค.)
    else drawQuestion();
    return true;
  }
  function askResume() {
    var src = quiz.src, n = quiz.items.length, done = quiz.items.filter(hasPick).length;
    setCrumbs(crumbsFor(src.ctx, src.s, src.crumbs));
    render('<div class="qintro resume"><div class="big">' + (pmode() ? '' : '✏️') + '</div><h2>' + (pmode() ? tHtml(src.title, src.topics) : esc(src.title)) + '</h2>' +
      '<p class="sub">ทำค้างไว้ ตอบแล้ว ' + done + ' จาก ' + n + ' ข้อ คำตอบที่ตอบไว้ยังอยู่ครบ</p>' +
      '<div class="actions" style="justify-content:center"><button class="btn green" data-resume data-autofocus>ทำต่อจากข้อ ' + (quiz.cur + 1) + '</button>' +
      '<button class="btn alt" data-restart>เริ่มใหม่</button></div></div>');
    app.querySelector('[data-resume]').onclick = function () { drawQuestion(); };
    app.querySelector('[data-restart]').onclick = function () {
      var retry = quiz.retry, idx = quiz.items.map(function (x) { return x.qi; });
      clearNow();
      if (retry) startQuiz(src, idx); else startQuiz(src, null, true);
    };
  }

  /* ผลรอบทำครบครั้งล่าสุด (ไม่นับรอบทำข้อที่ผิดซ้ำ) แยกตามคน/แบบฝึกหัด เปิดดูได้ที่ .../quiz/last หรือ .../exam/last
     ไป๊ (20 ธ.ค.): "เอาแค่รอบแรก" */
  function lastKey(gid, pid, scoreId) { return 'quizLast:' + (kid() || '') + ':' + gid + ':' + pid + ':' + scoreId; }
  function lastOf(gid, pid, scoreId) { return lsGet(lastKey(gid, pid, scoreId), null); }
  function lastBtn(href, L) { return L ? '<a class="btn" href="' + href + '">📋 ดูผลครั้งล่าสุด (' + L.right + '/' + L.items.length + ')</a>' : ''; }
  function showLast(src) {
    if (resumeQuiz(src)) return; // กำลังทำข้อที่ผิดซ้ำจากหน้านี้แล้วรีเฟรช
    var L = lastOf(src.ctx.g.id, src.ctx.p.id, src.scoreId);
    if (!L || L.sig !== quizSig(src.questions) || !validItems(L.items, src.questions)) {
      setCrumbs(crumbsFor(src.ctx, src.s, src.crumbs));
      return render('<div class="qintro"><div class="big">' + (pmode() ? '' : '📋') + '</div><h2>ยังไม่มีผลครั้งล่าสุด</h2><p class="sub">ทำแบบฝึกหัดให้ครบก่อน แล้วจะกลับมาดูข้อที่ผิดได้ที่นี่</p>' +
        '<a class="btn green" href="' + src.again + '" data-autofocus>เริ่มทำแบบฝึกหัด' + (pmode() ? '' : ' ▶') + '</a></div>');
    }
    quiz = { src: src, cur: 0, retry: false, items: L.items, done: true, right: L.right, viewAt: L.at };
    drawResult(L.right);
  }

  /* ---------- ทบทวนจุดอ่อน (รายวิชา) ----------
     ไป๊ (20 ธ.ค.): แต่ละวิชามีแบบฝึกหัดที่รวมเฉพาะข้อที่ลูกคนนั้นทำผิดใน "รอบแรก" (รอบทำครบทั้งชุด) ของทุกบท
     - แต่ละบทใช้รอบทำครบครั้งล่าสุดของบทนั้น จะเปลี่ยนก็ต่อเมื่อทำบทนั้นครบทั้งชุดใหม่
     - ฝึกชุดนี้กี่รอบก็ไม่ลบข้อออก (บันทึกเป็นประเภท "ทบทวนจุดอ่อน" ไม่นับในกระดานคะแนน)
     - ใช้ทั้งผลในเครื่องนี้ และคอลัมน์ "Wrong question no." ในชีต Kids Scores (ต้องใช้ Apps Script รุ่นที่ส่ง wrong มาด้วย) เลือกอันที่ใหม่กว่า */
  var WEAK_NOTE = 'ชุดนี้รวมข้อที่หนูเคยตอบผิดตอนทำแบบฝึกหัดแต่ละบทครบทั้งชุด (ใช้รอบล่าสุดของแต่ละบท) ' +
    'ข้อจะอยู่ในชุดนี้ไปจนกว่าจะทำบทนั้นครบทั้งชุดใหม่ ทำชุดนี้กี่รอบก็ไม่ลบข้อออก ฝึกได้เรื่อย ๆ จนจำได้';
  var weakRows = null;
  function sheetRows() {
    if (!CFG.sheetUrl || !window.fetch) return Promise.resolve([]);
    if (weakRows && Date.now() - weakRows.at < 60000) return Promise.resolve(weakRows.rows);
    return Promise.race([
      fetch(CFG.sheetUrl + (CFG.sheetUrl.indexOf('?') < 0 ? '?' : '&') + 'action=scores').then(function (r) { return r.json(); }),
      new Promise(function (_, no) { setTimeout(function () { no(new Error('timeout')); }, 10000); })
    ]).then(function (rows) {
      rows = normRows(Array.isArray(rows) ? rows : []);
      return liveOnly(rows);
    }).then(function (rows) {
      weakRows = { rows: rows, at: Date.now() };
      return rows;
    }).catch(function () { return []; }); // ออฟไลน์: ใช้ผลในเครื่องอย่างเดียว
  }
  // Score Board โชว์เฉพาะชื่อที่ยังอยู่ในชีต Kids List (คนที่กด Delete user แล้วจะหายจากบอร์ด แต่แถวคะแนนยังอยู่)
  // อ่านรายชื่อไม่ได้: โชว์ทุกแถวตามเดิม
  function liveOnly(rows) {
    return prKidsGet().then(function (K) {
      if (!K.list.length) return rows;
      var ok = {};
      K.list.concat(CFG.defaultKids || []).forEach(function (k) { ok[String(k.en).trim().toLowerCase()] = 1; });
      return rows.filter(function (r) { return r && ok[String(r.kid).trim().toLowerCase()]; });
    }, function () { return rows; });
  }
  // ข้อที่ผิดในรอบแรกล่าสุดของแต่ละบท: [{ c, qi: [...], at }]
  function weakPool(ctx, s) {
    return sheetRows().then(function (rows) {
      var who = kid() || '';
      return (s.chapters || []).filter(function (c) { return c.quiz && c.quiz.length; }).map(function (c) {
        var qs = c.quiz, best = null;
        var L = lastOf(ctx.g.id, ctx.p.id, s.id + '/' + c.id);
        if (L && L.sig === quizSig(qs) && validItems(L.items, qs))
          best = { at: L.at || 0, qi: L.items.filter(function (x) { return !isRight(qs[x.qi], x.pick); }).map(function (x) { return x.qi; }) };
        var subj = cutLike(s.name + ' › ' + c.title);
        rows.forEach(function (r) {
          if (!r || r.kid !== who || r.kind !== 'แบบฝึกหัด' || r.grade !== ctx.g.name || r.period !== ctx.p.name || r.subject !== subj || r.wrong == null) return;
          var t = typeof r.t === 'number' ? r.t : Date.parse(r.t) || 0;
          if (best && best.at >= t) return;
          var raw = String(r.wrong).replace(/^'/, '').trim();
          if (raw && !/^\d+(\s*,\s*\d+)*\s*,?$/.test(raw)) return; // ชีตแปลงเป็นวันที่ไปแล้ว อ่านเลขข้อไม่ได้ ข้ามแถวนี้
          var w = raw ? raw.split(',').map(function (x) { return x.trim(); }).filter(Boolean) : [];
          if (raw.length >= 99) w.pop(); // ชีตตัดไว้ 100 ตัวอักษร ตัวท้ายอาจขาด
          best = { at: t, qi: w.map(function (x) { return parseInt(x, 10) - 1; }).filter(function (i) { return i >= 0 && i < qs.length; }) };
        });
        return best ? { c: c, qi: best.qi, at: best.at } : null;
      }).filter(Boolean);
    });
  }
  /* คะแนนจากชีต: เปลี่ยนเครื่องแล้วยังเห็นคะแนนที่เคยทำ (เดิมเก็บแค่ในเครื่อง)
     รวมกับคะแนนในเครื่อง: "ล่าสุด" เอาอันที่ใหม่กว่า "ดีที่สุด" เอาอันที่สูงกว่า และเปิดเฉลยบทที่เคยทำครบแล้ว */
  function syncScores(ctx) {
    var who = kid() || '';
    if (!who || isParent()) return Promise.resolve(false);
    return sheetRows().then(function (rows) {
      if (!rows.length) return false;
      var srcs = [];
      (ctx.d.subjects || []).forEach(function (s) {
        if (s.quiz && s.quiz.length) srcs.push(legacySource(ctx, s));
        (s.chapters || []).forEach(function (c) { if (c.quiz && c.quiz.length) srcs.push(chapterSource(ctx, s, c)); });
        if (s.chapters && s.chapters.length) srcs.push(examSource(ctx, s));
      });
      var changed = false;
      srcs.forEach(function (src) {
        var subj = cutLike(src.logSubject), kind = src.kind || 'แบบฝึกหัด', last = null, best = null;
        rows.forEach(function (r) {
          if (!r || r.kid !== who || r.kind !== kind || r.grade !== ctx.g.name || r.period !== ctx.p.name || r.subject !== subj || !(r.total > 0)) return;
          var t = typeof r.t === 'number' ? r.t : Date.parse(r.t) || 0;
          if (!last || t >= last.t) last = { t: t, score: r.score, total: r.total };
          if (!best || r.score > best.score) best = { score: r.score, total: r.total };
        });
        if (!last) return;
        var key = scoreKey(ctx.g.id, ctx.p.id, src.scoreId), old = getScore(ctx.g.id, ctx.p.id, src.scoreId);
        var nu = old && (old.at || 0) >= last.t ? { last: old.last, best: old.best, total: old.total, at: old.at }
          : { last: last.score, best: Math.max(best.score, old ? old.best || 0 : 0), total: last.total, at: last.t };
        if (old && old.best > nu.best) nu.best = old.best;
        if (!old || old.last !== nu.last || old.best !== nu.best || old.total !== nu.total) {
          try { localStorage.setItem(key, JSON.stringify(nu)); changed = true; } catch (e) {}
        }
        if (src.doneKey && !lsGet(src.doneKey, false)) { lsSet(src.doneKey, true); changed = true; }
      });
      return changed;
    });
  }
  function cutLike(v) { return String(v).trim().slice(0, 60); } // ชีตเก็บชื่อวิชา › บท ไว้ 60 ตัวอักษร
  /* บทที่เปลี่ยนชื่อ: ใน JSON ใส่ "was": "ชื่อเดิม" ไว้ที่บทหรือ exam
     แถวในชีตที่บันทึกด้วยชื่อเดิมจะถูกนับเป็นชื่อใหม่ (ไม่ต้องแก้ชีต) */
  var subjAlias = null;
  function aliasMap() {
    if (subjAlias) return subjAlias;
    subjAlias = {};
    var all = window.SITE_DATA || {};
    Object.keys(all).forEach(function (f) {
      ((all[f] && all[f].subjects) || []).forEach(function (s) {
        (s.chapters || []).concat(s.exam ? [s.exam] : []).forEach(function (c) {
          if (c && c.was && c.title) subjAlias[cutLike(s.name + ' › ' + c.was)] = cutLike(s.name + ' › ' + c.title);
        });
      });
    });
    return subjAlias;
  }
  function normRows(rows) {
    var A = aliasMap();
    (rows || []).forEach(function (r) { if (r && r.subject != null && A[String(r.subject).trim()]) r.subject = A[String(r.subject).trim()]; });
    return rows;
  }
  function weakSource(ctx, s, pool) {
    var base = '#/' + ctx.g.id + '/' + ctx.p.id + '/' + s.id, qs = [], tags = [];
    pool.forEach(function (b) { b.qi.forEach(function (i) { qs.push(b.c.quiz[i]); tags.push(b.c.title); }); });
    return { ctx: ctx, s: s, title: s.name + ' • ทบทวนข้อที่เคยทำผิด', questions: qs, tags: tags, scoreId: s.id + '/weak', logSubject: s.name + ' › ทบทวนจุดอ่อน',
      kind: 'ทบทวนจุดอ่อน', noKeep: true, note: WEAK_NOTE, crumbs: [{ label: '🎯 ทบทวนข้อที่เคยทำผิด', href: base + '/weak' }, { label: 'แบบฝึกหัด' }],
      back: base + '/weak', backLabel: '🎯 กลับไปหน้าทบทวนข้อที่เคยทำผิด', again: base + '/weak/go' };
  }
  function weakPage(ctx, s, go) {
    var base = '#/' + ctx.g.id + '/' + ctx.p.id + '/' + s.id;
    setCrumbs(crumbsFor(ctx, s, [{ label: '🎯 ทบทวนข้อที่เคยทำผิด' }]));
    var hash = location.hash;
    render('<h1>🎯 ทบทวนข้อที่เคยทำผิด • ' + esc(s.name) + '</h1><p class="sub">กำลังรวบรวมข้อที่เคยผิด…</p>');
    weakPool(ctx, s).then(function (pool) {
      if (location.hash !== hash) return; // เปลี่ยนหน้าไปแล้วระหว่างโหลด
      var n = pool.reduce(function (a, b) { return a + b.qi.length; }, 0);
      if (go && n) return startQuiz(weakSource(ctx, s, pool));
      setCrumbs(crumbsFor(ctx, s, [{ label: '🎯 ทบทวนข้อที่เคยทำผิด' }]));
      var list = pool.filter(function (b) { return b.qi.length; }).map(function (b) {
        return '<li>' + esc(b.c.title) + ' <b>' + b.qi.length + ' ข้อ</b></li>';
      }).join('');
      var clean = pool.filter(function (b) { return !b.qi.length; }).length;
      var missing = (s.chapters || []).filter(function (c) { return c.quiz && c.quiz.length; }).length - pool.length;
      render('<h1>🎯 ทบทวนข้อที่เคยทำผิด • ' + esc(s.name) + '</h1>' +
        '<div class="notice">' + esc(WEAK_NOTE) + '</div>' +
        (n ? '<div class="qintro"><div class="big">🎯</div><h2>มีข้อที่เคยผิด ' + n + ' ข้อ</h2><ul style="text-align:left;display:inline-block;margin:.4rem 0 1rem">' + list + '</ul><br>' +
          '<a class="btn green" href="' + base + '/weak/go" data-autofocus>เริ่มฝึกข้อที่เคยทำผิด ▶</a></div>'
          : '<div class="qintro"><div class="big">' + (pool.length ? '🌟' : '📋') + '</div><h2>' + (pool.length ? 'ยังไม่มีข้อที่ผิด เก่งมาก!' : 'ยังไม่มีข้อที่เคยผิด') + '</h2>' +
            '<p class="sub">' + (pool.length ? 'บทที่ทำแล้วตอบถูกหมดทุกข้อ' : 'ทำแบบฝึกหัดแต่ละบทให้ครบทั้งชุดก่อน แล้วข้อที่ผิดจะมาอยู่ที่นี่') + '</p></div>') +
        ((clean || missing > 0) ? '<p class="sub">' + (clean ? 'ทำครบแล้วไม่มีข้อผิด ' + clean + ' บท' : '') + (clean && missing > 0 ? ' • ' : '') + (missing > 0 ? 'ยังไม่ได้ทำครบทั้งชุด ' + missing + ' บท' : '') + '</p>' : '') +
        '<div class="actions"><a class="btn alt" href="' + base + '">📚 กลับไปรายชื่อบท</a></div>');
    });
  }

  function startQuiz(src, onlyIdx, fresh) {
    if (!onlyIdx && !fresh && resumeQuiz(src)) return;
    var qs = src.questions;
    var idx = onlyIdx || shuffle(qs.map(function (_, i) { return i; }));
    if (!onlyIdx && src.size && src.size < idx.length) idx = idx.slice(0, src.size);
    quiz = {
      src: src, cur: 0, retry: !!onlyIdx,
      items: idx.map(function (i) {
        var q = qs[i];
        return { qi: i, order: isNum(q) ? [] : shuffle(q.choices.map(function (_, k) { return k; })), pick: null };
      })
    };
    drawQuestion();
  }
  function hasPick(x) { return x.pick !== null && x.pick !== ''; }

  function drawQuestion() {
    var src = quiz.src, s = src.s;
    setCrumbs(crumbsFor(src.ctx, s, src.crumbs));
    var it = quiz.items[quiz.cur], q = src.questions[it.qi], n = quiz.items.length, par = isParent();
    var answered = quiz.items.filter(hasPick).length;
    var dots = quiz.items.map(function (x, i) {
      return '<button class="dot' + (hasPick(x) ? ' answered' : '') + (i === quiz.cur ? ' current' : '') + '" data-go="' + i + '" aria-label="ข้อ ' + (i + 1) + '">' + (i + 1) + '</button>';
    }).join('');
    var body, spoken;
    if (isNum(q)) {
      body = '<div class="numans"><input id="numin" class="numin" type="text" inputmode="' + (String([].concat(q.answer)[0]).indexOf('/') >= 0 ? 'text' : 'decimal') + '" autocomplete="off" placeholder="พิมพ์คำตอบ" value="' + esc(it.pick == null ? '' : it.pick) + '">' +
        (q.unit ? '<span class="unit">' + esc(q.unit) + '</span>' : '') + '</div>';
      spoken = plain(q.q);
    } else {
      var longest = Math.max.apply(null, q.choices.map(function (c) { return String(c).length; }));
      body = '<div class="choices' + (longest < 18 ? ' two' : '') + '">' + it.order.map(function (k, j) {
        return '<button class="choice' + (it.pick === k ? ' sel' : '') + (par && k === q.answer ? ' right' : '') + '" data-pick="' + k + '"><span class="k">' + keysFor(s.lang)[j] + '</span><span>' + rich(q.choices[k]) + '</span></button>';
      }).join('') + '</div>';
      spoken = [plain(q.q)].concat(it.order.map(function (k, j) { return (s.lang === 'en' ? '' : 'ข้อ ') + keysFor(s.lang)[j] + ', ' + plain(q.choices[k]); }));
    }
    var peek = par ? '<div class="peek">' + ic('🔑') + 'เฉลย: <b>' + answerText(q) + '</b>' + (q.explain ? '<div>' + rich(q.explain) + '</div>' : '') + '</div>' : '';
    var last = quiz.cur === n - 1;
    render('<div class="qhead"><h1>' + ic('✏️') + (pmode() ? tHtml(src.title, src.topics) : esc(src.title)) + (quiz.retry ? ' (ทำข้อที่ผิดอีกครั้ง)' : '') + '</h1><span id="qcount">ตอบแล้ว ' + answered + '/' + n + '</span></div>' +
      '<div class="dots">' + dots + '</div>' +
      '<div class="qcard"><div class="qhead"><b>ข้อ ' + (quiz.cur + 1) + (src.tags ? ' <span class="sub">• ' + esc(src.tags[it.qi]) + '</span>' : '') + '</b><button class="speak" data-speak title="ฟังคำถาม">' + ic('🔊') + 'ฟังคำถาม</button></div>' +
      (q.passage ? '<div class="passage">' + (s.lang === 'en' ? '<div class="passhead">' + sayButton(q.passage, s.lang, ic('🔊') + 'ฟังเรื่อง') + '</div>' : '') + rich(q.passage) + '</div>' : '') +
      figHtml(q) + '<div class="qtext">' + rich(q.q) + '</div>' + body + peek + '</div>' +
      '<div class="qnav"><button class="btn alt" data-prev ' + (quiz.cur === 0 ? 'disabled' : '') + '>◀ ข้อก่อน</button>' +
      (last ? '<button class="btn green" data-submit>' + ic('✅') + 'ส่งคำตอบ</button>' : '<button class="btn" data-next>ข้อต่อไป ▶</button>') + '</div>');
    app.querySelector('[data-speak]').onclick = function () { speak(spoken, s.lang === 'en' ? 'en-US' : 'th-TH'); };
    var inp = app.querySelector('#numin');
    if (inp) {
      inp.oninput = function () {
        it.pick = inp.value.trim() === '' ? null : inp.value.trim();
        var d = app.querySelectorAll('.dot')[quiz.cur]; if (d) d.classList.toggle('answered', hasPick(it));
        var cnt = document.getElementById('qcount'); if (cnt) cnt.textContent = 'ตอบแล้ว ' + quiz.items.filter(hasPick).length + '/' + n;
        saveNow();
      };
      inp.onkeydown = function (e) {
        if (e.key !== 'Enter') return;
        e.preventDefault();
        var b = app.querySelector('[data-next]') || app.querySelector('[data-submit]'); if (b) b.click();
      };
      if (!matchMedia('(pointer:coarse)').matches) { try { inp.focus(); } catch (e) {} }
    } else {
      var sel = app.querySelector('.choice.sel');
      if (sel && matchMedia('(min-width:1600px)').matches) sel.focus();
    }
    saveNow();
  }

  function submitQuiz() {
    var missing = quiz.items.filter(function (x) { return !hasPick(x); }).length;
    if (missing && !confirm('ยังไม่ได้ตอบ ' + missing + ' ข้อ จะส่งเลยไหม?')) return;
    var src = quiz.src, ctx = src.ctx, qs = src.questions, right = 0;
    quiz.items.forEach(function (x) { if (isRight(qs[x.qi], x.pick)) right++; });
    if (!isParent() && !src.noKeep) {
      if (!quiz.retry) saveScore(ctx.g.id, ctx.p.id, src.scoreId, right, quiz.items.length);
      if (src.doneKey) lsSet(src.doneKey, true);
    }
    var wrong = quiz.items.filter(function (x) { return !isRight(qs[x.qi], x.pick); })
      .map(function (x) { return x.qi + 1; }).sort(function (a, b) { return a - b; });
    logResult({ time: new Date().toISOString(), kid: kid() || '', grade: ctx.g.name, period: ctx.p.name, subject: src.logSubject,
      kind: quiz.retry ? 'ทำข้อที่ผิดซ้ำ' : (src.kind || 'แบบฝึกหัด'), score: right, total: quiz.items.length,
      wrong: wrong.join(', '), wrongText: wrong.map(function (n) { return n + ') ' + plain(qs[n - 1].q).slice(0, 50); }).join(' | ') });
    quiz.done = true; quiz.right = right; saveNow();
    if (!quiz.retry && !isParent() && !src.noKeep) lsSet(lastKey(ctx.g.id, ctx.p.id, src.scoreId), { sig: quizSig(qs), right: right, at: Date.now(),
      items: quiz.items.map(function (x) { return { qi: x.qi, order: x.order, pick: x.pick }; }) });
    drawResult(right);
  }

  function drawResult(right) {
    var src = quiz.src, ctx = src.ctx, g = ctx.g, p = ctx.p, n = quiz.items.length, qs = src.questions;
    setCrumbs(crumbsFor(ctx, src.s, src.crumbs));
    var pct = n ? right / n : 0;
    var stars = pct >= 0.9 ? 3 : pct >= 0.6 ? 2 : pct > 0 ? 1 : 0;
    var msg = pmode() ? (pct === 1 ? 'ถูกทุกข้อ' : 'ผิด ' + (n - right) + ' ข้อ ดูเฉลยด้านล่าง') : pct === 1 ? 'เก่งมาก ถูกทุกข้อเลย!' : pct >= 0.8 ? 'เก่งมาก เกือบเต็มแล้ว!' : pct >= 0.5 ? 'ดีแล้ว ลองดูข้อที่ผิดอีกนิดนะ' : 'ไม่เป็นไร อ่านสรุปแล้วลองใหม่นะ';
    var wrongIdx = [];
    var rev = quiz.items.map(function (x, i) {
      var q = qs[x.qi], ok = isRight(q, x.pick);
      if (!ok) wrongIdx.push(x.qi);
      return '<div class="rev' + (ok ? '' : ' wrong') + '" data-kind="' + (ok ? 'ok' : 'bad') + '">' +
        '<div class="q">' + (pmode() ? '<span class="mark ' + (ok ? 'ok' : 'bad') + '">' + (ok ? 'ถูก' : 'ผิด') + '</span>' : (ok ? '✅' : '❌')) + ' ข้อ ' + (i + 1) + '. ' + rich(q.q) + '</div>' + figHtml(q) +
        '<div class="line">' + (pmode() ? 'คำตอบที่เลือก' : 'หนูตอบ') + ': <span class="' + (ok ? 'ok' : 'bad') + '">' + pickText(q, x.pick) + '</span></div>' +
        (ok ? '' : '<div class="line">คำตอบที่ถูก: <span class="ok">' + answerText(q) + '</span></div>') +
        (q.explain ? '<div class="why">' + ic('💡') + rich(q.explain) + '</div>' : '') + '</div>';
    }).join('');
    var when = quiz.viewAt ? new Date(quiz.viewAt).toLocaleString('th-TH', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '';
    render((when ? '<p class="sub">' + ic('📋') + 'ผลรอบทำครบครั้งล่าสุด • ' + esc(when) + '</p><div class="notice">นี่คือผลตอนทำครบทั้งชุดครั้งล่าสุด ข้อที่ผิดคือจุดที่ควรทวน กด "ทำเฉพาะข้อที่ผิด" ฝึกได้กี่รอบก็ได้ ผลนี้จะไม่เปลี่ยน จนกว่าจะทำใหม่ครบทั้งชุด</div>' : '') +
      (src.note && !when ? '<div class="notice">' + esc(src.note) + '</div>' : '') +
      '<div class="score"><div>' + esc(pmode() ? tParts(src.title).t : src.title) + ' • ' + esc(g.name) + ' ' + esc(p.name) + '</div>' +
      '<div class="num">' + right + ' / ' + n + '</div>' + (pmode() ? '<div class="pct">' + Math.round(pct * 100) + '%</div>' : '<div class="stars">' + '⭐'.repeat(stars) + '☆'.repeat(3 - stars) + '</div>') + '<div>' + msg + '</div></div>' +
      '<div class="actions">' + (wrongIdx.length ? '<button class="btn" data-retry data-autofocus>' + ic('🔁') + 'ทำเฉพาะข้อที่ผิด (' + wrongIdx.length + ')</button>' : '') +
      '<button class="btn green" data-again>' + ic('✏️') + 'ทำใหม่ทั้งหมด</button><a class="btn alt" href="' + src.back + '">' + esc(src.backLabel || '📖 กลับไปอ่านสรุป') + '</a></div>' +
      '<div class="tabs"><button class="btn alt" data-filter="all">ดูทุกข้อ</button><button class="btn alt" data-filter="bad">ดูเฉพาะข้อผิด</button></div>' +
      '<h2>ตรวจคำตอบ</h2><div id="revs">' + rev + '</div>');
    var r = app.querySelector('[data-retry]');
    if (r) r.onclick = function () { startQuiz(src, wrongIdx); };
    app.querySelector('[data-again]').onclick = function () {
      clearNow();
      if (location.hash !== src.again) location.hash = src.again; else startQuiz(src, null, true);
    };
    app.querySelectorAll('[data-filter]').forEach(function (b) {
      b.onclick = function () {
        var f = b.getAttribute('data-filter');
        app.querySelectorAll('.rev').forEach(function (e) { e.style.display = f === 'all' || e.getAttribute('data-kind') === f ? '' : 'none'; });
      };
    });
    if (quiz.viewAt && wrongIdx.length) app.querySelector('[data-filter="bad"]').click();
  }

  function legacySource(ctx, s) {
    var base = '#/' + ctx.g.id + '/' + ctx.p.id + '/' + s.id;
    return { ctx: ctx, s: s, title: s.name, questions: s.quiz, scoreId: s.id, logSubject: s.name,
      crumbs: [{ label: 'แบบฝึกหัด' }], back: base, again: base + '/quiz' };
  }
  function chapterSource(ctx, s, c) {
    var base = '#/' + ctx.g.id + '/' + ctx.p.id + '/' + s.id + '/c/' + c.id;
    return { ctx: ctx, s: s, title: c.title, questions: c.quiz, scoreId: s.id + '/' + c.id, logSubject: s.name + ' › ' + c.title,
      crumbs: [{ label: c.title, href: base }, { label: 'แบบฝึกหัด' }], back: base + '/answers', backLabel: '🔑 ดูเฉลยทั้งบท',
      again: base + '/quiz/go', doneKey: doneKey(ctx, s, c) };
  }
  function examSource(ctx, s) {
    var base = '#/' + ctx.g.id + '/' + ctx.p.id + '/' + s.id;
    var pool = [];
    examChapters(s).forEach(function (c) { (c.quiz || []).forEach(function (q) { pool.push(q); }); });
    var title = (s.exam && s.exam.title) || 'ข้อสอบรวม';
    return { ctx: ctx, s: s, title: s.name + ' • ' + title, questions: pool, size: s.exam && s.exam.size, scoreId: s.id + '/exam',
      logSubject: s.name + ' › ' + title, kind: 'สอบรวม', crumbs: [{ label: title }], back: base, backLabel: '📚 กลับไปรายชื่อบท', again: base + '/exam' };
  }

  app.addEventListener('click', function (e) {
    if (!quiz) return;
    var t = e.target.closest('[data-pick],[data-go],[data-prev],[data-next],[data-submit]');
    if (!t || !app.querySelector('.qcard') && !t.hasAttribute('data-go')) return;
    if (t.hasAttribute('data-pick')) {
      quiz.items[quiz.cur].pick = +t.getAttribute('data-pick');
      drawQuestion();
    } else if (t.hasAttribute('data-go')) { quiz.cur = +t.getAttribute('data-go'); drawQuestion(); }
    else if (t.hasAttribute('data-prev')) { if (quiz.cur > 0) { quiz.cur--; drawQuestion(); } }
    else if (t.hasAttribute('data-next')) { quiz.cur++; drawQuestion(); }
    else if (t.hasAttribute('data-submit')) submitQuiz();
  });

  /* keyboard: 1-5 to answer, arrows for TV remotes */
  document.addEventListener('keydown', function (e) {
    var tg = e.target && e.target.tagName;
    if (tg === 'INPUT' || tg === 'TEXTAREA') return;
    if (quiz && app.querySelector('.qcard')) {
      var n = { '1': 0, '2': 1, '3': 2, '4': 3, '5': 4 }[e.key];
      if (n !== undefined) {
        var btns = app.querySelectorAll('.choice');
        if (btns[n]) { btns[n].click(); e.preventDefault(); return; }
      }
    }
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].indexOf(e.key) < 0) return;
    var focusables = Array.prototype.slice.call(document.querySelectorAll('a[href],button:not([disabled]),summary,input')).filter(function (el) { return el.offsetParent !== null; });
    var cur = document.activeElement;
    if (!cur || focusables.indexOf(cur) < 0) { if (focusables[0]) { focusables[0].focus(); e.preventDefault(); } return; }
    var a = cur.getBoundingClientRect(), ax = a.left + a.width / 2, ay = a.top + a.height / 2, best = null, bd = 1e9;
    focusables.forEach(function (el) {
      if (el === cur) return;
      var b = el.getBoundingClientRect(), bx = b.left + b.width / 2, by = b.top + b.height / 2, dx = bx - ax, dy = by - ay;
      var ok = e.key === 'ArrowRight' ? dx > 5 : e.key === 'ArrowLeft' ? dx < -5 : e.key === 'ArrowDown' ? dy > 5 : dy < -5;
      if (!ok) return;
      var d = (e.key === 'ArrowLeft' || e.key === 'ArrowRight') ? Math.abs(dx) + Math.abs(dy) * 3 : Math.abs(dy) + Math.abs(dx) * 3;
      if (d < bd) { bd = d; best = el; }
    });
    if (best) { best.focus(); best.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); e.preventDefault(); }
  });

  function notFound() {
    setCrumbs([]);
    render('<h1>ไม่พบหน้านี้</h1><div class="actions"><a class="btn" href="#/">กลับหน้าแรก</a></div>');
  }

  /* ---------- กระดานคะแนน ----------
     ไป๊ (20 ธ.ค.): ดูอันดับทีละวิชา (แท็บวิชา) แยกชั้น ใช้คะแนนครั้งล่าสุดของแต่ละบทมาเฉลี่ย โชว์ "ทำแล้ว x/y บท"
     ต้องทำอย่างน้อย 3 บทในวิชานั้นถึงขึ้นอันดับ ที่เหลืออยู่ใต้ตารางว่า "ยังไม่ครบ 3 บท"
     ใช้แค่แบบฝึกหัดรายบท (subject = "วิชา › บท") ไม่นับรอบทำข้อที่ผิดซ้ำ สอบรวม และเกม
     เปิดจากหน้าวิชาได้ที่ #/scores/<ชั้น>/<ช่วงสอบ>/<วิชา> จะเปิดแท็บวิชานั้นให้เลย */
  var MIN_CH = 3;
  function rankScores(rows, since, grade, totals) {
    var subj = {};
    (rows || []).forEach(function (r) {
      if (!r || !r.kid || !(r.total > 0) || r.kind !== 'แบบฝึกหัด') return;
      if (grade && r.grade !== grade) return;
      var i = String(r.subject || '').indexOf(' › '); if (i < 0) return;
      var t = typeof r.t === 'number' ? r.t : Date.parse(r.t);
      if (since && !(t >= since)) return;
      var name = r.subject.slice(0, i), key = r.grade + '|' + r.period + '|' + name;
      var S = subj[key] || (subj[key] = { key: key, grade: r.grade, period: r.period, name: name, kids: {} });
      var k = S.kids[r.kid] || (S.kids[r.kid] = { kid: r.kid, last: {} });
      var ch = r.subject.slice(i + 3), old = k.last[ch];
      if (!old || (t || 0) >= old.t) k.last[ch] = { t: t || 0, pct: Math.min(1, r.score / r.total), score: r.score, total: r.total };
    });
    return Object.keys(subj).map(function (key) {
      var S = subj[key], all = Object.keys(S.kids).map(function (n) {
        var k = S.kids[n], chs = Object.keys(k.last), sum = 0;
        chs.forEach(function (c) { sum += k.last[c].pct; });
        return { kid: n, chapters: chs.length, avg: chs.length ? sum / chs.length : 0 };
      }).sort(function (a, b) { return b.avg - a.avg || b.chapters - a.chapters; });
      // อันดับรายบท: ใช้คะแนนครั้งล่าสุดของบทนั้น ไม่มีขั้นต่ำ
      var byCh = {};
      Object.keys(S.kids).forEach(function (n) {
        var last = S.kids[n].last;
        Object.keys(last).forEach(function (c) { (byCh[c] || (byCh[c] = [])).push({ kid: n, pct: last[c].pct, score: last[c].score, total: last[c].total, t: last[c].t }); });
      });
      Object.keys(byCh).forEach(function (c) { byCh[c].sort(function (a, b) { return b.pct - a.pct || b.score - a.score; }); });
      return { key: key, grade: S.grade, period: S.period, name: S.name, total: totals ? totals[key] || 0 : 0, byCh: byCh,
        chOrder: totals && totals['บท|' + key] || [],
        ranked: all.filter(function (x) { return x.chapters >= MIN_CH; }),
        pending: all.filter(function (x) { return x.chapters < MIN_CH; }).sort(function (a, b) { return b.chapters - a.chapters || b.avg - a.avg; }) };
    }).sort(function (a, b) { return a.period < b.period ? -1 : a.period > b.period ? 1 : a.name < b.name ? -1 : a.name > b.name ? 1 : 0; });
  }
  // จำนวนบทที่มีแบบฝึกหัดของแต่ละวิชา (ไว้โชว์ x/y) อ่านจากไฟล์เนื้อหาของชั้น/ช่วงสอบที่มีคะแนน
  function chapterTotals(rows) {
    return load('data/catalog.json').then(function (cat) {
      var need = {}, out = {};
      rows.forEach(function (r) {
        (cat.grades || []).forEach(function (g) {
          if (!r || g.name !== r.grade) return;
          (g.periods || []).forEach(function (p) { if (p.name === r.period && p.status !== 'empty' && !g.locked) need[g.id + '/' + p.id] = { g: g.name, p: p.name, f: g.id + '/' + p.id }; });
        });
      });
      return Promise.all(Object.keys(need).map(function (f) {
        return load('data/' + f + '.json').then(function (d) {
          (d.subjects || []).forEach(function (s) {
            var key = need[f].g + '|' + need[f].p + '|' + s.name, chs = (s.chapters || []).filter(function (c) { return c.quiz && c.quiz.length; });
            out[key] = chs.length;
            if (chs.length) (out['วิชา|' + need[f].g + '|' + need[f].p] || (out['วิชา|' + need[f].g + '|' + need[f].p] = [])).push({ key: key, name: s.name, icon: s.icon || '📘', n: chs.length, href: '#/scores/' + need[f].f + '/' + s.id });
            // ชื่อบทแบบเดียวกับที่ชีตเก็บ (ชีตตัด "วิชา › บท" ไว้ 60 ตัวอักษร)
            out['บท|' + key] = chs.map(function (c) { var full = (s.name + ' › ' + c.title).trim().slice(0, 60); return { label: full.slice(s.name.length + 3).trim(), title: c.title, icon: c.icon || '📘' }; });
          });
        }, function () {});
      })).then(function () { return out; });
    }, function () { return {}; });
  }
  var scoreRange = 'week', scoreGrade = '', scoreTab = '', scoreCh = '', scoreCache = null, scoreWant = null, scoreFrom = '';
  function onScores() { return location.hash.replace(/^#\/?/, '').split('/')[0] === 'scores'; }
  // sub = [ชั้น, ช่วงสอบ, วิชา] จากลิงก์ในหน้าวิชา (ไม่ส่ง = วาดใหม่ตามแท็บที่เลือกอยู่)
  function scoreBoard(sub) {
    if (sub) {
      var hash = sub.join('/');
      if (sub.length !== 3) { scoreWant = null; scoreFrom = ''; }
      else if (hash !== scoreFrom) {
        scoreFrom = hash;
        render('<h1>🏆 กระดานคะแนน</h1><p class="sub">กำลังโหลดคะแนน…</p>');
        return load('data/catalog.json').then(function (cat) { return periodData(cat, sub[0], sub[1]); }).then(function (ctx) {
          var s = ctx && subjectOf(ctx, sub[2]);
          scoreWant = s ? { key: ctx.g.name + '|' + ctx.p.name + '|' + s.name, grade: ctx.g.name, period: ctx.p.name, name: s.name,
            href: '#/' + ctx.g.id + '/' + ctx.p.id + '/' + s.id, gHref: '#/' + ctx.g.id, pHref: '#/' + ctx.g.id + '/' + ctx.p.id } : null;
          if (scoreWant) { scoreGrade = scoreWant.grade; scoreTab = scoreWant.key; scoreCh = ''; }
          if (onScores()) scoreBoard();
        }, function () { scoreWant = null; if (onScores()) scoreBoard(); });
      }
    }
    var W = scoreWant;
    setCrumbs(W ? [{ label: W.grade, href: W.gHref }, { label: W.period, href: W.pHref }, { label: W.name, href: W.href }, { label: 'กระดานคะแนน' }] : [{ label: 'กระดานคะแนน' }]);
    function btn(attr, val, cur, label) { return '<button class="btn small' + (val === cur ? '' : ' alt') + '" ' + attr + '="' + esc(val) + '">' + esc(label) + '</button>'; }
    function head(grades) {
      return '<h1>🏆 กระดานคะแนน</h1><div class="actions small">' + btn('data-range', 'week', scoreRange, '7 วันล่าสุด') + btn('data-range', 'all', scoreRange, 'ทั้งหมด') + '</div>' +
        (grades && grades.length > 1 ? '<div class="actions small">' + grades.map(function (g) { return btn('data-grade', g, scoreGrade, g); }).join('') + '</div>' : '');
    }
    var rule = '<p class="sub">เทียบกันทีละวิชา ใช้คะแนน<b>ครั้งล่าสุด</b>ของแต่ละบทมาเฉลี่ย ต้องทำอย่างน้อย ' + MIN_CH + ' บทในวิชานั้นถึงขึ้นอันดับ ไม่นับรอบทำข้อที่ผิดซ้ำ ข้อสอบรวม และเกม</p>';
    var back = W ? '<div class="actions"><a class="btn alt" href="' + W.href + '">↩ กลับไปวิชา ' + esc(W.name) + '</a></div>' : '';
    function wire() {
      app.querySelectorAll('[data-range]').forEach(function (b) { b.onclick = function () { scoreRange = b.getAttribute('data-range'); scoreBoard(); }; });
      app.querySelectorAll('[data-grade]').forEach(function (b) { b.onclick = function () { scoreGrade = b.getAttribute('data-grade'); scoreTab = ''; scoreCh = ''; scoreBoard(); }; });
      app.querySelectorAll('[data-stab]').forEach(function (b) { b.onclick = function () { scoreTab = b.getAttribute('data-stab'); scoreCh = ''; scoreBoard(); }; });
      app.querySelectorAll('[data-sch]').forEach(function (b) { b.onclick = function () { scoreCh = b.getAttribute('data-sch'); scoreBoard(); }; });
    }
    // หน้านอกสุด (#/scores): ดูแค่ความคืบหน้า ใครทำไปแล้วกี่บทจากทั้งหมด (ไป๊ 20 ธ.ค.) อันดับคะแนนอยู่ในกระดานของแต่ละวิชา
    function drawOverview(grades, subs, totals) {
      var me = kid(), periods = [];
      Object.keys(totals).forEach(function (k) { var m = k.split('|'); if (m[0] === 'วิชา' && m[1] === scoreGrade && periods.indexOf(m[2]) < 0) periods.push(m[2]); });
      subs.forEach(function (x) { if (periods.indexOf(x.period) < 0) periods.push(x.period); });
      periods.sort();
      var html = periods.map(function (per) {
        var list = totals['วิชา|' + scoreGrade + '|' + per] || [], all = 0, kids = {};
        list.forEach(function (x) { all += x.n; });
        subs.forEach(function (x) {
          if (x.period !== per) return;
          var known = x.chOrder.map(function (c) { return c.label; });
          Object.keys(x.byCh).forEach(function (c) {
            if (known.length && known.indexOf(c) < 0) return; // บทที่ไม่มีในเนื้อหาแล้ว ไม่นับ
            x.byCh[c].forEach(function (k) { (kids[k.kid] || (kids[k.kid] = { kid: k.kid, n: 0 })).n++; });
          });
        });
        var rowsK = Object.keys(kids).map(function (n) { return kids[n]; }).sort(function (a, b) { return b.n - a.n; });
        var table = rowsK.length ? '<div class="tablewrap"><table class="table board progress"><tr><th>ชื่อ</th><th>ทำแล้ว</th><th class="barcol"></th></tr>' + rowsK.map(function (k) {
          var pct = all ? Math.min(100, Math.round(k.n / all * 100)) : 0;
          return '<tr' + (k.kid === me ? ' class="me"' : '') + '><td><b>' + esc(kidTh(k.kid)) + '</b></td><td><b>' + k.n + '</b>' + (all ? '/' + all : '') + ' บท</td>' +
            '<td class="barcol"><span class="pbar"><span style="width:' + pct + '%"></span></span></td></tr>';
        }).join('') + '</table></div>' : '<p class="sub">' + (scoreRange === 'week' ? 'ยังไม่มีใครทำแบบฝึกหัดใน 7 วันนี้' : 'ยังไม่มีคะแนน') + '</p>';
        var tiles = list.length ? '<h3>ดูอันดับคะแนนรายวิชา</h3><div class="grid">' + list.map(function (x) {
          return '<a class="tile" href="' + x.href + '" style="border-color:#E9C46A"><span class="big">' + esc(x.icon) + '</span><span class="name">' + esc(x.name) + '</span><span class="meta">' + x.n + ' บท</span></a>';
        }).join('') + '</div>' : '';
        return '<h2 class="stitle">' + esc(scoreGrade + ' ' + per) + '</h2>' + table + tiles;
      }).join('');
      render(head(grades) + (html || '<p class="sub">ยังไม่มีคะแนน</p>') +
        '<p class="sub">นับบทที่ทำแบบฝึกหัดแล้วอย่างน้อย 1 ครั้ง' + (scoreRange === 'week' ? ' ใน 7 วันนี้' : '') + ' ไม่นับรอบทำข้อที่ผิดซ้ำ ข้อสอบรวม และเกม กดที่วิชาเพื่อดูอันดับคะแนน</p>'); wire();
    }
    function draw(rows, totals) {
      if (!onScores()) return;
      var grades = []; rows.forEach(function (r) { if (r && r.grade && r.grade !== '-' && grades.indexOf(r.grade) < 0) grades.push(r.grade); });
      if (W && grades.indexOf(W.grade) < 0) grades.push(W.grade);
      grades.sort();
      if (grades.indexOf(scoreGrade) < 0) {
        var mine = rows.filter(function (r) { return r && r.kid === kid() && grades.indexOf(r.grade) >= 0; }).pop();
        scoreGrade = mine ? mine.grade : (grades[0] || '');
      }
      var subs = rankScores(rows, scoreRange === 'week' ? Date.now() - 7 * 864e5 : 0, scoreGrade, totals);
      if (!W) return drawOverview(grades, subs, totals);
      subs = subs.filter(function (x) { return x.period === W.period; });
      // เปิดมาจากหน้าวิชาที่ยังไม่มีคะแนน: ยังโชว์แท็บวิชานั้นไว้ (ตารางว่าง)
      if (W && W.grade === scoreGrade && !subs.some(function (x) { return x.key === W.key; })) {
        subs.push({ key: W.key, grade: W.grade, period: W.period, name: W.name, total: totals[W.key] || 0, byCh: {}, chOrder: totals['บท|' + W.key] || [], ranked: [], pending: [] });
      }
      if (!subs.length) {
        render(head(grades) + '<p class="sub">' + (scoreRange === 'week' ? 'ยังไม่มีใครทำแบบฝึกหัดใน 7 วันนี้' : 'ยังไม่มีคะแนน') + '</p>' + rule + back); return wire();
      }
      var cur = subs.filter(function (x) { return x.key === W.key; })[0] || subs[0];
      scoreTab = cur.key;
      var hrefOf = {}; (totals['วิชา|' + W.grade + '|' + W.period] || []).forEach(function (x) { hrefOf[x.key] = x.href; });
      var periods = []; subs.forEach(function (x) { if (periods.indexOf(x.period) < 0) periods.push(x.period); });
      var tabs = '<div class="ctabs stabs" role="tablist">' + subs.map(function (x) {
        var lab = esc(x.name) + (periods.length > 1 ? ' <span class="muted">' + esc(x.period) + '</span>' : '');
        return hrefOf[x.key] ? '<a role="tab" class="ctab' + (x === cur ? ' on' : '') + '" aria-selected="' + (x === cur) + '" href="' + hrefOf[x.key] + '">' + lab + '</a>' :
          '<button role="tab" class="ctab' + (x === cur ? ' on' : '') + '" aria-selected="' + (x === cur) + '" data-stab="' + esc(x.key) + '">' + lab + '</button>';
      }).join('') + '</div>';
      var medal = ['🥇', '🥈', '🥉'], me = kid(), y = cur.total ? '/' + cur.total : '';
      function done(k) { return k.chapters + y + ' บท'; }
      var nobody = cur.ranked.length || cur.pending.length ? 'ยังไม่มีใครทำครบ ' + MIN_CH + ' บทในวิชานี้' :
        (scoreRange === 'week' ? 'ยังไม่มีใครทำแบบฝึกหัดวิชานี้ใน 7 วันนี้' : 'ยังไม่มีใครทำแบบฝึกหัดวิชานี้');
      var body = cur.ranked.length ? '<div class="tablewrap"><table class="table board"><tr><th>อันดับ</th><th>ชื่อ</th><th>เฉลี่ย</th><th>ทำแล้ว</th></tr>' +
        cur.ranked.map(function (k, i) {
          return '<tr' + (k.kid === me ? ' class="me"' : '') + '><td>' + (medal[i] || (i + 1)) + '</td><td><b>' + esc(kidTh(k.kid)) + '</b></td>' +
            '<td><b>' + Math.round(k.avg * 100) + '%</b></td><td>' + done(k) + '</td></tr>';
        }).join('') + '</table></div>' : '<p class="sub">' + nobody + '</p>';
      var pend = cur.pending.length ? '<div class="pending"><h3>ยังไม่ครบ ' + MIN_CH + ' บท</h3><ul>' + cur.pending.map(function (k) {
        return '<li' + (k.kid === me ? ' class="me"' : '') + '><b>' + esc(kidTh(k.kid)) + '</b> ทำแล้ว ' + done(k) + ' • ' + Math.round(k.avg * 100) + '%</li>';
      }).join('') + '</ul></div>' : '';
      // เลือกดู: รวมทั้งวิชา หรือทีละบท (บทเรียงตามหนังสือ บทที่มีคะแนนแต่ไม่อยู่ในไฟล์เนื้อหาต่อท้าย)
      var chs = cur.chOrder.slice();
      Object.keys(cur.byCh).forEach(function (c) { if (!chs.some(function (x) { return x.label === c; })) chs.push({ label: c, title: c, icon: '📘' }); });
      if (scoreCh && !chs.some(function (x) { return x.label === scoreCh; })) scoreCh = '';
      var chPick = chs.length ? '<div class="actions small chpick">' + btn('data-sch', '', scoreCh, '📊 รวมทั้งวิชา') +
        chs.map(function (x) { return btn('data-sch', x.label, scoreCh, x.icon + ' ' + x.title); }).join('') + '</div>' : '';
      var title = '<h2 class="stitle">' + esc(cur.name) + ' <span class="muted">' + esc(cur.grade + ' ' + cur.period) + '</span></h2>';
      if (scoreCh) {
        var C = chs.filter(function (x) { return x.label === scoreCh; })[0], L = cur.byCh[scoreCh] || [];
        var chBody = '<h3 class="chtitle">' + esc(C.icon + ' ' + C.title) + '</h3>' + (L.length ? '<div class="tablewrap"><table class="table board"><tr><th>อันดับ</th><th>ชื่อ</th><th>คะแนน</th><th>ทำล่าสุด</th></tr>' +
          L.map(function (k, i) {
            var d = k.t ? new Date(k.t) : null;
            return '<tr' + (k.kid === me ? ' class="me"' : '') + '><td>' + (medal[i] || (i + 1)) + '</td><td><b>' + esc(kidTh(k.kid)) + '</b></td>' +
              '<td><b>' + Math.round(k.pct * 100) + '%</b> <span class="muted">' + k.score + '/' + k.total + '</span></td><td>' + (d ? d.getDate() + '/' + (d.getMonth() + 1) : '-') + '</td></tr>';
          }).join('') + '</table></div>' : '<p class="sub">' + (scoreRange === 'week' ? 'ยังไม่มีใครทำบทนี้ใน 7 วันนี้' : 'ยังไม่มีใครทำบทนี้') + '</p>');
        var chRule = '<p class="sub">อันดับในบทนี้ใช้คะแนน<b>ครั้งล่าสุด</b>ของแต่ละคน ไม่นับรอบทำข้อที่ผิดซ้ำ</p>';
        render(head(grades) + tabs + title + chPick + chBody + chRule + back); return wire();
      }
      render(head(grades) + tabs + title + chPick + body + pend + rule + back); wire();
    }
    if (!CFG.sheetUrl || !window.fetch) { render(head() + '<p class="sub">ยังไม่ได้เชื่อมตารางคะแนน</p>' + back); return wire(); }
    if (scoreCache && Date.now() - scoreCache.at < 60000) return draw(scoreCache.rows, scoreCache.totals);
    render(head() + '<p class="sub">กำลังโหลดคะแนน…</p>' + back); wire();
    fetch(CFG.sheetUrl + (CFG.sheetUrl.indexOf('?') < 0 ? '?' : '&') + 'action=scores')
      .then(function (r) { return r.json(); })
      .then(function (rows) {
        if (!Array.isArray(rows)) throw new Error('bad');
        normRows(rows);
        return liveOnly(rows);
      })
      .then(function (rows) {
        return chapterTotals(rows).then(function (totals) { scoreCache = { rows: rows, totals: totals, at: Date.now() }; draw(rows, totals); });
      })
      .catch(function () { if (onScores()) { render(head() + '<p class="sub">ยังโหลดคะแนนไม่ได้ ลองใหม่อีกครั้ง</p>' + rule + back); wire(); } });
  }
  window.SiteRankScores = rankScores;

  /* ---------- ลิงก์ฝึกสอบให้เพื่อนๆ: #/practice (ไป๊ 20 ธ.ค.) ----------
     - แบบฝึกหัดอย่างเดียว (ไม่มีสไลด์) ป.2 เทอม 2 กลางภาค 4 วิชาที่สอบอังคาร 22 ธ.ค. ข้อสอบรวมของแต่ละวิชานับเป็นอีก 1 บท
     - เพิ่มชื่อเป็นภาษาอังกฤษเท่านั้น ทุกคนมีรหัส 4 หลัก (เก็บเป็น hash ในชีต Kids List คอลัมน์ D) จำไว้ในเครื่อง
       ลืมรหัส: ผู้ดูแลลบช่องรหัสในชีต แล้วเข้าครั้งหน้าจะให้ตั้งใหม่
     - คะแนนส่งเข้าชีต Kids Scores เดียวกับหน้าของลูก อันดับ = คะแนนดีที่สุดของรอบทำครบทั้งชุด เท่ากันคนที่ทำได้ก่อนอยู่บน
     - บอร์ดลิงก์นี้ซ่อน Pune ไว้ก่อน แล้วค่อยเปิดทีละวิชาตามเวลาใน PR.reveal (เวลาไทย) คนอื่นที่ไม่ใช่ Pune เห็นตามนั้น
     - ไม่มีลิงก์กลับไปหน้าของลูก (แต่แก้ที่อยู่เว็บเองก็ยังเข้าได้ ไม่ใช่การล็อกจริง) */
  var PR = {
    grade: 'p2', period: 't2-mid', title: 'ฝึกสอบ ป.2 กลางภาค เทอม 2',
    subjects: ['math-ep', 'social', 'english', 'science'],
    hide: 'pune',
    // ไป๊ 20 ธ.ค. 22:55: เปิดเร็วขึ้น Math ทันที แล้วทยอยเปิดวันจันทร์
    reveal: { 'math-ep': '2026-12-20T22:00:00+07:00', social: '2026-12-21T08:00:00+07:00', english: '2026-12-21T11:00:00+07:00',
      science: '2026-12-21T14:00:00+07:00', all: '2026-12-21T14:00:00+07:00' },
    pinNote: 'ตั้งรหัสง่ายๆ ที่จำได้ เช่น วันเดือนเกิด 01 กรกฎาคม ใส่ 0107'
  };
  var prRows = null, prKids = null, prTab = '';
  function prGoHome() { if (location.hash === '#/practice') route(); else location.hash = '#/practice'; }
  function prUrl(q) { return CFG.sheetUrl + (CFG.sheetUrl.indexOf('?') < 0 ? '?' : '&') + q; }
  function prGet(q, json) {
    if (!CFG.sheetUrl || !window.fetch) return Promise.reject(new Error('offline'));
    return Promise.race([
      fetch(prUrl(q)).then(function (r) { return json ? r.json() : r.text(); }),
      new Promise(function (_, no) { setTimeout(function () { no(new Error('timeout')); }, 15000); })
    ]);
  }
  function prCtx() { return load('data/catalog.json').then(function (cat) { return periodData(cat, PR.grade, PR.period); }); }
  function prSubjects(ctx) { return PR.subjects.map(function (id) { return subjectOf(ctx, id); }).filter(Boolean); }
  function prSubjName(s) { return s.id === 'math-ep' ? 'Mathematics' : s.name; }
  // บอร์ด = บทที่มีแบบฝึกหัด + ข้อสอบรวมของวิชา
  function prBoards(s) {
    var out = (s.chapters || []).filter(function (c) { return c.quiz && c.quiz.length; }).map(function (c) {
      return { id: s.id + '/' + c.id, s: s, c: c, title: c.title, topics: c.topics || '', subj: cutLike(s.name + ' › ' + c.title), kind: 'แบบฝึกหัด', total: c.quiz.length, href: '#/practice/' + s.id + '/' + c.id };
    });
    if (s.chapters && s.chapters.length) {
      var t = (s.exam && s.exam.title) || 'ข้อสอบรวม', pool = examQCount(s);
      out.push({ id: s.id + '/exam', s: s, exam: true, title: 'สอบรวม: ' + t, subj: cutLike(s.name + ' › ' + t), kind: 'สอบรวม',
        total: Math.min((s.exam && s.exam.size) || pool, pool), href: '#/practice/' + s.id + '/exam' });
    }
    return out;
  }
  function prRowsGet() { return sheetRows(); } // ใช้แคชเดียวกับทบทวนจุดอ่อน (ล้างทุกครั้งที่ส่งคะแนน)
  function prKidsGet(force) {
    if (prKids && !force && Date.now() - prKids.at < 60000) return Promise.resolve(prKids);
    return prGet('action=kids', true).then(function (list) {
      list = Array.isArray(list) ? list.filter(function (k) { return k && k.en; }) : [];
      // สคริปต์ในชีตรุ่นใหม่ส่ง hasPin มาด้วย ถ้าไม่มี = ยังไม่ได้อัปเดต Apps Script
      prKids = { list: list, ready: !list.length || list.some(function (k) { return 'hasPin' in k; }), at: Date.now() };
      return prKids;
    });
  }
  function prSeen(name, key) { // ซ่อน Pune จากคนอื่นจนถึงเวลาที่ตั้งไว้
    if (String(name).toLowerCase() !== PR.hide || String(kid() || '').toLowerCase() === PR.hide) return true;
    return Date.now() >= Date.parse(PR.reveal[key] || PR.reveal.all);
  }
  // ตารางคะแนนดีที่สุดของทุกคนในทุกบอร์ด
  function prTable(ctx, rows) {
    var subs = prSubjects(ctx), boards = [], idx = {};
    subs.forEach(function (s) { prBoards(s).forEach(function (b) { b.kids = {}; boards.push(b); idx[b.kind + '|' + b.subj] = b; }); });
    function add(b, name, score, total, t) {
      if (!(total > 0)) return;
      var key = String(name).trim().toLowerCase(), pct = Math.min(1, score / total), cur = b.kids[key];
      if (!cur || pct > cur.pct || (pct === cur.pct && t < cur.t)) b.kids[key] = { kid: cur ? cur.kid : String(name).trim(), score: score, total: total, pct: pct, t: t };
    }
    (rows || []).forEach(function (r) {
      if (!r || !r.kid || r.grade !== ctx.g.name || r.period !== ctx.p.name) return;
      var b = idx[r.kind + '|' + r.subject]; if (!b) return;
      add(b, r.kid, Number(r.score) || 0, Number(r.total) || 0, typeof r.t === 'number' ? r.t : Date.parse(r.t) || 0);
    });
    var me = kid();
    if (me) boards.forEach(function (b) { var sc = getScore(ctx.g.id, ctx.p.id, b.id); if (sc && sc.best != null) add(b, me, sc.best, sc.total || b.total, sc.at || Date.now()); });
    boards.forEach(function (b) {
      b.list = Object.keys(b.kids).map(function (k) { return b.kids[k]; })
        .filter(function (k) { return prSeen(k.kid, b.s.id); })
        .sort(function (a, c) { return c.pct - a.pct || a.t - c.t; });
    });
    var all = 0, people = {};
    boards.forEach(function (b) {
      all += b.total;
      Object.keys(b.kids).forEach(function (k) {
        var e = b.kids[k], p = people[k] || (people[k] = { kid: e.kid, got: 0, t: 0, n: 0 });
        p.got += Math.min(e.score / e.total, 1) * b.total; p.n++; if (e.t > p.t) p.t = e.t;
      });
    });
    var overall = Object.keys(people).map(function (k) { var p = people[k]; p.pct = all ? p.got / all : 0; return p; })
      .filter(function (p) { return prSeen(p.kid, 'all'); })
      .sort(function (a, c) { return c.pct - a.pct || a.t - c.t; });
    return { subs: subs, boards: boards, overall: overall, all: all, mine: me ? people[String(me).toLowerCase()] : null };
  }
  function pct(v) { return Math.round(v * 1000) / 10 + '%'; }
  var ART = window.PM_ART || { icon: function () { return ''; }, art: function () { return ''; }, hero: function () { return ''; }, medal: null };
  function rk(i) { return i < 3 && ART.medal ? '<span class="rkm" title="อันดับ ' + (i + 1) + '">' + ART.medal(i + 1) + '</span>' : '<span class="rk' + (i < 3 ? ' rk' + (i + 1) : '') + '">' + (i + 1) + '</span>'; }
  // สีประจำวิชา: class sj-<id> ตั้งตัวแปร --sc (สีหลัก) และ --sc2 (สีอ่อน) ใน style.css
  function sj(s) { return ' sj-' + (s && s.id || s); }
  function sjName(s) { return '<span class="sjn">' + ART.icon(s.id) + '<span>' + esc(prSubjName(s)) + '</span></span>'; }
  /* ชื่อบทหน้าฝึกสอบ: ส่วนในวงเล็บ / Units x–y / หัวข้อย่อย (คั่นด้วย •) ขึ้นบรรทัดใหม่ทีละบรรทัด ตัวเล็ก (ไป๊ 20 ธ.ค.)
     แสดงผลอย่างเดียว ไม่เปลี่ยน c.title เพราะชีตคะแนนใช้ชื่อเต็มเป็นคีย์ */
  function tParts(title, topics) {
    var t = String(title || '').trim(), d = [], m = t.match(/^(.*\S)\s*\(([^()]+)\)$/);
    if (m) { t = m[1]; d.push(m[2].trim()); }
    else if ((m = t.match(/^(.*\S)\s+(Units?\s+\d+\s*[–-]\s*\d+)$/))) { t = m[1]; d.push(m[2]); }
    if (topics) d = d.concat(String(topics).split(/\s*•\s*/).filter(Boolean));
    return { t: t, d: d };
  }
  function tHtml(title, topics) {
    var p = tParts(title, topics);
    return '<span class="tt">' + esc(p.t) + '</span>' + p.d.map(function (x) { return '<small class="tp">' + esc(x) + '</small>'; }).join('');
  }
  function miniBar(p) { return '<span class="mbar"><i style="width:' + Math.round((p || 0) * 100) + '%"></i></span>'; }
  function prOverallHtml(T, limit) {
    var me = String(kid() || '').toLowerCase(), list = T.overall;
    if (!list.length) return '<p class="sub">ยังไม่มีใครทำแบบฝึกหัด</p>';
    return '<div class="tablewrap"><table class="table pm-board"><tr><th>อันดับ</th><th>ชื่อ</th><th>คะแนนรวม</th><th>ทำแล้ว</th></tr>' +
      list.slice(0, limit || list.length).map(function (k, i) {
        return '<tr' + (k.kid.toLowerCase() === me ? ' class="me"' : '') + '><td>' + rk(i) + '</td><td><b>' + esc(k.kid) + '</b></td><td><b>' + pct(k.pct) + '</b></td><td>' + k.n + '/' + T.boards.length + '</td></tr>';
      }).join('') + '</table></div>';
  }
  function prBoardHtml(b) {
    var me = String(kid() || '').toLowerCase();
    return '<section class="pm-card pm-bcard' + sj(b.s) + '"><h3>' + tHtml(b.title, b.topics) + '</h3>' + (b.list.length ? '<table class="table pm-board">' + b.list.map(function (k, i) {
      return '<tr' + (k.kid.toLowerCase() === me ? ' class="me"' : '') + '><td>' + rk(i) + '</td><td><b>' + esc(k.kid) + '</b></td><td>' + k.score + '/' + k.total + '</td><td class="muted">' + Math.round(k.pct * 100) + '%</td></tr>';
    }).join('') + '</table>' : '<p class="sub">ยังไม่มีใครทำ</p>') + '</section>';
  }

  // หน้าแรก: เลือกชื่อ + อันดับรวม
  function prLanding(ctx) {
    setCrumbs([]);
    render('<h1>' + esc(PR.title) + '</h1><p class="sub">' + prSubjects(ctx).map(prSubjName).map(esc).join(' • ') + '</p><p class="sub">กำลังโหลดรายชื่อ…</p>');
    var hash = location.hash;
    Promise.all([prKidsGet().catch(function () { return null; }), prRowsGet()]).then(function (res) {
      if (location.hash !== hash || kid()) return;
      var K = res[0], T = prTable(ctx, res[1]);
      var names = K ? K.list.slice().sort(function (a, b) { return a.en.toLowerCase() < b.en.toLowerCase() ? -1 : 1; }) : [];
      var pick = !K ? '<div class="notice">โหลดรายชื่อไม่ได้ ตรวจอินเทอร์เน็ตแล้วลองใหม่</div>' :
        !K.ready ? '<div class="notice">ระบบรหัสกำลังเตรียมอยู่ ยังเข้าใช้ไม่ได้ ลองใหม่อีกครั้งในภายหลัง</div>' :
        '<div class="pm-names">' + names.map(function (k, i) { return '<button class="btn alt" data-pk="' + i + '">' + esc(k.en) + '</button>'; }).join('') +
        '<button class="btn" data-padd>+ เพิ่มชื่อ</button></div>';
      render('<div class="pm-home"><section class="pm-hero"><div class="pm-hero-t"><h1>' + esc(PR.title) + '</h1><p class="sub">สอบวันอังคาร 22 ธ.ค. • ทำแบบฝึกหัดทีละบท แล้วดูอันดับกับเพื่อน</p>' +
        '<div class="pm-chips">' + prSubjects(ctx).map(function (s) { return '<span class="pm-chip' + sj(s) + '">' + sjName(s) + '</span>'; }).join('') + '</div></div>' + ART.hero() + '</section>' +
        '<section class="pm-panel"><h2>เลือกชื่อของคุณ</h2>' + pick + '</section><section class="pm-panel"><h2>อันดับรวม 4 วิชา</h2>' + prOverallHtml(T) +
        '<p class="sub">คะแนนรวม = คะแนนดีที่สุดของทุกบทและข้อสอบรวม ' + T.boards.length + ' ชุด รวมกัน (ชุดที่ยังไม่ทำนับเป็น 0)</p></section>' + prChapHtml(T) + '</div>');
      prChapWire(T);
      app.querySelectorAll('[data-pk]').forEach(function (b) { b.onclick = function () { pinFlow = PR_FLOW; prLogin(names[+b.getAttribute('data-pk')]); }; });
      var add = app.querySelector('[data-padd]'); if (add) add.onclick = function () { pinFlow = PR_FLOW; prAddName(''); };
    });
  }
  function prHash(en, pin) {
    var txt = String(en).trim().toLowerCase() + '|' + pin + '|acp-tutor';
    if (!window.crypto || !crypto.subtle || !window.TextEncoder) return Promise.reject(new Error('nocrypto'));
    return crypto.subtle.digest('SHA-256', new TextEncoder().encode(txt)).then(function (buf) {
      return Array.prototype.map.call(new Uint8Array(buf), function (x) { return ('0' + x.toString(16)).slice(-2); }).join('');
    });
  }
  function pinKey(en) { return 'ppin:' + String(en).trim().toLowerCase(); }
  function prEnter(en) { lsSet(pinKey(en) + ':ok', true); lsSet('pkid', en); kidBar(); prGoHome(); }
  /* แป้นรหัสใช้ได้ทั้งหน้าฝึกสอบและหน้าเดิม: pinFlow บอกว่าเข้าแล้วไปไหน กดยกเลิกแล้วกลับไหน */
  var PR_FLOW = { enter: prEnter, home: prGoHome, href: '#/practice' };
  var OLD_FLOW = { enter: function (en) { lsSet(pinKey(en) + ':ok', true); lsSet('kid', en); kidBar(); if (location.hash === '#/' || !location.hash) route(); else location.hash = '#/'; },
    home: function () { kidPicker(); }, href: '#/' };
  var pinFlow = PR_FLOW;
  function prLogin(k) {
    var saved = lsGet(pinKey(k.en), null);
    if (saved) {
      render('<p class="sub">กำลังเข้าสู่ระบบ…</p>');
      prGet('action=checkPin&en=' + encodeURIComponent(k.en) + '&pin=' + saved).then(function (r) {
        r = String(r).trim();
        if (r === 'ok') return pinFlow.enter(k.en);
        lsSet(pinKey(k.en), null);
        if (r === 'none') return prSetPin(k.en, null); // ผู้ดูแลลบรหัสในชีต: ตั้งใหม่
        prAskPin(k.en);
      }, function () { pinFlow.enter(k.en); }); // ออฟไลน์: เชื่อรหัสที่จำไว้ในเครื่อง
      return;
    }
    if (k.hasPin) prAskPin(k.en); else prSetPin(k.en, null);
  }
  /* แป้นใส่รหัส 4 หลัก: opt = { title, sub, note, onPin(pin, ui) } ui.err(msg) ล้างช่องแล้วขึ้นข้อความ */
  function prPinPad(opt) {
    setCrumbs(pinFlow === PR_FLOW ? [{ label: 'หน้าหลัก', href: '#/practice' }] : []);
    render('<div class="pm-pin"><h2>' + esc(opt.title) + '</h2>' + (opt.sub ? '<p class="sub">' + esc(opt.sub) + '</p>' : '') +
      '<div class="pinboxes"><span></span><span></span><span></span><span></span></div><p class="pinmsg" role="alert"></p>' +
      '<div class="pinpad">' + [1, 2, 3, 4, 5, 6, 7, 8, 9].map(function (n) { return '<button class="pk" data-d="' + n + '">' + n + '</button>'; }).join('') +
      '<span></span><button class="pk" data-d="0">0</button><button class="pk alt" data-del aria-label="ลบ">ลบ</button></div>' +
      (opt.note ? '<p class="pinnote">' + esc(opt.note) + '</p>' : '') +
      '<div class="actions" style="justify-content:center"><a class="btn alt" href="' + pinFlow.href + '" data-pcancel>ยกเลิก</a></div></div>');
    var pin = '', busy = false, root = app.querySelector('.pm-pin');
    function show() { root.querySelectorAll('.pinboxes span').forEach(function (b, i) { b.className = i < pin.length ? 'on' : ''; }); }
    var ui = { err: function (m) { busy = false; pin = ''; show(); root.querySelector('.pinmsg').textContent = m; root.classList.remove('shake'); void root.offsetWidth; root.classList.add('shake'); },
      wait: function (m) { root.querySelector('.pinmsg').textContent = m || 'กำลังตรวจ…'; } };
    function press(d) {
      if (busy) return;
      if (d === 'del') pin = pin.slice(0, -1); else if (pin.length < 4) pin += d;
      root.querySelector('.pinmsg').textContent = '';
      show();
      if (pin.length === 4) { busy = true; setTimeout(function () { opt.onPin(pin, ui); }, 120); }
    }
    root.querySelectorAll('[data-d]').forEach(function (b) { b.onclick = function () { press(b.getAttribute('data-d')); }; });
    root.querySelector('[data-del]').onclick = function () { press('del'); };
    var cancel = root.querySelector('[data-pcancel]'), flow = pinFlow;
    cancel.onclick = function (e) { e.preventDefault(); flow.home(); };
    prPinKeys = function (e) {
      if (!document.body.contains(root)) { prPinKeys = null; return; }
      if (/^[0-9]$/.test(e.key)) { press(e.key); e.preventDefault(); } else if (e.key === 'Backspace') { press('del'); e.preventDefault(); }
    };
  }
  var prPinKeys = null;
  document.addEventListener('keydown', function (e) { if (prPinKeys) prPinKeys(e); });
  function prAskPin(en) {
    prPinPad({ title: 'สวัสดี ' + en, sub: 'ใส่รหัส 4 หลักของคุณ', onPin: function (pin, ui) {
      ui.wait();
      prHash(en, pin).then(function (h) {
        return prGet('action=checkPin&en=' + encodeURIComponent(en) + '&pin=' + h).then(function (r) {
          r = String(r).trim();
          if (r === 'ok') { lsSet(pinKey(en), h); return pinFlow.enter(en); }
          if (r === 'none') return prSetPin(en, null);
          ui.err(r === 'bad' ? 'รหัสไม่ถูกต้อง ลองใหม่ (ถ้าลืมรหัส ให้บอกผู้ดูแลล้างรหัส)' : 'ไม่พบชื่อนี้ ลองกลับไปเลือกชื่อใหม่');
        });
      }).catch(function () { ui.err('เชื่อมต่อไม่ได้ ลองใหม่อีกครั้ง'); });
    } });
  }
  // ตั้งรหัสใหม่ (ใส่ 2 ครั้ง) newName = ชื่อที่เพิ่งเพิ่ม (ยังไม่อยู่ในชีต)
  function prSetPin(en, newName) {
    prPinPad({ title: 'ตั้งรหัสให้ ' + en, sub: 'รหัส 4 หลัก ใช้ทุกครั้งที่เข้ามาจากเครื่องอื่น', note: PR.pinNote, onPin: function (first) {
      prPinPad({ title: 'ใส่รหัสอีกครั้ง', sub: 'ใส่รหัสเดิมอีกครั้งเพื่อยืนยัน', note: PR.pinNote, onPin: function (pin, ui) {
        if (pin !== first) return ui.err('รหัสไม่ตรงกับครั้งแรก กด ยกเลิก แล้วตั้งใหม่ หรือใส่ให้ตรง');
        ui.wait('กำลังบันทึก…');
        prHash(en, pin).then(function (h) {
          var q = newName ? 'action=addKid&en=' + encodeURIComponent(en) + '&pin=' + h : 'action=setPin&en=' + encodeURIComponent(en) + '&pin=' + h;
          return prGet(q).then(function (r) {
            r = String(r).trim();
            if (r === 'ok') { lsSet(pinKey(en), h); prKids = null; return pinFlow.enter(en); }
            if (r === 'exists') return prAddName(en, 'มีชื่อ ' + en + ' อยู่แล้ว ถ้าไม่ใช่คุณ ให้เติมตัวอักษรต่อท้าย เช่น ' + en + ' K.');
            if (r === 'taken') return prAskPin(en);
            ui.err('บันทึกไม่สำเร็จ ลองใหม่อีกครั้ง');
          });
        }).catch(function () { ui.err('เชื่อมต่อไม่ได้ ลองใหม่อีกครั้ง'); });
      } });
    } });
  }
  function prAddName(val, msg) {
    setCrumbs([{ label: 'หน้าหลัก', href: '#/practice' }]);
    render('<div class="pm-form"><h2>เพิ่มชื่อ</h2><p class="sub">ใส่ชื่อเล่นภาษาอังกฤษเท่านั้น เช่น Tom หรือ Tom K. ชื่อนี้จะขึ้นใน Score Board</p>' +
      '<input id="pname" class="pm-input" type="text" maxlength="20" autocomplete="off" autocapitalize="words" spellcheck="false" placeholder="English name" value="' + esc(val || '') + '">' +
      '<p class="pinmsg" role="alert">' + esc(msg || '') + '</p>' +
      '<div class="actions"><button class="btn" data-pnext>ถัดไป</button><a class="btn alt" href="#/practice" data-pcancel>ยกเลิก</a></div></div>');
    var inp = app.querySelector('#pname'), out = app.querySelector('.pinmsg');
    try { inp.focus(); } catch (e) {}
    inp.oninput = function () {
      var v = inp.value.replace(/[^A-Za-z .'-]/g, '');
      if (v !== inp.value) { inp.value = v; out.textContent = 'ใช้ตัวอักษรภาษาอังกฤษเท่านั้น'; } else out.textContent = '';
    };
    inp.onkeydown = function (e) { if (e.key === 'Enter') { e.preventDefault(); next(); } };
    app.querySelector('[data-pcancel]').onclick = function (e) { e.preventDefault(); prGoHome(); };
    function next() {
      var en = inp.value.trim().replace(/\s+/g, ' ');
      if (!/^[A-Za-z][A-Za-z .'-]{0,19}$/.test(en)) { out.textContent = 'ใส่ชื่อภาษาอังกฤษ ขึ้นต้นด้วยตัวอักษร'; return; }
      en = en.charAt(0).toUpperCase() + en.slice(1);
      out.textContent = 'กำลังตรวจชื่อ…';
      prKidsGet(true).then(function (K) {
        var dup = K.list.filter(function (k) { return k.en.toLowerCase() === en.toLowerCase(); })[0];
        if (dup) { out.textContent = 'มีชื่อ ' + dup.en + ' อยู่แล้ว ถ้าไม่ใช่คุณ ให้เติมตัวอักษรต่อท้าย เช่น ' + dup.en + ' K.'; return; }
        prSetPin(en, true);
      }, function () { out.textContent = 'เชื่อมต่อไม่ได้ ลองใหม่อีกครั้ง'; });
    }
    app.querySelector('[data-pnext]').onclick = next;
  }

  // หน้าของเด็ก: แท็บ แบบฝึกหัด | Score Board | ทบทวนข้อที่เคยทำผิด
  function prHome(ctx, tab) {
    setCrumbs([]);
    var hash = location.hash, me = kid();
    var tabs = '<div class="ctabs pm-tabs" role="tablist">' + [['', 'แบบฝึกหัด'], ['board', 'Score Board'], ['weak', 'ทบทวนข้อที่เคยทำผิด']].map(function (t) {
      return '<a role="tab" class="ctab' + (t[0] === tab ? ' on' : '') + '" aria-selected="' + (t[0] === tab) + '" href="#/practice' + (t[0] ? '/' + t[0] : '') + '">' + t[1] + '</a>';
    }).join('') + '</div>';
    function head(T) {
      var p = T && T.mine ? T.mine.pct : 0;
      return '<div class="pm-head"><div><div class="pm-name">' + esc(me) + '</div><div class="sub">' + esc(PR.title) + ' • สอบวันอังคาร 22 ธ.ค.</div></div>' +
        '<div class="pm-total"><span>คะแนนรวม</span><b>' + (T ? pct(p) : '…') + '</b></div></div>' +
        '<div class="pbar pm-bar"><span style="width:' + Math.round(p * 100) + '%"></span></div>' + tabs;
    }
    render('<div class="pm-home">' + head(null) + '<p class="sub">กำลังโหลด…</p></div>');
    prRowsGet().then(function (rows) {
      if (location.hash !== hash || quiz) return;
      var T = prTable(ctx, rows);
      if (tab === 'board') return prBoardTab(head(T), T);
      if (tab === 'weak') return prWeakTab(head(T), ctx, T, hash);
      var mine = String(me).toLowerCase();
      var cards = T.subs.map(function (s) {
        var bs = T.boards.filter(function (b) { return b.s === s; });
        var done = bs.filter(function (b) { return b.kids[mine]; }).length;
        return '<section class="pm-card pm-scard' + sj(s) + '"><header class="pm-sh"><div><h3>' + sjName(s) + '</h3><span class="pm-sn">ทำแล้ว ' + done + '/' + bs.length + ' ชุด</span></div>' + ART.art(s.id) + '</header>' + bs.map(function (b) {
          var e = b.kids[mine], L = lastOf(ctx.g.id, ctx.p.id, b.id);
          return '<div class="pm-row' + (b.exam ? ' exam' : '') + '"><a href="' + b.href + '"><span class="t">' + tHtml(b.title, b.topics) + '</span><span class="n">' + b.total + ' ข้อ</span></a>' +
            '<span class="sc">' + (e ? e.score + '/' + e.total : '–') + miniBar(e && e.pct) + '</span>' +
            (L ? '<a class="lastl" href="' + b.href + '/last" title="ดูผลครั้งล่าสุด">ผลล่าสุด</a>' : '<span class="lastl"></span>') + '</div>';
        }).join('') + '</section>';
      }).join('');
      render('<div class="pm-home">' + head(T) + '<div class="pm-cards">' + cards + '</div><p class="sub">ตัวเลขด้านขวาคือคะแนนดีที่สุดของคุณ (นับเฉพาะรอบที่ทำครบทั้งชุด)</p></div>');
    });
  }
  // อันดับรายบท: แท็บวิชา + บอร์ดทุกบทของวิชานั้น (กดแท็บแล้ววาดใหม่เฉพาะส่วนนี้)
  function prChapHtml(T) {
    if (!T.subs.some(function (s) { return s.id === prTab; })) prTab = T.subs[0] ? T.subs[0].id : '';
    var stabs = '<div class="actions small pm-stabs">' + T.subs.map(function (s) {
      return '<button class="btn small stab' + sj(s) + (s.id === prTab ? ' on' : ' alt') + '" data-ptab="' + esc(s.id) + '">' + sjName(s) + '</button>';
    }).join('') + '</div>';
    var boards = T.boards.filter(function (b) { return b.s.id === prTab; }).map(prBoardHtml).join('');
    return '<div class="pm-chap"><h2>อันดับรายบท</h2>' + stabs + '<div class="pm-cards">' + boards + '</div></div>';
  }
  function prChapWire(T) {
    app.querySelectorAll('[data-ptab]').forEach(function (b) {
      b.onclick = function () {
        prTab = b.getAttribute('data-ptab');
        var box = app.querySelector('.pm-chap'); if (!box) return;
        var tmp = document.createElement('div'); tmp.innerHTML = prChapHtml(T);
        box.replaceWith(tmp.querySelector('.pm-chap'));
        prChapWire(T);
      };
    });
  }
  function prBoardTab(head, T) {
    render('<div class="pm-home">' + head + '<section class="pm-panel"><h2>อันดับรวม 4 วิชา</h2>' + prOverallHtml(T) + '</section>' + prChapHtml(T) +
      '<p class="sub">อันดับใช้คะแนนดีที่สุดของรอบที่ทำครบทั้งชุด ไม่นับรอบทำเฉพาะข้อที่ผิด คะแนนเท่ากัน คนที่ทำได้ก่อนอยู่อันดับสูงกว่า</p></div>');
    prChapWire(T);
  }
  var PR_WEAK = 'รวมข้อที่คุณเคยตอบผิดตอนทำแต่ละบทครบทั้งชุด (ใช้รอบล่าสุดของแต่ละบท) ข้อจะอยู่ในชุดนี้จนกว่าจะทำบทนั้นครบทั้งชุดใหม่ ฝึกกี่รอบก็ได้';
  function prWeakTab(head, ctx, T, hash) {
    render('<div class="pm-home">' + head + '<p class="sub">กำลังรวบรวมข้อที่เคยผิด…</p></div>');
    Promise.all(T.subs.map(function (s) { return weakPool(ctx, s); })).then(function (pools) {
      if (location.hash !== hash) return;
      var rows = T.subs.map(function (s, i) {
        var pool = pools[i], n = pool.reduce(function (a, b) { return a + b.qi.length; }, 0), chs = pool.filter(function (b) { return b.qi.length; }).length;
        return '<div class="pm-row pm-wrow' + sj(s) + '"><span class="t"><b>' + sjName(s) + '</b><br><span class="muted">' +
          (n ? 'ข้อที่เคยผิด ' + n + ' ข้อ จาก ' + chs + ' บท' : pool.length ? 'ยังไม่มีข้อที่ผิด' : 'ยังไม่ได้ทำบทไหนครบทั้งชุด') + '</span></span>' +
          (n ? '<a class="btn small" href="#/practice/' + s.id + '/weak">เริ่มฝึก</a>' : '') + '</div>';
      }).join('');
      render('<div class="pm-home">' + head + '<div class="notice">' + esc(PR_WEAK) + '</div><section class="pm-card">' + rows + '</section></div>');
    });
  }
  function prSrc(src, extra) {
    for (var k in extra) src[k] = extra[k];
    return src;
  }
  function practiceRoute(parts) {
    prCtx().then(function (ctx) {
      if (!ctx) return notFound();
      document.title = PR.title;
      if (!kid()) return prLanding(ctx);
      if (!parts.length) return prHome(ctx, '');
      if (parts.length === 1 && (parts[0] === 'board' || parts[0] === 'weak')) return prHome(ctx, parts[0]);
      var s = PR.subjects.indexOf(parts[0]) >= 0 && subjectOf(ctx, parts[0]);
      if (!s || !s.chapters) return notFound();
      var last = parts[2] === 'last';
      if (parts[1] === 'exam') {
        var es = prSrc(examSource(ctx, s), { crumbs: [{ label: 'สอบรวม' }], back: '#/practice', backLabel: 'กลับหน้าแบบฝึกหัด', again: '#/practice/' + s.id + '/exam' });
        return last ? showLast(es) : startQuiz(es);
      }
      if (parts[1] === 'weak') {
        var hash = location.hash;
        render('<p class="sub">กำลังรวบรวมข้อที่เคยผิด…</p>');
        return weakPool(ctx, s).then(function (pool) {
          if (location.hash !== hash) return;
          if (!pool.some(function (b) { return b.qi.length; })) {
            setCrumbs(crumbsFor(ctx, s, [{ label: 'ทบทวนข้อที่เคยทำผิด' }]));
            return render('<div class="qintro"><h2>ยังไม่มีข้อที่เคยผิดใน ' + esc(prSubjName(s)) + '</h2><p class="sub">' + esc(PR_WEAK) + '</p><a class="btn" href="#/practice/weak">กลับ</a></div>');
          }
          startQuiz(prSrc(weakSource(ctx, s, pool), { title: prSubjName(s) + ' • ทบทวนข้อที่เคยทำผิด', note: PR_WEAK, crumbs: [{ label: 'ทบทวนข้อที่เคยทำผิด' }],
            back: '#/practice/weak', backLabel: 'กลับหน้าทบทวนข้อที่เคยทำผิด', again: '#/practice/' + s.id + '/weak' }));
        });
      }
      var c = chapterOf(s, parts[1]);
      if (!c || !c.quiz || !c.quiz.length) return notFound();
      var cs = prSrc(chapterSource(ctx, s, c), { topics: c.topics || '', crumbs: [{ label: tParts(c.title).t }], back: '#/practice', backLabel: 'กลับหน้าแบบฝึกหัด', again: '#/practice/' + s.id + '/' + c.id });
      return last ? showLast(cs) : startQuiz(cs);
    }).catch(function (err) {
      render('<h1>โหลดไม่สำเร็จ</h1><p class="sub">' + esc(err.message) + '</p><div class="actions"><a class="btn" href="#/practice">ลองใหม่</a></div>');
    });
  }
  // หัว/ท้ายเว็บ ธีม และปุ่มเสียง ตามโหมด (ลิงก์ฝึกสอบ หรือหน้าของลูก)
  var chromeWas = null;
  function prChrome() {
    var pm = pmode(), brand = document.querySelector('.brand'), foot = document.querySelector('.foot');
    if (chromeWas === pm) return;
    if (!prChrome.orig) prChrome.orig = { brand: brand && brand.innerHTML, foot: foot && foot.innerHTML, title: document.title };
    document.documentElement.classList.toggle('pm', pm);
    if (brand) { brand.innerHTML = pm ? esc(PR.title) : prChrome.orig.brand; brand.setAttribute('href', pm ? '#/practice' : '#/'); }
    if (foot) foot.innerHTML = pm ? 'แบบฝึกหัดทบทวนก่อนสอบ<span class="footnote">เนื้อหาเรียบเรียงจากเอกสารเสริม เฉลยบางข้ออาจคลาดเคลื่อน</span>' : prChrome.orig.foot;
    if (!pm) document.title = prChrome.orig.title;
    chromeWas = pm;
    applyTheme(savedTheme() || (pm ? 'light' : (darkMq && darkMq.matches ? 'dark' : 'light')));
    speedShow();
  }

  function route() {
    stopSpeech();
    var parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean), pm = parts[0] === 'practice';
    var inQuiz = pm ? parts.length >= 3 : ((parts.length === 4 || (parts.length === 5 && parts[4] === 'last')) && (parts[3] === 'quiz' || parts[3] === 'exam')) || (parts[3] === 'c' && parts[5] === 'quiz' && (parts[6] === 'go' || parts[6] === 'last')) || (parts[3] === 'weak' && parts[4] === 'go');
    if (!inQuiz) { quiz = null; clearNow(); }
    app.classList.toggle('gamemode', parts[0] === 'game'); // หน้าเกม: ปุ่มเล็กลง ให้พอดีจอแท็บเล็ต
    prChrome(); kidBar(); parentToggle();
    if (pm) return practiceRoute(parts.slice(1));
    if (classGo()) return;
    syncKids(function () { if (!kid() && app.querySelector('[data-addkid]')) kidPicker(); }); // syncKids ทำครั้งเดียวต่อการเปิดหน้าอยู่แล้ว
    if (parts[0] === 'scores') return scoreBoard(parts.slice(1));
    if (!kid()) return kidPicker();
    if (parts[0] === 'game') {
      var gm = window.Games && window.Games[parts[1]];
      if (!gm) return notFound();
      setCrumbs([{ label: gm.label || 'เกมฝึก' }]);
      var gid = parts[1];
      return gm(app, { esc: esc, speak: speak, render: function (html) { render(gameBar(gid) + html); } });
    }
    load('data/catalog.json').then(function (cat) {
      if (!parts.length) return home(cat);
      if (parts.length === 1) return gradePage(cat, parts[0]);
      return periodData(cat, parts[0], parts[1]).then(function (ctx) {
        if (!ctx) return notFound();
        if (!inQuiz) { var here = location.hash; syncScores(ctx).then(function (ch) { if (ch && location.hash === here && !quiz) route(); }); }
        if (parts.length === 2) return periodPage(ctx);
        if (parts.length === 3) return subjectPage(ctx, parts[2]);
        var s = subjectOf(ctx, parts[2]); if (!s) return notFound();
        if (parts[3] === 'quiz' && s.quiz) return parts[4] === 'last' ? showLast(legacySource(ctx, s)) : startQuiz(legacySource(ctx, s));
        if (parts[3] === 'exam' && s.chapters) return parts[4] === 'last' ? showLast(examSource(ctx, s)) : startQuiz(examSource(ctx, s));
        if (parts[3] === 'weak' && s.chapters) return weakPage(ctx, s, parts[4] === 'go');
        if (parts[3] === 'slides' && s.slides && s.slides.length) return subjectSlidesPage(ctx, s);
        if (parts[3] === 'c') {
          var c = chapterOf(s, parts[4]); if (!c) return notFound();
          if (parts[5] === 'quiz' && parts[6] === 'go' && c.quiz && c.quiz.length) return startQuiz(chapterSource(ctx, s, c));
          if (parts[5] === 'quiz' && parts[6] === 'last' && c.quiz && c.quiz.length) return showLast(chapterSource(ctx, s, c));
          return chapterPage(ctx, s.id, c.id, parts[5]);
        }
        notFound();
      });
    }).catch(function (err) {
      render('<h1>โหลดไม่สำเร็จ</h1><p class="sub">' + esc(err.message) + '</p><div class="actions"><a class="btn" href="#/">ลองใหม่</a></div>');
    });
  }
  /* ---------- โหมดมืด ---------- */
  var darkMq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
  function themeKey() { return pmode() ? 'ptheme' : 'theme'; } // ลิงก์ฝึกสอบจำโหมดแยก เปิดครั้งแรกเป็นสว่างเสมอ
  function savedTheme() { var t = null; try { t = localStorage.getItem(themeKey()); } catch (e) {} return (t === 'dark' || t === 'light') ? t : null; }
  function applyTheme(t) {
    document.documentElement.setAttribute('data-theme', t);
    var b = document.getElementById('themebtn');
    if (b) {
      b.textContent = pmode() ? (t === 'dark' ? 'โหมดสว่าง' : 'โหมดมืด') : (t === 'dark' ? '☀️' : '🌙');
      b.setAttribute('aria-label', t === 'dark' ? 'เปลี่ยนเป็นโหมดสว่าง' : 'เปลี่ยนเป็นโหมดมืด');
      b.title = b.getAttribute('aria-label');
    }
  }
  applyTheme(savedTheme() || (!pmode() && darkMq && darkMq.matches ? 'dark' : 'light'));
  (function () {
    var b = document.getElementById('themebtn');
    if (b) b.onclick = function () {
      var t = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem(themeKey(), t); } catch (e) {}
      applyTheme(t);
    };
    if (darkMq) {
      var onSys = function (e) { if (!pmode() && !savedTheme()) applyTheme(e.matches ? 'dark' : 'light'); };
      if (darkMq.addEventListener) darkMq.addEventListener('change', onSys); else if (darkMq.addListener) darkMq.addListener(onSys);
    }
  })();

  /* ---------- ปุ่มความเร็วเสียง ---------- */
  function speedShow() {
    var b = document.getElementById('speedbtn'); if (!b) return;
    var sp = SPEEDS[speedIdx()], word = sp.t.replace(/^\S+\s/, '');
    b.textContent = pmode() ? 'เสียง: ' + word : sp.t;
    b.title = 'ความเร็วเสียงอ่าน: ' + word + ' (กดเพื่อเปลี่ยน)'; b.setAttribute('aria-label', b.title);
  }
  (function () {
    var b = document.getElementById('speedbtn');
    if (!b) return;
    b.onclick = function () {
      var i = (speedIdx() + 1) % SPEEDS.length;
      try { localStorage.setItem('speechSpeed', String(i)); } catch (e) {}
      speedShow();
    };
    speedShow();
  })();

  window.addEventListener('hashchange', route);
  route();
})();
