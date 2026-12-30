"""เอามินิเกม 20 แบบจากเกมหนีผี (assets/chase/js) มาทำเป็น assets/mini/games.js ของเกม "มินิเกม"

ใช้:  python3 _tools/mini/port.py
วิธีเล่นเหมือนเดิมทุกเกม เปลี่ยนแค่แผ่นพื้น สีที่ตีกัน และคำที่น่ากลัวหรือพูดถึงเสียงดัง  ไม่แก้ games.js เอง
แก้มินิเกมในเกมหนีผีแล้วรันใหม่ได้เลย ถ้าข้อความต้นฉบับเปลี่ยนจนหาไม่เจอ สคริปต์จะหยุดบอก
"""
import os, re
D=os.path.dirname(os.path.abspath(__file__)); ROOT=os.path.join(D,'..','..'); R=os.path.join(ROOT,'assets/chase/js'); OUT={}
ALL={ # สีเดิม → สีใหม่ ใช้ทุกไฟล์
'#14180f':'#2b2d42','#d8432a':'#ff5a4a','#e3b02c':'#ffc93c','#3f8fc4':'#3fa7f0','#4ea65f':'#45bf63','#e9e3cf':'#fff3d6','#c77fd0':'#b57bee',
'#ddd6bd':'#fffaf0','#8d8a78':'#a9bbd6','#4a4436':'#ffffff','#7ddc8c':'#4fd16a','#7c2a1e':'#c2402f',
'#0c100d':'#4a5a96','#0b0d0c':'#4a5a96','#0b0d0a':'#3d4a7a','#2a2d27':'#6c7cab','#24281f':'#5b6b9a','#4a4d40':'#8fa0cf',
'#5a4632':'#d59a63','#4a3a28':'#d9a066','#77756a':'#c3d0ea','#5b5a4c':'#8fa0cf','#f0c53a':'#ffd23f','#f0d27a':'#ffdf7a',
'#b39a62':'#ffc93c','#8c7748':'#ffeab0','#cfc9b4':'#e6edf8','#c98a3a':'#ff9f43','#d9962c':'#ff9f43'}
A={'#b9b49c':'#d5dcf0','#22332f':'#4573bd','#f1e6c4':'#ffffff','#a9b8b4':'#dff1fa','#1d1710':'#9a6538','#6d7f78':'#ffe9b8','#040706':'#34407a',
'#16303a':'#2f78bd','#0a1a22':'#24568f','#d3caa8':'#fff3d6','#6f8f66':'#8be39c',
'#31506b':'#7cc8f5','#d99a5b':'#ffdca6','#4a5d57':'#9ad68f','#36483f':'#62b96e','#2f6d78':'#3f9fd8','#c9bb93':'#fff3d6','#93402f':'#e2543a','#2a2f2a':'#7a5138','#7a4a2c':'#c0703a','#5b3a22':'#8a5a34','#20242a':'#3b3550',
'rgba(120,140,136,.16)':'rgba(140,185,215,.2)','rgba(225,235,232,.16)':'rgba(255,255,255,.3)','rgba(0,0,0,.6)':'rgba(43,45,66,.35)','rgba(20,24,20,':'rgba(90,110,150,'}
B={'#b9b49c':'#7c8db5','#23261f':'#eaf3ff','#efe8d2':'#fffdf5','#c9c1a4':'#dde4f0','#5f6f74':'#ffe3a3','#77826f':'#d3f0c4','#7c5a2a':'#c3cfe4','#2a2417':'#7383a6','#26708a':'#3fa7f0','#2b2a22':'#fff6dc',
'rgba(170,220,236,.9)':'rgba(70,170,238,.92)','rgba(38,112,138,.72)':'rgba(62,160,235,.7)','#bfe6f0':'#8fd3f7'}
M={'#5fb4d6':'#3fa7f0','#c5ecf8':'#c9ecff','#8a6a4a':'#c6d2e4','#a98a66':'#f4f8fd','rgba(0,0,0,.34)':'rgba(255,255,255,.6)','rgba(221,214,189,.07)':'rgba(80,130,190,.14)','rgba(190,235,250,.85)':'rgba(63,167,240,.9)','#fff6c8':'#ffb200',
'rgba(216,67,42,':'rgba(255,120,90,','jolt * .35':'jolt * .2'}
W={'ผิดสี ไฟช็อตดังไปทั้งตึก':'คนละสีกัน ลองดูสีอีกที','ผิดลำดับ เสียงดังมาก ดูใหม่อีกครั้ง':'ยังไม่ใช่ลำดับนี้ ดูใหม่อีกครั้งนะ','ท่อยังไม่ต่อกัน น้ำพุ่งเสียงดัง':'ท่อยังไม่ต่อกัน ดูตรงที่น้ำไหลออก',
'ผิดช่อง ปุ่มหล่นดังแกร๊ง':'ช่องนี้เป็นเลขอื่น ลองนับดูนะ','ไม่ตรงชั้น ลิฟต์กระแทกเสียงดัง':'ยังไม่ตรงเส้น ลองใหม่ได้เลย','หนักไป ลิฟต์ร้องเอี๊ยด':'มากไปแล้ว เอาออกบ้างนะ','เบาไป ลิฟต์ร้องเอี๊ยด':'ยังน้อยไป เพิ่มอีกหน่อย',
'ไม่ใช่ช่องนี้ กระดาษดังแควก':'ไม่ใช่ช่องนี้ ลองช่องอื่นนะ','เลขไม่ถูก เสียงเตือนดัง':'ยังไม่ใช่ ดูเลขใต้กระจกอีกที','ตรงนี้เหมือนกัน เครื่องร้องดัง':'ตรงนี้เหมือนกัน หาจุดอื่นนะ','ยังมีเลขน้อยกว่า แฟ้มหล่นดัง':'ยังมีเลขที่น้อยกว่านี้นะ','ไม่ใช่ชิ้นนี้ ของหล่นดัง':'ไม่ใช่ชิ้นนี้ ดูรูปข้างบนอีกที',
'ใหญ่ไป ฟันเฟืองขูดดัง':'ใหญ่ไป ลองตัวเล็กกว่านี้','เล็กไป เฟืองหล่นดัง':'เล็กไป ลองตัวใหญ่กว่านี้','แรงดันต่ำไป ไอน้ำพุ่งดังฟู่':'เร็วไปนิด กดค้างให้นานอีกหน่อย','แรงดันสูงไป ไอน้ำพุ่งดังฟู่':'เลยไปนิด ปล่อยให้เร็วขึ้นนะ','คนละลาย ถังน้ำล้มดัง':'คนละลายกัน ลองดูอีกที',
'น้ำเต็มแล้ว น้ำทะลักเสียงดัง':'น้ำเต็มแล้ว ไม่เป็นไร ทำต่อได้เลย','ผิดจังหวะ ปั๊มกระแทกดัง':'รอให้ปุ่มสว่างก่อนนะ','ไขไม่เข้า ลูกกุญแจดังแกร๊ก':'ดอกนี้รอยไม่ตรง ลองดอกอื่นนะ','โดนขอบ กุญแจดังแกร๊ก เริ่มใหม่':'โดนขอบแล้ว เริ่มใหม่ได้เลย'}
used=set()
def port(f,maps,edits=()):
    s=open(os.path.join(R,f),encoding='utf8').read()
    for a,b in edits: assert s.count(a)==1,(f,a[:50],s.count(a)); s=s.replace(a,b)
    m={}; [m.update(x) for x in maps]; m.update(W)
    s=re.sub('|'.join(re.escape(k) for k in sorted(m,key=len,reverse=True)),lambda x:(used.add((f,x[0])),m[x[0]])[1],s)
    OUT[f]=s
