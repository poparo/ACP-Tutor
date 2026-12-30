/* แกนกลางของ 3 เกมเลขเล็ก: เส้นจำนวน (numline.js) Ten frame (tenframe.js) Number bond (numbond.js)
   หน้าเริ่ม หน้าเล่น หน้าจบ แป้นเลข ดาว การลาก และตัวช่วยวาดภาพ ใช้ร่วมกัน · style .nb- กับ .sv- ใน assets/ui.css
   หนึ่งข้อ: ph 'do' เด็กทำด้วยมือ → 'type' พิมพ์ตัวเลข (ผิดครั้งที่ 1 ใบ้ ครั้งที่ 2 'show' เฉลย) → 'done' กดข้อถัดไป
   ไม่จับเวลา ไม่มี Score Board · ดาว = ถูกตั้งแต่ครั้งแรก
   ค่าของเกมมาจาก data/games/<id>.json ดู docs/content-spec.md หัวข้อ 3.1

   เพิ่มฉากใหม่ในเกมเดิม: เขียนฉากใน scenes ของเกมนั้น { name, sky, who, say: คำพูดของฉาก, paint(W, H) } แล้วใส่ชื่อฉากใน "scenes" ของ JSON
   มีมากกว่าหนึ่งฉากเมื่อไร หน้าเริ่มจะมีปุ่มเลือกฉากให้เอง โจทย์ ระดับ และการตรวจคำตอบใช้ของเดิมทั้งหมด */
