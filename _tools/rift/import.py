"""เอาเกม Rift Monster Shooter (ล่าผีภาพบล็อก) จากโฟลเดอร์ต้นฉบับมาวางใน assets/rift/

ใช้:  python3 _tools/rift/import.py <โฟลเดอร์ต้นฉบับของเกม>
ตั้งแต่ v2.51.0 ต้นฉบับคือชุดรวม rift-merge/game (ปืน 20 แบบ ยิงเอง มุมมอง ห้องรอ) อย่าวางจากชุดเก่า hunt-1 เพราะจะทับของพวกนี้หาย
v2.55.1 กับ v2.56.0 (ปืนเหมือนจริง 10 กระบอก เกราะ กระสุนเข้ากลางเป้า) แก้ใน assets/rift ตรงๆ ต้องย้ายกลับเข้าต้นฉบับก่อนวางทับ ไม่งั้นหาย
ต้นฉบับคือหน้าเว็บที่เปิดเล่นได้เอง (index.html style.css js/ lib/ fonts/) สคริปต์นี้แก้แค่หน้าแรกให้อยู่ในเว็บได้:
ไม่ให้ค้นเจอ เปิดตรงๆ แล้วพากลับหน้าเกม ปุ่มออก และเลขเวอร์ชันท้ายไฟล์  ไฟล์ของเว็บเอง (site.js) ไม่ถูกแตะ
"""
import os, re, shutil, sys

src = sys.argv[1]
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'assets', 'rift')
for d in ('js', 'lib', 'fonts'):
    shutil.rmtree(os.path.join(out, d), ignore_errors=True)
    shutil.copytree(os.path.join(src, d), os.path.join(out, d), copy_function=shutil.copyfile)
shutil.copyfile(os.path.join(src, 'style.css'), os.path.join(out, 'style.css'))

page = open(os.path.join(src, 'index.html'), encoding='utf-8').read()


def swap(pattern, new):
    global page
    page, n = re.subn(pattern, lambda m: new, page, flags=re.S)
    assert n == 1, f'หน้าต้นฉบับเปลี่ยนไป หาไม่เจอ: {pattern}'


files = re.findall(r'<script src="([^"]+)"></script>', page)
swap(r'<meta name="claude:search"[^>]*>', '<meta name="robots" content="noindex">\n<!-- หน้านี้เปิดผ่าน assets/rift.js ในหน้าเกมของเว็บเท่านั้น เปิดตรงๆ จะพากลับไปที่หน้าเกม แก้ด้วย _tools/rift/import.py -->')
swap(r'<link rel="stylesheet" href="style.css">', """<script>document.write('<link rel="stylesheet" href="style.css' + location.search + '">');</script>
<style>
/* ปุ่มออกของเว็บ: มุมซ้ายบนของหน้าแรกกับหน้าชนะ ตอนเล่นกดหยุดเกมแล้วกลับหน้าแรกก่อน */
#exit{position:fixed;z-index:2;display:none;left:calc(12px + var(--sl));top:calc(12px + var(--st));width:46px;height:46px;padding:12px;background:var(--paper);box-shadow:inset 0 0 0 4px var(--ink)}
#exit svg{display:block;width:100%;height:100%}
[data-v=title] #exit,[data-v=end] #exit{display:block}
</style>""")
swap(r'(<script src="[^"]+"></script>\s*)+', '''<button id="exit" type="button" aria-label="ออกจากเกม"><svg viewBox="0 0 22 22" aria-hidden="true"><path d="M3 3l16 16M19 3L3 19" fill="none" stroke="#2b1b4d" stroke-width="5"/></svg></button>
<script>
if (parent === window || !parent.RiftHost) location.replace('../../#/game/rift');
else [%s].forEach(function (f) { document.write('<script src="' + f + '.js' + location.search + '"><\\/script>'); }); // เลขเวอร์ชันท้ายไฟล์ตามหน้าที่เปิด
</script>
''' % ', '.join(f"'{f[:-3]}'" for f in ['site.js'] + files))
open(os.path.join(out, 'index.html'), 'w', encoding='utf-8').write(page)
print(len(files), 'ไฟล์')
