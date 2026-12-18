# Social Studies story pages drawn as cute round cartoons (style 2). Key = (chapter, panel index).
from cartoonlib import *

DAD = dict(adult=True, hair=INK, top='#74C0FC', bottom='#495057')
MOM = dict(adult=True, hair='#5C3D2E', top='#F783AC', bottom='#862E9C', long_hair=True, skirt=True)
GPA = dict(adult=True, old=True, bald=True, top='#E9ECEF', bottom='#868E96')
GMA = dict(adult=True, old=True, bun=True, hair='#ADB5BD', top='#D0BFFF', bottom='#5F3DC4', skirt=True)
BOY = dict(hair=INK, top='#FFD43B', bottom='#1C3F94')
GIRL = dict(hair='#5C3D2E', top='#B2F2BB', bottom='#E64980', skirt=True, long_hair=True)
UBOY = dict(hair=INK, top='#fff', bottom='#1C3F94')
UGIRL = dict(hair='#5C3D2E', top='#fff', bottom='#1C3F94', skirt=True, long_hair=True)
TEACH = dict(adult=True, hair='#5C3D2E', top='#E5DBFF', bottom='#495057', long_hair=True, skirt=True)
SC = {}
M = 1.45          # people were too small on a tablet: draw everyone bigger
_person, _top_of = person, top_of


def person(cx, by, s=1.0, **k):
    return _person(cx, by, s * M, **k)


def top_of(by, s=1.0, adult=False):
    return _top_of(by, s * M, adult)


BY = 388          # feet line for most scenes
K, A = 1.0, 1.08  # kid and adult scale indoors


def put(key, label_, body, **k):
    SC[key] = (room if k.pop('indoor', False) else svg)(label_, body, **k)


def basket(x, y):
    return f'<path d="M{n(x - 26)},{n(y - 4)} h52 l-6,30 h-40 Z" fill="#D9A066"/><path d="M{n(x - 18)},{n(y - 4)} q8,-14 18,-6 q10,-10 20,6" fill="#74C0FC"/>'


# ---- fam: family
b = sun(570, 60) + cloud(60, 60) + cloud(380, 45, .8) + house(190, 330, 260, 130)
b += heart(320, 108, 1.6) + heart(282, 92, .8, '#FF8FA3') + heart(358, 92, .8, '#FF8FA3')
b += person(95, BY, 1.0, pose='wave', **DAD) + person(545, BY, 1.0, pose='wave', **MOM)
b += person(200, BY, .85, face='happy', **BOY) + person(440, BY, .85, face='happy', **GIRL)
b += label(320, 372, 'รักกัน ช่วยกัน', '#FFF3BF')
put(('fam', 0), 'ครอบครัวยืนหน้าบ้าน มีหัวใจลอยอยู่ รักกันและช่วยกัน', b)

b = cloud(470, 50) + sun(70, 60) + house(220, 330, 200, 110, '#E7F5FF', '#228BE6')
b += person(130, BY, 1.05, pose='wave', **DAD) + person(320, BY, .9, pose='cheer', face='happy', **BOY) + person(510, BY, 1.05, pose='wave', **MOM)
b += label(130, top_of(BY, 1.05, True) - 22, 'พ่อ', w=64) + label(320, top_of(BY, .9) - 40, 'ลูก', w=64) + label(510, top_of(BY, 1.05, True) - 22, 'แม่', w=64)
b += label(320, 44, 'ครอบครัวเดี่ยว = พ่อ แม่ ลูก', '#FFF3BF')
put(('fam', 1), 'ครอบครัวเดี่ยว มีพ่อ แม่ และลูก', b)

b = cloud(560, 50, .8) + house(170, 330, 300, 110, '#FFF9DB', '#E8590C')
b += person(65, BY, .95, **GPA) + person(170, BY, .95, **GMA) + person(320, BY, .85, pose='cheer', face='happy', **BOY)
b += person(470, BY, .95, **DAD) + person(575, BY, .95, **MOM)
t = top_of(BY, .95, True) - 22
b += label(118, t, 'ปู่ ย่า ตา ยาย', w=150) + label(522, t, 'พ่อ แม่', w=100) + label(320, top_of(BY, .85) - 40, 'ลูก', w=64)
b += label(320, 44, 'ครอบครัวขยาย = มีปู่ ย่า ตา ยาย ด้วย', '#FFF3BF')
put(('fam', 2), 'ครอบครัวขยาย มีปู่ย่าตายาย พ่อ แม่ และลูก อยู่บ้านเดียวกัน', b)