src=open(os.path.join(R,'mini.js'),encoding='utf8').read()
i=src.index('  const plate = '); j=src.index('\n',i)
plate="""  // แผ่นพื้นสดใสแผ่นเดียวใช้ทุกเกม
  const plate = canvas(N * 2, N * 2, c => { c.scale(2, 2); c.fillStyle = '#bfe6fb'; c.fillRect(0, 0, N, N); c.fillStyle = 'rgba(255,255,255,.34)'; for (let y = 0; y < 10; y++) for (let x = 0; x < 10; x++) { c.beginPath(); c.arc(x * 40 + (y % 2 ? 20 : 0), y * 40, 5, 0, 7); c.fill(); } });"""
port('mini.js',[ALL,M],[(src[i:j],plate),
 # ปุ่มไฟ: รองพื้นขาว ตอนดับเป็นสีอ่อน ตอนติดสีเต็ม
 ("g.fillStyle = COL[i]; g.globalAlpha = l ? 1 : mode === 'input' ? .55 : .32;","g.fillStyle = '#fff'; g.beginPath(); g.arc(x, y, 45, 0, 7); g.fill(); g.fillStyle = COL[i]; g.globalAlpha = l ? 1 : mode === 'input' ? .6 : .3;"),
 ("if (l) { const q = g.createRadialGradient(x, y, 10, x, y, 80); q.addColorStop(0, 'rgba(255,255,255,.85)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.beginPath(); g.arc(x, y, 80, 0, 7); g.fill(); }","if (l) { g.strokeStyle = '#fff'; g.lineWidth = 7; g.beginPath(); g.arc(x, y, 41, 0, 7); g.stroke(); g.strokeStyle = COL[i]; g.lineWidth = 5; g.beginPath(); g.arc(x, y, 55, 0, 7); g.stroke(); }"),
 ("fin -= dt; g.fillStyle = 'rgba(125,220,140,.22)'; g.fillRect(0, 0, N, N);","fin -= dt;"),
 # จบเกมแล้วค้างภาพไว้ให้หน้าเว็บขึ้นปุ่มถัดไป
 ("if (fin <= 0) { M.close(); hooks.done(); }","if (fin <= 0) { cur = null; hooks.done(); }"),
 # วาดภาพนิ่งให้เมนู
 ("  const at_ = e =>","  M.shot = (id, n) => { cv.width = cv.height = N; cur = KIND[id](); if (id === 'wire') for (let i = 0; i < 2; i++) { const [a, b] = cur.solve(); cur.down(...a); cur.up(...b); } for (let i = 0; i < n; i++) { g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(plate, 0, 0, N, N); cur.draw(.05); } cur = null; };\n  const at_ = e =>"),
 ("M.close = () => { cur = null; box_.hidden = true; };","M.close = () => { cur = null; fin = 0; };"),
 ("  $('mQuit').addEventListener('click', () => { if (cur && fin <= 0) { S.click(); hooks.quit(); } });\n",""),
 # ชื่อช่องบนหน้าเว็บ
 ("cv = $('mc')","cv = $('mgC')"),("$('mTip')","$('mgTip')"),
 ("box_.hidden = false; $('mTitle').textContent = s.title; ",""),("const $ = id => document.getElementById(id), box_ = $('mini'), cv","const $ = id => document.getElementById(id), cv"),
])
port('mini-a.js',[ALL,A],[("g.lineTo(118 + s * 110, Y + 10); g.fill(); }","g.lineTo(118 + s * 110, Y + 10); g.closePath(); g.strokeStyle = INK; g.lineWidth = 5; g.lineJoin = 'round'; g.stroke(); g.fill(); }"),
 ("if (on.has(i)) on.delete(i); else on.add(i); S.turn(); return;","if (on.has(i)) on.delete(i); else on.add(i); tip(`เลือกตุ้มให้รวมกันได้ ${T} แล้วกดยก`); S.turn(); return;")]); port('mini-b.js',[ALL,B],[("180, 344, 18, IVORY","180, 344, 20, INK")])
miss=[k for k in list(A)+list(B)+list(M)+list(W) if not any(u[1]==k for u in used)]
assert not miss,('หาไม่เจอในต้นฉบับ',miss)
js='\n'.join([open(os.path.join(D,'base.js'),encoding='utf8').read()]+[OUT[f] for f in ('mini.js','mini-a.js','mini-b.js')])
js='// สร้างจาก _tools/mini/port.py ไม่แก้ไฟล์นี้เอง · เกมหนีผีตัวเดิม: assets/chase/js/mini*.js\nwindow.MiniGames = (() => {\n'+js.rstrip()+'\nreturn { G, canvas };\n})();\n'
open(os.path.join(ROOT,'assets/mini/games.js'),'w',encoding='utf8',newline='\n').write(js); print('assets/mini/games.js',len(js.encode()))
