/* นิทานภาพ (ฟิลด์ "story" ในแต่ละบท)
   รูปการ์ตูนใน assets/story/*.png = Microsoft Fluent Emoji (3D) สัญญาอนุญาต MIT
   https://github.com/microsoft/fluentui-emoji (ย่อเหลือ 144px)
   พระบรมฉายาลักษณ์: ภาพเดียวกับในสไลด์ "ประวัติศาสตร์ ป.2 บุคคลสำคัญของชาติ" ของพ่อ
   ดึงจาก Wikimedia Commons ตอนเปิดหน้า (ถ้าออฟไลน์จะแสดงมงกุฎแทน) */
(function () {
  window.STORY = {
    photos: {
      r9: {
        src: 'assets/story/king_r9.jpg',
        alt: 'พระบรมฉายาลักษณ์ ในหลวง รัชกาลที่ 9',
        credit: 'ภาพวาดพระบรมฉายาลักษณ์ โดยศิลปิน Jerasak'
      },
      queen: { src: 'assets/story/q_portrait.jpg', alt: 'พระบรมฉายาลักษณ์ สมเด็จพระนางเจ้าสิริกิติ์ พระบรมราชชนนีพันปีหลวง', credit: 'ภาพถ่ายจริง' },
      r9_accession: { src: 'assets/story/r9_accession.jpg', alt: 'ในหลวง รัชกาลที่ 9 ประทับบนพระราชบัลลังก์ เมื่อยังหนุ่ม', credit: 'ภาพถ่ายจริง' },
      r9_coronation: { src: 'assets/story/r9_coronation.jpg', alt: 'พระราชพิธีบรมราชาภิเษก ประทับใต้นพปฎลมหาเศวตฉัตร', credit: 'ภาพถ่ายจริง' },
      r9_wedding: { src: 'assets/story/r9_wedding.jpg', alt: 'ในหลวงกับพระราชินี ในพระราชพิธีราชาภิเษกสมรส', credit: 'ภาพถ่ายจริง' },
      r9_visit: { src: 'assets/story/r9_visit.jpg', alt: 'ในหลวงถือกล้องและแผนที่ เสด็จไปเยี่ยมราษฎร', credit: 'ภาพถ่ายจริง' },
      q_wedding: { src: 'assets/story/q_wedding.jpg', alt: 'ในหลวงกับสมเด็จพระนางเจ้าสิริกิติ์ เมื่อยังทรงพระเยาว์', credit: 'ภาพถ่ายจริง' },
      q_silapachip: { src: 'assets/story/q_silapachip.jpg', alt: 'สมเด็จพระนางเจ้าสิริกิติ์ ทอดพระเนตรเสื่อทอของชาวบ้าน', credit: 'ภาพถ่ายจริง' },
      rain_plane: { src: 'assets/story/rain_plane.jpg', alt: 'เครื่องบินฝนหลวง 2 ลำ กำลังโปรยสารทำฝน', credit: 'ภาพถ่ายจริง' },
      kaemling: { src: 'assets/story/kaemling.jpg', alt: 'บ่อเก็บน้ำแก้มลิงขนาดใหญ่ มองจากบนฟ้า', credit: 'ภาพถ่ายจริง' },
      r9_later: { src: 'assets/story/r9_later.jpg', alt: 'ในหลวง รัชกาลที่ 9 เมื่อทรงพระชรา ฉลองพระองค์สีขาว', credit: 'ภาพถ่ายจริง' },
      mom_r9: { src: 'assets/story/mom_r9.jpg', alt: 'สมเด็จพระศรีนครินทราบรมราชชนนี (สมเด็จย่า) เมื่อทรงพระชรา', credit: 'ภาพถ่ายจริง' },
      mom_hand: { src: 'assets/story/mom_hand.jpg', alt: 'ในหลวง รัชกาลที่ 9 จูงพระหัตถ์สมเด็จย่า', credit: 'ภาพถ่ายจริง จากหอจดหมายเหตุแห่งชาติ' },
      r9_child: { src: 'assets/story/r9_child.jpg', alt: 'ในหลวง รัชกาลที่ 9 ตอนเด็ก กับพระพี่นาง สมเด็จย่า และรัชกาลที่ 8', credit: 'ภาพถ่ายจริง' },
      r9_lausanne: { src: 'assets/story/r9_lausanne.jpg', alt: 'รัชกาลที่ 8 สมเด็จย่า และในหลวง รัชกาลที่ 9 (สวมแว่น) ตอนเป็นนักศึกษา', credit: 'ภาพถ่ายจริง' },
      r8: { src: 'assets/story/r8.jpg', alt: 'ในหลวง รัชกาลที่ 8 ตอนหนุ่ม', credit: 'ภาพถ่ายจริง' },
      dam: { src: 'assets/story/dam.jpg', alt: 'เขื่อนเก็บน้ำ มีประตูระบายน้ำ', credit: 'ภาพถ่ายจริง' },
    },
    svg: {
      // แก้มลิง 1: ฝนตกหนัก น้ำท่วมเมือง ไหลเข้าบ่อแก้มลิง
      klfill: '<svg viewBox="0 0 320 210" role="img" aria-label="ฝนตกหนัก น้ำไหลจากเมืองเข้าบ่อแก้มลิง" xmlns="http://www.w3.org/2000/svg">' +
        '<g stroke="#4DABF7" stroke-width="3" stroke-linecap="round">' +
        [20, 45, 70, 95, 120].map(function (x, i) { return '<line x1="' + x + '" y1="0" x2="' + (x - 6) + '" y2="14"><animateTransform attributeName="transform" type="translate" values="0 0;0 70" dur="0.9s" begin="' + (i * 0.18) + 's" repeatCount="indefinite"/></line>'; }).join('') +
        '</g>' +
        '<rect x="15" y="90" width="26" height="80" fill="#ADB5BD"/><rect x="48" y="70" width="30" height="100" fill="#868E96"/><rect x="85" y="100" width="28" height="70" fill="#ADB5BD"/>' +
        '<rect x="8" y="150" width="115" height="20" fill="#4DABF7" opacity=".75"><animate attributeName="y" values="160;145;160" dur="4s" repeatCount="indefinite"/></rect>' +
        '<path id="klp1" d="M120,160 C150,160 160,165 195,165" fill="none" stroke="#74C0FC" stroke-width="10" stroke-linecap="round"/>' +
        [0, 0.7, 1.4].map(function (b) { return '<circle r="5" fill="#1C7ED6"><animateMotion dur="2.1s" begin="' + b + 's" repeatCount="indefinite"><mpath href="#klp1"/></animateMotion></circle>'; }).join('') +
        '<rect x="195" y="110" width="115" height="62" rx="10" fill="none" stroke="#495057" stroke-width="3"/>' +
        '<rect x="197" y="170" width="111" height="0" fill="#4DABF7"><animate attributeName="y" values="170;120;120" keyTimes="0;0.8;1" dur="5s" repeatCount="indefinite"/><animate attributeName="height" values="0;50;50" keyTimes="0;0.8;1" dur="5s" repeatCount="indefinite"/></rect>' +
        '<text x="252" y="102" font-size="26" text-anchor="middle">🐒</text>' +
        '<text x="62" y="195" font-size="15" font-weight="700" text-anchor="middle" fill="#C92A2A">เมือง น้ำท่วม</text>' +
        '<text x="252" y="195" font-size="15" font-weight="700" text-anchor="middle" fill="#1971C2">บ่อแก้มลิง เก็บน้ำ</text>' +
        '</svg>',
      // แก้มลิง 2: น้ำทะเลลด ค่อย ๆ ปล่อยน้ำจากบ่อลงทะเล
      kldrain: '<svg viewBox="0 0 320 210" role="img" aria-label="น้ำทะเลลด ค่อย ๆ ปล่อยน้ำจากบ่อแก้มลิงลงทะเล" xmlns="http://www.w3.org/2000/svg">' +
        '<rect x="10" y="100" width="115" height="72" rx="10" fill="none" stroke="#495057" stroke-width="3"/>' +
        '<rect x="12" y="110" width="111" height="60" fill="#4DABF7"><animate attributeName="y" values="110;150;110" dur="6s" repeatCount="indefinite"/><animate attributeName="height" values="60;20;60" dur="6s" repeatCount="indefinite"/></rect>' +
        '<text x="67" y="92" font-size="26" text-anchor="middle">🐒</text>' +
        '<path id="klp2" d="M125,160 C160,160 170,168 205,168" fill="none" stroke="#74C0FC" stroke-width="10" stroke-linecap="round"/>' +
        [0, 1.2, 2.4].map(function (b) { return '<circle r="5" fill="#1C7ED6"><animateMotion dur="3.6s" begin="' + b + 's" repeatCount="indefinite"><mpath href="#klp2"/></animateMotion></circle>'; }).join('') +
        '<path d="M205,150 Q225,140 245,150 T285,150 T320,150 L320,175 L205,175 Z" fill="#339AF0"><animateTransform attributeName="transform" type="translate" values="0 0;-8 0;0 0" dur="3s" repeatCount="indefinite"/></path>' +
        '<text x="262" y="128" font-size="24" text-anchor="middle">🌊⬇️</text>' +
        '<text x="67" y="195" font-size="15" font-weight="700" text-anchor="middle" fill="#1971C2">ค่อย ๆ ปล่อยน้ำ</text>' +
        '<text x="262" y="195" font-size="15" font-weight="700" text-anchor="middle" fill="#2B8A3E">ทะเล น้ำลดแล้ว</text>' +
        '</svg>',
      // ฝนหลวง: เครื่องบินโปรยสาร เมฆโต ฝนตกลงนาข้าว
      rain: '<svg viewBox="0 0 320 210" role="img" aria-label="เครื่องบินโปรยสารบนเมฆ ฝนตกลงนาข้าว" xmlns="http://www.w3.org/2000/svg">' +
        '<text font-size="28" text-anchor="middle" y="38">✈️<animate attributeName="x" values="-20;340" dur="5s" repeatCount="indefinite"/></text>' +
        '<g fill="#ADB5BD"><ellipse cx="160" cy="80" rx="80" ry="28"><animate attributeName="rx" values="60;90;60" dur="5s" repeatCount="indefinite"/></ellipse><circle cx="120" cy="68" r="26"/><circle cx="175" cy="58" r="32"/><circle cx="210" cy="74" r="22"/></g>' +
        '<g stroke="#1C7ED6" stroke-width="3" stroke-linecap="round">' +
        [100, 130, 160, 190, 220].map(function (x, i) { return '<line x1="' + x + '" y1="105" x2="' + (x - 6) + '" y2="122"><animateTransform attributeName="transform" type="translate" values="0 0;0 45" dur="1s" begin="' + (i * 0.2) + 's" repeatCount="indefinite"/></line>'; }).join('') +
        '</g>' +
        '<text x="160" y="190" font-size="30" text-anchor="middle">🌾🌾🌾🌾🌾</text>' +
        '</svg>',
      // เส้นทาง อเมริกา → สวิตเซอร์แลนด์ → ไทย (เครื่องบินบินวนไปเรื่อย ๆ)
      journey: '<svg viewBox="0 0 320 200" role="img" aria-label="อเมริกา ไป สวิตเซอร์แลนด์ ไป ประเทศไทย" xmlns="http://www.w3.org/2000/svg">' +
        '<path id="jpath" d="M45,140 C90,40 140,40 160,80 C185,130 240,140 275,95" fill="none" stroke="#ADB5BD" stroke-width="4" stroke-dasharray="8 8"/>' +
        '<circle cx="45" cy="140" r="16" fill="#4DABF7"/><text x="45" y="147" font-size="18" text-anchor="middle">🗽</text>' +
        '<circle cx="160" cy="80" r="16" fill="#E9ECEF"/><text x="160" y="87" font-size="18" text-anchor="middle">⛄</text>' +
        '<circle cx="275" cy="95" r="16" fill="#FFD43B"/><text x="275" y="102" font-size="18" text-anchor="middle">👑</text>' +
        '<text x="45" y="178" font-size="15" font-weight="700" text-anchor="middle" fill="#1971C2">1 อเมริกา</text><text x="45" y="195" font-size="12" text-anchor="middle" fill="#495057">เกิด</text>' +
        '<text x="160" y="118" font-size="15" font-weight="700" text-anchor="middle" fill="#495057">2 สวิตเซอร์แลนด์</text><text x="160" y="134" font-size="12" text-anchor="middle" fill="#495057">เรียน</text>' +
        '<text x="275" y="133" font-size="15" font-weight="700" text-anchor="middle" fill="#E67700">3 ประเทศไทย</text><text x="275" y="149" font-size="12" text-anchor="middle" fill="#495057">เป็นกษัตริย์</text>' +
        '<text font-size="26" text-anchor="middle" dy="9">✈️<animateMotion dur="6s" repeatCount="indefinite" rotate="0" keyPoints="0;0.45;0.45;1;1" keyTimes="0;0.35;0.5;0.85;1" calcMode="linear"><mpath href="#jpath"/></animateMotion></text>' +
        '</svg>',
      // เกษตรทฤษฎีใหม่ 30 : 30 : 30 : 10
      pie: (function () {
        var parts = [[30, '#4DABF7', '💧', 'น้ำ 30'], [30, '#8CE99A', '🌾', 'ข้าว 30'], [30, '#FFA94D', '🍎', 'ผลไม้ 30'], [10, '#E599F7', '🏠', 'บ้าน 10']];
        var cx = 110, cy = 110, r = 100, a0 = -Math.PI / 2, out = '';
        parts.forEach(function (p) {
          var a1 = a0 + p[0] / 100 * Math.PI * 2, large = p[0] > 50 ? 1 : 0;
          var x0 = cx + r * Math.cos(a0), y0 = cy + r * Math.sin(a0), x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
          var am = (a0 + a1) / 2, tx = cx + r * 0.58 * Math.cos(am), ty = cy + r * 0.58 * Math.sin(am);
          out += '<path d="M' + cx + ',' + cy + ' L' + x0.toFixed(1) + ',' + y0.toFixed(1) + ' A' + r + ',' + r + ' 0 ' + large + ' 1 ' + x1.toFixed(1) + ',' + y1.toFixed(1) + ' Z" fill="' + p[1] + '" stroke="#fff" stroke-width="3"/>' +
            '<text x="' + tx.toFixed(1) + '" y="' + (ty - 4).toFixed(1) + '" font-size="' + (p[0] > 10 ? 30 : 20) + '" text-anchor="middle">' + p[2] + '</text>' +
            '<text x="' + tx.toFixed(1) + '" y="' + (ty + 20).toFixed(1) + '" font-size="' + (p[0] > 10 ? 16 : 12) + '" font-weight="700" text-anchor="middle" fill="#212529">' + p[3] + '</text>';
          a0 = a1;
        });
        return '<svg viewBox="0 0 220 220" role="img" aria-label="แบ่งที่ดิน น้ำ 30 ข้าว 30 ผลไม้ 30 บ้าน 10" xmlns="http://www.w3.org/2000/svg">' + out + '</svg>';
      })()
    }
  };
})();