b = sun(80, 60) + cloud(250, 50, .8)
b += building(410, 330, 200, 230, '#ADB5BD', 'ที่ทำงาน', sc='#E7F5FF')
b += house(30, 330, 160, 100)
b += person(290, BY, 1.15, pose='point', tie='#FA5252', item=lambda x, y: briefcase(x + 4, y + 4, 1.1 * M), **dict(DAD, top='#fff', bottom='#343A40'))
b += coin(240, 160, 16) + coin(276, 138, 16) + coin(312, 160, 16)
b += label(300, 60, 'หัวหน้าครอบครัว ทำงานหาเงิน', '#FFF3BF')
put(('fam', 4), 'พ่อใส่เนกไทถือกระเป๋าไปทำงานหาเงินเลี้ยงครอบครัว', b)

b = '<rect x="440" y="40" width="160" height="110" rx="10" fill="#fff" stroke="#DEE2E6" stroke-width="3"/>' + heart(520, 98, 1.6)
b += person(150, BY, A, pose='point', **MOM) + person(330, BY, K, pose='hold', face='happy', item=lambda x, y: book(x, y + 4, .72 * M, '#4DABF7', True), **BOY)
b += person(500, BY, A, pose='pointl', **DAD)
b += bubble(190, 110, 'ทำการบ้านก่อนนะลูก', 'b')
b += label(320, 40, 'เลี้ยงดู + อบรมสั่งสอน', '#FFF3BF')
put(('fam', 5), 'พ่อแม่เลี้ยงดูและสอนลูกให้เป็นคนดี', b, indoor=True)

b = '<rect x="30" y="40" width="140" height="110" rx="10" fill="#fff" stroke="#DEE2E6" stroke-width="3"/><path d="M50,130 l30,-40 l25,25 l20,-20 l30,35 Z" fill="#8CE99A"/>'
b += person(210, BY, 1.15, pose='hold', item=lambda x, y: book(x, y + 4, .8 * M, '#E67700', True), **GPA)
b += person(400, BY, K, face='happy', **GIRL) + person(530, BY, K, face='o', **BOY)
b += bubble(250, 120, 'สมัยก่อนนะหลาน...', 'bl')
b += label(450, 60, 'ให้คำแนะนำ เล่าประสบการณ์', '#FFF3BF')
put(('fam', 6), 'คุณตาถือหนังสือเล่าเรื่องสมัยก่อนให้หลานฟัง', b, indoor=True)

b = person(110, BY - 20, K, pose='raise', face='happy', **BOY)
b += desk(10, BY + 4, 200) + book(80, BY - 62, 1.1, '#4DABF7', True) + bag(175, BY - 72, .9)
b += person(320, BY, K, pose='point', face='happy', item=lambda x, y: broom(x, y + 80 * .9 * M, .9 * M), **GIRL)
b += person(510, BY, A, pose='hold', item=lambda x, y: basket(x, y), **MOM)
b += label(110, 70, 'ตั้งใจเรียน', '#E7F5FF') + label(330, 70, 'ช่วยงานบ้าน', '#EBFBEE') + label(520, 70, 'ทุกคนช่วยกัน', '#FFF3BF')
put(('fam', 7), 'ลูกตั้งใจเรียน และทุกคนในบ้านช่วยกันทำงานบ้าน', b, indoor=True)

b = paper(250, 14, 140, 134, 'ข้อตกลงในบ้าน', 4, True, '#FFF9DB')
b += person(90, BY, A, pose='raise', **DAD) + person(550, BY, A, pose='wave', **MOM)
b += person(240, BY, K, pose='cheer', face='happy', **BOY) + person(400, BY, K, pose='cheer', face='happy', **GIRL)
b += label(320, 176, 'บ้านสงบสุข สามัคคี', '#FFF3BF')
put(('fam', 9), 'ครอบครัวทำตามข้อตกลงในบ้าน บ้านจึงสงบสุขและสามัคคี', b, indoor=True)

b = tv(245, 70, 150, 100) + '<rect x="225" y="190" width="190" height="20" rx="8" fill="#B07B45"/>'
b += person(130, BY, K, face='o', **BOY) + person(510, BY, K, face='smile', **GIRL)
b += bubble(130, 160, 'ผลัดกันเลือกนะ', 'b') + bubble(510, 160, 'ตกลง เธอก่อน', 'b')
b += label(320, 250, 'คุยกันด้วยเหตุผล', '#FFF3BF')
put(('fam', 10), 'พี่น้องคุยกันด้วยเหตุผล ผลัดกันเลือกช่องทีวี', b, indoor=True)

b = bed(15, 262, 190) + check(110, 150, 18) + label(110, 110, 'เก็บที่นอน', '#EBFBEE')
b += switch(222, 120) + bulb(262, 90, False) + check(240, 205, 18) + label(250, 44, 'ปิดไฟ', '#EBFBEE')
b += door(545, 262, 80, 190)
b += person(400, BY, K, pose='wai', **BOY) + person(548, BY, A, **MOM)
b += bubble(380, 150, 'ขอไปเล่นได้ไหมครับ', 'b', size=17)
put(('fam', 12), 'ลูกที่ดีเก็บที่นอน ปิดไฟ และขออนุญาตแม่ก่อนออกไปเล่น', b, indoor=True)

