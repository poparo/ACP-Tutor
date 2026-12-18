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
      r9_study: { src: 'assets/story/r9_study.jpg', alt: 'ในหลวง รัชกาลที่ 9 ตอนหนุ่ม สวมแว่น นั่งอ่านหนังสือเล่มหนา', credit: 'ภาพถ่ายจริง · ทรงศึกษาต่อ' },
      r8: { src: 'assets/story/r8.jpg', alt: 'ในหลวง รัชกาลที่ 8 ตอนหนุ่ม', credit: 'ภาพถ่ายจริง' },
      r9_baby: { src: 'assets/story/r9_baby.jpg', alt: 'ในหลวง รัชกาลที่ 9 ตอนเป็นทารก กับพระบิดาและพระมารดา', credit: 'ภาพถ่ายจริง' },
      r9_boy_color: { src: 'assets/story/r9_boy_color.jpg', alt: 'ในหลวง รัชกาลที่ 9 ตอนเด็ก สวมแว่น', credit: 'ภาพถ่ายจริง (ลงสี)' },
      r9_family_ch: { src: 'assets/story/r9_family_ch.jpg', alt: 'ครอบครัวของในหลวงที่สวิตเซอร์แลนด์', credit: 'ภาพถ่ายจริง' },
      r9_school: { src: 'assets/story/r9_school.jpg', alt: 'ในหลวง รัชกาลที่ 9 ตอนเรียนที่เมืองโลซาน สวิตเซอร์แลนด์', credit: 'ภาพถ่ายจริง' },
      r9_hockey: { src: 'assets/story/r9_hockey.jpg', alt: 'ในหลวงเล่นฮอกกี้น้ำแข็ง', credit: 'ภาพถ่ายจริง' },
      r9_ski: { src: 'assets/story/r9_ski.jpg', alt: 'ในหลวงกับพระราชินีเล่นสกีบนหิมะ', credit: 'ภาพถ่ายจริง' },
      r9_sail1: { src: 'assets/story/r9_sail1.jpg', alt: 'ในหลวงทรงเรือใบ', credit: 'ภาพถ่ายจริง' },
      r9_sail2: { src: 'assets/story/r9_sail2.jpg', alt: 'ในหลวงสวมเสื้อชูชีพ ทรงเรือใบ', credit: 'ภาพถ่ายจริง' },
      r9_sax1: { src: 'assets/story/r9_sax1.jpg', alt: 'ในหลวงเป่าแซกโซโฟน', credit: 'ภาพถ่ายจริง' },
      r9_sax2: { src: 'assets/story/r9_sax2.jpg', alt: 'ในหลวงเป่าแซกโซโฟน', credit: 'ภาพถ่ายจริง' },
      r9_ship1: { src: 'assets/story/r9_ship1.jpg', alt: 'ในหลวงกับพระราชินีบนเรือ เสด็จกลับประเทศไทย', credit: 'ภาพถ่ายจริง' },
      r9_ship2: { src: 'assets/story/r9_ship2.jpg', alt: 'ครอบครัวและผู้ติดตามบนเรือ', credit: 'ภาพถ่ายจริง' },
      r9_ship3: { src: 'assets/story/r9_ship3.jpg', alt: 'ในหลวงบนเรือ มองทะเล', credit: 'ภาพถ่ายจริง' },
      r9_ordain1: { src: 'assets/story/r9_ordain1.jpg', alt: 'พระสงฆ์ในพระอุโบสถวัดพระแก้ว ตอนในหลวงทรงผนวช', credit: 'ภาพถ่ายจริง (ลงสี)' },
      r9_monk: { src: 'assets/story/r9_monk.jpg', alt: 'ในหลวงตอนทรงผนวชเป็นพระภิกษุ', credit: 'ภาพถ่ายจริง (ลงสี)' },
      r9_monk_alms: { src: 'assets/story/r9_monk_alms.jpg', alt: 'ในหลวงตอนทรงผนวช รับของถวาย', credit: 'ภาพถ่ายจริง (ลงสี)' },
      q_regent: { src: 'assets/story/q_regent.jpg', alt: 'พระราชินีสิริกิติ์ ตอนเป็นผู้สำเร็จราชการแทนพระองค์', credit: 'ภาพถ่ายจริง (ลงสี)' },
      siriraj: { src: 'assets/story/siriraj.jpg', alt: 'โรงพยาบาลศิริราช', credit: 'ภาพถ่ายจริง' },
      p_visit_collage: { src: 'assets/story/p_visit_collage.jpg', alt: 'ในหลวงเสด็จเยี่ยมชาวบ้าน', credit: 'ภาพถ่ายจริง' },
      p_visit_field: { src: 'assets/story/p_visit_field.jpg', alt: 'ในหลวงเดินบนคันนา ไปดูที่นาของชาวบ้าน', credit: 'ภาพถ่ายจริง' },
      p_visit_camera: { src: 'assets/story/p_visit_camera.jpg', alt: 'ในหลวงถือกล้อง เดินดูพื้นที่ด้วยพระองค์เอง', credit: 'ภาพถ่ายจริง' },
      p_hill_village: { src: 'assets/story/p_hill_village.jpg', alt: 'หมู่บ้านชาวเขาบนดอย', credit: 'ภาพถ่ายจริง' },
      p_hill_people: { src: 'assets/story/p_hill_people.jpg', alt: 'ชาวเขากับผ้าทอของตัวเอง', credit: 'ภาพถ่ายจริง' },
      p_hill_terrace: { src: 'assets/story/p_hill_terrace.jpg', alt: 'นาขั้นบันไดบนดอย', credit: 'ภาพถ่ายจริง' },
      p_drought: { src: 'assets/story/p_drought.jpg', alt: 'นาแห้ง ดินแตก ไม่มีฝน', credit: 'ภาพถ่ายจริง' },
      p_monkey_draw: { src: 'assets/story/p_monkey_draw.jpg', alt: 'ภาพวาดลิงเก็บกล้วยไว้ในแก้ม', credit: 'ภาพวาด' },
      p_monkey_real: { src: 'assets/story/p_monkey_real.jpg', alt: 'ลิงแก้มป่อง เก็บอาหารไว้ในแก้ม', credit: 'ภาพถ่ายจริง' },
      p_monkey_sit: { src: 'assets/story/p_monkey_sit.jpg', alt: 'ลิงนั่งค่อย ๆ กิน', credit: 'ภาพถ่ายจริง' },
      p_kl_info: { src: 'assets/story/p_kl_info.jpg', alt: 'ภาพสรุปโครงการแก้มลิง', credit: 'ภาพอินโฟกราฟิก' },
      p_flood: { src: 'assets/story/p_flood.jpg', alt: 'น้ำท่วมถนนในกรุงเทพฯ', credit: 'ภาพถ่ายจริง' },
      p_vetiver: { src: 'assets/story/p_vetiver.jpg', alt: 'หญ้าแฝก รากยาวลงไปในดิน', credit: 'ภาพถ่ายจริง' },
      p_vetiver_info: { src: 'assets/story/p_vetiver_info.jpg', alt: 'ภาพสรุปเรื่องหญ้าแฝก', credit: 'ภาพอินโฟกราฟิก' },
      p_vetiver_field: { src: 'assets/story/p_vetiver_field.jpg', alt: 'แปลงปลูกหญ้าแฝก', credit: 'ภาพถ่ายจริง' },
      p_aerator1: { src: 'assets/story/p_aerator1.jpg', alt: 'กังหันน้ำชัยพัฒนา ตีน้ำให้สะอาด', credit: 'ภาพถ่ายจริง' },
      p_aerator2: { src: 'assets/story/p_aerator2.jpg', alt: 'กังหันน้ำชัยพัฒนา', credit: 'ภาพถ่ายจริง' },
      p_hyacinth1: { src: 'assets/story/p_hyacinth1.jpg', alt: 'ตะกร้าสานจากผักตบชวา', credit: 'ภาพถ่ายจริง' },
      p_hyacinth2: { src: 'assets/story/p_hyacinth2.jpg', alt: 'ตะกร้าผักตบชวา', credit: 'ภาพถ่ายจริง' },
      p_briquette: { src: 'assets/story/p_briquette.jpg', alt: 'เชื้อเพลิงแท่ง', credit: 'ภาพถ่ายจริง' },
      p_milk1: { src: 'assets/story/p_milk1.jpg', alt: 'นมอัดเม็ดจิตรลดา', credit: 'ภาพถ่ายจริง' },
      p_milk2: { src: 'assets/story/p_milk2.jpg', alt: 'กล่องนมอัดเม็ดจิตรลดา', credit: 'ภาพถ่ายจริง' },
      p_milk3: { src: 'assets/story/p_milk3.jpg', alt: 'ซองนมอัดเม็ดจิตรลดา', credit: 'ภาพถ่ายจริง' },
      p_encyclo: { src: 'assets/story/p_encyclo.jpg', alt: 'หนังสือสารานุกรมไทยสำหรับเยาวชน', credit: 'ภาพถ่ายจริง' },
      p_burn: { src: 'assets/story/p_burn.jpg', alt: 'การเผาป่าบนดอย', credit: 'ภาพถ่ายจริง' },
      p_straw1: { src: 'assets/story/p_straw1.jpg', alt: 'เก็บสตรอว์เบอร์รีบนดอย', credit: 'ภาพถ่ายจริง' },
      p_straw2: { src: 'assets/story/p_straw2.jpg', alt: 'สตรอว์เบอร์รีของโครงการหลวง', credit: 'ภาพถ่ายจริง' },
      p_straw3: { src: 'assets/story/p_straw3.jpg', alt: 'แปลงสตรอว์เบอร์รีในโรงเรือน', credit: 'ภาพถ่ายจริง' },
      q_child: { src: 'assets/story/q_child.jpg', alt: 'สมเด็จพระนางเจ้าสิริกิติ์ ตอนเป็นเด็ก', credit: 'ภาพถ่ายจริง' },
      q_young1: { src: 'assets/story/q_young1.jpg', alt: 'สมเด็จพระนางเจ้าสิริกิติ์ ตอนเป็นสาว', credit: 'ภาพถ่ายจริง (ลงสี)' },
      q_young2: { src: 'assets/story/q_young2.jpg', alt: 'สมเด็จพระนางเจ้าสิริกิติ์ ตอนเป็นสาว', credit: 'ภาพถ่ายจริง' },
      q_young3: { src: 'assets/story/q_young3.jpg', alt: 'สมเด็จพระนางเจ้าสิริกิติ์ ตอนเป็นสาว ยิ้มสดใส', credit: 'ภาพถ่ายจริง' },
      q_parents: { src: 'assets/story/q_parents.jpg', alt: 'ภาพถ่ายเก่า ชายและหญิงคู่หนึ่ง', credit: 'ภาพถ่ายเก่า (ยังไม่ได้ยืนยันว่าเป็นใคร)' },
      q_forest: { src: 'assets/story/q_forest.jpg', alt: 'ในหลวงกับพระราชินีนั่งเรือ ดูป่าและน้ำ', credit: 'ภาพถ่ายจริง' },
      q_village: { src: 'assets/story/q_village.jpg', alt: 'หมู่บ้านเล็ก ๆ ท่ามกลางป่าและนาบนดอย', credit: 'ภาพถ่ายจริง' },
      q_medic1: { src: 'assets/story/q_medic1.jpg', alt: 'พระราชินีเสด็จเยี่ยมชาวบ้าน', credit: 'ภาพถ่ายจริง' },
      q_medic2: { src: 'assets/story/q_medic2.jpg', alt: 'พระราชินีดูแลรักษาชาวบ้าน', credit: 'ภาพถ่ายจริง' },
      chula_new: { src: 'assets/story/chula_new.jpg', alt: 'โรงพยาบาลจุฬาลงกรณ์', credit: 'ภาพถ่ายจริง' },
      chula_old: { src: 'assets/story/chula_old.jpg', alt: 'อาคารเก่าของโรงพยาบาลจุฬาลงกรณ์ ตอนกลางคืน', credit: 'ภาพถ่ายจริง' },
      q_meru_night: { src: 'assets/story/q_meru_night.jpg', alt: 'พระเมรุมาศสีทอง ตอนกลางคืน', credit: 'ภาพถ่ายจริง วันที่ 16 ธ.ค. 2569' },
      q_rite_hall: { src: 'assets/story/q_rite_hall.jpg', alt: 'พิธีในพระที่นั่ง', credit: 'ภาพถ่ายจริง วันที่ 16 ธ.ค. 2569' },
      q_procession: { src: 'assets/story/q_procession.jpg', alt: 'ริ้วขบวนพระราชรถ', credit: 'ภาพถ่ายจริง วันที่ 16 ธ.ค. 2569' },
      q_urn_procession: { src: 'assets/story/q_urn_procession.jpg', alt: 'ริ้วขบวนอัญเชิญพระโกศ ที่พระเมรุมาศ', credit: 'ภาพถ่ายจริง วันที่ 16 ธ.ค. 2569' },
      q_kot_hall: { src: 'assets/story/q_kot_hall.jpg', alt: 'พระโกศสีทอง ตั้งในพระที่นั่ง ข้างพระฉายาลักษณ์', credit: 'ภาพถ่ายจริง' },
      q_kot_meru: { src: 'assets/story/q_kot_meru.jpg', alt: 'พระโกศสีทอง บนบันไดพระเมรุมาศ มีทหารยืนเฝ้า', credit: 'ภาพถ่ายจริง' },
      q_kot_drawing: { src: 'assets/story/q_kot_drawing.jpg', alt: 'ภาพวาดลายเส้น ฐานและยอดแหลมแบบไทย', credit: 'ภาพวาดลายเส้น' },
      q_r10_hand: { src: 'assets/story/q_r10_hand.jpg', alt: 'ในหลวง รัชกาลที่ 10 จูงมือสมเด็จพระพันปีหลวง', credit: 'ภาพถ่ายจริง (AP)' },
      q_r10_balcony: { src: 'assets/story/q_r10_balcony.jpg', alt: 'ในหลวง รัชกาลที่ 9 รัชกาลที่ 10 และสมเด็จพระพันปีหลวง', credit: 'ภาพถ่ายจริง' },
      q_r10_garden: { src: 'assets/story/q_r10_garden.jpg', alt: 'รัชกาลที่ 10 ตอนหนุ่ม กับสมเด็จพระพันปีหลวง และในหลวง รัชกาลที่ 9', credit: 'ภาพถ่ายจริง' },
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
