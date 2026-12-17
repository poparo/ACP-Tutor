/* หนังสือภาพ: เปิดนิทานทีละหน้า (ปุ่ม ◀ ▶ ปัดซ้ายขวา หรือลูกศรบนคีย์บอร์ด/รีโมททีวี)
   และเสียงอ่านทีละประโยค เว้นจังหวะสั้น ๆ ระหว่างประโยค
   กดปุ่มฟังซ้ำ = หยุดทันที, เปลี่ยนหน้าหรือเปลี่ยนเรื่อง = หยุดเสียง */
(function () {
  var RATE = 0.85, GAP = 120, END = 300, THINK = 1600, AUTO_WAIT = 900, TURN_MS = 650, MAXC = 160;

  /* ---------- เสียงอ่าน ---------- */
  var S = { gen: 0, timer: null, btn: null, auto: null };
  /* ตัดเป็นช่วงยาวระดับประโยค (ขึ้นบรรทัดใหม่ หรือ . ! ? …) ให้เสียงไหลต่อเนื่อง
     ช่องว่างในประโยคปล่อยให้เครื่องอ่านเว้นจังหวะเอง ประโยคยาวเกิน MAXC ตัวค่อยแบ่งที่ช่องว่าง */
  function chunks(text) {
    var out = [];
    String(text || '').split(/\n+/).forEach(function (line) {
      var sents = line.replace(/\s+/g, ' ').trim().split(/(?<=[!?…]|[A-Za-z0-9)]\.)\s+(?!\d)/);
      sents.forEach(function (snt, si) {
        if (!snt) return;
        var parts = [], cur = '';
        snt.split(' ').forEach(function (w) {
          if (cur && cur.length + w.length + 1 > MAXC && !/^ๆ/.test(w) && !/^[\d.,:]+$/.test(w)) { parts.push(cur); cur = w; }
          else cur = cur ? cur + ' ' + w : w;
        });
        if (cur) parts.push(cur);
        parts.forEach(function (t, i) { out.push({ t: t, p: (i === parts.length - 1 && si === sents.length - 1) ? END : GAP }); });
      });
    });
    return out;
  }
  /* บทครูสอน: ข้อความไทยเป็นหลัก {…} อ่านเป็นภาษาอังกฤษ ⏸ หยุดให้เด็กคิดสักครู่
     แต่ละชิ้นมีภาษาของตัวเอง (l) ข้อความที่ไม่มี { หรือ ⏸ ก็ได้ผลเหมือน chunks เดิม */
  function queue(text, lang) {
    var T = window.SayTools, out = [];
    String(text || '').split(/(\{[^}]*\}|⏸)/).forEach(function (seg) {
      if (!seg) return;
      if (seg === '⏸') { if (out.length) out[out.length - 1].p = THINK; return; }
      var en = seg.charAt(0) === '{', l = en ? 'en-US' : lang, t = en ? seg.slice(1, -1) : seg;
      if (!t.trim()) return;
      var cs = chunks(T ? T.fix(t, l) : t);
      cs.forEach(function (c) { c.l = l; out.push(c); });
    });
    // เปลี่ยนภาษากลางประโยค เว้นแค่สั้น ๆ ให้ฟังต่อเนื่อง
    for (var i = 0; i + 1 < out.length; i++) if (out[i].l !== out[i + 1].l && out[i].p === END) out[i].p = GAP;
    return out;
  }
  function setBtn(b) {
    if (S.btn && S.btn !== b) { S.btn.textContent = S.btn.getAttribute('data-label'); S.btn.classList.remove('on'); }
    S.btn = b || null;
    if (b) { b.textContent = '⏹ หยุด'; b.classList.add('on'); }
  }
  function stop() {
    S.gen++; clearTimeout(S.timer); S.timer = null; S.auto = null;
    try { if ('speechSynthesis' in window) speechSynthesis.cancel(); } catch (e) {}
    setBtn(null);
  }
  function speak(text, lang, btn, done) {
    if (!('speechSynthesis' in window)) { alert('เครื่องนี้อ่านออกเสียงไม่ได้'); return; }
    var other = document.getElementById('stopSay'); if (other && !other.hidden) other.click();
    var keepAuto = S.auto; stop(); S.auto = keepAuto;
    var T = window.SayTools;
    var g = S.gen, q = queue(text, lang || 'th-TH'), i = 0;
    setBtn(btn);
    function next() {
      if (g !== S.gen) return;
      if (btn && !document.documentElement.contains(btn)) { stop(); return; }
      if (i >= q.length) { if (done) done(); else setBtn(null); return; }
      var c = q[i++], fin = false, u = new SpeechSynthesisUtterance(c.t);
      u.lang = c.l || lang || 'th-TH'; u.rate = T ? T.rate(RATE) : RATE;
      u.onend = function () { if (fin) return; fin = true; if (g === S.gen) S.timer = setTimeout(next, c.p); };
      u.onerror = function (e) {
        if (fin) return; fin = true; if (g !== S.gen) return;
        if (e && (e.error === 'interrupted' || e.error === 'canceled')) { stop(); return; }
        S.timer = setTimeout(next, c.p);
      };
      try { speechSynthesis.speak(u); } catch (e) { stop(); }
    }
    next();
  }
  window.BookSay = { stop: stop, speak: speak, chunks: chunks, queue: queue };

  /* ---------- เปิดทีละหน้า ---------- */
  function pagesOf(book) { return book.querySelectorAll('.page'); }
  function idx(book) { return +book.getAttribute('data-page') || 0; }
  function show(book, n, dir, auto) {
    var ps = pagesOf(book), cur = idx(book), last = ps.length - 1;
    if (!auto) stop();
    if (n < 0 || n > last || n === cur) return false;
    dir = dir || (n > cur ? 'fwd' : 'back');
    var a = ps[cur], b = ps[n];
    [a, b].forEach(function (p) { p.classList.remove('in', 'out', 'fwd', 'back'); });
    a.classList.add('out', dir); a.setAttribute('aria-hidden', 'true');
    b.classList.add('on', 'in', dir); b.removeAttribute('aria-hidden');
    clearTimeout(a._t); a._t = setTimeout(function () { a.classList.remove('on', 'out', 'fwd', 'back'); }, TURN_MS);
    clearTimeout(b._t); b._t = setTimeout(function () { b.classList.remove('in', 'fwd', 'back'); }, TURN_MS);
    [ps[n + 1], ps[n + 2]].forEach(function (p) { if (p) p.querySelectorAll('img[loading=lazy]').forEach(function (im) { im.loading = 'eager'; }); });
    book.setAttribute('data-page', n);
    var cnt = book.querySelector('.bcount b'); if (cnt) cnt.textContent = n + 1;
    var bar = book.querySelector('.bbar i'); if (bar) bar.style.width = ((n + 1) / ps.length * 100) + '%';
    var prev = book.querySelector('.bprev'), nx = book.querySelector('.bnext');
    if (prev) prev.disabled = n === 0;
    if (nx) { nx.textContent = n === last ? '↺' : '▶'; nx.setAttribute('aria-label', n === last ? 'กลับไปหน้าแรก' : 'หน้าถัดไป'); }
    book.classList.toggle('done', n === last);
    var r = book.getBoundingClientRect();
    if (r.top < -4 || r.bottom > window.innerHeight + 4) book.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    return true;
  }
  function step(book, d) {
    var n = idx(book) + d, last = pagesOf(book).length - 1;
    if (n > last) return show(book, 0, 'fwd');
    return show(book, n);
  }
  function langOf(book) { return book.getAttribute('data-lang') || 'th-TH'; }
  function pageText(book, n) { var p = pagesOf(book)[n]; return p ? p.getAttribute('data-text') : ''; }
  function pageLang(book, n) { var p = pagesOf(book)[n]; return p && p.hasAttribute('data-teach') ? 'th-TH' : langOf(book); }

  // ฟังทั้งเรื่อง: อ่านหน้านี้ จบแล้วพลิกหน้าเอง ไปจนหน้าสุดท้าย
  function autoRead(book, btn) {
    var token = {}; stop(); S.auto = token;
    function go(n) {
      if (S.auto !== token) return;
      speak(pageText(book, n), pageLang(book, n), btn, function () {
        if (S.auto !== token) return;
        if (n >= pagesOf(book).length - 1) { stop(); return; }
        show(book, n + 1, 'fwd', true);
        S.timer = setTimeout(function () { go(n + 1); }, AUTO_WAIT);
      });
    }
    go(idx(book));
  }

  function bookOf(el) { return el.closest && el.closest('.story') && el.closest('.story').querySelector('.book'); }
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('.bprev,.bnext,.bfull,[data-psay],[data-bookplay]');
    if (!t) return;
    var book = bookOf(t); if (!book) return;
    e.preventDefault(); e.stopPropagation();
    if (t.classList.contains('bprev')) step(book, -1);
    else if (t.classList.contains('bnext')) step(book, 1);
    else if (t.classList.contains('bfull')) full(t.closest('.story'));
    else if (t.hasAttribute('data-bookplay')) { if (S.btn === t) stop(); else autoRead(book, t); }
    else { if (S.btn === t) stop(); else { stop(); var pg = t.closest('.page'); speak(pg.getAttribute('data-text'), pg.hasAttribute('data-teach') ? 'th-TH' : langOf(book), t); } }
  }, true);

  // ปัดซ้าย/ขวา
  var sw = null;
  document.addEventListener('pointerdown', function (e) {
    var book = e.target.closest && e.target.closest('.book');
    sw = book && !e.target.closest('button') ? { b: book, x: e.clientX, y: e.clientY } : null;
  });
  document.addEventListener('pointerup', function (e) {
    if (!sw) return; var dx = e.clientX - sw.x, dy = e.clientY - sw.y, b = sw.b; sw = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4) step(b, dx < 0 ? 1 : -1);
  });
  document.addEventListener('pointercancel', function () { sw = null; });

  // ลูกศรซ้ายขวา (คีย์บอร์ด, รีโมททีวี)
  window.addEventListener('keydown', function (e) {
    var k = e.key, d = (k === 'ArrowRight' || k === 'PageDown') ? 1 : (k === 'ArrowLeft' || k === 'PageUp') ? -1 : 0;
    if (!d) return;
    var tg = e.target && e.target.tagName; if (tg === 'INPUT' || tg === 'TEXTAREA') return;
    var books = Array.prototype.filter.call(document.querySelectorAll('.book'), function (b) { return b.offsetParent !== null; });
    if (books.length !== 1) return;
    e.preventDefault(); e.stopPropagation(); step(books[0], d);
  }, true);

  // เต็มจอ (เหมาะกับทีวี)
  function full(el) {
    var d = document;
    if (d.fullscreenElement || d.webkitFullscreenElement) { (d.exitFullscreen || d.webkitExitFullscreen).call(d); return; }
    var f = el.requestFullscreen || el.webkitRequestFullscreen; if (f) f.call(el);
  }
  if (!(document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen)) document.documentElement.classList.add('nofull');

  // เปลี่ยนเรื่อง/เปลี่ยนหน้าเว็บ = หยุดเสียง
  window.addEventListener('hashchange', stop);
  window.addEventListener('pagehide', stop);
  document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); });
})();