b = '<rect x="60" y="190" width="120" height="72" rx="8" fill="#B07B45"/>' + vase(130, BY - 4, True)
b += person(300, BY, K, pose='wai', face='sad', **BOY) + person(500, BY, A, face='smile', **MOM)
b += bubble(290, 70, 'ผมทำแจกันแตกเองครับ ขอโทษครับ', 'b')
b += bubble(500, 160, 'ดีมากที่บอกความจริง', 'b', size=17)
b += label(130, 300, 'ไม่ซ่อน ไม่โทษน้อง', '#FFE3E3', '#C92A2A', size=17)
put(('fam', 13), 'ลูกทำแจกันแตก ยอมรับผิดและขอโทษแม่', b, indoor=True)

b = sink(20, 262) + bed(440, 262, 185)
b += person(105, BY, K, **BOY) + person(320, BY, K, pose='wave', face='happy', **UBOY)
b += label(105, 44, 'ล้างจาน', '#E7F5FF') + label(320, 44, 'ใส่ชุดนักเรียน', '#E7F5FF') + label(532, 44, 'เก็บที่นอน', '#E7F5FF')
b += check(105, 90, 16) + check(320, 90, 16) + check(532, 90, 16)
b += label(532, 330, 'หน้าที่ = ต้องทำ', '#FFF3BF')
put(('fam', 15), 'หน้าที่ของลูก ล้างจาน ใส่ชุดนักเรียน เก็บที่นอน', b, indoor=True)

b = '<rect x="285" y="30" width="70" height="70" rx="14" fill="#fff" stroke="#DEE2E6" stroke-width="3"/><path d="M320,45 v40 M300,65 h40" stroke="#FA5252" stroke-width="12" stroke-linecap="round"/>'
b += person(90, BY, A, **MOM) + person(225, BY, K, face='sick', **BOY) + thermometer(250, top_of(BY, K) + 70, 1)
b += person(480, BY, A, pose='pointl', glasses=True, item=lambda x, y: f'<path d="M{n(x)},{n(y)} q-20,16 -40,0" stroke="#495057" stroke-width="4" fill="none"/><circle cx="{n(x - 40)}" cy="{n(y)}" r="7" fill="#868E96"/>', **dict(adult=True, hair=INK, top='#fff', bottom='#74C0FC'))
b += label(490, 60, 'ไม่สบาย ได้ไปหาหมอ', '#E7F5FF') + label(490, 106, 'สิทธิ = ควรได้รับ', '#FFF3BF')
put(('fam', 16), 'ลูกไม่สบาย แม่พาไปหาหมอ เป็นสิทธิที่ควรได้รับ', b, sky='#E7F5FF', ground='#DEE2E6', gy=262)

b = door(260, 262, 120, 230, '#8B5E34', True) + '<rect x="278" y="60" width="84" height="40" rx="6" fill="#fff"/>' + text(320, 86, 'เคาะก่อนนะ', 16, '#C92A2A')
b += person(130, BY, K, face='angry', **BOY) + person(500, BY, K * .92, face='o', pose='pointl', **GIRL)
b += bubble(130, 150, 'ห้องของพี่นะ', 'b') + cross(500, 130, 24)
b += label(500, 72, 'ค้นห้องโดยไม่ขอ = ละเมิด', '#FFE3E3', '#C92A2A', size=18)
put(('fam', 17), 'ห้องส่วนตัวควรเคาะก่อนเข้า น้องค้นห้องโดยไม่ขอเป็นการละเมิด', b, indoor=True)

b = '<rect x="0" y="0" width="318" height="400" fill="#D3F9D8"/><rect x="322" y="0" width="318" height="400" fill="#E7F5FF"/><rect x="318" y="0" width="4" height="400" fill="#fff"/>'
b += '<rect x="0" y="290" width="318" height="110" fill="#8CE99A"/><rect x="322" y="290" width="318" height="110" fill="#E8C39E"/>'
b += '<path d="M20,140 v150 M110,140 v150 M20,140 h90" stroke="#fff" stroke-width="6" fill="none"/>'
b += person(190, BY, .9, pose='cheer', face='happy', **BOY) + ball(265, 366, 20)
b += ballot(500, 370, 1.25) + person(395, BY, .9, pose='point', face='happy', **UBOY)
b += label(160, 40, 'เตะบอลสนามหมู่บ้าน', size=19) + label(160, 84, 'สิทธิสาธารณะ', '#FFF3BF', size=19)
b += label(480, 40, 'เลือกหัวหน้าห้อง', size=19) + label(480, 84, 'สิทธิเลือกตั้ง', '#FFF3BF', size=19)
put(('fam', 18), 'เด็กเตะบอลที่สนามหมู่บ้านคือสิทธิสาธารณะ หย่อนบัตรเลือกหัวหน้าห้องคือสิทธิเลือกตั้ง', b, sky='#fff')

