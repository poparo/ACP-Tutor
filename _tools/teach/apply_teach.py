"""ใส่บทครูสอน (teach) ลงหน้าเรื่องเล่า: python3 _tools/teach/apply_teach.py
บทอยู่ใน social.py / english.py เรียงตามหน้าเรื่องเล่า (ไม่นับหน้าเกม 🎮)"""
import json, os, re, sys, importlib.util
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
PATH = os.path.join(ROOT, 'data/p2/t2-mid.json')
def mod(n):
    sp = importlib.util.spec_from_file_location(n, os.path.join(HERE, n + '.py')); m = importlib.util.module_from_spec(sp); sp.loader.exec_module(m); return m.T
d = json.load(open(PATH, encoding='utf-8'))
subj = {s['id']: s for s in d['subjects']}
bad = 0; n = 0
for sid in ('social', 'english'):
    T = mod(sid)
    for ch in subj[sid]['chapters']:
        if ch['id'] not in T: continue
        pages = [p for p in ch['story']['panels'] if not (p.get('chip') or '').startswith('🎮')]
        tx = T[ch['id']]
        if len(tx) != len(pages): print('COUNT', sid, ch['id'], len(tx), len(pages)); bad += 1; continue
        for p, t in zip(pages, tx):
            if t.count('{') != t.count('}') or re.search(r'\{[^}]*[{\n]', t): print('BRACE', sid, ch['id'], t[:40]); bad += 1
            p['teach'] = t; n += 1
if bad: sys.exit(1)
with open(PATH, 'w', encoding='utf-8') as f: json.dump(d, f, ensure_ascii=False, indent=1); f.write('\n')
print('teach pages', n)
