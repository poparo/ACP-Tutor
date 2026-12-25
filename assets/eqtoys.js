/* ย้ายข้างสมการ: ภาพ ฉากเคลื่อนไหว และการเขียนสมการ ใช้ร่วมกันระหว่างบทเรียน วิธีเล่น (eqlesson.js) กับตัวเกม (equation.js)
   เพิ่มของหรือที่ใส่ของใหม่: วาดเพิ่มใน THING กับ BOX แล้วอ้างชื่อใน data/games/equation.json (stories: it, box) */
(function () {
    'use strict';
    // ---------- ของชิ้นเล็ก 22 x 22 จุดกลางอยู่ที่ 0 0 ----------
    var PC = ['#4f8ff0', '#f2645a', '#35b37e', '#f5a623', '#8e63d8'];
    var bar = function (i, w, tip) { var c = PC[i % 5]; return "<g transform=\"rotate(20)\"><rect x=\"".concat(-w / 2, "\" y=\"-7\" width=\"").concat(w, "\" height=\"17\" rx=\"1.200\" fill=\"").concat(c, "\" stroke=\"#0003\"/><path d=\"M").concat(-w / 2, " -7L0 -13L").concat(w / 2, " -7z\" fill=\"").concat(tip || c, "\" stroke=\"#0003\" stroke-width=\".6\"/>").concat(tip ? "<path d=\"M-1.100 -11h2.200L0 -13z\" fill=\"#333\"/><rect x=\"".concat(-w / 2, "\" y=\"7\" width=\"").concat(w, "\" height=\"3\" fill=\"#ff9fb0\"/>") : "<path d=\"M".concat(-w / 2, " -3h").concat(w, "M").concat(-w / 2, " 6h").concat(w, "\" stroke=\"#fff8\" stroke-width=\"1.500\"/>"), "</g>"); };
    var THING = {
        coin: function () { return '<circle r="10.500" fill="#ffc93c" stroke="#b97f00" stroke-width="1.400"/><circle r="7.300" fill="none" stroke="#e09f12" stroke-width="1.200"/><path d="M-2.500 -4v8M-2.500 -4h3.500q2.500 2 0 4h-3.500h4q3 2 0 4h-4M-.5 -5.500v11" fill="none" stroke="#9a6700" stroke-width="1.500" stroke-linecap="round" stroke-linejoin="round"/>'; },
        coin2: function () { return '<circle r="10.500" fill="#ff9142" stroke="#a94b0b" stroke-width="1.400"/><circle r="7.300" fill="none" stroke="#d9651a" stroke-width="1.200"/><path d="M-2.500 -4v8M-2.500 -4h3.500q2.500 2 0 4h-3.500h4q3 2 0 4h-4M-.5 -5.500v11" fill="none" stroke="#7d3202" stroke-width="1.500" stroke-linecap="round" stroke-linejoin="round"/>'; },
        pencil: function (i) { return bar(i, 6, '#f6d7a8'); }, crayon: function (i) { return bar(i, 8); },
        marble: function (i) { return "<circle r=\"9.500\" fill=\"".concat(PC[i % 5], "\" stroke=\"#0004\"/><path d=\"M-6 3q6 3 11 -4q-1 8 -8 8z\" fill=\"#fff\" fill-opacity=\".55\"/><circle cx=\"-3.500\" cy=\"-4\" r=\"2.200\" fill=\"#fff\" fill-opacity=\".85\"/>"); },
        candy: function (i) { return "<path d=\"M-6 0L-11 -5V5zM6 0L11 -5V5z\" fill=\"".concat(PC[(i + 1) % 5], "\" stroke=\"#0003\" stroke-width=\".8\"/><circle r=\"6.800\" fill=\"").concat(PC[(i + 1) % 5], "\" stroke=\"#0004\"/><path d=\"M-4 -4q3 4 1 9M1 -6q3 5 1 11\" fill=\"none\" stroke=\"#fff\" stroke-opacity=\".8\" stroke-width=\"1.800\"/>"); },
        egg: function () { return '<path d="M0 -11C5.500 -11 8.500 -2 8.500 2.500A8.500 8 0 0 1 -8.500 2.500C-8.500 -2 -5.500 -11 0 -11z" fill="#ffe3c2" stroke="#a8713f" stroke-width="1.300"/><path d="M-4 -3q1 -4 3.500 -5" fill="none" stroke="#fff" stroke-width="1.800" stroke-linecap="round"/>'; },
        car: function (i) { return "<path d=\"M-10.500 4V0q0 -2 3 -2l2.500 -5h8l3 5q4.500 0 4.500 3v3z\" fill=\"".concat(PC[i % 5], "\" stroke=\"#0005\"/><path d=\"M-3.500 -5h2.500v3h-4zM.5 -5h2l1.600 3h-3.600z\" fill=\"#e9f5ff\"/><circle cx=\"-5.500\" cy=\"4.500\" r=\"3\" fill=\"#333\"/><circle cx=\"5.500\" cy=\"4.500\" r=\"3\" fill=\"#333\"/><circle cx=\"-5.500\" cy=\"4.500\" r=\"1\" fill=\"#ddd\"/><circle cx=\"5.500\" cy=\"4.500\" r=\"1\" fill=\"#ddd\"/>"); },
        person: function (i) { return "<path d=\"M-8 10.500q0 -9 8 -9t8 9z\" fill=\"".concat(PC[i % 5], "\" stroke=\"#0004\"/><circle cy=\"-4.500\" r=\"6\" fill=\"#ffd9b3\" stroke=\"#0004\"/><path d=\"M-6 -5q0 -6.500 6 -6.500t6 6.500q-4 -3 -12 0z\" fill=\"").concat(i % 2 ? '#3b2320' : '#6b3e1f', "\"/><circle cx=\"-2\" cy=\"-4\" r=\".9\" fill=\"#222\"/><circle cx=\"2\" cy=\"-4\" r=\".9\" fill=\"#222\"/><path d=\"M-1.800 -1.700q1.800 1.500 3.600 0\" fill=\"none\" stroke=\"#a33\" stroke-linecap=\"round\"/>"); },
        cookie: function () { return '<circle r="10" fill="#d9964e" stroke="#8d5420" stroke-width="1.300"/><g fill="#5b2f12"><circle cx="-4" cy="-3" r="1.900"/><circle cx="3.500" cy="-4.500" r="1.600"/><circle cx="4.500" cy="3" r="1.900"/><circle cx="-2" cy="4.500" r="1.700"/><circle r="1.200"/></g>'; },
        orange: function () { return '<circle cy="1" r="9.500" fill="#ff9d2e" stroke="#c0640a" stroke-width="1.200"/><path d="M0 -8q3 -5 8 -3q-2 5 -8 3z" fill="#3fa34d"/><circle cx="-3.500" cy="-2.500" r="2" fill="#fff" fill-opacity=".6"/>'; },
        sticker: function (i) { return "<path d=\"M0 -10.500l3.200 6.700 7.300 1 -5.300 5.100 1.300 7.300L0 6.100l-6.500 3.500 1.300 -7.300L-10.500 -2.800l7.300 -1z\" fill=\"".concat(PC[(i + 3) % 5], "\" stroke=\"#fff\" stroke-width=\"2.600\" stroke-linejoin=\"round\"/><path d=\"M0 -10.500l3.200 6.700 7.300 1 -5.300 5.100 1.300 7.300L0 6.100l-6.500 3.500 1.300 -7.300L-10.500 -2.800l7.300 -1z\" fill=\"").concat(PC[(i + 3) % 5], "\" stroke=\"#0003\" stroke-width=\".7\" stroke-linejoin=\"round\"/>"); }
    };
    var thing = function (t, i) { return THING[t](i); };
    // ---------- ที่ใส่ของ 84 x 76 ทุกแบบมีช่องมองทะลุตำแหน่งเดียวกัน (9 22 66 46) ----------
    var win = function (c) { return "<rect x=\"9\" y=\"22\" width=\"66\" height=\"46\" rx=\"7\" fill=\"#fffaf0\" stroke=\"".concat(c, "\" stroke-width=\"2\"/>"); };
    var BOX = {
        box: '<rect x="3" y="15" width="78" height="58" rx="8" fill="#a98bf0" stroke="#5a3bb0" stroke-width="2"/><rect x="0" y="6" width="84" height="13" rx="5" fill="#c3adf7" stroke="#5a3bb0" stroke-width="2"/><path d="M42 6q-14 -9 -15 -2t15 2q14 -9 15 -2t-15 2z" fill="#ff7fa8" stroke="#a3305a" stroke-width="1.500"/>' + win('#5a3bb0'),
        purse: '<path d="M8 16h68q10 28 4 52q-1 6 -8 6H12q-7 0 -8 -6Q-2 44 8 16z" fill="#e2566a" stroke="#8e2233" stroke-width="2"/><rect x="7" y="9" width="70" height="9" rx="4.500" fill="#ffd45e" stroke="#a87400" stroke-width="1.800"/><circle cx="38" cy="6" r="5" fill="#ffd45e" stroke="#a87400" stroke-width="1.800"/><circle cx="46" cy="6" r="5" fill="#ffd45e" stroke="#a87400" stroke-width="1.800"/>' + win('#8e2233'),
        case: '<rect x="1" y="8" width="82" height="66" rx="16" fill="#3fa7c9" stroke="#17607a" stroke-width="2"/><path d="M10 15h60" stroke="#d9f3fb" stroke-width="3.500" stroke-dasharray="3 2"/><rect x="68" y="11" width="6" height="11" rx="3" fill="#ffd45e" stroke="#a87400" stroke-width="1.200"/>' + win('#17607a'),
        sack: '<path d="M20 14Q-4 40 6 68q2 6 9 6h54q7 0 9 -6Q88 40 64 14z" fill="#6fbf73" stroke="#2c6b34" stroke-width="2"/><path d="M18 2q6 5 6 11h36q0 -6 6 -11q-8 3 -12 0t-12 1t-12 -1t-12 0z" fill="#8fd493" stroke="#2c6b34" stroke-width="2" stroke-linejoin="round"/><path d="M20 14h44" stroke="#f3e2a0" stroke-width="4" stroke-linecap="round"/>' + win('#2c6b34'),
        sweet: '<path d="M4 5l5 5 6 -5 6 5 6 -5 6 5 6 -5 6 5 6 -5 6 5 6 -5 6 5 5 -5 5 5v58l-5 5 -5 -5 -6 5 -6 -5 -6 5 -6 -5 -6 5 -6 -5 -6 5 -6 -5 -6 5 -6 -5 -5 5z" fill="#ff8fb5" stroke="#a3305a" stroke-width="2" stroke-linejoin="round"/><path d="M6 16h72" stroke="#ffd1e0" stroke-width="2.500"/>' + win('#a3305a'),
        fridge: '<rect x="3" y="1" width="78" height="73" rx="8" fill="#d7e6ee" stroke="#4d6b7c" stroke-width="2"/><path d="M3 18h78" stroke="#4d6b7c" stroke-width="2"/><rect x="66" y="6" width="9" height="4" rx="2" fill="#4d6b7c"/><path d="M12 9h20" stroke="#fff" stroke-width="4" stroke-linecap="round"/>' + win('#4d6b7c'),
        toybox: '<rect x="3" y="18" width="78" height="56" rx="5" fill="#f3b04c" stroke="#8f5a0c" stroke-width="2"/><path d="M2 18q2 -14 14 -14h52q12 0 14 14z" fill="#f7c877" stroke="#8f5a0c" stroke-width="2"/><path d="M42 5.500l1.800 3.700 4 .5 -3 2.800 .8 4 -3.600 -2 -3.600 2 .8 -4 -3 -2.800 4 -.5z" fill="#e2566a"/>' + win('#8f5a0c'),
        eggbox: '<path d="M6 4h72l5 16H1z" fill="#a9c4a4" stroke="#4d6a48" stroke-width="2" stroke-linejoin="round"/><path d="M1 20h82l-4 50q0 4 -5 4H10q-5 0 -5 -4z" fill="#8fb08a" stroke="#4d6a48" stroke-width="2"/><path d="M14 12h56" stroke="#c9dcc5" stroke-width="3" stroke-linecap="round"/>' + win('#4d6a48'),
        crayons: '<path d="M4 16L13 2h58l9 14z" fill="#ffe07a" stroke="#8f6a00" stroke-width="2" stroke-linejoin="round"/><rect x="3" y="16" width="78" height="58" rx="4" fill="#ffcb2e" stroke="#8f6a00" stroke-width="2"/><path d="M24 9h36" stroke="#3b9b5f" stroke-width="4.500" stroke-linecap="round"/>' + win('#8f6a00'),
        van: '<path d="M2 66V20Q2 8 14 8h46q8 0 12 8l9 20q2 4 2 8v22z" fill="#5a9bf0" stroke="#1f4e92" stroke-width="2"/><path d="M10 14h50" stroke="#a9ccfa" stroke-width="3" stroke-linecap="round"/>' + win('#1f4e92') + '<circle cx="20" cy="70" r="7.500" fill="#333" stroke="#111"/><circle cx="20" cy="70" r="3" fill="#ddd"/><circle cx="64" cy="70" r="7.500" fill="#333" stroke="#111"/><circle cx="64" cy="70" r="3" fill="#ddd"/>',
        cookies: '<path d="M6 12h72l3 58q0 4 -4 4H7q-4 0 -4 -4z" fill="#c99a63" stroke="#75491c" stroke-width="2"/><path d="M6 3l6 4 6 -4 6 4 6 -4 6 4 6 -4 6 4 6 -4 6 4 6 -4 6 4 6 -4v11H6z" fill="#e0b985" stroke="#75491c" stroke-width="2" stroke-linejoin="round"/>' + win('#75491c'),
        crate: '<rect x="2" y="10" width="80" height="64" rx="4" fill="#d9a05b" stroke="#7d4c14" stroke-width="2"/><path d="M2 20h80" stroke="#7d4c14" stroke-width="1.500"/><path d="M30 15h24" stroke="#7d4c14" stroke-width="4" stroke-linecap="round"/><path d="M3 45h78" stroke="#7d4c14" stroke-width="1.500"/>' + win('#7d4c14'),
        pack: '<rect x="3" y="4" width="78" height="70" rx="6" fill="#7ed0c0" stroke="#1f6f60" stroke-width="2"/><circle cx="42" cy="12" r="4" fill="#fff" stroke="#1f6f60" stroke-width="1.500"/><path d="M12 12h16M56 12h16" stroke="#d6f3ed" stroke-width="3" stroke-linecap="round"/>' + win('#1f6f60'),
        gift: '<path d="M28 14V6q0 -7 7 -7h14q7 0 7 7v8" fill="none" stroke="#a3305a" stroke-width="3"/><path d="M4 12h76l3 58q0 4 -4 4H5q-4 0 -4 -4z" fill="#ff9dbd" stroke="#a3305a" stroke-width="2"/><path d="M12 17h60" stroke="#ffe0ea" stroke-width="3" stroke-linecap="round"/>' + win('#a3305a')
    };
    // ---------- ที่รับของตอนแบ่ง 92 x 42 [ภาพ, ช่องวางของ] ----------
    var GET = {
        tray: ['<rect x="1" y="1" width="90" height="38" rx="8" fill="#c3adf7" stroke="#5a3bb0" stroke-width="2"/><rect x="7" y="5" width="78" height="30" rx="5" fill="#fffaf0"/>', [11, 6, 70, 28]],
        plate: ['<ellipse cx="46" cy="21" rx="45" ry="20" fill="#e8f1fb" stroke="#5b83b3" stroke-width="2"/><ellipse cx="46" cy="20" rx="37" ry="14.500" fill="#fff" stroke="#b9cde6" stroke-width="1.500"/>', [12, 6, 68, 28]],
        basket: ['<path d="M2 6h88l-8 32q-1 3 -5 3H15q-4 0 -5 -3z" fill="#c98b45" stroke="#74470f" stroke-width="2"/><path d="M12 9h68l-5 24H17z" fill="#fff3dd"/><path d="M12 37h68" stroke="#e3b577" stroke-width="2.500" stroke-dasharray="5 4"/>', [16, 6, 60, 27]],
        friend: ['<rect x="27" y="2" width="64" height="37" rx="7" fill="#fff" stroke="#4d8f83" stroke-width="2"/><circle cx="14" cy="17" r="11.500" fill="#ffd9b3" stroke="#0004"/><path d="M2.500 16q0 -12 11.500 -12t11.500 12q-7 -6 -23 0z" fill="#6b3e1f"/><circle cx="10" cy="18" r="1.300" fill="#222"/><circle cx="18" cy="18" r="1.300" fill="#222"/><path d="M10.500 22.500q3.500 3 7 0" fill="none" stroke="#a33" stroke-width="1.400" stroke-linecap="round"/><path d="M3 39q1 -9 11 -9t11 9z" fill="#4f8ff0" stroke="#0004"/>', [31, 6, 56, 29]]
    };
    var PLACE = {
        hand: '<path d="M-34 6Q-38 -4 -28 -4Q-10 2 12 0Q20 -14 27 -10Q31 -6 26 4Q34 -2 37 4Q36 10 26 15Q10 22 -12 20Q-30 18 -34 6z" fill="#ffd9b3" stroke="#b27a4b" stroke-width="2" stroke-linejoin="round"/>',
        table: '<rect x="-38" y="0" width="76" height="8" rx="3" fill="#c98b45" stroke="#74470f" stroke-width="1.500"/><path d="M-30 8v12M30 8v12" stroke="#74470f" stroke-width="5" stroke-linecap="round"/>',
        floor: '<ellipse cy="8" rx="39" ry="9" fill="#b9cbb0" stroke="#6b8560" stroke-width="1.500"/>',
        mat: '<ellipse cy="8" rx="39" ry="7" fill="#0001"/>'
    };
    // ---------- ฉาก: ทุกชิ้นมีชื่อ (id) เมื่อวาดสถานะใหม่ ชิ้นชื่อเดิมจะเลื่อนไปที่ใหม่เอง ----------
    function el() { return document.createElementNS('http://www.w3.org/2000/svg', 'g'); }
    var at = function (e) { return "translate(".concat(e.x, "px,").concat(e.y, "px) scale(").concat(e.s == null ? 1 : e.s, ")"); }, op = function (e) { return e.o == null ? 1 : e.o; };
    var put = function (g, e) { g.style.transform = at(e); g.style.opacity = op(e); };
    var ext = function (a, b, c) { return Object.assign({}, a, b, c); };
    function Scene(svg, film) { this.film = film && !!svg.animate; this.g = [0, 1, 2].map(function () { return svg.appendChild(el()); }); this.m = {}; } // film = บทเรียนกับวิธีเล่น เคลื่อนไหวเรียงลำดับ
    Scene.prototype.draw = function (list, still) {
        var _this = this;
        if (this.film)
            return this.play(list, still);
        var seen = {}, m = this.m;
        list.forEach(function (e) {
            seen[e.id] = 1;
            var r = m[e.id];
            if (!r || r.dead) {
                if (r)
                    r.g.remove();
                var g = el();
                g.setAttribute('class', 'em-el');
                g.innerHTML = e.h;
                _this.g[e.z || 0].appendChild(g);
                r = m[e.id] = { g: g, h: e.h };
                if (!still) {
                    g.style.transition = 'none';
                    put(g, ext(e, e.from, { o: e.from ? 1 : 0 }));
                    g.getBoundingClientRect();
                    g.style.transition = '';
                }
            }
            if (r.h !== e.h) {
                r.g.innerHTML = e.h;
                r.h = e.h;
            }
            r.g.style.transitionDelay = still ? '0s' : (e.d || 0) + 'ms';
            r.e = e;
            put(r.g, e);
        });
        Object.keys(m).forEach(function (id) {
            var r = m[id];
            if (seen[id] || r.dead)
                return;
            r.dead = 1;
            r.g.style.transitionDelay = '0s';
            put(r.g, ext(r.e, { y: r.e.y - (r.e.up || 0), o: 0 }));
            setTimeout(function () { if (r.dead) {
                r.g.remove();
                if (m[id] === r)
                    delete m[id];
            } }, 700);
        });
    };
    // บทเรียนกับวิธีเล่น: เหรียญที่เอาออกจางทีละเหรียญก่อน แล้วของลอยข้ามไป แล้วของใหม่ค่อยเข้ามา
    Scene.prototype.play = function (list, still) {
        var _this = this;
        var m = this.m, ids = {}, takes = {}, gone = {}, num = function (id) { return id.match(/\d+/g).reduce(function (a, n) { return a * 100 + +n; }, 0); };
        var isCoin = function (e) { return e.z === 1 && /^[a-jln-z]*[lrkeq]?\d/.test(e.id) && !/^mist/.test(e.id); }, top = function (l) { return Math.max.apply(Math, [0].concat(l)); };
        list.forEach(function (e) { ids[e.id] = 1; if (e.takes)
            takes[e.takes] = 1; });
        var drop = function (id, r) { r.g.remove(); if (m[id] === r)
            delete m[id]; };
        Object.keys(m).forEach(function (id) {
            var r = m[id];
            if (r.an)
                r.an.cancel();
            if (still || r.dead) {
                if (r.dead || !ids[id])
                    drop(id, r);
                return;
            }
            if (ids[id])
                return;
            if (takes[id])
                return drop(id, r);
            var k = isCoin(r.e) && id[0] !== 'e' ? id[0] : '_';
            (gone[k] = gone[k] || []).push([id, r]);
        });
        var big = top(Object.keys(gone).map(function (k) { return k === '_' ? 0 : gone[k].length; })), gap = Math.min(420, 1900 / (big || 1)), T1 = big ? (big - 1) * gap + 900 : 0;
        Object.keys(gone).forEach(function (k) { return gone[k].sort(function (p, q) { return k === '_' ? 0 : num(q[0]) - num(p[0]); }).forEach(function (p, i) {
            var id = p[0], r = p[1], coin = k !== '_';
            r.dead = 1;
            r.an = r.g.animate([{ transform: at(r.e), opacity: op(r.e) }, { transform: at(r.e), opacity: 0 }], { duration: coin ? 1200 : 500, delay: coin ? i * gap : /^cp/.test(id) ? 0 : T1, easing: 'ease-in', fill: 'both' });
            r.an.onfinish = function () { return drop(id, r); };
        }); });
        var hops = list.filter(function (e) { return e.hop && (e.from || m[e.id] && m[e.id].e.x !== e.x); }).length, out = list.some(function (e) { return e.hop === 2; }), hg = Math.min(out ? 420 : 260, 2400 / (hops || 1)), T2 = T1 + (hops ? (hops - 1) * hg + (out ? 1250 : 800) : 0);
        var c1 = top(list.filter(function (e) { return /^gh/.test(e.id); }).map(function (e) { return num(e.id); })); // วงเส้นประขึ้นตอนเหรียญของมันจาง
        var h = 0, n = 0;
        list.forEach(function (e) {
            var r = m[e.id];
            var old = r && r.e;
            if (!r) {
                var g = el();
                g.setAttribute('class', 'em-el em-mo');
                g.innerHTML = e.h;
                _this.g[e.z || 0].appendChild(g);
                r = m[e.id] = { g: g, h: e.h };
            }
            var text = r.h !== e.h;
            if (text) {
                r.g.innerHTML = e.h;
                r.h = e.h;
            }
            r.e = e;
            put(r.g, e);
            if (still)
                return;
            var a = old || e.from && ext(e, e.from), base = e.after ? T2 : T1, end = { transform: at(e), opacity: op(e) }, sc = function (v) { return v.s == null ? 1 : v.s; };
            if (a && (a.x !== e.x || a.y !== e.y || sc(a) !== sc(e))) {
                var K_1 = [{ transform: at(a), opacity: old || e.takes || e.hop ? op(a) : 0 }], s = Math.max(sc(a), sc(e));
                if (!old && !e.takes && !e.hop)
                    K_1.push({ transform: at(a), opacity: 1, offset: .15 });
                if (e.hop === 2)
                    K_1.push({ transform: at({ x: a.x, y: 20, s: Math.max(sc(a), .9) }), opacity: 1, offset: .42 }, { transform: at({ x: e.x, y: 22, s: s * 1.1 }), opacity: 1, offset: .72 }); // ลอยขึ้นออกจากกล่องก่อน แล้วค่อยข้ามไป
                if (e.hop === 1)
                    K_1.push({ transform: at({ x: (a.x + e.x) / 2, y: Math.max(14, Math.min(a.y, e.y) - 30), s: s * 1.12 }), opacity: 1, offset: .5 });
                K_1.push(end);
                r.an = r.g.animate(K_1, { duration: e.hop === 2 ? 1500 : e.hop ? 850 : 1000, delay: e.hop ? T1 + h++ * hg : base + (e.takes ? e.d * 2 : 0), easing: 'ease-in-out', fill: 'backwards' });
            }
            else if (!old) {
                var coin = isCoin(e), low = function (y) { return at(ext(e, { y: e.y + y })); };
                r.an = r.g.animate(coin ? [{ transform: low(-26), opacity: 0 }, { transform: low(2), opacity: 1, offset: .75 }, end] : [{ transform: at(e), opacity: 0 }, end], { duration: 520, delay: (/^gh/.test(e.id) ? (c1 - num(e.id)) * gap + 650 : base) + (coin ? 200 + n++ * 90 : 0), easing: 'ease-out', fill: 'backwards' });
            }
            else if (text && e.z === 2)
                r.an = r.g.animate([{ transform: at(ext(e, { s: sc(e) * .7 })) }, { transform: at(ext(e, { s: sc(e) * 1.15 })), offset: .6 }, end], { duration: 450 });
        });
    };
    var W = 360, H = 172, BIG = 24;
    function spots(n, _a, cap, cols) {
        var x = _a[0], y = _a[1], w = _a[2], h = _a[3];
        var best = 0, c = cols || 1;
        if (!cols)
            for (var k = 1; k <= Math.min(n, 5 + (n > 10 ? 5 : 0)); k++) {
                var s_1 = Math.min(w / k, h / Math.ceil(n / k), cap);
                if (s_1 > best + .01 || s_1 > best - .01 && k <= 5) {
                    best = s_1;
                    c = k;
                }
            }
        if (n === 4 && c === 3 && !cols)
            c = w > h * 2 ? 4 : 2;
        var rows = Math.ceil(n / c), s = Math.min(w / c, h / rows, cap), x0 = x + (w - s * Math.min(c, n)) / 2, y0 = y + (h - s * rows) / 2;
        return Array.from({ length: n }, function (_, i) { return ({ x: x0 + s * (i % c + .5), y: y0 + s * (Math.floor(i / c) + .5), s: s / 25 }); });
    }
    var badge = function (t, c) { return "<rect x=\"-22\" y=\"-13\" width=\"44\" height=\"26\" rx=\"13\" fill=\"".concat(c || '#1d5bbf', "\" stroke=\"#fff\" stroke-width=\"2\"/><text class=\"em-bd\" y=\"6\">").concat(t, "</text>"); };
    function heap(it, t, c) { return [[-14, 4], [14, 4], [0, -6], [-7, 12], [8, 12]].map(function (_a, i) {
        var x = _a[0], y = _a[1];
        return "<g transform=\"translate(".concat(x, " ").concat(y - 6, ")\">").concat(thing(it, i), "</g>");
    }).join('') + "<g transform=\"translate(0 20)\">".concat(badge(t, c), "</g>"); }
    var cap = function (id, t, x, y, c) { return ({ id: id, z: 2, x: x, y: y, h: "<text class=\"em-cp ".concat(c || '', "\">").concat(t, "</text>") }); };
    var arrow = function (d, p) { return "<path class=\"em-ar\" d=\"".concat(d, "\"/><path class=\"em-ah\" d=\"").concat(p, "\"/>"); };
    // ที่ใส่ของ k ใบ วางตรงไหน (จุดกลาง cx, cy) คืน [x, y, ขนาด]
    function places(k, cx, cy, wide) {
        if (k === 1)
            return [[cx, cy, 1.25]];
        if (k === 2)
            return [[cx - 40, cy, .88], [cx + 40, cy, .88]];
        if (k === 3)
            return wide ? [-1, 0, 1].map(function (i) { return [cx + i * 54, cy, .6]; }) : [[cx - 37, cy - 36, .8], [cx + 37, cy - 36, .8], [cx, cy + 36, .8]];
        if (k === 4)
            return wide ? [-1.5, -.5, .5, 1.5].map(function (i) { return [cx + i * 41, cy, .46]; }) : [[cx - 37, cy - 36, .8], [cx + 37, cy - 36, .8], [cx - 37, cy + 36, .8], [cx + 37, cy + 36, .8]];
        return Array.from({ length: k }, function (_, i) { return [cx + (i % 3 - 1) * 53, cy + (Math.floor(i / 3) - (Math.ceil(k / 3) - 1) / 2) * (k > 6 ? 48 : 56), k > 6 ? .55 : .6]; });
    }
    /* s = { st เรื่อง, x, ops ตัวที่ยังอยู่ข้าง x (ในไปนอก), c ผลอีกข้าง, mv ตัวที่เพิ่งย้าย (c ยังเป็นค่าเดิม), done ได้คำตอบแล้ว, pre ภาพก่อนเริ่มเรื่อง } */
    function layout(s) {
        var E = parts(s), st = s.st, mv = s.mv, pre = s.pre, done = s.done, top = s.ops[s.ops.length - 1], k = mv ? mv.k : '';
        if (pre || done)
            return E;
        for (var _i = 0, E_1 = E; _i < E_1.length; _i++) {
            var e = E_1[_i];
            if (/^l\d/.test(e.id) && st.two || k === '÷' && /^r\d/.test(e.id) || /^e\d/.test(e.id))
                e.hop = /^e/.test(e.id) ? 3 : !mv && e.id[0] === 'l' ? 2 : 1;
            if (!mv && top && top.k !== '×' && /^(cr|r\d|rH|cpr|eq$|p0)/.test(e.id))
                e.after = 1;
        }
        return E;
    }
    function parts(s) {
        var E = [], st = s.st, x = s.x, ops = s.ops, c = s.c, mv = s.mv, LX = 86, RX = 274, CY = 84;
        var cont = function (id, type, _a, o) {
            var cx = _a[0], cy = _a[1], k = _a[2];
            if (o === void 0) { o = {}; }
            E.push({ id: id, z: 0, x: cx - 42 * k, y: cy - 38 * k, s: k, h: BOX[type], from: o.from, d: o.d });
            return [cx - 33 * k, cy - 16 * k, 66 * k, 46 * k];
        };
        var tag = function (id, _a, v) {
            var cx = _a[0], cy = _a[1], k = _a[2];
            return E.push({ id: id, z: 2, x: cx, y: cy + 38 * k + (k > .7 ? 7 : 9), s: v ? 1 : k > .7 ? 1 : .8, h: v ? "<rect x=\"-30\" y=\"-13\" width=\"60\" height=\"26\" rx=\"13\" class=\"em-tg em-ok\"/><text class=\"em-tx\" y=\"6\"><tspan class=\"em-xx\">x</tspan> = ".concat(v === true ? '?' : v, "</text>") : '<circle r="13" class="em-tg"/><text class="em-xx" y="6">x</text>' });
        };
        var mist = function (id, _a, it) {
            var a = _a[0], b = _a[1], w = _a[2], h = _a[3];
            var u = Math.min(w / 66, h / 46), P = [[14, 28], [24, 18], [30, 31], [38, 20], [46, 30], [52, 19], [20, 34], [42, 35], [33, 14]];
            E.push({ id: id, z: 1, x: a, y: b, s: u, h: "<g transform=\"translate(0 -1)\" opacity=\".3\">".concat(P.map(function (_a, i) {
                    var p = _a[0], q = _a[1];
                    return "<g transform=\"translate(".concat(p, " ").concat(q, ")\">").concat(thing(it, i), "</g>");
                }).join(''), "</g>") });
        };
        var pick = function (it, i) { return typeof it === 'function' ? it(i) : it || st.it; };
        var lay = function (p, n, box, o) {
            if (o === void 0) { o = {}; }
            if (n > BIG) {
                var a = box[0], b = box[1], w = box[2], h = box[3], u = Math.min(1.1, w / 50, h / 48);
                E.push({ id: p + 'H', z: 1, x: a + w / 2, y: b + h / 2 - 5 * u, s: u, h: heap(pick(o.it, 0), o.t == null ? n : o.t, o.col), up: 26, from: o.from });
                return [];
            }
            var P = spots(n, box, o.cap || 26, o.cols);
            P.forEach(function (q, i) { if (o.skip && i >= n - o.skip) {
                E.push({ id: 'gh' + i, z: 0, x: q.x, y: q.y, s: q.s, h: '<circle r="10.500" class="em-gone"/>' });
                return;
            } E.push({ id: p + (o.id ? o.id(i) : i), z: 1, x: q.x, y: q.y, s: q.s, h: thing(pick(o.it, i), i), up: 26, d: o.dl ? o.dl(i) : 0, from: o.from }); });
            return P;
        };
        var out = st.two ? 'coin2' : st.it, top = ops[ops.length - 1];
        var known = s.done ? x : 0;
        // ---- ข้าง x
        var inside = function (id, box) { return known ? lay('k', x, box, { cap: 24 }) : st.see ? lay('k', x, box, { cap: 24 }) : mist('mist' + id, box, st.it); };
        var xt = function () { return known || st.les && true; };
        if (s.pre && top && top.k === '+') {
            var p = [LX, CY, 1.25], w = cont('c0', st.box, p), P = spots(x + top.n, w, 24);
            P.forEach(function (q, i) { return E.push({ id: i < x ? 'k' + i : 'l' + (i - x), z: 1, x: q.x, y: q.y, s: q.s, h: thing(i < x ? st.it : out, i) }); });
            return E;
        }
        if (s.pre && top && top.k === '−') {
            var p = [47, CY, .98];
            cont('cr', st.box, p);
            var w = cont('c0', st.box, p);
            mist('mist0', w, st.it);
            tag('t0', p, true);
            return E;
        }
        if (!ops.length) {
            var p = [LX, CY, 1.3], w = cont('c0', st.box, p);
            inside(0, w);
            if (!s.pre || st.les)
                tag('t0', p, xt());
        }
        else if (ops.length === 1 && top.k === '+' || ops.length === 1 && top.k === '−') {
            if (st.gift) { // ถุงของขวัญใบเดียวที่เปิดอยู่
                var w = cont('bag0', 'gift', [LX, CY, 1.75]), p = [w[0] + w[2] * .29, w[1] + w[3] * .42, .72], b = cont('c0', 'box', p);
                E[E.length - 1].z = 1;
                inside(0, b);
                E[E.length - 1].z = 2;
                tag('t0', p);
                lay('l', top.n, [w[0] + w[2] * .58, w[1] + 6, w[2] * .4, w[3] - 12]);
            }
            else {
                var p = [47, CY, .98], w = cont('c0', st.box, p);
                inside(0, w);
                tag('t0', p, st.les && top.k === '−');
                E.push({ id: 'pl', z: 0, x: 134, y: 114, h: PLACE[st.at] });
                if (top.k === '−')
                    E.push({ id: 'ar', z: 0, x: 0, y: 0, h: arrow('M62 40Q92 12 120 34', 'M109 32L122 37L121 23') });
                lay('l', top.n, [100, top.k === '−' ? 44 : 38, 68, top.k === '−' ? 72 : 80], { it: function () { return out; }, from: top.k === '−' ? { x: 47, y: CY, s: .6 } : null });
                E.push(cap('cpl', "".concat(st.cap, " ").concat(top.n), 134, top.k === '+' && st.at !== 'mat' ? 152 : 140));
            }
        }
        else if (top.k === '×') {
            var P = places(top.n, LX, CY);
            P.forEach(function (p, i) {
                if (st.gift) {
                    var w = cont('bag' + i, 'gift', p), b = [w[0] + w[2] * .29, w[1] + w[3] * .46, p[2] * .4];
                    cont('c' + i, 'box', b);
                    E[E.length - 1].z = 1;
                    E.push({ id: 't' + i, z: 2, x: b[0], y: b[1] + 5 * p[2], s: .6, h: '<circle r="13" class="em-tg"/><text class="em-xx" y="6">x</text>' });
                    lay(i ? 'l' + i + '_' : 'l', ops[0].n, [w[0] + w[2] * .57, w[1] + 1, w[2] * .42, w[3] - 2]);
                }
                else {
                    var w = cont('c' + i, st.box, p);
                    mist('mist' + i, w, st.it);
                    tag('t' + i, p);
                }
            });
        }
        else if (top.k === '÷') {
            var p = [LX, 40, .82], w = cont('c0', st.box, p);
            inside(0, w);
            tag('t0', [p[0] + 58, 8, .8], st.les && true);
            var n = top.n, u = Math.min(.56, 1.7 / n), gap = 92 * u + 3;
            for (var i = 0; i < n; i++) {
                var cx = LX + (i - (n - 1) / 2) * gap;
                E.push({ id: 'd' + i, z: 0, x: cx - 46 * u, y: 122, s: u, h: GET[st.get][0], from: { x: LX - 46 * u, y: 80, s: u } });
                E.push({ id: 'da' + i, z: 0, x: 0, y: 0, h: arrow("M".concat(LX + (i - (n - 1) / 2) * 12, " 86L").concat(cx, " 113"), "M".concat(cx - 5, " 107L").concat(cx, " 116L").concat(cx + 5, " 107")) });
                var g = GET[st.get][1];
                if (c <= BIG)
                    lay('e' + i + '_', c, [cx - 46 * u + g[0] * u, 122 + g[1] * u, g[2] * u, g[3] * u], { from: { x: LX, y: 44, s: .5 } });
            }
            E.push(cap('cpd', "แบ่ง ".concat(n, " ").concat(st.b), LX, 164));
        }
        else { // หลายใบ กับของข้างนอก
            var k_1 = ops[0].n, P = places(k_1, LX, k_1 > 4 ? 46 : 42, k_1 > 2).map(function (p) { return k_1 === 2 ? [p[0], 42, .84] : k_1 > 4 ? [p[0], p[1] < 46 ? 26 : 74, .5] : p; });
            P.forEach(function (p, i) { var w = cont('c' + i, st.box, p); mist('mist' + i, w, st.it); tag('t' + i, p); });
            E.push({ id: 'pl', z: 0, x: LX, y: k_1 > 4 ? 142 : 134, s: 1.3, h: PLACE.mat });
            lay('l', top.n, [LX - 74, k_1 > 4 ? 108 : 96, 148, k_1 > 4 ? 36 : 46], { cols: top.n > 6 ? Math.ceil(top.n / 2) : top.n, cap: 25 });
            E.push(cap('cpl', "".concat(st.cap, " ").concat(top.n), LX, 164));
        }
        // ---- เครื่องหมายเท่ากับ
        if (s.pre)
            return E;
        E.push({ id: 'eq', z: 0, x: 180, y: 94, h: '<text class="em-qq">=</text>' });
        // ---- อีกข้าง
        var all = [196, 26, 156, 116], K = mv ? INV[mv.k] : top ? top.k : 'end', low = function (n) { return n > BIG ? 150 : Math.min(164, CY + Math.min(58, Math.ceil(n / 5) * 15) + 24); };
        if (st.sign === '−') {
            var w = cont('cr', st.box, [RX, CY, 1.25]), n_1 = s.done ? x : c;
            if (mv && n_1 + mv.n > BIG) {
                lay('r', n_1, [w[0], w[1], w[2] * .5, w[3]]);
                lay('l', mv.n, [w[0] + w[2] * .5, w[1], w[2] * .5, w[3]], { it: function () { return out; } });
            }
            else if (mv)
                spots(n_1 + mv.n, w, 24).forEach(function (q, i) { return E.push({ id: i < n_1 ? 'r' + i : 'l' + (i - n_1), z: 1, x: q.x, y: q.y, s: q.s, h: thing(i < n_1 ? st.it : out, i), d: i < n_1 ? 0 : (i - n_1) * 90 }); });
            else if (s.done) {
                if (n_1 > BIG)
                    lay('r', n_1, w);
                else
                    spots(n_1, w, 24).forEach(function (q, i) { return E.push({ id: i < n_1 - s.done.n ? 'r' + i : 'l' + (i - n_1 + s.done.n), z: 1, x: q.x, y: q.y, s: q.s, h: thing(i < n_1 - s.done.n ? st.it : out, i) }); });
            }
            else
                lay('r', n_1, w, { cap: 24, from: st.les ? { x: 47, y: CY, s: .5 } : null });
            E.push(cap('cpr', mv ? "".concat(n_1, " + ").concat(mv.n) : s.done ? '' : "เหลือ ".concat(n_1), RX, 152));
        }
        else if (K === '÷' && !mv) { // แบ่งแล้ว ดูว่าที่เดียวได้เท่าไร
            var g = GET[st.get], u = 1.55, a = RX - 46 * u, b = CY - 21 * u;
            E.push({ id: 'p0', z: 0, x: a, y: b, s: u, h: g[0] });
            lay('r', c, [a + g[1][0] * u, b + g[1][1] * u, g[1][2] * u, g[1][3] * u]);
            E.push(cap('cpr', "".concat(st.b, "ละ ").concat(c), RX, 146));
        }
        else if (mv && K === '÷') { // เอาทุกส่วนกลับมารวมกัน
            var k_2 = mv.n, two = k_2 > 4, rows = two ? Math.ceil(k_2 / 2) : k_2, u = Math.min(two ? .82 : 1.35, 132 / rows / 44), g = GET[st.get];
            var v_1 = Math.min(.56, 1.7 / k_2), was = function (j) { return LX + (j - (k_2 - 1) / 2) * (92 * v_1 + 3); };
            var _loop_1 = function (j) {
                var a = (two ? RX + (j % 2 ? 40 : -40) : RX) - 46 * u, b = 14 + (138 - rows * 44 * u) / 2 + (two ? Math.floor(j / 2) : j) * 44 * u;
                var o = { x: was(j) - 46 * v_1, y: 122, s: v_1 }, P0 = c <= BIG ? spots(c, [o.x + g[1][0] * v_1, 122 + g[1][1] * v_1, g[1][2] * v_1, g[1][3] * v_1], 26) : [];
                E.push({ id: 'p' + j, z: 0, x: a, y: b, s: u, h: g[0], d: j * 160, takes: j ? 'd' + j : '', from: j ? o : null });
                var i0 = E.length;
                lay(c > BIG && j ? 'r' + j + '_' : 'r', c, [a + g[1][0] * u, b + g[1][1] * u, g[1][2] * u, g[1][3] * u], { dl: function () { return j * 160; }, id: function (i) { return j * c + i; } });
                if (j)
                    E.slice(i0).forEach(function (q, i) { if (P0[i]) {
                        q.takes = 'e' + j + '_' + i;
                        q.from = P0[i];
                    } });
            };
            for (var j = 0; j < k_2; j++) {
                _loop_1(j);
            }
            E.push(cap('cpr', "".concat(k_2, " ").concat(st.b, " ").concat(st.b, "ละ ").concat(c), RX, 166));
        }
        else if (mv && K === '×') { // แจกลงที่ใส่แบบเดิม
            var k_3 = mv.n, e_1 = c / k_3, P = places(k_3, RX, CY);
            P.forEach(function (p, j) { var w = cont('q' + j, st.gift ? 'gift' : st.box, p); if (c > BIG)
                lay('q' + j + '_', Math.max(e_1, BIG + 1), w, { t: '?' });
            else
                spots(e_1, w, 24).forEach(function (q, i) { return E.push({ id: 'r' + (i * k_3 + j), z: 1, x: q.x, y: q.y, s: q.s, h: thing(st.it, i * k_3 + j), d: (i * k_3 + j) * 70 }); }); });
            E.push(cap('cpr', "แบ่ง ".concat(c, " ").concat(st.put || 'ใส่', " ").concat(k_3, " ").concat(st.b), RX, 166));
        }
        else if (mv && K === '+') { // เอาออกเท่ากัน จากฝั่งท้าย
            if (c > BIG) {
                lay('r', c, [200, 40, 74, 80]);
                E.push({ id: 'cutH', z: 1, x: 314, y: 82, h: heap(out, '− ' + mv.n, '#b83227'), from: { x: 274, y: 82 }, o: .75 });
            }
            else
                lay('r', c, all, { cols: 5, skip: mv.n });
            E.push(cap('cpr', "เอาออก ".concat(mv.n, " จากฝั่งท้าย"), RX, low(c), 'em-bad'));
        }
        else {
            var n_2 = s.done ? x : c;
            lay('r', n_2, all, { cols: 5, id: function (i) { return s.done && st.id === 'lx' ? i * s.done.n : i; }, it: function (i) { return st.two && !s.done && top && top.k === '+' && i >= n_2 - top.n ? 'coin2' : st.it; } });
            if (!s.done)
                E.push(cap('cpr', "รวม ".concat(n_2), RX, low(n_2)));
        }
        return E;
    }
    // ---------- กล่องกับเหรียญ ใช้ในบทเรียนเสมอ ----------
    var LES = {
        '+': { sign: '+', id: 'l+', les: 1, box: 'box', it: 'coin', two: 1, at: 'mat', cap: 'หยิบออก', u: 'เหรียญ', see: 1 },
        '−': { sign: '−', id: 'l-', les: 1, box: 'box', it: 'coin', two: 1, at: 'mat', cap: 'หยิบออก', u: 'เหรียญ' },
        '×': { sign: '×', id: 'lx', les: 1, box: 'box', it: 'coin', u: 'เหรียญ', b: 'กล่อง' },
        '÷': { sign: '÷', id: 'l/', les: 1, box: 'box', it: 'coin', get: 'tray', u: 'เหรียญ', b: 'กอง' }
    };
    // ---------- เขียนสมการ ----------
    var INV = { '+': '−', '−': '+', '×': '÷', '÷': '×' }, NAME = { '+': 'บวก', '−': 'ลบ', '×': 'คูณ', '÷': 'หาร' };
    var NB = '\u00a0', X = '<i class="em-x">x</i>', K = function (k) { return k === '×' || k === '÷' ? 'em-k2' : 'em-k1'; };
    function side(ops, tile) {
        var x = tile ? X : 'x', sp = tile ? '' : ' ', br = function (s) { return tile ? "<b class=\"em-br\">".concat(s, "</b>") : s; }, nx = function (s) { return tile ? "<span class=\"em-nx\">".concat(s, "</span>") : s; };
        var t = function (i, s) { return tile ? "<button type=\"button\" class=\"em-tl ".concat(K(ops[i].k), "\" data-i=\"").concat(i, "\" aria-label=\"ย้าย ").concat(NAME[ops[i].k], " ").concat(ops[i].n, "\">").concat(s, "</button>") : s; }, full = function (i) { return t(i, ops[i].k + (tile ? NB : ' ') + ops[i].n); };
        if (!ops.length)
            return x;
        if (ops.length === 1)
            return x + sp + full(0);
        if (ops[0].k === '×')
            return nx(t(0, ops[0].n) + x) + sp + full(1); // 2x + 3
        return nx(t(1, ops[1].n) + br('(')) + x + sp + full(0) + br(')'); // 2(x + 3)
    }
    function eqv(ops, c, mv, o) {
        o = o || {};
        return "<span class=\"em-sd\">".concat(o.tile ? side(ops, 1) : side(ops).replace(/ ([+−×÷]) /, NB + '$1' + NB).replace('x', X), "</span><span class=\"em-is\">=</span><span class=\"em-sd em-rt\"><b>").concat(c, "</b>").concat(mv ? "<span class=\"em-ch ".concat(K(mv.k), "\">").concat(mv.k).concat(NB).concat(mv.n, "</span>") : '').concat(o.slot ? '<span class="em-sl">วางตรงนี้</span>' : '', "</span>");
    }
    function answer(an, bar, ops, mv, num, cls) {
        an.hidden = !mv;
        an.style.transform = '';
        an.innerHTML = mv ? "<span class=\"em-sd\">".concat(side(ops).replace('x', X), "</span><span class=\"em-is\">=</span><output class=\"").concat(cls || '', "\" aria-label=\"คำตอบ\">").concat(num || '?', "</output>") : '';
        if (!mv)
            return;
        var m = function (e) { var b = e.querySelector('.em-is').getBoundingClientRect(); return b.left + b.width / 2; };
        an.style.transform = "translateX(".concat(m(bar) - m(an), "px)");
    }
    // ---------- ชิ้นที่ลอยข้าม = แล้วเครื่องหมายกลับข้าง ----------
    function clone(bar, tile, o) {
        var a = bar.getBoundingClientRect(), b = tile.getBoundingClientRect(), f = document.createElement('span');
        var on = false;
        f.className = 'em-fl ' + K(o.k);
        f.innerHTML = "<i>".concat(o.k).concat(NB).concat(o.n, "</i>");
        bar.appendChild(f);
        f.style.left = b.left - a.left + (b.width - f.offsetWidth) / 2 + 'px';
        f.style.top = b.top - a.top + (b.height - f.offsetHeight) / 2 + 'px';
        return { el: f, flip: function (v) { if (on === v)
                return; on = v; f.firstChild.textContent = (v ? INV[o.k] : o.k) + NB + o.n; f.classList.toggle('em-new', v); var i = f.firstChild; i.style.animation = 'none'; i.getBoundingClientRect(); i.style.animation = ''; } };
    }
    var HAND = '<svg class="em-pic em-hd" viewBox="0 0 30 36" aria-hidden="true"><path d="M10 16V5a3 3 0 0 1 6 0v9l8 2q4 1 3 6l-2 9H12L4 21q-1-4 3-3z" fill="#fff" stroke="#333" stroke-width="2" stroke-linejoin="round"/></svg>';
    function fly(bar, i, o, hand, T) {
        var tile = bar.querySelector("[data-i=\"".concat(i, "\"]"));
        if (!tile || !bar.animate)
            return Promise.resolve();
        var c = clone(bar, tile, o), f = c.el, r = f.getBoundingClientRect(), n = bar.querySelector('.em-rt b').getBoundingClientRect(), m = bar.querySelector('.em-is').getBoundingClientRect(), dx = n.right + 10 - r.left, mid = (m.left + m.width / 2 - r.left - r.width / 2) / dx;
        T = T || 1300;
        if (hand)
            f.insertAdjacentHTML('beforeend', HAND);
        tile.classList.add('em-off');
        setTimeout(function () { return c.flip(true); }, T * mid * .95);
        return new Promise(function (ok) { var an = f.animate([{ transform: 'none' }, { transform: "translate(".concat(dx * mid, "px,-1.3em)"), offset: mid }, { transform: "translate(".concat(dx, "px,0)") }], { duration: T, easing: 'ease-in-out', fill: 'forwards' }); an.onfinish = an.oncancel = function () { return ok(); }; });
    }
    window.EqToys = { W: W, H: H, INV: INV, X: X, NB: NB, BOX: BOX, GET: GET, LES: LES, thing: thing, spots: spots, Scene: Scene, layout: layout, side: side, eqv: eqv, fly: fly, clone: clone, answer: answer };
})();