b = easel(110, 330, '<circle cx="90" cy="210" r="18" fill="#FFD43B"/><path d="M60,240 q30,-30 70,0" stroke="#40C057" stroke-width="8" fill="none"/>')
b += person(240, BY, .95, pose='pointl', face='happy', item=lambda x, y: palette(x - 6, y - 6, .6 * M), **GIRL)
b += person(440, BY, .95, pose='hold', face='happy', item=lambda x, y: book(x, y + 4, .72 * M, '#BE4BDB', True), **BOY)
b += bubble(440, 150, 'ผมคิดว่า...', 'b')
b += label(320, 44, 'เสรีภาพ = เลือกเองได้', '#FFF3BF') + label(560, 240, 'แต่อยู่ในกฎ', '#FFE3E3', '#C92A2A', size=18)
put(('fam', 19), 'เด็กเลือกวาดรูป อ่านการ์ตูน บอกความคิดเห็นได้เอง แต่ต้องอยู่ในกฎ', b)

b = ''
for i, (t1, t2, ic, c) in enumerate([('ต้องทำ', 'หน้าที่', broom(110, 230, 1.1), '#E7F5FF'), ('ควรได้รับ', 'สิทธิ', heart(320, 160, 2.6), '#FFF0F6'), ('เลือกเองได้', 'เสรีภาพ', palette(525, 165, 1.2), '#EBFBEE')]):
    x = 20 + i * 205
    b += panel(x, 30, 190, 340, c) + ic
    b += text(x + 95, 290, t1, 28, '#1C3F94') + text(x + 95, 334, '= ' + t2, 28, '#C92A2A')
put(('fam', 20), 'ทริกจำ 3 คำ ต้องทำคือหน้าที่ ควรได้รับคือสิทธิ เลือกเองได้คือเสรีภาพ', b, sky='#FFF9DB', ground='#FFF9DB', gy=400)

# ---- school
b = cloud(60, 60) + sun(580, 55) + school(260, 330, 300, 170)
b += person(140, BY, 1.15, pose='wave', tie='#1C3F94', glasses=True, **dict(adult=True, top='#fff', bottom='#343A40'))
b += label(140, top_of(BY, 1.15, True) - 24, 'ผู้อำนวยการ', '#FFF3BF') + label(410, 372, 'บริหาร ดูแลทั้งโรงเรียน', '#fff')
put(('school', 0), 'ผู้อำนวยการยืนหน้าโรงเรียน ดูแลบริหารทั้งโรงเรียน', b)

b = '<rect x="250" y="30" width="370" height="220" rx="10" fill="#fff" stroke="#DEE2E6" stroke-width="3"/>' + text(435, 64, 'ตารางสอน', 22, '#1C3F94')
cols = ['#FFC9C9', '#FFE8CC', '#D3F9D8', '#D0EBFF', '#E5DBFF']
subs = ['ไทย', 'คณิต', 'วิทย์', 'อังกฤษ', 'สังคม']
for r in range(4):
    b += text(278, 104 + r * 38, ['จ.', 'อ.', 'พ.', 'พฤ.'][r], 16, '#495057')
    for c2 in range(4):
        k = (r + c2) % 5
        b += f'<rect x="{302 + c2 * 76}" y="{82 + r * 38}" width="70" height="32" rx="5" fill="{cols[k]}"/>' + text(337 + c2 * 76, 104 + r * 38, subs[k], 15)
b += person(130, BY, 1.15, pose='point', glasses=True, **dict(TEACH, top='#FAB005'))
b += label(130, 50, 'รอง ผอ. ฝ่ายวิชาการ', '#FFF3BF', size=19) + label(435, 300, 'จัดตารางสอน', '#fff')
put(('school', 1), 'รองผู้อำนวยการฝ่ายวิชาการจัดตารางสอน', b, indoor=True)

b = board(180, 30, 290, 150, ('ก ข ค', '3 + 4 = 7'))
b += person(105, BY, 1.15, pose='point', **TEACH)
b += person(380, BY, .95, pose='raise', face='o', **UBOY) + person(530, BY, .95, face='happy', **UGIRL)
b += bubble(545, 180, 'อ๋อ เข้าใจแล้ว', 'b', size=17)
b += label(300, 196, 'ครู สอน อธิบาย', '#FFF3BF')
put(('school', 2), 'ครูสอนหน้ากระดาน อธิบายเมื่อนักเรียนไม่เข้าใจ', b, indoor=True)

b = cloud(80, 50) + school(310, 330, 290, 160)
b += person(160, BY, 1.15, pose='point', item=lambda x, y: broom(x, y + 80 * M, M), hat='cap', **dict(adult=True, top='#40C057', bottom='#2B8A3E'))
b += star(300, 300, 10, '#FFF') + star(590, 300, 10, '#fff')
b += label(160, top_of(BY, 1.15, True) - 26, 'นักการภารโรง', '#FFF3BF') + label(455, 372, 'สะอาด ปลอดภัย', '#fff')
put(('school', 3), 'นักการภารโรงกวาดทำความสะอาด ดูแลอาคารเรียนให้ปลอดภัย', b)