(function () {
  'use strict';
  const LV = [['easy', 'ง่าย'], ['mid', 'กลาง'], ['hard', 'ยาก']], AT = 'data-nb', INK = '#3b2320';
  const S = {}, KEEP = {}; // S = รอบที่เล่นอยู่ (มีทีละเกม) KEEP = ระดับกับฉากล่าสุดของแต่ละเกม
  let env = null, cfg = null, g = null, at = {}, now = {}, drag = null, size = '', eyes = null;
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), pick = l => l[rnd(0, l.length - 1)];
  const mix = l => { l = l.slice(); for (let i = l.length - 1; i > 0; i--) { const j = rnd(0, i), t = l[i]; l[i] = l[j]; l[j] = t; } return l; };

  /* ---------- ตัวช่วยวาดภาพ หน่วยเป็นพิกเซลของฉาก ---------- */
  const R = (x, y, w, h, rx, f, e) => `<rect x="${x}" y="${y}" width="${Math.max(0, w)}" height="${Math.max(0, h)}" rx="${rx}" fill="${f}" ${e || ''}/>`;
  const C = (x, y, r, f, e) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${e || ''}/>`;
  const P = (d, f, s, w, e) => `<path d="${d}" fill="${f || 'none'}" ${s ? `stroke="${s}" stroke-width="${w || 2}" stroke-linecap="round" stroke-linejoin="round"` : ''} ${e || ''}/>`;
  const T = (x, y, s, z, f, a) => `<text x="${x}" y="${y}" font-size="${z}" fill="${f}" text-anchor="${a || 'middle'}">${s}</text>`;
  const G = (x, y, k, body, e) => `<g transform="translate(${x} ${y}) scale(${k})" ${e || ''}>${body}</g>`;
  // หัวสัตว์ กรอบ 40 × 40 จุดศูนย์กลางอยู่กลางภาพ
  const ZOO = {
    bear: { th: 'หมี', c: '#b9774a', d: '#f0cfae', ear: k => C(-12, -11, 6, k.c) + C(12, -11, 6, k.c) + C(-12, -11, 3, '#e79a8b') + C(12, -11, 3, '#e79a8b') },
    rabbit: { th: 'กระต่าย', c: '#f4f1ff', d: '#ffffff', ear: k => [-7, 7].map(x => `<ellipse cx="${x}" cy="-12" rx="4.6" ry="9.5" fill="${k.c}"/><ellipse cx="${x}" cy="-11" rx="2" ry="6" fill="#ffabbd"/>`).join('') },
    cat: { th: 'แมว', c: '#ffad5c', d: '#ffe0bd', ear: k => P('M-16 -4L-14 -18L-3 -11zM16 -4L14 -18L3 -11z', k.c, k.c, 2) + P('M-13 -8L-12 -14L-7 -10zM13 -8L12 -14L7 -10z', '#ff8f8f') },
    frog: { th: 'กบ', c: '#5cc85a', d: '#c9f0b4', ear: k => C(-8, -12, 6.5, k.c) + C(8, -12, 6.5, k.c) },
    chick: { th: 'ลูกเจี๊ยบ', c: '#ffd23f', d: '#ffe88f', ear: () => P('M0 -13C-5 -20 1 -20 0 -15C4 -21 7 -17 2 -13z', '#ffb03a') },
    pig: { th: 'หมู', c: '#ffa9bd', d: '#ff86a2', ear: k => P('M-15 -5L-14 -17L-4 -12zM15 -5L14 -17L4 -12z', '#ff86a2', '#ff86a2', 2) }
  };
  function head(kind, happy) {
    const k = ZOO[kind], frog = kind === 'frog', ey = frog ? -12 : 0, ex = frog ? 8 : 6.5;
    const eye = x => happy !== false ? P(`M${x - 3} ${ey + 1}q3 -4.5 6 0`, 'none', INK, 2.2) : C(x, ey, 2.5, INK) + C(x + .9, ey - .9, .9, '#fff');
    const mouth = kind === 'chick' ? P('M-4 4L0 9L4 4Q0 2 -4 4z', '#ff8a3c')
      : kind === 'pig' ? `<ellipse cx="0" cy="6" rx="6" ry="4.3" fill="${k.d}"/>` + C(-2.2, 6, 1.2, '#a33d58') + C(2.2, 6, 1.2, '#a33d58')
      : frog ? P('M-7 4Q0 11 7 4', 'none', INK, 2)
      : `<ellipse cx="0" cy="8" rx="6.6" ry="5" fill="${k.d}"/><ellipse cx="0" cy="5.3" rx="2.2" ry="1.6" fill="${INK}"/>` + P('M-3 8.6Q0 11.6 3 8.6', 'none', INK, 1.6);
    return k.ear(k) + `<ellipse cx="0" cy="3" rx="16.5" ry="14.5" fill="${k.c}"/>` + (frog ? C(-8, -12, 4.2, '#fff') + C(8, -12, 4.2, '#fff') : '') +
      C(-11, 6, 2.8, '#ff7b7b', 'opacity=".55"') + C(11, 6, 2.8, '#ff7b7b', 'opacity=".55"') + mouth + eye(-ex) + eye(ex);
  }
  const STAR = d => `<path d="M0 -10L2.9 -3.6L9.8 -3L4.6 1.6L6.2 8.4L0 4.8L-6.2 8.4L-4.6 1.6L-9.8 -3L-2.9 -3.6z" style="animation-delay:${d}ms"/>`;
  // ชิ้นที่ขยับได้ จำตำแหน่งไว้ วาดใหม่แล้วเลื่อนจากที่เดิม (live = เด็กลากได้)
  const token = (id, x, y, body, live) => { now[id] = [x, y]; return `<g data-id="${id}"${live ? ' class="nb-tk"' : ''} style="transform:translate(${x}px,${y}px)">${live ? '<circle r="22" fill="transparent"/>' : ''}${body}</g>`; };

  /* ---------- ชิ้นส่วนของบรรทัดโจทย์ ---------- */
  const num = n => `<b>${n}</b>`, sign = s => `<i class="sv-s${s === '=' ? '' : ' sv-k1'}">${s}</i>`, blank = '<span class="sv-box">?</span>';
  const box = v => S.ph === 'done' ? `<b class="sv-new">${v}</b>` : `<span class="sv-box${S.ph === 'show' ? ' sv-ok' : S.wrong ? ' sv-no' : ''}">${S.num || '?'}</span>`;
  const icon = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;

  /* ---------- เล่นหนึ่งรอบ ---------- */
  const level = () => cfg.levels[LV[S.lv][0]], total = () => level().round || cfg.round, scene = () => g.scenes[S.scene];
  function begin() { S.scr = 'play'; S.i = 0; S.stars = []; S.miss = []; S.seen = []; next(); }
  function next() { // ไม่ซ้ำในรอบ ถ้าโจทย์หมดแล้วเริ่มวนใหม่ แต่ไม่ซ้ำข้อที่เพิ่งทำ
    let q = null, k, n = 0;
    do { if (n && n % 200 === 0) S.seen = S.seen.slice(-1); q = g.make(level(), S.lv); k = g.key(q); } while (S.seen.indexOf(k) >= 0 && ++n < 1000);
    S.seen.push(k); at = {};
    Object.assign(S, { L: level(), q: q, ph: 'do', num: '', bad: 0, ti: 0, slip: false, wrong: false, mood: 'idle' }); g.init(q);
  }
  function ready() { Object.assign(S, { ph: 'type', ti: 0, bad: 0, num: '', wrong: false, mood: 'yes' }); S.msg = g.asks(S.q)[0].msg; } // ทำด้วยมือเสร็จ ไปพิมพ์ตัวเลข
  function ok() {
    const q = S.q;
    if (S.ph === 'done') { if (++S.i === total()) S.scr = 'end'; else next(); return; }
    if (S.ph === 'do') {
      if (!g.check) return;
      S.free = false; const r = g.check(); // true = ถูกแล้ว ข้อความ = ใบ้ (S.free = ไม่นับว่าผิด)
      if (r === true) return ready();
      if (!S.free) { S.slip = true; S.bad++; }
      S.mood = 'hint'; S.msg = r; return;
    }
    if (S.ph === 'show') return pass(false);
    if (!S.num) return;
    const a = g.asks(q)[S.ti];
    if (Number(S.num) === a.ans) return pass(true);
    S.slip = S.wrong = true; S.mood = 'hint';
    if (++S.bad < 2) { S.msg = 'ยังไม่ใช่ ' + a.hint; return; }
    S.ph = 'show'; S.wrong = false; S.num = String(a.ans); S.msg = `คำตอบคือ ${a.ans} เพราะ ${a.why}`;
  }
  function pass(right) {
    const l = g.asks(S.q); S.wrong = false; S.bad = 0;
    if (++S.ti < l.length) { S.ph = 'type'; S.num = ''; S.mood = 'yes'; S.msg = (right ? 'ถูกแล้ว ' : '') + l[S.ti].msg; return; }
    if (g.after && g.after(S.q)) return;
    S.ph = 'done'; S.stars.push(!S.slip); S.mood = 'yes'; if (S.slip) S.miss.push(g.full(S.q));
    S.msg = S.slip ? 'ทำครบแล้ว ข้อหน้าลองให้ถูกตั้งแต่ครั้งแรกนะ' : 'เก่งมาก ถูกตั้งแต่ครั้งแรก ได้ 1 ดาว';
  }
  function key(d) {
    if (S.ph !== 'type') return;
    if (S.wrong) { S.num = ''; S.wrong = false; }
    S.num = d === 'x' ? S.num.slice(0, -1) : ((S.num === '0' ? '' : S.num) + d).slice(0, 3);
  }

  /* ---------- หน้าจอ ---------- */
  const root = () => document.getElementById('app'), stage = () => root().querySelector('.nb-stage'), find = k => root().querySelector(`[${AT}="${k}"]`);
  const buddy = m => `<svg class="nb-art" viewBox="-22 -23 44 44" aria-hidden="true">${head(scene().who, m === 'yes')}</svg>`;
  function start() {
    const list = cfg.scenes;
    return `<div class="u-pg u-narrow sv sv-start nb-start"><header><img src="assets/games/${g.id}.svg" alt="" width="320" height="200"><div><h1>${g.name}</h1><p class="u-mut">${g.sub} ไม่จับเวลา</p></div></header>` +
      (list.length > 1 ? `<div class="sv-fld" role="group" aria-label="เลือกฉาก"><span>เลือกฉาก</span><div class="nb-sc">${list.map(k => `<button type="button" class="sv-lv" ${AT}="s${k}" aria-pressed="${S.scene === k}">${g.scenes[k].name}</button>`).join('')}</div></div>` : '') +
      `<div class="sv-fld" role="group" aria-label="เลือก Level"><span>เลือก Level</span><div class="sv-three">${LV.map((l, i) => `<button type="button" class="sv-lv" ${AT}="l${i}" aria-pressed="${S.lv === i}">${l[1]}<small>${cfg.levels[l[0]].desc}</small><span>${g.ex[i]}</span></button>`).join('')}</div></div>` +
      window.GameSay.foot(`<button type="button" class="u-btn u-p u-wide sv-go" ${AT}="go">เริ่มเล่น ${total()} ข้อ</button>`) + '</div>';
  }
  function play() {
    const q = S.q, doing = S.ph === 'do', done = S.ph === 'done', ctrl = doing && g.ctrl ? g.ctrl() : '', pad = !doing && !done;
    const go = doing ? g.go() : done ? (S.i + 1 < total() ? 'ข้อถัดไป' : 'ดูผล') : S.ph === 'show' ? 'เข้าใจแล้ว ทำต่อ' : 'ตรวจคำตอบ', old = g.old ? g.old(q) : '';
    return `<div class="sv sv-play nb-play${done ? ' sv-fin' : ''}${ctrl || pad ? ' nb-half' : ''}" style="--b:${g.b}"><div class="sv-hud"><span class="u-pl">ข้อ <b>${S.i + 1}/${total()}</b></span><span class="u-pl"><i>★</i> <b>${S.stars.filter(Boolean).length}</b></span><button type="button" class="u-btn" ${AT}="set">เลือก Level</button></div>` +
      `<div class="nb-eq">${old ? `<div class="nb-old">${old}</div>` : ''}<div class="sv-ln">${g.eq(q)}</div>${g.below ? g.below(q) : ''}</div>` +
      `<div class="nb-stage${pad ? ' nb-sml' : ''}" style="--sky:${scene().sky}"></div>` +
      `<div class="sv-say sv-${S.mood}" role="status">${buddy(S.mood)}<p>${S.msg}</p><button type="button" class="u-hb" ${AT}="say" aria-label="อ่านให้ฟัง">${window.UI.svg('sound')}</button></div>` + ctrl +
      (pad ? `<div class="sv-pad">${[1, 2, 3, 4, 5, 'x', 6, 7, 8, 9, 0].map(d => `<button type="button" ${AT}="k${d}"${S.ph === 'show' ? ' disabled' : ''}${d === 'x' ? ' class="sv-x" aria-label="ลบ"' : ''}>${d === 'x' ? '⌫' : d}</button>`).join('')}</div>` : '') +
      window.GameSay.foot(go ? `<button type="button" class="u-btn u-p sv-go" ${AT}="ok"${S.ph === 'type' && !S.num ? ' disabled' : ''}>${go}</button>` : '<p class="nb-tip">ลาก หรือแตะก็ได้</p>') + '</div>';
  }
  function end() {
    const n = S.stars.filter(Boolean).length, N = S.stars.length;
    return `<div class="u-pg u-narrow sv sv-end nb-end">${buddy('yes')}<h1>${n === N ? 'เก่งมาก ถูกหมดทุกข้อ' : `ครบ ${N} ข้อแล้ว`}</h1><div class="sv-stars" role="img" aria-label="ได้ ${n} ดาว จาก ${N}">${S.stars.map((_, i) => `<i style="--i:${i}"${i < n ? '' : ' class="sv-o"'}>★</i>`).join('')}</div><p>ได้ <b>${n}</b> ดาว จาก ${N} ข้อ</p>` +
      (S.miss.length ? `<div class="sv-again"><b>ข้อที่น่าลองอีกครั้ง</b>${S.miss.slice(0, 3).map(m => `<span>${m}</span>`).join('')}</div>` : '') +
      `<div class="sv-two"><button type="button" class="u-btn" ${AT}="set">เลือก Level</button><button type="button" class="u-btn u-p" ${AT}="go">เล่นอีกครั้ง</button></div></div>`;
  }
  function draw() {
    const f = document.activeElement, k = f && f.getAttribute && f.getAttribute(AT);
    env.render(S.scr === 'start' ? start() : S.scr === 'play' ? play() : end(), S.scr === S.on); S.on = S.scr;
    window.GameSay.bind(root(), () => { if (S.scr === 'play') window.GameSay.tell(env, words()); });
    if (S.scr === 'play') { paint(); if (eyes) { eyes.disconnect(); eyes.observe(stage()); } }
    const b = k && find(k); if (b && !b.disabled) b.focus({ preventScroll: true });
  }
  function paint(still) {
    const st = stage(); if (!st) return;
    const W = Math.round(st.clientWidth), H = Math.round(st.clientHeight), old = at; now = {}; size = W + 'x' + H;
    const cheer = S.ph === 'done' && !S.slip ? `<g class="nb-cheer" fill="#ffd23f" stroke="#fff" stroke-width="2">${[[.12, .16], [.88, .2], [.3, .07], [.7, .09], [.06, .5], [.94, .55]].map((p, i) => G(p[0] * W, p[1] * H + 8, i % 2 ? 1 : 1.5, STAR(i * 70))).join('')}</g>` : '';
    st.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="ฉาก${scene().name}">${scene().paint(W, H)}${cheer}</svg>`;
    at = now;
    if (!still) Object.keys(at).forEach(id => {
      const a = old[id], b = at[id], e = a && (a[0] !== b[0] || a[1] !== b[1]) && st.querySelector(`[data-id="${id}"]`);
      if (e && e.animate) e.animate([{ transform: `translate(${a[0]}px,${a[1]}px)` }, { transform: `translate(${b[0]}px,${b[1]}px)` }], { duration: 320, easing: 'cubic-bezier(.3,.9,.4,1)' });
    });
  }

  /* ---------- กด พิมพ์ ลาก ---------- */
  // อ่านออกเสียง: ? ท้ายเครื่องหมาย = GameSay อ่านว่าได้เท่าไรอยู่แล้ว ที่อื่นเปลี่ยนเป็นคำ
  const words = () => [(S.ph === 'done' ? g.full(S.q) : g.read(S.q)).replace(/(= )?\?/g, (m, e) => e ? m : 'เท่าไร'), S.msg];
  const speak = (q, m) => { if (S.scr !== 'play') window.GameSay.hush(); else if (S.q !== q || S.msg !== m) window.GameSay.auto(env, S.q !== q || S.ph === 'done' ? words() : S.msg); };
  function act(a) {
    const q = S.q, m = S.msg, v = a.slice(1);
    if (a === 'say') return window.GameSay.tell(env, words());
    if (a === 'go') begin(); else if (a === 'set') S.scr = 'start'; else if (a === 'ok') ok();
    else if (/^k[\dx]$/.test(a)) key(v);
    else if (/^l\d$/.test(a)) S.lv = KEEP[g.id].lv = Number(v);
    else if (a.charAt(0) === 's') S.scene = KEEP[g.id].scene = v;
    else if (S.ph === 'do' && g.act) g.act(a);
    draw(); speak(q, m);
  }
  function drop(ev) {
    if (!drag || ev.pointerId !== drag.n) return;
    const d = drag, q = S.q, m = S.msg; drag = null;
    if (!env.alive() || S.scr !== 'play') return;
    if (ev.type === 'pointerup' && S.ph === 'do') {
      const it = S.it.filter(i => i.id === d.id)[0], x = at[d.id][0], y = at[d.id][1];
      if (d.far < 8) g.move(it); // แตะเฉย ๆ = ไปที่ที่ควรไป
      else { const z = g.zones().filter(k => { const r = S.z[k]; return x >= r[0] && x <= r[0] + r[2] && y >= r[1] && y <= r[1] + r[3]; })[0]; if (z) g.move(it, z); }
    }
    draw(); speak(q, m);
  }
  function wire() {
    document.addEventListener('click', ev => {
      if (!env.alive() || !ev.target.closest) return;
      const b = ev.target.closest(`[${AT}]`); if (b && !b.disabled) act(b.getAttribute(AT));
    });
    document.addEventListener('keydown', ev => { // แป้นพิมพ์จริงบนคอม
      if (!env.alive() || S.scr !== 'play' || drag || !document.getElementById('ov').hidden || ev.ctrlKey || ev.metaKey || ev.altKey) return;
      const t = ev.target, on = t.getAttribute && t.getAttribute(AT) || '';
      if (/^(INPUT|SELECT|TEXTAREA)$/.test(t.tagName) && t.type !== 'checkbox') return;
      if (/^\d$/.test(ev.key)) act('k' + ev.key);
      else if (ev.key === 'Backspace') act('kx');
      else if (g.arrow && S.ph === 'do' && /^Arrow(Up|Down)$/.test(ev.key)) { ev.preventDefault(); act(ev.key === 'ArrowUp' ? 'mv1' : 'mv-1'); }
      else if (ev.key === 'Enter' && (S.ph === 'type' && S.num && !S.wrong || (on ? /^k/.test(on) : !/^(A|BUTTON|SUMMARY)$/.test(t.tagName)) && g.enter(S.ph))) { ev.preventDefault(); act('ok'); }
    });
    document.addEventListener('pointerdown', ev => {
      const t = env.alive() && ev.target.closest && ev.target.closest('.nb-tk'); if (!t || drag || S.ph !== 'do') return;
      const id = t.getAttribute('data-id');
      ev.preventDefault(); drag = { t: t, id: id, x: ev.clientX, y: ev.clientY, p: at[id], n: ev.pointerId, far: 0 };
      t.classList.add('nb-up'); t.parentNode.appendChild(t);
    });
    document.addEventListener('pointermove', ev => {
      if (!drag || ev.pointerId !== drag.n) return;
      const dx = ev.clientX - drag.x, dy = ev.clientY - drag.y; drag.far = Math.max(drag.far, Math.hypot(dx, dy));
      at[drag.id] = [drag.p[0] + dx, drag.p[1] + dy]; drag.t.style.transform = `translate(${at[drag.id][0]}px,${at[drag.id][1]}px) scale(1.18)`;
    });
    document.addEventListener('pointerup', drop); document.addEventListener('pointercancel', drop);
    if (window.ResizeObserver) eyes = new ResizeObserver(() => { const s = env.alive() && stage(); if (s && !drag && size !== Math.round(s.clientWidth) + 'x' + Math.round(s.clientHeight)) paint(true); });
  }

  /* def = { id, name, sub, b: สีปุ่ม, ex: ตัวอย่างของ 3 ระดับ, scenes: { ชื่อ: ฉาก },
             make(L, ระดับ) → โจทย์, key(q) ใช้เทียบว่าซ้ำไหม, wrong(q, L) → ข้อความถ้าโจทย์ผิด (ให้ check-site), full(q), read(q),
             init(q), eq(q), asks(q) → [{ ans, msg, hint, why }], go() → ชื่อปุ่มหลักตอนทำด้วยมือ ว่าง = ไปต่อเองเมื่อทำครบ,
             check() ctrl() act(a) old(q) below(q) after(q) zones() move(it, zone) มีเท่าที่เกมใช้ } */
  const NumGame = window.NumGame = function (def) {
    const game = function (app, e) {
      const first = !env; env = e; cfg = e.cfg; g = def; drag = null; at = {};
      if (first) wire();
      const k = KEEP[g.id] = KEEP[g.id] || { lv: 0, scene: '' };
      if (cfg.scenes.indexOf(k.scene) < 0) k.scene = cfg.scenes[0];
      Object.keys(S).forEach(x => { delete S[x]; });
      Object.assign(S, { scr: 'start', lv: k.lv, scene: k.scene }); draw();
    };
    def.enter = ph => ph !== 'do' || !!def.go();
    game.ui = true;
    game.check = c => { // check-site.js: ลองสุ่มโจทย์ทุกระดับ
      const bad = [], list = c.scenes || [];
      if (!(c.round > 0)) bad.push('round ต้องมากกว่า 0');
      if (!list.length || list.some(k => !def.scenes[k])) bad.push('scenes ต้องมีอย่างน้อย 1 ฉาก และเป็นฉากที่มีในโค้ด: ' + Object.keys(def.scenes).join(' '));
      LV.forEach((l, i) => {
        const L = (c.levels || {})[l[0]], seen = {};
        if (!L || !L.desc) { bad.push(l[0] + ': ต้องมี desc'); return; }
        try { for (let n = 0; n < 300; n++) { const q = def.make(L, i), w = def.wrong(q, L); seen[def.key(q)] = 1; if (w) { bad.push(l[0] + ': ' + w); return; } } } catch (err) { bad.push(l[0] + ': ' + err.message); return; }
        if (Object.keys(seen).length < 5) bad.push(l[0] + ': โจทย์ไม่ซ้ำมีน้อยกว่า 5 แบบ');
      });
      return bad;
    };
    return game;
  };
  Object.assign(NumGame, { S: S, INK: INK, ZOO: ZOO, R: R, C: C, P: P, T: T, G: G, head: head, token: token, num: num, sign: sign, blank: blank, box: box, icon: icon, rnd: rnd, pick: pick, mix: mix, ready: ready, scene: scene });
})();
