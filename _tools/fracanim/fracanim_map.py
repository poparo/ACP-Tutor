"""Put the animated fraction pictures on Math EP Unit 8 story pages."""
import json, sys
P = sys.argv[1] if len(sys.argv) > 1 else 'data/p2/t2-mid.json'
MAP = {0: 'fa_cut8', 2: 'fa_shade38', 5: 'fa_eat58', 9: 'fa_add257', 17: 'fa_line38'}
d = json.load(open(P))
s = [x for x in d['subjects'] if x['id'] == 'math-ep'][0]
c = [c for c in s['chapters'] if c['id'] == 'u8'][0]
for i, k in MAP.items():
    p = c['story']['panels'][i]
    assert not (p.get('chip') or '').startswith('🎮') and not p.get('photo'), i
    p['svg'] = k
json.dump(d, open(P, 'w'), ensure_ascii=False, indent=1); open(P, 'a').write('\n')
print('mapped', len(MAP))