b = board(170, 20, 300, 90, ('ตั้งใจเรียน',))
for x, d in ((110, UBOY), (320, UGIRL), (530, dict(UBOY, hair='#5C3D2E'))):
    b += person(x, BY - 20, .95, pose='raise', face='happy', **d) + desk(x - 75, BY + 6, 150)
b += label(320, 168, 'ทำตามระเบียบ ร่วมกิจกรรม', '#FFF3BF')
put(('school', 4), 'นักเรียนตั้งใจเรียน ยกมือตอบ ทำตามระเบียบ', b, indoor=True)

b = ''
items = [('ไม่คุยตอนครูสอน', person(115, 330, .85, face='flat', **UBOY) + bubble(115, 100, 'ชู่ว์...', 'b')),
         ('ทิ้งขยะลงถัง', desk(250, 300, 120) + bin_(395, 300, s=1) + '<path d="M290,240 l8,10 l-10,8 Z" fill="#ADB5BD"/>'),
         ('ไม่ขีดเขียนโต๊ะ', desk(455, 300, 140) + '<path d="M475,244 q20,-10 30,0 t30,0" stroke="#ADB5BD" stroke-width="3" fill="none"/><rect x="548" y="224" width="44" height="8" rx="3" fill="#FCC419" transform="rotate(-30 570 228)"/>')]
for i, (t, inner) in enumerate(items):
    x = 15 + i * 205
    b += panel(x, 30, 200, 300, '#fff') + inner + label(x + 100, 360, t, '#FFF3BF', size=18, w=196)
b += check(195, 56, 18) + check(400, 56, 18) + check(605, 56, 18)
put(('school', 7), 'ในห้องเรียน ไม่คุยตอนครูสอน ทิ้งขยะลงถัง ไม่ขีดเขียนโต๊ะ', b, indoor=True)

b = '<rect x="20" y="180" width="320" height="110" rx="10" fill="#B07B45"/><rect x="30" y="190" width="300" height="60" rx="10" fill="#fff"/>'
b += head(105, 196, .95, face='sick') + '<path d="M140,190 q90,-30 180,0 v46 h-180 Z" fill="#74C0FC"/>' + thermometer(135, 214, .9)
b += person(500, BY, 1.15, pose='pointl', item=lambda x, y: phone(x, y - 10), **MOM)
b += bubble(490, 70, 'ขอลาป่วยให้ลูกค่ะ', 'b')
b += label(180, 90, 'ป่วยหนัก ลาหยุดได้', '#FFF3BF') + check(180, 140, 18)
put(('school', 8), 'ลูกป่วยหนักนอนพักบนเตียง แม่โทรขอลาป่วยกับครู', b, indoor=True)

b = panel(10, 20, 205, 320, '#EBFBEE') + panel(218, 20, 205, 320, '#EBFBEE') + panel(426, 20, 205, 320, '#EBFBEE')
b += slide_(30, 320) + person(160, 330, .75, face='happy', **BOY) + person(70, 330, .62, face='happy', **GIRL)
b += sink(236, 320, False) + person(380, 330, .72, pose='pointl', face='smile', **UGIRL)
b += person(475, 330, .72, pose='wai', **UBOY) + person(570, 330, .85, **TEACH)
b += label(112, 370, 'แบ่งกันเล่น', '#fff', size=18) + label(320, 370, 'ปิดก๊อกให้สนิท', '#fff', size=18) + label(528, 370, 'ไหว้ทักทายครู', '#fff', size=18)
b += check(190, 46, 18) + check(398, 46, 18) + check(606, 46, 18)
put(('school', 10), 'ควรทำ แบ่งกันเล่นสไลเดอร์ ปิดก๊อกน้ำให้สนิท ไหว้ทักทายครู', b, sky='#fff', ground='#fff', gy=400)

b = panel(10, 20, 205, 320, '#FFF5F5') + panel(218, 20, 205, 320, '#FFF5F5') + panel(426, 20, 205, 320, '#FFF5F5')
b += person(70, 330, .72, face='angry', pose='point', **BOY) + person(160, 330, .72, face='sad', **GIRL)
b += bag(335, 300, 1.3) + person(280, 330, .72, face='o', **UBOY)
b += person(480, 330, .72, face='open', **BOY) + person(575, 330, .72, face='sad', **GIRL) + text(528, 150, 'ฮ่า ๆ', 26, '#C92A2A')
b += label(112, 370, 'แย่ง ผลักเพื่อน', '#fff', size=18) + label(320, 370, 'วางของขวางทาง', '#fff', size=18) + label(528, 370, 'หัวเราะเยาะ', '#fff', size=18)
b += cross(190, 46, 18) + cross(398, 46, 18) + cross(606, 46, 18)
put(('school', 11), 'ไม่ควรทำ แย่งและผลักเพื่อน วางของขวางทาง หัวเราะเยาะเพื่อน', b, sky='#fff', ground='#fff', gy=400)

