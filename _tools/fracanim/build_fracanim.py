"""Animated fraction pictures for Math EP Unit 8 (CSS keyframes inside the SVG, looping).
python3 build_fracanim.py [OUT_JS] [--frames DIR]  (frames = static PNG-check SVGs at a few moments)"""
import math, sys, json, os

T = 10.0  # วินาทีต่อรอบ
CX, CY, R = 200, 220, 140

def f(x): return ('%.1f' % x).rstrip('0').rstrip('.')
def pt(a, r, cx=CX, cy=CY): return (cx + r * math.cos(a), cy + r * math.sin(a))
def ang(i, d): return -math.pi / 2 + 2 * math.pi * i / d
def slice_d(i, d, r=R, cx=CX, cy=CY):
    a, b = pt(ang(i, d), r, cx, cy), pt(ang(i + 1, d), r, cx, cy)
    return 'M%s %sL%s %sA%s %s 0 0 1 %s %sZ' % (f(cx), f(cy), f(a[0]), f(a[1]), r, r, f(b[0]), f(b[1]))

class Scene:
    def __init__(self, key, label):
        self.key, self.label, self.static, self.anim = key, label, [], []
    def add(self, s): self.static.append(s)
    def an(self, inner, kf):
        """kf: list of (pct, opacity, tx, ty) — step-wise linear like CSS"""
        self.anim.append((inner, kf))
    def svg(self, at=None):
        p = self.key.replace('_', '')
        css, body = [], []
        for n, (inner, kf) in enumerate(self.anim):
            cls = '%s%d' % (p, n)
            if at is None:
                steps = ' '.join('%s%%{opacity:%s;transform:translate(%spx,%spx)}' % (f(k[0]), f(k[1]), f(k[2]), f(k[3])) for k in kf)
                css.append('@keyframes %s{%s}.%s{animation:%s %ss linear infinite both}' % (cls, steps, cls, cls, f(T)))
                body.append('<g class="%s">%s</g>' % (cls, inner))
            else:
                o, tx, ty = interp(kf, at)
                body.append('<g opacity="%s" transform="translate(%s %s)">%s</g>' % (f(o), f(tx), f(ty), inner))
        style = '<style>%s@media (prefers-reduced-motion:reduce){.%s *{animation-duration:%ss}}</style>' % (''.join(css), p + 'r', f(T * 3)) if at is None else ''
        return ('<svg xmlns="http://www.w3.org/2000/svg" class="%sr" viewBox="0 0 640 400" role="img" aria-label="%s">%s'
                '<rect width="640" height="400" rx="18" fill="#FFF9EC"/>%s%s</svg>') % (p, self.label, style, ''.join(self.static), ''.join(body))

def interp(kf, at):
    if at <= kf[0][0]: return kf[0][1:]
    for a, b in zip(kf, kf[1:]):
        if a[0] <= at <= b[0]:
            t = 0 if b[0] == a[0] else (at - a[0]) / (b[0] - a[0])
            return tuple(a[i] + (b[i] - a[i]) * t for i in (1, 2, 3))
    return kf[-1][1:]

def show(t0, t1=95, fade=2):  # โผล่ที่ t0 อยู่ถึง t1
    return [(0, 0, 0, 0), (t0, 0, 0, 0), (min(t0 + fade, t1), 1, 0, 0), (t1, 1, 0, 0), (min(t1 + fade, 100), 0, 0, 0), (100, 0, 0, 0)]

def text(x, y, t, size=28, color='#343A40', anchor='start', weight=700):
    return '<text x="%s" y="%s" font-family="sans-serif" font-size="%s" font-weight="%s" fill="%s" text-anchor="%s">%s</text>' % (f(x), f(y), size, weight, color, anchor, t)
def frac(x, y, n, d, size=56, color='#343A40', ncolor=None):
    w = size * 0.75 * max(len(str(n)), len(str(d)))
    return (text(x, y - size * 0.15, n, size, ncolor or color, 'middle') +
            '<line x1="%s" y1="%s" x2="%s" y2="%s" stroke="%s" stroke-width="%s" stroke-linecap="round"/>' % (f(x - w / 2), f(y), f(x + w / 2), f(y), color, f(size / 12)) +
            text(x, y + size * 0.85, d, size, color, 'middle'))

def pizza(sc, d=8, plain=False):
    sc.add('<circle cx="%s" cy="%s" r="%s" fill="#E8B04A" stroke="#A86B1C" stroke-width="4"/>' % (CX, CY, R + 10))
    sc.add('<circle cx="%s" cy="%s" r="%s" fill="#FFE8A3"/>' % (CX, CY, R))
def cuts(d, r=R):
    return ''.join('<line x1="%s" y1="%s" x2="%s" y2="%s" stroke="#6B3E0E" stroke-width="5" stroke-linecap="round"/>' % (CX, CY, f(pt(ang(i, d), r)[0]), f(pt(ang(i, d), r)[1])) for i in range(d))
