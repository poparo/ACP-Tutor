/* ย้ายข้างสมการ: เมนู เล่นเกม และคะแนน (บทเรียนกับวิธีเล่นอยู่ใน eqlesson.js ภาพอยู่ใน eqtoys.js)
   เรื่องและช่วงตัวเลขของแต่ละชั้นมาจาก data/games/equation.json ดู docs/content-spec.md หัวข้อ 3.1
   ไฟล์ .js ทั้งสามเขียนแบบ ES5 เหมือนไฟล์อื่น ลากได้เฉพาะตัวเลขในสมการ ภาพเปลี่ยนตามเอง
   คะแนนเหมือนเดิม: ผิดน้อยกว่าอยู่สูงกว่า ถ้าเท่ากันดูเวลา (ค่าที่เก็บ = 5 + จำนวนครั้งที่ผิด) */
(function () {
    'use strict';
    var TITLE = 'ย้ายข้างสมการ', AT = 'data-em', LV = [['easy', 'ง่าย'], ['mid', 'กลาง'], ['hard', 'ยาก']], KEEP = { lv: 0 };
    var INV = { '+': '−', '−': '+', '×': '÷', '÷': '×' }, calc = function (a, k, n) { return k === '+' ? a + n : k === '−' ? a - n : k === '×' ? a * n : a / n; };
    var env = null, C = null, S = { scr: '' }, bag = {}, pic = null;
    var T = function () { return window.EqToys; }, face = function (m) { return window.Games.solve.face(m); }, app = function () { return document.getElementById('app'); }, $ = function (s) { return app().querySelector(s); };
    var rnd = function (a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }, any = function (l) { return l[rnd(0, l.length - 1)]; };
    /* ---------- โจทย์ ---------- */
    var total = function (x, ops) { return ops.reduce(function (v, o) { return calc(v, o.k, o.n); }, x); };
    function text(ops, c) {
        var a = ops[0], b = ops[1], s = !a ? 'x' : !b ? "x ".concat(a.k, " ").concat(a.n) : a.k === '×' ? "".concat(a.n, "x ").concat(b.k, " ").concat(b.n) : "".concat(b.n, "(x ").concat(a.k, " ").concat(a.n, ")");
        return c == null ? s : "".concat(s, " = ").concat(c);
    }
    var inner = function (ops) { return ops.length === 2 && ops[0].k === '+'; }; // มีวงเล็บ
    function story(k) {
        var b = bag[k];
        if (!b || !b.length) {
            b = bag[k] = C.stories[k].slice();
            b.sort(function () { return Math.random() - .5; });
        }
        return Object.assign({ sign: k }, b.pop());
    }
    function make(L, seen) {
        for (var t = 0; t < 20000; t++) {
            var x = rnd(2, L.x), n = rnd(2, L.n), m = rnd(2, L.t || 2), k = L.kind === 'one' ? any(L.signs.split('')) : '';
            var ops = L.kind === 'two' ? [{ k: '×', n: m }, { k: '+', n: n }] : L.kind === 'br' ? [{ k: '+', n: n }, { k: '×', n: m }] : [{ k: k, n: k === '×' || k === '÷' ? m : n }];
            if (k === '−' && x <= n || k === '÷' && (x % m || x === m))
                continue;
            var c = total(x, ops), key = text(ops, c);
            if (c > L.max || seen.indexOf(key) >= 0)
                continue;
            if (k && L.signs.length > 1 && seen.length && seen[seen.length - 1].indexOf(" ".concat(k, " ")) > 0 && Math.random() < .7)
                continue; // สลับเครื่องหมายกันไป
            return { x: x, ops: ops, c: c, key: key, st: story(k || (L.kind === 'br' ? '()' : '×')) };
        }
        throw new Error('สุ่มโจทย์ไม่ได้');
    }
    var EX = {
        'x + 4 = 7': ['+', 3, '+', 4], 'x − 3 = 4': ['−', 7, '−', 3], 'x × 3 = 12': ['×', 4, '×', 3], 'x ÷ 3 = 4': ['÷', 12, '÷', 3], '2x + 3 = 11': ['×', 4, '×', 2, '+', 3], '2(x + 3) = 14': ['()', 4, '+', 3, '×', 2]
    };
    function sample(t) {
        var e = EX[t], ops = [{ k: e[2], n: e[3] }];
        if (e[4])
            ops.push({ k: e[4], n: e[5] });
        return { st: Object.assign({ sign: e[0] }, C.stories[e[0]][0]), x: e[1], ops: ops, c: total(e[1], ops) };
    }
    var fill = function (t, v) { return t.replace(/\{([kncx])\}/g, function (_, a) { return a === 'x' ? '<i class="em-x">x</i>' : v[a]; }); };
    function tale(q) {
        var a = q.first[0], b = q.first[1], br = q.st.sign === '()', md = a.k === '×' || a.k === '÷';
        var v = br ? { k: b.n, n: a.n } : { k: md ? a.n : 0, n: b ? b.n : a.n };
        v.c = q.c0;
        return fill(b && !br ? q.st.t2 : q.st.t, v).split('|').map(function (p) { return "<span class=\"em-nw\">".concat(p.trim(), "</span>"); }).join(' ');
    }
    function moved(st, c, o) {
        if (o.k === '+' || o.k === '−')
            return st.mv ? fill(st.mv, { n: o.n }) : "เอา".concat(st.out || 'ของข้างนอก', "ออก ").concat(o.n, " อีกฝั่งก็ต้องเอาออก ").concat(o.n);
        return o.k === '×' ? "แบ่ง ".concat(c, " ").concat(st.u, " ").concat(st.put || 'ใส่', " ").concat(o.n, " ").concat(st.b, "เท่า ๆ กัน แล้วดู 1 ").concat(st.b) : "รวม ".concat(o.n, " ").concat(st.b, " ").concat(st.b, "ละ ").concat(c, " ").concat(st.u, " กลับมาด้วยกัน");
    }
    /* ---------- หน้าต่าง ๆ ---------- */
    var btn = function (t, a, cls) { return "<button type=\"button\" class=\"u-btn ".concat(cls || '', "\" ").concat(AT, "=\"").concat(a, "\">").concat(t, "</button>"); };
    var top = function (t, back, sub) { return "<div class=\"em-top\">".concat(btn('กลับ', 'go:' + back), "<h1>").concat(t, "</h1>").concat(sub || '', "</div>"); };
    var say = function (m, t) { return "<div class=\"sv-say em-say sv-".concat(m, "\" role=\"status\">").concat(face(m), "<p>").concat(t.replace(/ ([+−×÷=]) /g, '\u00a0$1\u00a0'), "</p></div>"); };
    var html = function (h, keep) { env.render("<div class=\"sv em\">".concat(h, "</div>"), keep); tune(); };
    var levels = function () { return LV.map(function (l) { return C.levels[l[0]]; }); }, board = function () { return "<h2>Score Board <small>".concat(G.board.note, "</small></h2><div id=\"em-bd\"></div>"); };
    var kit = { env: null, run: 0, go: go, html: html, top: top, say: say, moved: moved, q: $, said: [],
        voice: function (l, now) { kit.said = [].concat(l); if (now)
            window.GameSay.tell(env, kit.said);
        else
            window.GameSay.auto(env, kit.said); },
        box: function () { return "<div class=\"sv-au\">".concat(window.GameSay.box('อ่านให้ฟังเอง'), "</div>"); },
        ear: function () { return "<button type=\"button\" class=\"u-hb\" ".concat(AT, "=\"say\" aria-label=\"อ่านให้ฟังอีกครั้ง\">").concat(window.UI.svg('sound'), "</button>"); }
    }; // voice(คำ) = อ่านเองเมื่อเปิดสวิตช์ said = คำล่าสุด ไว้กดฟังซ้ำ box = สวิตช์เสียง ear = ปุ่มฟังอีกครั้ง
    var PAGE = {
        home: function () {
            html("<div class=\"em-home sv-start\"><header><img src=\"assets/games/equation.svg\" alt=\"\" width=\"400\" height=\"280\"><div><h1>".concat(TITLE, "</h1><p class=\"u-mut\">ย้ายตัวเลขข้าม = แล้วเครื่องหมายจะกลับข้าง</p></div></header>\n<button type=\"button\" class=\"em-big em-go1\" ").concat(AT, "=\"go:learn\"><b class=\"em-num\">1</b><span><b>เข้าใจสมการ</b><small>ดูภาพ แล้วลองทำเอง</small></span><svg class=\"em-pic\" viewBox=\"-4 -8 92 86\" aria-hidden=\"true\">").concat(T().BOX.box).concat([[24, 55], [60, 55], [42, 42]].map(function (p) { return "<g transform=\"translate(".concat(p[0], " ").concat(p[1], ")\">").concat(T().thing('coin', 0), "</g>"); }).join(''), "</svg></button>\n<button type=\"button\" class=\"em-big em-go2\" ").concat(AT, "=\"go:level\"><b class=\"em-num\">2</b><span><b>เล่นเกม</b><small>เลือก Level แล้วเล่น</small></span><svg class=\"em-pic\" viewBox=\"0 0 86 86\" aria-hidden=\"true\"><circle cx=\"43\" cy=\"43\" r=\"36\" fill=\"#fff\"/><path d=\"M34 26l28 17l-28 17z\" fill=\"#0d7a43\" stroke=\"#0d7a43\" stroke-width=\"6\" stroke-linejoin=\"round\"/></svg></button></div>"));
        },
        learn: function () { window.EqLesson.learn(kit); },
        order: function () { window.EqLesson.order(kit); },
        how: function () { var l = levels()[S.lv]; window.EqLesson.how(kit, sample(l.ex), l.ex, LV[S.lv][1]); },
        level: function (keep) {
            html("<div class=\"em-home\">".concat(top('เล่นเกม', 'home'), "<div class=\"sv-fld\">เลือก Level<div class=\"sv-three\">").concat(levels().map(function (l, i) { return "<button type=\"button\" class=\"sv-lv\" ".concat(AT, "=\"lv").concat(i, "\" aria-pressed=\"").concat(i === S.lv, "\"><b>").concat(LV[i][1], "</b><span>").concat(l.ex.replace('x', T().X), "</span><small>").concat(env.esc(l.desc), "</small></button>"); }).join(''), "</div></div>\n").concat(kit.box()).concat(btn('เล่นเกม', 'go:play', 'u-p em-tall')).concat(btn('วิธีเล่น', 'go:how'), "<p class=\"u-mut em-c\">รอบละ ").concat(C.round, " ข้อ ผิดได้ ลองใหม่ได้</p>").concat(board(), "</div>"), keep === true);
            env.board(S.lv + 1, $('#em-bd'));
        },
        play: function () { S.i = S.miss = S.sum = 0; S.seen = []; next(); S.iv = setInterval(function () { var t = env.alive() && $('#em-tm'); if (!t)
            return stop(); t.textContent = clock(); }, 250); },
        end: function () {
            var res = S.res, me = kit.run;
            html("<div class=\"em-home sv-end\">".concat(face('yes'), "<h1>").concat(S.miss ? "ครบ ".concat(C.round, " ข้อแล้ว") : 'เก่งมาก ไม่ผิดเลย', "</h1><p>ผิด <b>").concat(S.miss, "</b> ครั้ง ใช้เวลา <b>").concat(window.UI.dur(took()), "</b></p><p id=\"em-res\" class=\"u-mut\" role=\"status\"></p><div class=\"sv-two\">").concat(btn('เลือก Level', 'go:level')).concat(btn('เล่นอีกครั้ง', 'go:play', 'u-p'), "</div>").concat(board(), "</div>"));
            res.then(function (m) { if (me !== kit.run || !env.alive())
                return; var p = $('#em-res'); if (p && m)
                p.textContent = m; env.board(S.lv + 1, $('#em-bd')); });
        }
    };
    ['+', '−', '×', '÷'].forEach(function (k) { PAGE['les' + k] = function () { return window.EqLesson.lesson(kit, k); }; });
    function go(p) { kit.run++; if (window.speechSynthesis)
        speechSynthesis.cancel(); stop(); S.scr = p; kit.said = []; PAGE[p](); }
    function tune() { window.GameSay.bind(app(), function () { kit.voice(S.scr === 'play' ? words() : kit.said); }); }
    var words = function () { return [$('.em-tale p').innerHTML, S.q.msg]; };
    /* ---------- เล่น ---------- */
    var secs = function () { return (S.sum + (S.at ? window.GameBack.now() - S.at : 0)) / 1000; }, clock = function () { return window.UI.clock(secs()); }, took = function () { return Math.max(1, Math.round(S.sum / 1000)); };
    function stop() { clearInterval(S.iv); S.iv = 0; }
    function next() {
        var q = make(levels()[S.lv], S.seen);
        S.seen.push(q.key);
        S.q = { st: q.st, x: q.x, ops: q.ops, first: q.ops, c: q.c, c0: q.c, mv: null, num: '', bad: 0, no: 0, done: null, mood: 'idle', msg: q.ops.length > 1 ? 'เลือกตัวที่ต้องไปก่อน แล้วลากข้าม = ไปอีกฝั่ง' : 'ลากตัวเลขที่อยู่กับ x ข้าม = ไปอีกฝั่ง' };
        S.at = window.GameBack.now();
        html("<div class=\"em-play\"><div class=\"sv-hud\"><span class=\"u-pl\">ข้อ <b>".concat(S.i + 1, "/").concat(C.round, "</b></span><span class=\"u-pl\" role=\"timer\">เวลา <b id=\"em-tm\">").concat(clock(), "</b></span><span class=\"u-pl\">ผิด <b id=\"em-ms\">").concat(S.miss, "</b></span>").concat(btn('เลือก Level', 'go:level'), "</div>\n<div class=\"em-tale\"><button type=\"button\" class=\"u-hb\" ").concat(AT, "=\"say\" aria-label=\"อ่านให้ฟัง\">").concat(window.UI.svg('sound'), "</button><p>").concat(tale(S.q), "</p></div>\n<div class=\"em-pc\"><svg id=\"em-sc\" class=\"em-pic em-sc\" viewBox=\"0 0 ").concat(T().W, " ").concat(T().H, "\" role=\"img\" aria-label=\"ภาพประกอบเรื่อง\"></svg></div><div class=\"em-eb\"><div class=\"em-eq\" id=\"em-eq\"></div><div class=\"em-eq em-an\" id=\"em-an\"></div></div><div id=\"em-om\"></div><div id=\"em-pd\"></div><div id=\"em-ft\"></div></div>"));
        pic = new (T().Scene)($('#em-sc'));
        draw(true);
        kit.voice(words());
    }
    function draw(still) {
        var q = S.q, bar = $('#em-eq'), an = $('#em-an'), off = q.mv ? '' : ' disabled', f = document.activeElement, was = f && f.getAttribute && f.getAttribute(AT);
        pic.draw(T().layout(q), still);
        bar.innerHTML = T().eqv(q.ops, q.c, q.mv, { tile: !q.mv, slot: !q.mv && !q.done });
        bar.classList.toggle('em-win', !!q.done);
        if (!q.mv && !q.done)
            drag(bar);
        $('#em-om').innerHTML = say(q.mood, q.msg);
        $('#em-ms').textContent = S.miss;
        $('.em-play').classList.toggle('em-fin', !!q.done);
        T().answer(an, bar, q.ops, q.mv, q.num, q.no ? 'em-no' : '');
        $('#em-pd').innerHTML = q.done ? '' : "<div class=\"sv-pad\">".concat([1, 2, 3, 4, 5, 'x', 6, 7, 8, 9, 0].map(function (n) { return "<button type=\"button\" ".concat(AT, "=\"k").concat(n, "\"").concat(off).concat(n === 'x' ? ' class="sv-x" aria-label="ลบ"' : '', ">").concat(n === 'x' ? '⌫' : n, "</button>"); }).join(''), "</div>");
        $('#em-ft').innerHTML = window.GameSay.foot("<button type=\"button\" class=\"u-btn u-p em-tall\" ".concat(AT, "=\"").concat(q.done ? 'next' : 'ok', "\"").concat(q.done || q.num && !q.no ? '' : ' disabled', ">").concat(!q.done ? 'ตรวจคำตอบ' : S.i + 1 < C.round ? 'ข้อถัดไป' : 'ดูผล', "</button>"));
        tune();
        var b = was && $("[".concat(AT, "=\"").concat(was, "\"]"));
        if (b && !b.disabled)
            b.focus({ preventScroll: true });
    }
    function drag(bar) {
        [].forEach.call(bar.querySelectorAll('.em-tl'), function (t) {
            var i = Number(t.getAttribute('data-i')), op = S.q.ops[i];
            var f = null, x0 = 0, y0 = 0, far = 0;
            var over = function () { var a = f.el.getBoundingClientRect(), b = bar.querySelector('.em-is').getBoundingClientRect(); return a.left + a.width / 2 > b.left + b.width / 2; };
            t.onpointerdown = function (e) { if (e.button || f)
                return; e.preventDefault(); try {
                t.setPointerCapture(e.pointerId);
            }
            catch (x) { /* */ } f = T().clone(bar, t, op); t.classList.add('em-off'); bar.classList.add('em-drag'); x0 = e.clientX; y0 = e.clientY; far = 0; };
            t.onpointermove = function (e) { if (!f)
                return; var dx = e.clientX - x0, dy = e.clientY - y0; far = Math.max(far, Math.abs(dx) + Math.abs(dy)); f.el.style.transform = "translate(".concat(dx, "px,").concat(dy, "px)"); f.flip(over()); bar.classList.toggle('em-over', over()); };
            var end = function (ok) {
                if (!f)
                    return;
                var yes = ok && over();
                f.el.remove();
                f = null;
                t.classList.remove('em-off');
                bar.classList.remove('em-drag', 'em-over');
                if (yes)
                    drop(i);
                else if (ok && far < 10) {
                    S.q.mood = 'idle';
                    S.q.msg = 'จับค้างไว้ แล้วลากข้าม = ไปอีกฝั่งนะ';
                    $('#em-om').innerHTML = say('idle', S.q.msg);
                    kit.voice(S.q.msg);
                }
            };
            t.onpointerup = function () { return end(true); };
            t.onpointercancel = function () { return end(false); };
            t.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                drop(i);
            } }; // แป้นพิมพ์ย้ายได้เลย
        });
    }
    function drop(i) {
        var q = S.q, o = q.ops[i];
        if (q.mv || q.done)
            return;
        if (i !== q.ops.length - 1) {
            S.miss++;
            q.mood = 'hint';
            q.msg = inner(q.ops) ? 'ตัวที่อยู่นอกวงเล็บต้องไปก่อนนะ' : 'ย้าย + − ไปก่อนนะ แล้วค่อยย้าย × ÷';
            draw();
            kit.voice(q.msg);
            $("#em-eq [data-i=\"".concat(i, "\"]")).classList.add('em-no');
            return;
        }
        q.ops = q.ops.slice(0, -1);
        q.mv = { k: INV[o.k], n: o.n };
        q.num = '';
        q.bad = q.no = 0;
        q.mood = 'idle';
        q.msg = moved(q.st, q.c, o);
        draw();
        kit.voice(["ย้าย ".concat(o.k, " ").concat(o.n, " เป็น ").concat(q.mv.k, " ").concat(o.n), q.msg, "".concat(q.c, " ").concat(q.mv.k, " ").concat(o.n, " ได้เท่าไร")]);
    }
    function type(d) {
        var q = S.q;
        if (!q.mv)
            return;
        if (q.no) {
            q.num = '';
            q.no = 0;
        }
        q.num = (d === 'x' ? q.num.slice(0, -1) : (q.num === '0' ? '' : q.num) + d).slice(0, 3);
        var o = $('#em-an output');
        o.textContent = q.num || '?';
        o.className = '';
        $('#em-ft button').disabled = !q.num;
    }
    function check() {
        var q = S.q;
        if (!q || !q.mv || q.no || !q.num)
            return;
        var k = q.mv.k, n = q.mv.n, v = calc(q.c, k, n), t = "".concat(q.c, " ").concat(k, " ").concat(n);
        if (Number(q.num) !== v) {
            S.miss++;
            q.bad++;
            q.no = 1;
            q.mood = 'hint';
            q.msg = q.bad > 1 ? "".concat(t, " = ").concat(v, " กด ").concat(v, " ได้เลย") : 'ยังไม่ถูก ' + (k === '÷' ? "".concat(n, " คูณอะไรได้ ").concat(q.c) : k === '×' ? "นับ ".concat(q.c, " รวมกัน ").concat(n, " ครั้ง") : k === '−' ? "มี ".concat(q.c, " เอาออก ").concat(n) : "เริ่มจาก ".concat(q.c, " นับต่อไปอีก ").concat(n));
            draw();
            return kit.voice(q.msg);
        }
        q.mv = null;
        q.c = v;
        q.mood = 'yes';
        if (q.ops.length) {
            q.msg = q.st.sign === '()' ? "ถูกต้อง 1 ถุงมี ".concat(v, " เปิดถุงดู แล้วย้ายตัวต่อไป") : "ถูกต้อง เหลือ ".concat(q.ops[0].n, " ").concat(q.st.b, " รวม ").concat(v, " ").concat(q.st.u, " ย้ายตัวต่อไป");
            draw();
            return kit.voice(q.msg);
        }
        S.sum += window.GameBack.now() - S.at;
        S.at = 0;
        q.done = { n: n };
        q.msg = "".concat(T().X, " = ").concat(v, " ").concat(q.st.end, " ").concat(v, " ").concat(q.st.u, "<br><small>ลองใส่กลับ ").concat(text(q.first).replace(/^(\d+)x/, '$1 × x').replace(/^(\d+)\(/, '$1 × (').replace('x', v), " = ").concat(q.c0, " ถูกต้อง</small>");
        if (S.i + 1 === C.round)
            S.res = env.best(S.lv + 1, 5 + S.miss, took()); // บันทึกทันที ไม่ต้องรอกดดูผล
        window.UI.calm();
        draw();
        kit.voice(q.msg);
        window.UI.reach($('#em-ft button'));
    }
    function act(a) {
        if (a.indexOf('go:') === 0)
            return go(a.slice(3));
        if (a === 'ok')
            return check();
        if (a === 'say')
            return kit.voice(S.scr === 'play' ? words() : kit.said, true);
        if (a === 'next') {
            window.UI.calm();
            if (S.i + 1 === C.round)
                return go('end');
            S.i++;
            return next();
        }
        if (a === 'try') {
            var t = $('#em-try');
            t.classList.remove('em-hi');
            t.getBoundingClientRect();
            t.classList.add('em-hi');
            t.scrollIntoView({ behavior: 'smooth', block: 'start' });
            kit.voice($('#em-try .u-mut').innerHTML);
            return $('#em-tk').focus({ preventScroll: true });
        }
        if (a.indexOf('lv') === 0) {
            S.lv = KEEP.lv = Number(a.slice(2));
            PAGE.level(true);
            return $("[".concat(AT, "=\"").concat(a, "\"]")).focus({ preventScroll: true });
        }
        if (a.charAt(0) === 'k')
            type(a.slice(1));
    }
    document.addEventListener('click', function (e) {
        if (!env || !env.alive() || !e.target.closest)
            return;
        var b = e.target.closest("[".concat(AT, "]"));
        if (b && !b.disabled)
            act(b.getAttribute(AT));
    });
    document.addEventListener('keydown', function (e) {
        if (!env || !env.alive() || S.scr !== 'play' || !S.q.mv || e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName) && e.target.type !== 'checkbox')
            return;
        if (/^\d$/.test(e.key))
            type(e.key);
        else if (e.key === 'Backspace') {
            e.preventDefault();
            type('x');
        }
        else if (e.key === 'Enter' && !(e.target.closest && e.target.closest('a,[data-em^="go:"],[data-em="say"]'))) {
            e.preventDefault();
            check();
        }
    });
    function G(_, e) {
        if (!env)
            window.addEventListener('resize', function () { if (env.alive() && S.scr === 'play' && S.q.mv)
                T().answer($('#em-an'), $('#em-eq'), S.q.ops, S.q.mv, S.q.num, S.q.no ? 'em-no' : ''); });
        stop();
        env = kit.env = e;
        C = e.cfg;
        bag = {};
        S = { lv: KEEP.lv, i: 0, miss: 0, sum: 0, at: 0, iv: 0 };
        go('home');
    }
    var miss = function (v) { return v <= 5 ? 'ไม่ผิดเลย' : "ผิด ".concat(v - 5, " ครั้ง"); };
    G.ui = true;
    G.board = { note: 'ใครผิดน้อยกว่าอยู่อันดับสูงกว่า ถ้าเท่ากันดูเวลา', sizes: LV.map(function (l, i) { return [i + 1, TITLE, l[1]]; }), cell: function (r) { return "<td class=\"u-r\"><b>".concat(miss(r.v), "</b></td><td class=\"u-r\">").concat(window.UI.clock(r.t), "</td>"); }, say: function (r) { return "".concat(miss(r.v), " ใช้เวลา ").concat(window.UI.dur(r.t)); } };
    // check-site.js: ลองสุ่มทุกระดับ และดูว่าเรื่องครบ
    G.check = function (c) {
        var bad = [], K = window.EqToys, was = C;
        if (c.round !== 5)
            return ['round ต้องเป็น 5 (คะแนนเดิมนับจากรอบละ 5 ข้อ)'];
        Object.keys({ '+': 1, '−': 1, '×': 1, '÷': 1, '()': 1 }).forEach(function (k) {
            var l = (c.stories || {})[k] || [];
            if (!l.length)
                bad.push("stories ".concat(k, ": ไม่มีเรื่อง"));
            l.forEach(function (s) {
                ['id', 'box', 'it', 'u', 'end', 't'].concat(k === '×' ? ['b', 't2'] : k === '÷' ? ['b', 'get'] : k === '()' ? ['b', 'mv'] : ['mv', 'cap']).forEach(function (f) { if (!s[f])
                    bad.push("stories ".concat(k, " ").concat(s.id, ": ไม่มี ").concat(f)); });
                if (K && !(K.BOX[s.box] && K.thing(s.it, 0) && (!s.get || K.GET[s.get])))
                    bad.push("stories ".concat(k, " ").concat(s.id, ": ไม่มีภาพ"));
            });
        });
        if (!bad.length)
            LV.forEach(function (l) {
                var L = (c.levels || {})[l[0]] || {}, seen = [];
                try {
                    if (!L.desc || !EX[L.ex])
                        throw new Error('ต้องมี desc และ ex ที่มีใน EX');
                    if (['one', 'two', 'br'].indexOf(L.kind) < 0 || L.kind === 'one' && !/^[+−×÷]+$/.test(L.signs || ''))
                        throw new Error('kind หรือ signs ไม่ถูก');
                    C = c;
                    bag = {};
                    for (var i = 0; i < 12; i++) {
                        var q = make(L, i % 5 ? seen : []);
                        seen.push(q.key);
                        q.first = q.ops;
                        q.c0 = q.c;
                        if (total(q.x, q.ops) !== q.c || q.c % 1 || q.c < 1 || /[{}]/.test(tale(q)))
                            throw new Error('โจทย์ผิด ' + q.key);
                    }
                }
                catch (x) {
                    bad.push("".concat(l[0], ": ").concat(x.message));
                }
            });
        C = was;
        return bad;
    };
    (window.Games = window.Games || {}).equation = G;
})();