b = board(180, 20, 280, 130, ())
b += text(255, 70, 'ต้น', 24, '#fff') + text(255, 120, 'ฝน', 24, '#fff') + text(380, 70, '||||  ||', 26, '#FFE066') + text(380, 120, '|||', 26, '#FFE066')
for x, d, ps in ((90, UBOY, 'raise'), (240, UGIRL, 'raise'), (400, dict(UBOY, hair='#5C3D2E'), 'raise'), (550, dict(UGIRL, hair=INK), 'stand')):
    b += person(x, BY, .95, pose=ps, face='happy', **d)
b += label(320, 196, 'ยกมือเลือก = ประชาธิปไตย', '#FFF3BF')
put(('school', 13), 'นักเรียนยกมือเลือกหัวหน้าห้อง ครูนับคะแนนบนกระดาน', b, indoor=True)

b = easel(500, 330, '<path d="M460,230 l20,-30 l20,30 Z" fill="#FA5252"/><circle cx="530" cy="205" r="14" fill="#FFD43B"/>')
b += person(150, BY, 1.0, pose='raise', face='open', **UBOY)
b += bubble(185, 90, 'ขออนุญาตพูดครับ', 'bl')
b += person(390, BY, .95, pose='point', face='happy', item=lambda x, y: palette(x + 18, y - 4, .55 * M), **UGIRL)
b += label(150, 180, 'ยกมือ พูดสุภาพ', '#FFF3BF') + label(500, 44, 'วาดรูปตามใจ', '#FFF3BF')
put(('school', 14), 'ยกมือขออนุญาตแล้วพูดสุภาพ วาดรูปตามใจในวิชาศิลปะ', b, indoor=True)

b = cloud(80, 60) + cloud(420, 45) + snow(220, 90) + snow(540, 120, 12) + snow(330, 60, 8) + wind(40, 150) + wind(520, 200)
b += person(320, BY, 1.25, face='happy', sleeve='#F59F00', hat='wool', **dict(BOY, top='#F59F00', bottom='#1C3F94'))
yt = BY - 14 * 1.25 - 44 * 1.25
b += '<rect x="306" y="%s" width="28" height="12" fill="#fff"/>' % n(yt + 2) + star(306, yt + 26, 7, '#fff') + star(334, yt + 34, 6, '#FFD43B')
b += label(150, 250, 'เสื้อกันหนาวลายการ์ตูน', '#fff', size=19) + label(150, 292, 'ทับชุดนักเรียน', '#fff', size=19)
b += check(500, 250, 24) + label(500, 302, 'เสรีภาพในกฎ', '#FFF3BF')
put(('school', 15), 'อากาศหนาว ใส่เสื้อกันหนาวลายการ์ตูนทับชุดนักเรียนได้', b, sky='#A5D8FF', ground='#E7F5FF')

b = ''
for x, hair, sk, f, ps in [(100, INK, False, 'o', 'raise'), (250, '#FCC419', True, 'happy', 'stand'), (395, '#5C3D2E', False, 'smile', 'stand'), (540, INK, True, 'happy', 'stand')]:
    b += person(x, BY, .95, hair=hair, top='#fff', bottom='#1C3F94', skirt=sk, long_hair=sk, face=f, pose=ps)
b += bubble(140, 100, 'ผมว่าแบบนี้...', 'bl') + ear(330, 140, 1.5) + heart(470, 150, 1.3) + heart(570, 120, 1, '#FF8FA3')
b += label(320, 40, 'ฟังให้จบ • ยอมรับ • ไม่ล้อเลียน', '#FFF3BF')
put(('school', 17), 'เพื่อนต่างกันฟังกันจนจบ ยอมรับ และไม่ล้อเลียน', b, indoor=True)

# ---- comm: community
b = sun(580, 55) + cloud(250, 50, .8)
b += house(25, 290, 140, 90, '#FFF3BF', '#F08C00') + house(250, 290, 140, 90, '#E7F5FF', '#228BE6') + house(475, 290, 140, 90, '#EBFBEE', '#2F9E44')
b += person(95, BY, .95, pose='wave', **DAD) + person(225, BY, .8, pose='wave', face='happy', **GIRL) + person(390, BY, .95, pose='wai', **GMA)
b += person(540, BY, .95, pose='hold', item=lambda x, y: basket(x, y), **MOM)
b += label(320, 40, 'ชุมชน = อยู่ใกล้กัน พึ่งพากัน', '#FFF3BF')
put(('comm', 0), 'บ้านหลายหลังอยู่บริเวณเดียวกัน เพื่อนบ้านทักทายและช่วยเหลือกัน', b)

