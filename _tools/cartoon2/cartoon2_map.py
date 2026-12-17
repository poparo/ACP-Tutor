# Put the style-2 cartoons (assets/cartoon2.js) on every Social and English story page that has no picture yet.
import json, sys, importlib
P = sys.argv[1]; d = json.load(open(P))
n = 0
for sid, mod in (('social', 'scenes_social'), ('english', 'scenes_english')):
    sc = importlib.import_module(mod).SC
    s = [x for x in d['subjects'] if x['id'] == sid][0]
    ch = {c['id']: c for c in s['chapters']}
    for (cid, i) in sc:
        p = ch[cid]['story']['panels'][i]
        assert not str(p.get('chip', '')).startswith('🎮'), (cid, i)
        assert not p.get('photo') and p.get('svg', '').startswith(('c2_', '')) and not str(p.get('svg', '')).startswith('cf_'), (cid, i, p.get('svg'))
        p['svg'] = f'c2_{cid}_{i}'; n += 1
with open(P, 'w') as f:
    json.dump(d, f, ensure_ascii=False, indent=1); f.write('\n')
print('mapped', n)
