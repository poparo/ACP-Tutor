/* ลิงก์ฝึกสอบ #/practice: ไอคอนเส้นและภาพประกอบแบบเรียบ (SVG ในเครื่อง ไม่โหลดจากเว็บอื่น)
   สีมาจาก CSS: .f1 = สีวิชา, .f2 = สีวิชาอ่อน, .f3 = พื้นการ์ด, .f4 = เส้น/เงา, .ln = เส้นสีวิชา
   ใช้ได้ทั้งโหมดสว่างและโหมดมืด เพราะทุกสีอ่านจากตัวแปรของธีม */
(function () {
  function svg(vb, body, cls) { return '<svg class="' + cls + '" viewBox="' + vb + '" aria-hidden="true" focusable="false">' + body + '</svg>'; }
  var I = 'fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"';
  var icon = {
    // หนังสือเปิด + ตัวอักษร
    english: '<path ' + I + ' d="M3 5.5c2.8-1 5.6-1 8.5.6v13c-2.9-1.6-5.7-1.6-8.5-.6z"/><path ' + I + ' d="M21 5.5c-2.8-1-5.6-1-8.5.6v13c2.9-1.6 5.7-1.6 8.5-.6z"/><path ' + I + ' d="M5.6 13.5l1.6-4.3 1.6 4.3M6.1 12.2h2.2"/>',
    // เครื่องหมาย + − × =
    'math-ep': '<rect ' + I + ' x="3" y="3" width="18" height="18" rx="4"/><path ' + I + ' d="M7.5 8.5h4M9.5 6.5v4M13.5 8.5h3M7.3 14.3l3.4 3.4M10.7 14.3l-3.4 3.4M13.5 15h3M13.5 17.3h3"/>',
    // บ้านและชุมชน
    social: '<path ' + I + ' d="M3 11l6-5 6 5M5 9.5V19h8V9.5"/><path ' + I + ' d="M8 19v-4h2v4"/><path ' + I + ' d="M15 19h6v-7l-3-2.5-3 2.5"/>',
    // หลอดไฟ (แสงและการมองเห็น)
    science: '<path ' + I + ' d="M9 17.5h6M10 20.5h4M12 3.5a6 6 0 0 0-3.6 10.8c.6.5 1 1.2 1 2v.2h5.2v-.2c0-.8.4-1.5 1-2A6 6 0 0 0 12 3.5z"/><path ' + I + ' d="M12 7.5v3.5M10.5 9.5L12 11l1.5-1.5"/>'
  };
  var art = {
    english: // หนังสือเปิด กล่องคำพูด Aa และการ์ดคำศัพท์
      '<ellipse class="f4" cx="80" cy="82" rx="62" ry="5"/>' +
      '<path class="f3 ln" d="M24 30c16-6 32-6 52 3v44c-20-9-36-9-52-3z"/><path class="f3 ln" d="M128 30c-16-6-32-6-52 3v44c20-9 36-9 52-3z"/>' +
      '<path class="ln2" d="M32 41c11-3 23-2 36 3M32 50c11-3 23-2 36 3M32 59c11-3 23-2 36 3M84 44c13-5 25-6 36-3M84 53c13-5 25-6 36-3M84 62c13-5 25-6 36-3"/>' +
      '<rect class="f1" x="98" y="6" width="44" height="26" rx="8"/><path class="f1" d="M108 31l-3 9 11-9z"/>' +
      '<text class="tx" x="120" y="24" text-anchor="middle">Aa</text>' +
      '<rect class="f2" x="10" y="8" width="30" height="18" rx="4" transform="rotate(-8 25 17)"/><path class="ln" d="M16 16h18M16 20h11" transform="rotate(-8 25 17)"/>',
    'math-ep': // ไม้บรรทัด สามเหลี่ยม วงกลม และตัวเลข
      '<ellipse class="f4" cx="80" cy="82" rx="62" ry="5"/>' +
      '<rect class="f2" x="16" y="58" width="96" height="16" rx="3"/><path class="ln" d="M26 58v7M36 58v5M46 58v7M56 58v5M66 58v7M76 58v5M86 58v7M96 58v5M106 58v7"/>' +
      '<path class="f1" d="M30 50l22-38 22 38z"/><circle class="f3 ln" cx="104" cy="32" r="18"/><circle class="f1" cx="104" cy="32" r="4"/>' +
      '<rect class="f3 ln" x="122" y="44" width="26" height="26" rx="6"/><text class="tx2" x="135" y="63" text-anchor="middle">7</text>' +
      '<path class="ln" d="M128 14h12M134 8v12"/>',
    social: // บ้าน โรงเรียน ต้นไม้ ธงชาติ
      '<ellipse class="f4" cx="80" cy="82" rx="66" ry="5"/>' +
      '<path class="f2" d="M14 50l20-17 20 17z"/><rect class="f3 ln" x="18" y="50" width="32" height="28" rx="2"/><rect class="f1" x="29" y="62" width="10" height="16" rx="1"/>' +
      '<rect class="f3 ln" x="62" y="36" width="50" height="42" rx="2"/><path class="f1" d="M58 38l29-16 29 16z"/>' +
      '<rect class="f2" x="70" y="48" width="10" height="9" rx="1"/><rect class="f2" x="94" y="48" width="10" height="9" rx="1"/><rect class="f1" x="82" y="62" width="10" height="16" rx="1"/>' +
      '<path class="ln" d="M87 22V6"/><path class="f1" d="M87 6h14l-3 4 3 4H87z"/>' +
      '<circle class="f1" cx="134" cy="48" r="14"/><circle class="f2" cx="128" cy="44" r="5"/><path class="ln" d="M134 60v18"/>',
    science: // ดวงอาทิตย์ (แหล่งกำเนิดแสง) รังสีของแสง และดวงตา
      '<ellipse class="f4" cx="80" cy="82" rx="62" ry="5"/>' +
      '<circle class="f1" cx="34" cy="34" r="14"/><path class="ln" d="M34 10v6M34 52v6M10 34h6M52 34h6M17 17l4 4M47 47l4 4M17 51l4-4M47 21l4-4"/>' +
      '<path class="ln dash" d="M58 40l46 10M56 30l48 2M56 48l40 22"/><path class="f1" d="M104 50l-7 1 5-6zM104 32l-6 4 1-6z"/>' +
      '<path class="f3 ln" d="M104 41c9-11 30-11 40 0-10 11-31 11-40 0z"/><circle class="f1" cx="124" cy="41" r="7"/><circle class="f4" cx="124" cy="41" r="3"/><circle class="f3" cx="126" cy="39" r="1.3"/>'
  };
  // หน้าแรก: กระดานคำตอบ ดินสอ และหนังสือ 4 สีวิชา
  var hero =
    '<ellipse class="f4" cx="120" cy="112" rx="104" ry="6"/>' +
    '<rect class="h0" x="58" y="10" width="84" height="98" rx="8"/><rect class="f3 hl" x="64" y="18" width="72" height="84" rx="5"/>' +
    '<rect class="h1" x="84" y="4" width="32" height="12" rx="4"/>' +
    '<circle class="hc" cx="76" cy="36" r="5"/><path class="hk" d="M73.5 36l2 2 3.5-4"/><path class="hl2" d="M88 33h38M88 39h26"/>' +
    '<circle class="hc" cx="76" cy="56" r="5"/><path class="hk" d="M73.5 56l2 2 3.5-4"/><path class="hl2" d="M88 53h38M88 59h30"/>' +
    '<circle class="hc2" cx="76" cy="76" r="5"/><path class="hl2" d="M88 73h38M88 79h22"/>' +
    '<g transform="rotate(38 172 60)"><rect class="h1" x="166" y="22" width="12" height="62" rx="2"/><path class="h2" d="M166 84h12l-6 12z"/><rect class="f4" x="166" y="22" width="12" height="7" rx="2"/></g>' +
    '<rect class="se" x="8" y="92" width="44" height="10" rx="2"/><rect class="sm" x="12" y="82" width="40" height="10" rx="2"/>' +
    '<rect class="ss" x="6" y="72" width="42" height="10" rx="2"/><rect class="sc" x="14" y="62" width="36" height="10" rx="2"/>' +
    '<circle class="h2" cx="206" cy="26" r="4"/><circle class="h1" cx="222" cy="44" r="3"/><circle class="h2" cx="30" cy="30" r="3"/>';
  function medal(n) {
    return '<svg class="medal m' + n + '" viewBox="0 0 24 28" aria-hidden="true" focusable="false">' +
      '<path class="rb" d="M7 2h4l2.4 8.5h-4z"/><path class="rb2" d="M17 2h-4l-2.4 8.5h4z"/>' +
      '<circle class="md" cx="12" cy="18" r="8"/><circle class="mdi" cx="12" cy="18" r="5.6"/>' +
      '<text x="12" y="21.4" text-anchor="middle">' + n + '</text></svg>';
  }
  window.PM_ART = {
    icon: function (id) { return icon[id] ? svg('0 0 24 24', icon[id], 'pm-ico') : ''; },
    art: function (id) { return art[id] ? svg('0 0 160 90', art[id], 'pm-art') : ''; },
    hero: function () { return svg('0 0 240 120', hero, 'pm-hero-art'); },
    medal: medal
  };
})();
