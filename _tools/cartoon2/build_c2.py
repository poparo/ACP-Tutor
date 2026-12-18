# Build assets/cartoon2.js from the scene modules. Usage: python3 build_c2.py OUT.js SVGDIR
import sys, os, json, importlib
out, sdir = sys.argv[1], sys.argv[2]
os.makedirs(sdir, exist_ok=True)
allsc = {}
for mod in ('scenes_social', 'scenes_english'):
    try:
        m = importlib.import_module(mod)
    except ModuleNotFoundError as e:
        if e.name == mod: continue
        raise
    for (chap, i), v in m.SC.items():
        allsc[f'c2_{chap}_{i}'] = v
for k, v in allsc.items():
    open(os.path.join(sdir, k + '.svg'), 'w', encoding='utf-8').write(v)
js = ('/* การ์ตูนแบบ 2 ทุกหน้าเรื่องเล่าวิชาสังคมและอังกฤษ (ไป๊สั่ง 17 ธ.ค.) สร้างจาก _tools ไม่ต้องแก้มือ */\n'
      '(function () {\n  var S = window.STORY = window.STORY || { photos: {}, svg: {} }; S.svg = S.svg || {};\n'
      + ''.join(f'  S.svg[{json.dumps(k)}] = {json.dumps(v, ensure_ascii=False)};\n' for k, v in allsc.items()) + '})();\n')
open(out, 'w', encoding='utf-8').write(js)
print('scenes', len(allsc), 'bytes', len(js.encode()))