b = ''
jobs = [('ชาวนา', dict(adult=True, top='#4DABF7', bottom='#1864AB', hat='farmer'), '<path d="M30,340 v-34 M45,340 v-44 M60,340 v-30 M115,340 v-34 M130,340 v-42" stroke="#82C91E" stroke-width="5" stroke-linecap="round"/>'),
        ('พ่อค้า', dict(adult=True, top='#FFA8A8', bottom='#495057', hair='#5C3D2E'), '<rect x="180" y="300" width="80" height="22" rx="6" fill="#D9A066"/><circle cx="195" cy="294" r="10" fill="#FAB005"/><circle cx="218" cy="294" r="10" fill="#E03131"/><circle cx="241" cy="294" r="10" fill="#82C91E"/>'),
        ('ตำรวจ', dict(adult=True, top='#8B6B4A', bottom='#5E4630', hat='police', badge='#FFD43B'), ''),
        ('หมอ', dict(adult=True, top='#fff', bottom='#74C0FC', glasses=True), '')]
for i, (t, d, extra) in enumerate(jobs):
    x = 85 + i * 157
    b += panel(x - 74, 20, 148, 330, '#fff') + extra + person(x, 342, 1.0, pose='wave', **d)
    b += label(x, 60, t, '#FFF3BF', w=112)
b += label(320, 380, 'ทุกอาชีพพึ่งพากัน', '#fff')
put(('comm', 1), 'อาชีพต่างกัน ชาวนา พ่อค้า ตำรวจ หมอ ต้องพึ่งพากัน', b, sky='#E7F5FF', ground='#D3F9D8', gy=356)

b = '<rect x="15" y="15" width="610" height="300" rx="20" fill="#D3F9D8" stroke="#40C057" stroke-width="4" stroke-dasharray="14 10"/>'
b += text(320, 52, 'ตำบล', 28, '#2B8A3E')
for i, (x, y) in enumerate([(120, 110), (520, 110), (120, 240), (520, 240)]):
    b += f'<path d="M{x},{y} L320,200" stroke="#FCC419" stroke-width="5" stroke-dasharray="10 7"/>'
for i, (x, y) in enumerate([(120, 110), (520, 110), (120, 240), (520, 240)]):
    b += f'<circle cx="{x}" cy="{y}" r="60" fill="#fff" stroke="#ADB5BD" stroke-width="2"/>' + f'<g transform="translate({x - 34} {y - 44}) scale(.34)">{house(20, 200, 160, 110)}</g>' + text(x, y + 46, f'หมู่ {i + 1}', 18, '#495057')
b += person(320, 340, 1.05, pose='cheer', badge='#FFD43B', **dict(adult=True, top='#C9B37E', bottom='#6B5B3A'))
b += label(320, 378, 'กำนัน ดูแลทั้งตำบล', '#FFF3BF')
put(('comm', 10), 'กำนันดูแลตำบลซึ่งมีหลายหมู่บ้าน ประสานงานทุกหมู่บ้าน', b, sky='#fff', ground='#fff', gy=400)

b = '<rect x="350" y="40" width="260" height="44" rx="8" fill="#1C3F94"/>' + text(480, 70, 'หน่วยเลือกตั้ง', 22, '#fff')
b += '<rect x="360" y="84" width="10" height="160" fill="#ADB5BD"/><rect x="590" y="84" width="10" height="160" fill="#ADB5BD"/>'
b += ballot(480, 300, 1.45)
b += person(80, BY, 1.0, **GMA) + person(185, BY, 1.0, **DAD) + person(300, BY, 1.0, pose='point', **MOM)
b += person(590, BY, .75, face='o', **BOY)
b += label(180, 70, 'ผู้ใหญ่ไปเลือกตั้ง', '#FFF3BF') + label(180, 116, 'สิทธิทางการเมือง', '#fff', size=19)
put(('comm', 11), 'ผู้ใหญ่เข้าแถวหย่อนบัตรเลือกผู้ใหญ่บ้าน ใช้สิทธิทางการเมือง', b, sky='#E7F5FF', ground='#E9ECEF', gy=330)

b = sun(580, 55) + river(300, 100) + fish(110, 362, .8) + fish(480, 372, .7, '#FCC419')
b += bin_(260, 300, s=1.25) + person(150, 300, .95, pose='point', item=lambda x, y: '<path d="M' + n(x + 6) + ',' + n(y - 8) + ' l12,6 l-6,12 l-12,-4 Z" fill="#ADB5BD"/>', face='happy', **BOY)
b += check(260, 150, 22) + label(260, 102, 'ทิ้งลงถัง', '#EBFBEE')
b += cross(470, 150, 22) + label(470, 102, 'ห้ามทิ้งลงแม่น้ำ', '#FFE3E3', '#C92A2A')
put(('comm', 13), 'เด็กทิ้งขยะลงถัง ไม่ทิ้งลงแม่น้ำลำคลอง ปลาในน้ำจึงอยู่ได้', b, ground='#8CE99A', gy=300)