def peps(d=8):
    s = ''
    for i in range(d):
        a = (ang(i, d) + ang(i + 1, d)) / 2
        for rr, da in ((0.72, 0), (0.42, 0.12)):
            p = pt(a + da, R * rr); s += '<circle cx="%s" cy="%s" r="11" fill="#D9480F" opacity=".85"/>' % (f(p[0]), f(p[1]))
    return s
def num(i, d, color='#212529'):
    a = (ang(i, d) + ang(i + 1, d)) / 2; p = pt(a, R * 0.62)
    return '<circle cx="%s" cy="%s" r="19" fill="#fff" stroke="%s" stroke-width="2"/>' % (f(p[0]), f(p[1]), color) + text(p[0], p[1] + 8, i + 1, 22, color, 'middle')
def shade(i, d, c='#FF922B', op=.85):
    return '<path d="%s" fill="%s" opacity="%s" stroke="#6B3E0E" stroke-width="4"/>' % (slice_d(i, d), c, op)
def cap(sc, t, t0, t1):  # คำอธิบายด้านบนขวา
    sc.an('<rect x="344" y="30" width="284" height="66" rx="14" fill="#fff" stroke="#F08C00" stroke-width="3"/>' + text(486, 73, t, 23, '#343A40', 'middle'), show(t0, t1))

SC = []
# 1) ตัดพิซซ่าเป็น 8 ชิ้นเท่ากัน แล้วนับ
s = Scene('fa_cut8', 'Cutting a pizza into 8 equal slices'); pizza(s); s.add(peps())
cap(s, 'พิซซ่า 1 ถาดเต็ม', 0, 20)
for i in range(8): s.an(cuts(8)[0:0] + '<line x1="%s" y1="%s" x2="%s" y2="%s" stroke="#6B3E0E" stroke-width="5" stroke-linecap="round"/>' % (CX, CY, f(pt(ang(i, 8), R)[0]), f(pt(ang(i, 8), R)[1])), show(22 + i * 3.5))
cap(s, 'ตัดเป็น 8 ชิ้นเท่ากัน', 22, 52)
for i in range(8): s.an(num(i, 8), show(54 + i * 3))
cap(s, 'นับได้ 8 ชิ้น', 54, 95)
s.an(text(497, 190, '8 equal slices', 30, '#1971C2', 'middle') + text(497, 232, 'ทุกชิ้นใหญ่เท่ากัน', 24, '#495057', 'middle'), show(80))
s.an(frac(462, 300, '?', 8, 50, '#343A40', '#ADB5BD') + text(500, 345, '← ตัวล่าง', 22, '#1971C2'), show(84))
SC.append(s)

# 2) ระบายทีละชิ้น 3 ชิ้น ได้ 3/8
s = Scene('fa_shade38', 'Shading 3 of 8 slices makes 3/8'); pizza(s); s.add(peps() + cuts(8))
for k in range(3): s.an(shade(k, 8), show(12 + k * 14))
for k in range(4): s.an(text(470, 215, k, 64, '#E8590C', 'middle'), show(0 if k == 0 else 12 + (k - 1) * 14, 12 + k * 14 if k < 3 else 95, 1))
s.add('<line x1="440" y1="230" x2="500" y2="230" stroke="#343A40" stroke-width="5" stroke-linecap="round"/>' + text(470, 290, '8', 64, '#343A40', 'middle'))
cap(s, 'แตะระบายทีละชิ้น', 0, 50)
s.an(text(515, 205, '← ระบาย', 22, '#E8590C') + text(515, 280, '← ทั้งหมด', 22, '#1971C2'), show(55))
s.an(text(470, 352, 'three eighths', 28, '#1971C2', 'middle'), show(66))
cap(s, 'ได้ 3/8 (3 ส่วน 8)', 55, 95)
SC.append(s)

# 3) กินไป 3 ชิ้น เหลือ 5/8
s = Scene('fa_eat58', '3 slices are eaten, 5/8 is left'); s.add('<circle cx="%s" cy="%s" r="%s" fill="none" stroke="#CED4DA" stroke-width="3" stroke-dasharray="10 8"/>' % (CX, CY, R + 10))
for i in range(8):
    body = shade(i, 8, '#FFB45E', 1) + num(i, 8, '#6B3E0E')
    if i < 5: s.add(body)
    else:
        k = i - 5; a = (ang(i, 8) + ang(i + 1, 8)) / 2; dx, dy = 120 * math.cos(a), 120 * math.sin(a); t0 = 15 + k * 13
        s.an(body, [(0, 1, 0, 0), (t0, 1, 0, 0), (t0 + 8, 0, dx, dy), (95, 0, dx, dy), (97, 1, 0, 0), (100, 1, 0, 0)])
cap(s, 'กินไปทีละชิ้น', 12, 55)
s.an(text(497, 200, '8 − 3 = 5', 44, '#343A40', 'middle'), show(58))
s.an(text(450, 300, 'เหลือ', 30, '#343A40', 'middle') + frac(545, 290, 5, 8, 50, '#343A40', '#E8590C'), show(68))
s.an(text(497, 380, 'five eighths left', 24, '#1971C2', 'middle'), show(76))
cap(s, 'เหลือ 5 ชิ้น จาก 8', 58, 95)
SC.append(s)

