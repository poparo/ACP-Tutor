/* นิทานภาพ (ฟิลด์ "story" ในแต่ละบท)
   รูปการ์ตูนใน assets/story/*.png = Microsoft Fluent Emoji (3D) สัญญาอนุญาต MIT
   https://github.com/microsoft/fluentui-emoji (ย่อเหลือ 144px)
   พระบรมฉายาลักษณ์: ภาพเดียวกับในสไลด์ "ประวัติศาสตร์ ป.2 บุคคลสำคัญของชาติ" ของพ่อ
   ดึงจาก Wikimedia Commons ตอนเปิดหน้า (ถ้าออฟไลน์จะแสดงมงกุฎแทน) */
(function () {
  window.STORY = {
    photos: {
      r9: {
        src: 'https://upload.wikimedia.org/wikipedia/commons/f/f3/Aankomst_Koning_Bhumibol_en_Koningin_Sirikit_te_Den_Haag%2C_Koning_Bhumibol%2C_Bestanddeelnr_911-6993_%28cropped%29%282%29.jpg',
        alt: 'พระบรมฉายาลักษณ์ ในหลวง รัชกาลที่ 9',
        credit: 'ภาพ: Nationaal Archief (เนเธอร์แลนด์) ผ่าน Wikimedia Commons'
      },
      queen: {
        src: 'https://upload.wikimedia.org/wikipedia/commons/d/d7/Queen_Sirikit_1960.jpg',
        alt: 'พระบรมฉายาลักษณ์ สมเด็จพระนางเจ้าสิริกิติ์ พระบรมราชินีนาถ พระบรมราชชนนีพันปีหลวง',
        credit: 'ภาพ: Wikimedia Commons (พ.ศ. 2503)'
      }
    },
    svg: {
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