b = house(20, 330, 190, 120, '#FFF3BF', '#F08C00') + house(440, 330, 180, 110, '#E7F5FF', '#228BE6')
b += speaker(250, 170, True) + text(255, 230, '→', 30, '#495057') + speaker(250, 270, False)
b += person(330, BY, .95, pose='wai', face='sad', **BOY) + person(530, BY, 1.05, pose='pointl', face='flat', **GPA)
b += bubble(330, 60, 'ขอโทษครับ จะเบาเสียงลง', 'b')
put(('comm', 14), 'ถูกเพื่อนบ้านเตือนเรื่องเสียงดัง เด็กขอโทษและลดเสียงทันที', b)

b = sun(570, 55) + cloud(70, 60) + tree(580, 330, .8)
b += person(90, BY, .9, pose='point', face='happy', item=lambda x, y: bin_(x + 4, y + 52 * M, s=.5 * M, sign=False), **BOY)
b += person(225, BY, .9, pose='point', face='happy', item=lambda x, y: broom(x, y + 80 * .85 * M, .85 * M), **GIRL)
b += person(370, BY, 1.0, pose='point', face='happy', item=lambda x, y: tree(x + 14, y + 40 * M, .3 * M), **DAD)
b += person(490, BY, 1.0, pose='cheer', face='happy', **MOM)
b += heart(320, 120, 1.4) + label(320, 44, 'จิตอาสา ช่วยกัน = สามัคคี', '#FFF3BF')
put(('comm', 15), 'คนในชุมชนร่วมกันทำจิตอาสา เก็บขยะ กวาดถนน ปลูกต้นไม้', b)

b = cloud(40, 50) + sun(600, 50)
b += '<rect x="0" y="250" width="640" height="80" fill="#868E96"/><path d="M0,290 h640" stroke="#fff" stroke-width="5" stroke-dasharray="30 20"/>'
b += '<rect x="150" y="120" width="340" height="22" rx="6" fill="#4DABF7"/><rect x="170" y="142" width="16" height="108" fill="#1C7ED6"/><rect x="454" y="142" width="16" height="108" fill="#1C7ED6"/>'
b += '<path d="M120,250 L170,140 M520,250 L470,140" stroke="#1C7ED6" stroke-width="14" stroke-linecap="round"/>'
b += label(320, 104, 'สะพานลอย', '#fff')
b += tree(70, 250, .65) + slide_(540, 250)
b += label(110, 372, 'ต้นไม้ สวน', '#fff') + label(320, 372, 'ถนน', '#fff') + label(560, 372, 'สนามเด็กเล่น', '#fff')
b += label(320, 40, 'ของส่วนรวม ช่วยกันรักษา', '#FFF3BF')
put(('comm', 16), 'ของส่วนรวม สะพานลอย ถนน สวนสาธารณะ ต้นไม้ สนามเด็กเล่น', b, ground='#8CE99A', gy=330)

b = sun(70, 60) + cloud(450, 50) + house(400, 330, 210, 110, '#FFF9DB', '#E8590C')
b += person(170, BY, .95, pose='wai', face='happy', **UBOY)
b += person(320, BY, 1.1, pose='wai', face='happy', **GMA)
b += bubble(170, 160, 'สวัสดีครับคุณยาย', 'b') + heart(320, 120, 1.2)
b += label(320, 44, 'ไหว้ทักทายผู้ใหญ่ = มารยาทไทย', '#FFF3BF')
put(('comm', 17), 'เด็กไหว้ทักทายคุณยาย เป็นมารยาทไทย', b)

b = '<circle cx="580" cy="56" r="28" fill="#FFF3BF"/><circle cx="568" cy="48" r="26" fill="#364FC7"/>' + star(100, 50, 8, '#fff') + star(300, 70, 6, '#fff') + star(450, 40, 7, '#fff')
b += house(15, 330, 200, 120, '#E7F5FF', '#1C3F94') + fence(260, 640, 330, 110)
b += person(470, 236, .85, face='flat', hat='mask', pose='cheer', **dict(adult=True, top='#343A40', bottom='#212529'))
b += person(190, BY, .9, face='o', pose='pointl', **BOY) + person(70, BY, 1.05, face='o', **DAD)
b += bubble(170, 150, 'พ่อครับ มีคนปีนรั้ว', 'b')
b += label(150, 90, 'รีบบอกผู้ใหญ่', '#FFF3BF') + cross(380, 100, 20) + label(380, 54, 'ไม่เข้าไปจับเอง', '#FFE3E3', '#C92A2A', size=18)
put(('comm', 20), 'ตอนกลางคืนเห็นคนแปลกหน้าปีนรั้ว เด็กรีบบอกพ่อ ไม่เข้าไปจับเอง', b, sky='#364FC7', ground='#2B8A3E')
