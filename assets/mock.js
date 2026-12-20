/* TEST ONLY (branch test/practice-mock, never merged): fake Apps Script in localStorage */
(function () {
  var U = 'https://mock.invalid/exec';
  function db() { try { return JSON.parse(localStorage.getItem('MOCKDB2')) || null; } catch (e) { return null; } }
  var d = db() || { kids: [{ en: 'Pune', th: 'ปุญญ์', pin: '', group: '' }, { en: 'Pryn', th: 'ปริญ', pin: '', group: '' }, { en: 'Sky', th: 'Sky', pin: '', group: '' }],
    rows: [
      { t: Date.parse('2026-12-20T08:00:00Z'), kid: 'Pune', grade: 'ป.2', period: 'เทอม 2 กลางภาค', subject: 'Mathematics › Unit 7 Word Problems', kind: 'แบบฝึกหัด', score: 30, total: 32, wrong: '1, 2' },
      { t: Date.parse('2026-12-20T09:00:00Z'), kid: 'Sky', grade: 'ป.2', period: 'เทอม 2 กลางภาค', subject: 'Mathematics › Unit 7 Word Problems', kind: 'แบบฝึกหัด', score: 25, total: 32, wrong: '' },
      { t: Date.parse('2026-12-20T10:00:00Z'), kid: 'Pryn', grade: 'ป.2', period: 'เทอม 2 กลางภาค', subject: 'Mathematics › Unit 7 Word Problems', kind: 'แบบฝึกหัด', score: 25, total: 32, wrong: '' }] };
  function save() { localStorage.setItem('MOCKDB2', JSON.stringify(d)); }
  save();
  window.SITE_MOCK = d;
  var real = window.fetch;
  function resp(body, json) { return Promise.resolve({ json: function () { return Promise.resolve(typeof body === 'string' ? JSON.parse(body) : body); }, text: function () { return Promise.resolve(json ? JSON.stringify(body) : String(body)); } }); }
  window.fetch = function (url, opt) {
    if (String(url).indexOf(U) !== 0) return real.apply(this, arguments);
    if (opt && opt.method === 'POST') { var o = JSON.parse(opt.body); if (o.kind === 'แบบฝึกหัด' || o.kind === 'สอบรวม') { d.rows.push({ t: Date.now(), kid: o.kid, grade: o.grade, period: o.period, subject: String(o.subject).slice(0, 60), kind: o.kind, score: o.score, total: o.total, wrong: String(o.wrong || '').replace(/^'/, '') }); save(); } return resp('ok'); }
    var q = {}; String(url).split('?')[1].split('&').forEach(function (kv) { var p = kv.split('='); q[p[0]] = decodeURIComponent(p[1] || ''); });
    var k = d.kids.filter(function (x) { return x.en.toLowerCase() === String(q.en || '').toLowerCase(); })[0];
    var out;
    if (q.action === 'scores') return resp(d.rows);
    if (q.action === 'kids') return resp(d.kids.map(function (x) { return { en: x.en, th: x.th, group: x.group, hasPin: !!x.pin }; }));
    if (q.action === 'addKid') { if (k) out = 'exists'; else { d.kids.push({ en: q.en, th: q.en, pin: 'h' + q.pin, group: 'class' }); out = 'ok'; } }
    else if (!k) out = 'nokid';
    else if (q.action === 'checkPin') out = !k.pin ? 'none' : k.pin === 'h' + q.pin ? 'ok' : 'bad';
    else if (q.action === 'setPin') { if (k.pin) out = k.pin === 'h' + q.pin ? 'ok' : 'taken'; else { k.pin = 'h' + q.pin; out = 'ok'; } }
    save();
    return resp(out);
  };
})();