# 4) 2/8 + 5/8 = 7/8
s = Scene('fa_add257', '2/8 plus 5/8 makes 7/8'); pizza(s); s.add(cuts(8))
for k in range(2): s.an(shade(k, 8, '#FF922B', .9), show(8 + k * 6))
for k in range(5): s.an(shade(2 + k, 8, '#4DABF7', .9), show(30 + k * 6))
s.an(frac(430, 215, 2, 8, 46, '#343A40', '#E8590C'), show(14))
s.an(text(480, 230, '+', 46, '#343A40', 'middle') + frac(530, 215, 5, 8, 46, '#343A40', '#1971C2'), show(56))
s.an(text(482, 330, '=', 46, '#343A40', 'middle') + frac(545, 315, 7, 8, 46, '#343A40', '#2B8A3E'), show(66))
cap(s, 'ตัวล่างเท่ากัน', 0, 60)
cap(s, 'บวกแค่ตัวบน 2+5 = 7', 64, 95)
SC.append(s)

# 5) เส้นจำนวน กระโดด 3 ครั้ง = 3/8
s = Scene('fa_line38', 'Three jumps of 1/8 on a number line make 3/8')
X0, X1, Y = 50, 590, 290; DX = (X1 - X0) / 8
s.add('<line x1="%s" y1="%s" x2="%s" y2="%s" stroke="#343A40" stroke-width="5" stroke-linecap="round"/>' % (X0 - 10, Y, X1 + 10, Y))
for i in range(9):
    x = X0 + i * DX; big = i in (0, 8)
    s.add('<line x1="%s" y1="%s" x2="%s" y2="%s" stroke="#343A40" stroke-width="%s"/>' % (f(x), Y - (16 if big else 10), f(x), Y + (16 if big else 10), 5 if big else 3))
    s.add(text(x, Y + 52, '0' if i == 0 else '1' if i == 8 else '%d/8' % i, 30 if big else 20, '#343A40' if big else '#868E96', 'middle'))
for k in range(3):
    x = X0 + k * DX; t0 = 15 + k * 18
    s.an('<path d="M%s %s Q%s %s %s %s" fill="none" stroke="#E8590C" stroke-width="4" stroke-dasharray="9 7"/>' % (f(x), Y - 22, f(x + DX / 2), Y - 120, f(x + DX), Y - 22), show(t0 + 12))
    s.an(text(x + DX / 2, Y - 92, '+1/8', 22, '#E8590C', 'middle'), show(t0 + 12))
frog = '<circle cx="%s" cy="%s" r="22" fill="#40C057" stroke="#2B8A3E" stroke-width="3"/><circle cx="%s" cy="%s" r="5" fill="#fff"/><circle cx="%s" cy="%s" r="5" fill="#fff"/><circle cx="%s" cy="%s" r="2.5" fill="#212529"/><circle cx="%s" cy="%s" r="2.5" fill="#212529"/>' % (X0, Y - 26, X0 - 8, Y - 38, X0 + 8, Y - 38, X0 - 8, Y - 38, X0 + 8, Y - 38)
kf = [(0, 1, 0, 0), (15, 1, 0, 0)]
for k in range(3):
    t0 = 15 + k * 18
    kf += [(t0 + 6, 1, (k + .5) * DX, -95), (t0 + 12, 1, (k + 1) * DX, 0)]
kf += [(93, 1, 3 * DX, 0), (95, 0, 3 * DX, 0), (97, 0, 0, 0), (100, 1, 0, 0)]
s.an(frog, kf)
cap(s, '0 ถึง 1 แบ่ง 8 ช่องเท่ากัน', 0, 70)
s.an(frac(X0 + 3 * DX, 110, 3, 8, 50, '#343A40', '#E8590C'), show(72))
cap(s, 'กระโดด 3 ครั้ง = 3/8', 72, 95)
SC.append(s)

if __name__ == '__main__':
    out = sys.argv[1] if len(sys.argv) > 1 and not sys.argv[1].startswith('--') else None
    if '--frames' in sys.argv:
        d = sys.argv[sys.argv.index('--frames') + 1]; os.makedirs(d, exist_ok=True)
        for s in SC:
            for at in (5, 30, 60, 90):
                open(os.path.join(d, '%s_%02d.svg' % (s.key, at)), 'w').write(s.svg(at))
    if out:
        js = '/* ภาพเคลื่อนไหวเศษส่วน (สร้างจาก _tools/fracanim/build_fracanim.py) */\nwindow.STORY = window.STORY || {}; window.STORY.svg = window.STORY.svg || {};\n'
        for s in SC: js += 'window.STORY.svg[%s] = %s;\n' % (json.dumps(s.key), json.dumps(s.svg(), ensure_ascii=False))
        open(out, 'w').write(js); print('wrote', out, len(js), 'bytes,', len(SC), 'scenes')
