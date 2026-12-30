"""เอาเกม Little Builder (สร้างบ้าน) จากโฟลเดอร์ต้นฉบับมาวางใน assets/build/

ใช้:  python3 _tools/build/import.py <โฟลเดอร์ต้นฉบับของเกม>
ต้นฉบับคือหน้าเว็บที่เปิดเล่นได้เอง (index.html js/ lib/ fonts/) สคริปต์นี้แก้แค่หน้าแรกให้อยู่ในเว็บได้:
ไม่ให้ค้นเจอ เปิดตรงๆ แล้วพากลับหน้าเกม ปุ่มออก และเลขเวอร์ชันท้ายไฟล์  ไฟล์ของเว็บเอง (site.js) ไม่ถูกแตะ
"""
import os, re, shutil, sys

src = sys.argv[1]
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'assets', 'build')
for d in ('js', 'lib', 'fonts', 'img'):
    shutil.rmtree(os.path.join(out, d), ignore_errors=True)
    shutil.copytree(os.path.join(src, d), os.path.join(out, d), copy_function=shutil.copyfile)

page = open(os.path.join(src, 'index.html'), encoding='utf-8').read()


def swap(pattern, new):
    global page
    page, n = re.subn(pattern, lambda m: new, page, flags=re.S)
    assert n == 1, f'หน้าต้นฉบับเปลี่ยนไป หาไม่เจอ: {pattern}'


files = re.findall(r'<script src="([^"]+)"></script>', page)
swap(r'<meta name="claude:search"[^>]*>', '<meta name="robots" content="noindex">\n<!-- หน้านี้เปิดผ่าน assets/build.js ในหน้าเกมของเว็บเท่านั้น เปิดตรงๆ จะพากลับไปที่หน้าเกม แก้ด้วย _tools/build/import.py -->')
swap(r'</style>', '''/* ปุ่มออกของเว็บ: หน้าแรกกับหน้าจบอยู่มุมขวาบน ตอนเล่นอยู่ใต้ปุ่มเสียง (มุมขวาบนเป็นบ้านตัวอย่าง) */
#exit{position:fixed;right:calc(12px + var(--r));top:calc(12px + var(--t));width:48px;height:48px;padding:10px;border-radius:15px;background:var(--paper);box-shadow:0 3px 0 var(--line)}
#exit:active{transform:translateY(3px);box-shadow:none}
[data-v=play] #exit{right:calc(172px + var(--r));top:calc(68px + var(--t))}
@media(max-width:720px){#exit{width:44px;height:44px;padding:9px}[data-v=play] #exit{right:calc(10px + var(--r));top:calc(226px + var(--t))}}
@media(max-width:720px) and (max-aspect-ratio:1/1){.top{top:calc(70px + var(--t))}}
@media(max-width:720px) and (min-aspect-ratio:1/1){[data-v=play] #exit{right:calc(130px + var(--r));top:calc(62px + var(--t))}}
@media(max-height:480px){[data-v=play] #exit{right:calc(140px + var(--r));top:calc(66px + var(--t))}}
</style>''')
swap(r'(<script src="[^"]+"></script>\s*)+', '''<button id="exit" type="button" aria-label="ออกจากเกม"><svg viewBox="0 0 48 48"><path d="M10 10l28 28M38 10L10 38" fill="none" stroke="#2b2320" stroke-width="8" stroke-linecap="round"/></svg></button>
<script>
if (parent === window || !parent.BuildHost) location.replace('../../#/game/build');
else [%s].forEach(function (f) { document.write('<script src="' + f + '.js' + location.search + '"><\\/script>'); }); // เลขเวอร์ชันท้ายไฟล์ตามหน้าที่เปิด
</script>
''' % ', '.join(f"'{f[:-3]}'" for f in ['site.js'] + files))
open(os.path.join(out, 'index.html'), 'w', encoding='utf-8').write(page)
print(len(files), 'ไฟล์')
