"""เอาเกมหนีผีจากโฟลเดอร์ต้นฉบับมาวางใน assets/chase/

ใช้:  python3 _tools/chase/import.py <โฟลเดอร์ต้นฉบับของเกม>
ต้นฉบับคือหน้าเว็บที่เปิดเล่นได้เอง (index.html js/ lib/ fonts/ img/) สคริปต์นี้แก้แค่หน้าแรกให้อยู่ในเว็บได้:
ไม่ให้ค้นเจอ เปิดตรงๆ แล้วพากลับหน้าเกม ปุ่มออก และเลขเวอร์ชันท้ายไฟล์  ไฟล์ของเว็บเอง (site.js) ไม่ถูกแตะ
"""
import os, re, shutil, sys

src = sys.argv[1]
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'assets', 'chase')
for d in ('js', 'lib', 'fonts', 'img'):
    shutil.rmtree(os.path.join(out, d), ignore_errors=True)
    shutil.copytree(os.path.join(src, d), os.path.join(out, d), copy_function=shutil.copyfile)

page = open(os.path.join(src, 'index.html'), encoding='utf-8').read()


def swap(pattern, new):
    global page
    page, n = re.subn(pattern, lambda m: new, page, flags=re.S)
    assert n == 1, f'หน้าต้นฉบับเปลี่ยนไป หาไม่เจอ: {pattern}'


files = re.findall(r'<script src="([^"]+)"></script>', page)
swap(r'<meta name="claude:search"[^>]*>', '<meta name="robots" content="noindex">\n<!-- หน้านี้เปิดผ่าน assets/chase.js ในหน้าเกมของเว็บเท่านั้น เปิดตรงๆ จะพากลับไปที่หน้าเกม แก้ด้วย _tools/chase/import.py -->')
swap(r'</style>', '''/* ปุ่มออกของเว็บ: มุมขวาบนทุกหน้า ตอนเดินในตึกซ่อนไว้ (เป็นที่ของแผนที่) จอเตี้ยตอนอยู่ในลิฟต์ย้ายไปต่อจากปุ่มเสียง */
#exit{position:fixed;z-index:1;right:calc(12px + env(safe-area-inset-right));top:calc(12px + env(safe-area-inset-top));min-height:44px;padding:0 16px;border-radius:6px;background:rgba(8,14,11,.72);font-size:15px}
[data-v=hall] #exit{display:none}
@media(max-height:480px){[data-v=lift] #exit{right:auto;left:calc(200px + env(safe-area-inset-left))}}
</style>''')
swap(r'(<script src="[^"]+"></script>\s*)+', '''<button id="exit" type="button">ออกจากเกม</button>
<script>
if (parent === window || !parent.ChaseHost) location.replace('../../#/game/chase');
else [%s].forEach(function (f) { document.write('<script src="' + f + '.js' + location.search + '"><\\/script>'); }); // เลขเวอร์ชันท้ายไฟล์ตามหน้าที่เปิด
</script>
''' % ', '.join(f"'{f[:-3]}'" for f in ['site.js'] + files))
open(os.path.join(out, 'index.html'), 'w', encoding='utf-8').write(page)
print(len(files), 'ไฟล์')
