/* ย้ายข้างสมการ: หน้าเข้าใจสมการ 1.1 ถึง 1.5 และหน้าวิธีเล่น (ภาพมาจาก eqtoys.js ตัวเกมอยู่ใน equation.js)
   ทุกขั้นรอให้เด็กกดต่อไปเอง K = ของกลางจาก equation.js: env, go(หน้า), html(โค้ด), q(ตัวเลือก), say(หน้า, คำ), run (เปลี่ยนเมื่อออกจากหน้า)
   เสียง: K.voice(คำ) อ่านเองทุกขั้นที่กด ปิดได้ที่สวิตช์ K.box() ฟังซ้ำที่ปุ่ม K.ear() */
(function () {
    'use strict';
    var T = window.EqToys, W = T.W, H = T.H, X = T.X, INV = T.INV, BOX = T.BOX, thing = T.thing, spots = T.spots, Scene = T.Scene, eqv = T.eqv, THREE = [0, 1, 2];
    var LIST = [['+', '1.1', 'บวก', 'x + 4 = 7'], ['−', '1.2', 'ลบ', 'x − 3 = 4'], ['×', '1.3', 'คูณ', 'x × 3 = 12'], ['÷', '1.4', 'หาร', 'x ÷ 3 = 4']];
    var calc = function (a, k, n) { return k === '+' ? a + n : k === '−' ? a - n : k === '×' ? a * n : a / n; }, plain = function (ops) { return T.side(ops).replace('x', X); }, md = function (k) { return k === '×' || k === '÷'; };
    var pic = function (id, name, h, cls) { return "<svg id=\"".concat(id, "\" class=\"em-pic em-sc").concat(cls || '', "\" viewBox=\"0 0 ").concat(W, " ").concat(h || H, "\" role=\"img\" aria-label=\"").concat(name, "\"></svg>"); };
    var btn = function (t, attr, cls) { return "<button type=\"button\" class=\"u-btn ".concat(cls || '', "\" ").concat(attr, ">").concat(t, "</button>"); }, eqLine = function (t, end) { return "<div class=\"em-eq".concat(end ? ' em-end' : '', "\">").concat(t, "</div>"); };
    var K, $;
    function learn(k) {
        use(k);
        K.html("<div class=\"em-home\">".concat(K.top('เข้าใจสมการ', 'home'), "<div class=\"em-list\">").concat(LIST.map(function (l) { return "<button type=\"button\" class=\"em-it\" data-em=\"go:les".concat(l[0], "\"><i class=\"em-sg ").concat(md(l[0]) ? 'em-k2' : 'em-k1', "\">").concat(l[0], "</i><span><b>").concat(l[1], " ").concat(l[2], "</b><small>").concat(l[3].replace('x', X), "</small></span></button>"); }).join(''), "<button type=\"button\" class=\"em-it em-w\" data-em=\"go:order\"><i class=\"em-sg em-k3\">?</i><span><b>1.5 ย้ายตัวไหนก่อน</b><small>เมื่อมีตัวเลขให้ย้าย 2 ตัว</small></span></button></div></div>"));
    }
    function use(k) { K = k; $ = K.q; }
    // ---------- 1.1 ถึง 1.4 ----------
    function lesson(kit, k) {
        use(kit);
        var i = LIST.map(function (l) { return l[0]; }).indexOf(k), l = LIST[i], nx = LIST[i + 1];
        K.html("<div class=\"em-les\">".concat(K.top(l[1] + ' ' + l[2], 'learn', K.ear()), "\n<section class=\"em-cd\"><h2>ดูภาพ</h2>").concat(pic('em-sc', 'ภาพเคลื่อนไหวของ ' + l[3]), "<div class=\"em-eq\" id=\"em-eq\"></div><p class=\"em-cap\" id=\"em-cp\" role=\"status\"></p><div class=\"em-row2\" id=\"em-nav\"></div></section>\n<section class=\"em-cd\" id=\"em-try\"></section>\n<div class=\"em-row2 em-foot\">").concat(btn('เลือกบทอื่น', 'data-em="go:learn"')).concat(btn('บทต่อไป ' + (nx ? nx[2] : '1.5'), "data-em=\"go:".concat(nx ? 'les' + nx[0] : 'order', "\"")), "</div>").concat(K.box(), "</div>"));
        watch(k);
        TRY[k]($('#em-try'));
    }
    // ภาพทีละขั้น: [สถานะของภาพ, สมการที่แสดง, คำอธิบาย] · 'fly' = ชิ้นที่ลอยข้ามก่อนไปขั้นถัดไป
    var FILM = {
        '+': function (o) { return [[{ pre: 1, ops: o }, 'none', 'ในกล่องมีเหรียญอยู่ 7 เหรียญ'], [{ ops: o }, 'eq', "หยิบออก 4 เหรียญ ที่เหลือในกล่องคือ ".concat(X)], ['fly', '+ 4 ข้าม = ไปอีกฝั่ง กลายเป็น − 4'], [{ ops: [], mv: { k: '−', n: 4 } }, 'mv', 'เอาออก 4 จากทั้งสองฝั่งเท่ากัน'], [{ ops: [], done: { n: 4 } }, 'end', "เหลือ 3 เหรียญ ดังนั้น ".concat(X, " = 3")]]; },
        '−': function (o) { return [[{ pre: 1, ops: o }, 'none', "กล่องนี้มีเหรียญ ".concat(X, " เหรียญ ยังไม่รู้ว่ากี่เหรียญ")], [{ ops: o }, 'eq', 'หยิบออก 3 เหรียญ ในกล่องเหลือ 4 เหรียญ'], ['fly', '− 3 ข้าม = ไปอีกฝั่ง กลายเป็น + 3'], [{ ops: [], mv: { k: '+', n: 3 } }, 'mv', 'เอา 3 เหรียญที่หยิบออก ใส่กลับกล่อง'], [{ ops: [], done: { n: 3 } }, 'end', "ได้ 7 เหรียญ ดังนั้น ".concat(X, " = 7")]]; },
        '×': function (o) { return [[{ ops: o }, 'eq', "กล่อง 3 ใบ ใบละ ".concat(X, " เหรียญเท่ากัน รวมเป็น 12 เหรียญ")], ['fly', '× 3 ข้าม = ไปอีกฝั่ง กลายเป็น ÷ 3'], [{ ops: [], mv: { k: '÷', n: 3 } }, 'mv', 'แบ่ง 12 เหรียญ ใส่ 3 กล่องเท่า ๆ กัน แล้วดูกล่องเดียว'], [{ ops: [], done: { n: 3 } }, 'end', "กล่องละ 4 เหรียญ ดังนั้น ".concat(X, " = 4")]]; },
        '÷': function (o) { return [[{ pre: 1, ops: [] }, 'none', "กล่องนี้มีเหรียญ ".concat(X, " เหรียญ ยังไม่รู้ว่ากี่เหรียญ")], [{ ops: o }, 'eq', 'แบ่งเป็น 3 กองเท่า ๆ กัน ได้กองละ 4 เหรียญ'], ['fly', '÷ 3 ข้าม = ไปอีกฝั่ง กลายเป็น × 3'], [{ ops: [], mv: { k: '×', n: 3 } }, 'mv', 'เอา 3 กอง กองละ 4 กลับมารวมกัน'], [{ ops: [], done: { n: 3 } }, 'end', "ได้ 12 เหรียญ ดังนั้น ".concat(X, " = 12")]]; }
    };
    // F = ขั้นทั้งหมด show(ขั้น, ไม่ต้องเคลื่อนไหว, เริ่มใหม่) · f.fly = ตัวที่ลอยข้ามตอนออกจากขั้นนี้ f.ft = คำที่ขึ้นระหว่างลอย
    function steps(F, show, bar, last, intro) { // intro = คำที่อ่านก่อนขั้นแรก
        var me = ++K.run, nav = $('#em-nav'), cp = $('#em-cp');
        var i = 0;
        var at = function (still) {
            var f = F[i], end = i === F.length - 1;
            show(f, still, !i);
            [].forEach.call(bar.querySelectorAll('button'), function (b) { b.disabled = true; });
            cp.innerHTML = f.t;
            nav.innerHTML = btn(end ? 'ดูอีกครั้ง' : 'ย้อนกลับ', i ? '' : 'disabled') + (end ? last : btn("ต่อไป (".concat(i + 1, "/").concat(F.length, ")"), '', 'u-p'));
            var back = nav.firstChild, next = nav.lastChild;
            back.onclick = function () { i = end ? 0 : i - 1; at(!!i); K.voice(F[i].t); };
            if (!end)
                next.onclick = function () {
                    back.disabled = next.disabled = true;
                    if (f.fly)
                        cp.innerHTML = f.ft;
                    var t = F[i + 1].t; // อ่านคำตอนลอยข้ามต่อด้วยคำของขั้นถัดไปทีเดียว เสียงจะได้ไม่ขาดกลางทาง
                    K.voice(f.fly ? [f.ft, t.indexOf(f.ft) ? t : t.slice(f.ft.length)] : t);
                    (f.fly ? T.fly(bar, f.fi || 0, f.fly, f.hand, 2800) : Promise.resolve()).then(function () { if (me !== K.run || !K.env.alive())
                        return; i++; at(); nav.lastChild.focus({ preventScroll: true }); });
                };
        };
        K.voice((intro || []).concat(F[0].t));
        at();
    }
    function watch(k) {
        var x = { '+': 3, '−': 7, '×': 4, '÷': 12 }[k], n = k === '+' ? 4 : 3, o = [{ k: k, n: n }], c = calc(x, k, n), v = calc(c, INV[k], n), st = T.LES[k], bar = $('#em-eq'), F = [];
        var ft = '', sc;
        FILM[k](o).forEach(function (s) {
            if (s[0] === 'fly') {
                var p = F[F.length - 1];
                p.fly = o[0];
                ft = p.ft = s[1];
                return;
            }
            F.push({ s: s[0], e: s[1], t: (ft ? ft + '<br>' : '') + s[2] });
            ft = '';
        });
        steps(F, function (f, still, fresh) {
            if (fresh) {
                $('#em-sc').innerHTML = '';
                sc = new Scene($('#em-sc'), 1);
            }
            sc.draw(T.layout(Object.assign({ st: st, x: x, c: c }, f.s)), still);
            bar.innerHTML = f.e === 'none' ? '&nbsp;' : f.e === 'eq' ? eqv(o, c, null, { tile: 1 }) : f.e === 'mv' ? eqv([], c, { k: INV[k], n: n }) : eqv([], v);
            bar.classList.toggle('em-win', f.e === 'end');
        }, bar, btn('ลองทำเอง', 'data-em="try"', 'u-p'));
    }
    // ---------- ลองทำเอง: + − หยิบเหรียญออกทีละเหรียญ · × แจกทีละเหรียญ · ÷ เทกลับทีละกอง ----------
    function tryIt(box, tip, h, name, more, act, draw) {
        var k = 0;
        box.innerHTML = "<h2>ลองทำเอง</h2><p class=\"u-mut\">".concat(tip, "</p>").concat(pic('em-ts', name, h, ' em-hit'), "<div class=\"em-eqs\"></div>").concat(more, "<div class=\"em-row2\">").concat(btn('เริ่มใหม่', '')).concat(btn(act, 'id="em-tk"', 'u-p'), "</div>");
        var svg = $('#em-ts'), sc = new Scene(svg), go = $('#em-tk');
        var full = false;
        var show = function (still) { var r = draw(k, sc, still); box.querySelector('.em-eqs').innerHTML = r[0]; full = go.disabled = r[1]; }, add = function (d) { if (d > 0 ? full : !k)
            return; k += d; show(); tell(); }, old = [], tell = function () { var l = [].map.call(box.querySelectorAll('.em-eqs .em-eq'), function (e) { return e.textContent; }); K.voice(l.filter(function (t) { return old.indexOf(t) < 0; })); old = l; }; // พูดเฉพาะบรรทัดที่เปลี่ยน
        go.onclick = function () { return add(1); };
        go.previousSibling.onclick = function () { k = 0; old = []; show(); K.voice(tip); };
        svg.onclick = function (e) { var b = svg.getBoundingClientRect(); add(more && e.clientX > b.left + b.width * .54 ? -1 : 1); }; // + − แตะด้านขวา = ใส่คืน
        show(true);
    }
    var coins = function (E, n, f) { for (var i = 0; i < n; i++) {
        var r = f(i);
        E.push({ id: 'c' + i, z: 1, x: r[0].x, y: r[0].y, s: r[0].s, h: thing(r[1] || 'coin', i), d: r[2] || 0 });
    } return E; };
    function takeOut(box, minus) {
        var N = 7;
        tryIt(box, 'แตะเหรียญในกล่องเพื่อหยิบออก แตะข้างนอกเพื่อใส่คืน', 158, 'กล่องเหรียญ', "<p class=\"em-lb\">".concat(X, " คือ ").concat(minus ? 'จำนวนเหรียญในกล่อง' : 'จำนวนเหรียญที่เหลือในกล่อง', "</p>"), 'หยิบออก 1 เหรียญ', function (out, sc, still) {
            var a = spots(N - out, [32, 54, 124, 84], 34, 4), b = spots(out, [204, 26, 144, 102], 34, 4);
            sc.draw(coins([{ id: 'b', x: 10, y: 6, s: 2, h: BOX.box }, { id: 'm', x: 196, y: 18, h: '<rect width="160" height="118" rx="14" class="em-mat"/>' }], N, function (i) { return i < N - out ? [a[i]] : [b[N - 1 - i], 'coin2']; }), still);
            return [minus ? eqLine("".concat(X, " − ").concat(out, " = ").concat(N - out)) : eqLine("".concat(X, " + ").concat(out, " = ").concat(N)) + eqLine("".concat(X, " = ").concat(N, " − ").concat(out)) + eqLine("".concat(X, " = ").concat(N - out), 1), out === N];
        });
    }
    var TRY = {
        '+': function (box) { return takeOut(box, 0); }, '−': function (box) { return takeOut(box, 1); },
        '×': function (box) { return tryIt(box, 'แตะกองเหรียญ แจกทีละเหรียญจนครบ 12', 168, 'เหรียญ 12 เหรียญ กับกล่อง 3 ใบ', '', 'แจก 1 เหรียญ', function (k, sc, still) {
            var src = spots(12, [20, 2, 320, 52], 26, 12);
            sc.draw(coins(THREE.map(function (j) { return ({ id: 'b' + j, x: 12 + j * 118, y: 62, s: 1.2, h: BOX.box }); }), 12, function (i) { return [i < k ? spots(4, [23 + i % 3 * 118, 89, 79, 53], 25, 2)[Math.floor(i / 3)] : src[i]]; }), still);
            return [eqLine("".concat(X, " × 3 = 12")) + eqLine("".concat(X, " = 12 ÷ 3")) + eqLine(k === 12 ? "".concat(X, " = 4") : "แจกแล้ว ".concat(k, " เหรียญ").concat(k && k % 3 === 0 ? " กล่องละ ".concat(k / 3) : ''), 1), k === 12];
        }); },
        '÷': function (box) { return tryIt(box, 'แตะเพื่อเทกลับลงกล่องทีละกอง', 160, 'เหรียญ 3 กอง กองละ 4 กับกล่องใหญ่', '', 'เทกลับ 1 กอง', function (k, sc, still) {
            var big = spots(12, [24, 53, 119, 80], 28, 4);
            sc.draw(coins([{ id: 'b', x: 4, y: 8, s: 1.9, h: BOX.box }].concat(THREE.map(function (j) { return ({ id: 't' + j, x: 212, y: 8 + j * 50, s: 1.15, h: T.GET.tray[0], o: j < k ? .35 : 1 }); })), 12, function (i) { var j = Math.floor(i / 4); return j < k ? [big[i], '', i % 4 * 60] : [spots(4, [224.6, 15 + j * 50, 80, 32], 24, 4)[i % 4]]; }), still);
            return [eqLine("".concat(X, " ÷ 3 = 4")) + eqLine("".concat(X, " = 4 × 3")) + eqLine(k === 3 ? "".concat(X, " = 12") : k ? "ในกล่องมี ".concat(k * 4, " เหรียญ") : 'ในกล่องยังไม่มีเหรียญ', 1), k === 3];
        }); }
    };
    // ---------- 1.5 ย้ายตัวไหนก่อน ----------
    var SOCK = 'opacity:0;transform:translate(-70px,-30px) rotate(-14deg)', SHOE = 'opacity:0;transform:translate(70px,-20px) rotate(12deg)';
    var FOOT = "<path d=\"M74 4h42v86q0 14 14 19l34 13q16 6 16 22v6H74z\" fill=\"#ffd9b3\" stroke=\"#b27a4b\" stroke-width=\"2.500\"/><g class=\"em-wr\" style=\"".concat(SOCK, "\"><path d=\"M72 44h46v46q0 14 14 19l33 13q15 6 15 22v6H72z\" fill=\"#fff\" stroke=\"#2c5fa8\" stroke-width=\"2.500\"/><path d=\"M72 44h46v12H72zM72 66h46v8H72z\" fill=\"#4f8ff0\"/></g><g class=\"em-wr\" style=\"").concat(SHOE, "\"><path d=\"M66 100q26 10 54 0q8 10 22 15l28 11q18 7 18 22v4H66z\" fill=\"#e2566a\" stroke=\"#8e2233\" stroke-width=\"2.500\"/><path d=\"M64 148h126v9q0 5 -5 5H69q-5 0 -5 -5z\" fill=\"#fff\" stroke=\"#8e2233\" stroke-width=\"2.500\"/><path d=\"M122 108l-8 9M136 116l-7 9M150 122l-6 9\" stroke=\"#fff\" stroke-width=\"4\" stroke-linecap=\"round\"/></g>");
    var ORD = [
        { ops: [{ k: '×', n: 2 }, { k: '+', n: 3 }], c: 11, first: 'คิดเลขต้องคูณ 2 ก่อน แล้วค่อยบวก 3', no: 'ถอดรองเท้าก่อนนะ + 3 ทำทีหลัง ต้องไปก่อน', rule: 'ไม่มีวงเล็บ: + − ไปก่อน แล้วค่อย × ÷' },
        { ops: [{ k: '+', n: 3 }, { k: '×', n: 2 }], c: 14, first: 'คิดเลขต้องทำในวงเล็บก่อน แล้วค่อยคูณ 2', no: 'ถอดรองเท้าก่อนนะ ตัวที่อยู่นอกวงเล็บไปก่อน', rule: 'มีวงเล็บ: ตัวนอกวงเล็บไปก่อน แล้วค่อยตัวข้างใน' }
    ];
    function order(kit) {
        use(kit);
        var me = K.run, msg = function (m, t, head) { $('#em-om').innerHTML = K.say(m, t); K.voice([head, t]); };
        var page = function (n, body) { return K.html("<div class=\"em-les em-one\">".concat(K.top('1.5 ย้ายตัวไหนก่อน', 'learn', "<span class=\"u-pl\">".concat(n, "/3</span>") + K.ear()), "<section class=\"em-cd\">").concat(body, "</section><button type=\"button\" class=\"u-btn u-p em-tall\" id=\"em-on\" hidden></button>").concat(K.box(), "</div>")); };
        var more = function (t, f) { var b = $('#em-on'); b.hidden = false; b.textContent = t; b.onclick = f; window.UI.reach(b); };
        var shoes = function () {
            page(1, "<h2 id=\"em-oq\">ใส่ถุงเท้าก่อน แล้วใส่รองเท้า</h2><svg class=\"em-pic em-sc em-ft\" viewBox=\"0 0 260 168\" role=\"img\" aria-label=\"เท้าใส่ถุงเท้าและรองเท้า\">".concat(FOOT, "</svg><div id=\"em-om\"></div><div class=\"em-row2\" id=\"em-off\" hidden>").concat(btn('ถอดถุงเท้า', '', 'em-tall')).concat(btn('ถอดรองเท้า', '', 'em-tall'), "</div>"));
            var g = K.env && document.querySelectorAll('#app .em-wr'), show = function (a, b) { g[0].style.cssText = a ? '' : SOCK; g[1].style.cssText = b ? '' : SHOE; };
            msg('idle', 'กดปุ่มใส่ทีละอย่าง ดูว่าอะไรก่อน อะไรหลัง', 'ใส่ถุงเท้าก่อน แล้วใส่รองเท้า');
            more('ใส่ถุงเท้า', function () { show(1, 0); msg('idle', 'ใส่ถุงเท้าก่อน'); more('ใส่รองเท้า', function () { show(1, 1); msg('idle', 'แล้วใส่รองเท้าทีหลัง'); more('ต่อไป', ask); }); });
            var ask = function () {
                var row = $('#em-off'), sock = row.firstChild, shoe = row.lastChild;
                $('#em-on').hidden = true;
                row.hidden = false;
                $('#em-oq').textContent = 'ตอนถอด ต้องถอดอะไรก่อน';
                msg('idle', 'แตะเลือกได้เลย', 'ตอนถอด ต้องถอดอะไรก่อน');
                shoe.onclick = function () { shoe.disabled = true; show(1, 0); msg('yes', 'ถูกต้อง ตัวที่ใส่ทีหลัง ถอดก่อน'); };
                sock.onclick = function () {
                    if (!shoe.disabled)
                        return msg('hint', 'ถอดรองเท้าก่อนนะ');
                    sock.disabled = true;
                    show(0, 0);
                    msg('yes', 'สมการก็เหมือนกัน ตัวที่ทำทีหลัง ย้ายไปก่อน');
                    more('ลองกับสมการ', function () { return eq(0); });
                };
            };
        };
        var eq = function (n) {
            var d = ORD[n], log = [];
            var ops = d.ops, c = d.c, busy = false;
            page(n + 2, '<h2>แตะตัวที่ต้องย้ายไปก่อน</h2><div class="em-eq em-xl" id="em-eq"></div><div class="em-log" id="em-lg"></div><div id="em-om"></div>');
            msg('idle', d.first + ' ตอนย้ายให้ย้อนกลับ', plain(ops) + ' = ' + c + '<br>แตะตัวที่ต้องย้ายไปก่อน');
            var bar = $('#em-eq'), draw = function () {
                bar.innerHTML = eqv(ops, c, null, { tile: 1 });
                bar.classList.toggle('em-win', !ops.length);
                $('#em-lg').innerHTML = log.map(function (l) { return "<div>".concat(l, "</div>"); }).join('');
                [].forEach.call(bar.querySelectorAll('.em-tl'), function (t) { t.onclick = function () { return tap(Number(t.getAttribute('data-i')), t); }; });
            };
            var tap = function (i, t) {
                if (busy)
                    return;
                if (i !== ops.length - 1) {
                    t.classList.remove('em-no');
                    t.getBoundingClientRect();
                    t.classList.add('em-no');
                    return msg('hint', d.no);
                }
                var o = ops[i];
                busy = true;
                T.fly(bar, i, o).then(function () {
                    if (me !== K.run || !K.env.alive())
                        return;
                    busy = false;
                    ops = ops.slice(0, -1);
                    log.push("".concat(plain(ops), " = ").concat(c, " ").concat(INV[o.k], " ").concat(o.n));
                    c = calc(c, INV[o.k], o.n);
                    draw();
                    if (ops.length)
                        return msg('yes', "ถูกต้อง เหลือ ".concat(plain(ops), " = ").concat(c, " แตะตัวต่อไป"));
                    msg('yes', "".concat(X, " = ").concat(c, " <b>").concat(d.rule, "</b>"));
                    more(n ? 'ไปเล่นเกม' : 'ข้อต่อไป มีวงเล็บ', function () { return n ? K.go('level') : eq(1); });
                });
            };
            draw();
        };
        shoes();
    }
    // ---------- วิธีเล่น: ตัวอย่างตาม Level ที่เลือก q = โจทย์ตัวอย่าง text = สมการ lv = ชื่อ Level ----------
    function how(kit, q, text, lv) {
        use(kit);
        K.html("<div class=\"em-play em-how\">".concat(K.top('วิธีเล่น', 'level', "<span class=\"u-pl\">".concat(lv, "</span>") + K.ear()), "<ol class=\"em-stp\"><li>ลากตัวเลขข้าม = ไปอีกฝั่ง</li><li>เครื่องหมายกลับข้าง ภาพเปลี่ยนตาม</li><li>พิมพ์คำตอบ แล้วกดตรวจคำตอบ</li></ol><div class=\"em-pc\">").concat(pic('em-sc', 'ตัวอย่าง ' + text), "</div><div class=\"em-eb\"><div class=\"em-eq\" id=\"em-eq\"></div><div class=\"em-eq em-an\" id=\"em-an\"></div></div><p class=\"em-cap\" id=\"em-cp\" role=\"status\"></p><div class=\"em-row2\" id=\"em-nav\"></div>").concat(K.box(), "</div>"));
        var bar = $('#em-eq'), an = $('#em-an'), li = document.querySelectorAll('#app .em-stp li'), F = [], st = { st: q.st, x: q.x };
        var ops = q.ops, c = q.c, sc;
        while (ops.length) { // แต่ละขั้น: ภาพบนจอกับคำอธิบาย
            var o = ops[ops.length - 1], rest = ops.slice(0, -1), mv = { k: INV[o.k], n: o.n }, v = calc(c, mv.k, mv.n), a = Object.assign({ ops: rest, c: c, mv: mv }, st);
            F.push({ on: 0, q: Object.assign({ ops: ops, c: c }, st), fly: o, fi: ops.length - 1, hand: 1, ft: "ลาก ".concat(o.k, " ").concat(o.n, " ข้าม = ไปอีกฝั่ง"), t: (ops.length > 1 ? (ops[0].k === '+' ? 'มีวงเล็บ ตัวนอกวงเล็บไปก่อน<br>' : '+ − ไปก่อน แล้วค่อย × ÷<br>') : '') + "กดต่อไป ดูการลาก ".concat(o.k, " ").concat(o.n, " ข้าม =") });
            F.push({ on: 1, q: a, t: K.moved(q.st, c, o) });
            F.push({ on: 2, q: a, num: v, t: "".concat(c, " ").concat(mv.k, " ").concat(mv.n, " = <b class=\"em-key\">").concat(v, "</b><br>พิมพ์ ").concat(v, " แล้วกดตรวจคำตอบ") });
            ops = rest;
            c = v;
            if (!ops.length)
                F.push({ on: -1, q: Object.assign({ ops: ops, c: c, done: { n: o.n } }, st), t: "ได้ ".concat(X, " = ").concat(v, " ข้อนี้เสร็จแล้ว") });
        }
        steps(F, function (f, still, fresh) {
            if (fresh) {
                $('#em-sc').innerHTML = '';
                sc = new Scene($('#em-sc'), 1);
            }
            var p = f.q;
            sc.draw(T.layout(p), still);
            bar.innerHTML = eqv(p.ops, p.c, p.mv, f.fly ? { tile: 1, slot: 1 } : {});
            $('.em-eb').classList.toggle('em-win', !!p.done);
            bar.classList.toggle('em-win', !!p.done);
            T.answer(an, bar, p.ops, p.mv, f.num, f.num ? 'em-ok' : '');
            [].forEach.call(li, function (l, j) { l.classList.toggle('em-on', j === f.on); });
        }, bar, btn('เล่นเกม', 'data-em="go:play"', 'u-p'), [].map.call(li, function (l) { return l.textContent; }));
    }
    window.EqLesson = { learn: learn, lesson: lesson, order: order, how: how };
})();
