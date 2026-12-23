"""วาดรูปการ์ดเกม → assets/games/<id>.svg (ภาพวาดใหม่ทั้งหมด ไม่ใช้ตัวการ์ตูนของใคร)

ใช้:  python3 _tools/game-art/draw.py <ไฟล์ฟอนต์ .ttf> [id ...]
ฟอนต์ใช้แปลงตัวเลขเป็นเส้นวาดเท่านั้น (Fredoka Bold, สัญญาอนุญาต OFL) ไฟล์ svg ที่ได้ไม่ต้องโหลดฟอนต์
ขนาดภาพ 320x200 เส้นขอบหนา 5 ให้ย่อเหลือ 170px บนมือถือแล้วยังชัด
"""
import os, re, sys
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen

INK = '#33284a'
FONT = None


def n(v):
    return re.sub(r'\.?0+$', '', f'{v:.1f}') if '.' in f'{v:.1f}' else str(v)


def st(fill, sw=5, extra=''):
    return f'fill="{fill}"' + (f' stroke="{INK}" stroke-width="{sw}"' if sw else '') + extra


def P(d, fill='none', sw=5, extra=''): return f'<path d="{d}" {st(fill, sw, extra)}/>'
def C(x, y, r, fill, sw=5): return f'<circle cx="{n(x)}" cy="{n(y)}" r="{n(r)}" {st(fill, sw)}/>'
def E(x, y, a, b, fill, sw=5, rot=0): return f'<ellipse cx="{n(x)}" cy="{n(y)}" rx="{n(a)}" ry="{n(b)}" {st(fill, sw)}' + (f' transform="rotate({rot} {n(x)} {n(y)})"' if rot else '') + '/>'
def R(x, y, w, h, r, fill, sw=5): return f'<rect x="{n(x)}" y="{n(y)}" width="{n(w)}" height="{n(h)}" rx="{n(r)}" {st(fill, sw)}/>'
def G(body, t): return f'<g transform="{t}">{body}</g>'
def L(d, sw=5, c=INK, extra=''): return f'<path d="{d}" fill="none" stroke="{c}" stroke-width="{sw}"{extra}/>'
def hl(d, o=.45, sw=6): return f'<path d="{d}" fill="none" stroke="#fff" stroke-opacity="{o}" stroke-width="{sw}"/>'
def sh(x, y, a, b=7): return f'<ellipse cx="{n(x)}" cy="{n(y)}" rx="{n(a)}" ry="{b}" fill="{INK}" fill-opacity=".16"/>'


def T(s, cx, cy, size, fill, sw=0, gap=0):
    """ตัวเลข/ตัวอักษรเป็นเส้นวาด จัดกลางที่ (cx, cy) สูงตัวพิมพ์ = size"""
    gs, cmap = FONT.getGlyphSet(), FONT.getBestCmap()
    k = size / FONT['OS/2'].sCapHeight
    x, bounds, runs = 0, None, []
    for ch in s:
        g = cmap[ord(ch)]
        runs.append((g, x)); x += gs[g].width + gap / k
    bp = BoundsPen(gs)
    for g, ox in runs: gs[g].draw(TransformPen(bp, (1, 0, 0, 1, ox, 0)))
    x0, y0, x1, y1 = bp.bounds
    pen = SVGPathPen(gs, ntos=lambda v: n(v))
    for g, ox in runs:
        gs[g].draw(TransformPen(pen, (k, 0, 0, -k, cx + (ox - (x0 + x1) / 2) * k, cy + (y0 + y1) / 2 * k)))
    ex = f' stroke="{INK}" stroke-width="{sw}" paint-order="stroke"' if sw else ''
    return f'<path d="{pen.getCommands()}" fill="{fill}"{ex}/>'


def face(x, y, s=1, mood='smile', look=0):
    """หน้ายิ้ม: ตาโต แก้มชมพู"""
    e = ''
    for d in (-1, 1):
        ex = x + d * 13 * s
        e += f'<ellipse cx="{n(ex)}" cy="{n(y)}" rx="{n(5.2*s)}" ry="{n(6.6*s)}" fill="{INK}"/><circle cx="{n(ex+(1.6+look)*s)}" cy="{n(y-2.4*s)}" r="{n(2.1*s)}" fill="#fff"/>'
        e += f'<ellipse cx="{n(x+d*22*s)}" cy="{n(y+9*s)}" rx="{n(5*s)}" ry="{n(3.4*s)}" fill="#ff7d92" fill-opacity=".75"/>'
    if mood == 'smile': e += f'<path d="M{n(x-7*s)} {n(y+7*s)}q{n(7*s)} {n(9*s)} {n(14*s)} 0" fill="none" stroke="{INK}" stroke-width="{n(3.6*s)}"/>'
    if mood == 'open': e += f'<path d="M{n(x-8*s)} {n(y+6*s)}h{n(16*s)}q{n(-1*s)} {n(12*s)} {n(-8*s)} {n(12*s)}t{n(-8*s)} {n(-12*s)}z" fill="#c2364d" stroke="{INK}" stroke-width="{n(3*s)}"/>'
    if mood == 'oh': e += f'<ellipse cx="{n(x)}" cy="{n(y+11*s)}" rx="{n(4*s)}" ry="{n(5*s)}" fill="#c2364d" stroke="{INK}" stroke-width="{n(3*s)}"/>'
    return e


def bg(c1, c2, y=150):
    """พื้นหลังสองสี: ฉากหลังมีวงแสง + พื้นโค้ง"""
    return (f'<rect width="320" height="200" fill="{c1}"/><circle cx="160" cy="92" r="104" fill="#fff" fill-opacity=".22"/><circle cx="160" cy="92" r="70" fill="#fff" fill-opacity=".2"/>'
            f'<path d="M0 {y}q160-22 320 0v{200-y}H0z" fill="{c2}"/>')


def cloud(x, y, s=1, o=.85): return f'<path d="M{n(x)} {n(y)}a{n(11*s)} {n(11*s)} 0 0 1 {n(8*s)}-{n(18*s)}a{n(16*s)} {n(16*s)} 0 0 1 {n(30*s)}-{n(3*s)}a{n(11*s)} {n(11*s)} 0 0 1 {n(8*s)} {n(21*s)}z" fill="#fff" fill-opacity="{o}"/>'
def spark(x, y, r=8, c='#fff'): return f'<path d="M{n(x)} {n(y-r)}q{n(r*.2)} {n(r*.8)} {n(r)} {n(r)}q{n(-r*.8)} {n(r*.2)} {n(-r)} {n(r)}q{n(-r*.2)} {n(-r*.8)} {n(-r)} {n(-r)}q{n(r*.8)} {n(-r*.2)} {n(r)} {n(-r)}z" fill="{c}"/>'


def legs(x, y, w=16, h=20):
    return ''.join(L(f'M{n(x+d*w)} {n(y)}v{n(h)}', 6) + f'<path d="M{n(x+d*w)} {n(y+h)}h{7*(d or 1)}" stroke="{INK}" stroke-width="9" fill="none"/>' for d in (-1, 1))


# ---------- ตัวละครเครื่องหมาย + − × ÷ = ----------
def plus(x, y, s=1, fill='#ff9f1c', mood='open'):
    a, b = 19, 50
    d = f'M{-a} {-b}h{2*a}q8 0 8 8V{-a-8}q0 8 8 8h{b-a-16}q8 0 8 8v{2*a-16+16-8}q0 8-8 8H{a+16}q-8 0-8 8v{b-a-16}q0 8-8 8H{-a}q-8 0-8-8v{-(b-a-16)}q0-8-8-8h{-(b-a-16)}q-8 0-8-8v{-(2*a-8)}q0-8 8-8h{b-a-16}q8 0 8-8V{-b+8}q0-8 8-8z'
    return G(L('M-14 46v24M14 46v24', 6) + L('M-14 70h-7M14 70h7', 9) + P(d, fill) + hl('M-13-39h14') + face(0, -2, .95, mood), f'translate({x} {y}) scale({s})')


def minus(x, y, s=1, fill='#ff5d5d', mood='smile'):
    return G(L('M-20 20v26M20 20v26', 6) + L('M-20 46h-7M20 46h7', 9) + R(-54, -25, 108, 48, 18, fill) + hl('M-38-14h26') + face(0, -3, .95, mood), f'translate({x} {y}) scale({s})')


def times(x, y, s=1, fill='#8f6bff', mood='open'):
    d = 'M-19 0L-42-23q-7-7 0-14l12-12q7-7 14 0L0-33L16-49q7-7 14 0l12 12q7 7 0 14L27 0L42 23q7 7 0 14l-12 12q-7 7-14 0L0 33L-16 49q-7 7-14 0l-12-12q-7-7 0-14z'
    return G(L('M-28 44v24M28 44v24', 6) + L('M-28 68h-7M28 68h7', 9) + P(d, fill) + hl('M-33-34l8-7') + face(0, -3, .92, mood), f'translate({x} {y}) scale({s})')


def divide(x, y, s=1, fill='#1fb58f', mood='smile', leg=True):
    b = (L('M-18 18v0M-16 58v8M16 58v8', 6) + L('M-16 66h-7M16 66h7', 9)) if leg else ''
    return G(b + C(0, -38, 14, fill) + C(0, 44, 14, fill) + R(-50, -20, 100, 46, 17, fill) + hl('M-35-10h22') + hl('M-6-43l3-3', .5, 5) + face(0, 1, .92, mood), f'translate({x} {y}) scale({s})')


# ---------- ของในฉาก ----------
def apple(x, y, r=24, c='#f2453d'):
    k = r / 24
    return G(sh(0, 25, 20, 5) + P('M0-14c-7-8-25-6-25 12 0 17 12 27 19 27 3 0 4-2 6-2s3 2 6 2c7 0 19-10 19-27 0-18-18-20-25-12z', c) + L('M0-13q0-9 5-14', 5) + P('M5-20q9-11 20-5-8 11-20 5z', '#5cbf3a', 4) + hl('M-15-1q0-7 5-9', .6, 5), f'translate({n(x)} {n(y)}) scale({n(k) if k == 1 else round(k, 2)})')


def balloon(x, y, c, tx, ty):
    return L(f'M{x} {y+26}Q{n((x+tx)/2+6)} {n((y+ty)/2+16)} {tx} {ty}', 3.5) + P(f'M{x} {y+22}l-6 9h12z', c, 4) + E(x, y, 21, 25, c) + hl(f'M{x-10} {y-6}q2-8 8-10', .65, 5)


def duck(x, y, s=1):
    return G(sh(0, 21, 20, 5) + P('M-23 0c-4 15 7 21 21 21 16 0 25-8 23-22-7 4-13 1-15-4', '#ffd23f') + P('M-4 8q8 6 15-1', '#ffb703', 4) + C(-5, -10, 15, '#ffd23f') + P('M-19-9q-11-1-11 5 6 4 13 1z', '#ff8c2b', 4) + f'<circle cx="-9" cy="-13" r="3" fill="{INK}"/>', f'translate({n(x)} {n(y)}) scale({s})')


def coin(x, y, r=18):
    return C(x, y, r, '#ffc928') + L(f'M{n(x)} {n(y-r*.62)}v{n(r*1.24)}', 2.6, '#9a6500') + T('B', x, y, r * .82, '#9a6500') + hl(f'M{n(x-r*.6)} {n(y-r*.35)}q{n(r*.15)}-{n(r*.25)} {n(r*.35)}-{n(r*.35)}', .8, 3.5)


def dog(x, y, length, c='#c97b3d', c2='#8d4f22', cuts=0):
    """หมา: length = ความยาวตัว ตัวยาว = หารยาว ตัวสั้น = หารสั้น"""
    w = length
    b = sh(w / 2, 50, w / 2 + 34, 7)
    b += L(f'M4-4q-20-6-20-28', 9) + L(f'M4-4q-20-6-20-28', 4, c)
    for lx in (12, 30, w - 28, w - 10): b += R(lx - 8, 22, 16, 28, 7, c, 5)
    b += R(-6, -16, w + 14, 50, 24, c)
    for i in range(1, cuts): b += f'<path d="M{n(w*i/cuts+1)}-13v44" stroke="#fff" stroke-width="5" stroke-dasharray="7 8" fill="none"/>'
    hx = w + 14
    b += P(f'M{hx-20}-6c-4-26 6-40 24-40 17 0 22 12 24 22 2 7 18 4 20 15 1 11-12 17-28 17-22 0-37 4-40-14z', c)
    b += P(f'M{hx-8}-42c-16-2-22 14-19 34 3 9 14 9 17 0 3-12 6-22 2-34z', c2)
    b += f'<circle cx="{hx+13}" cy="-24" r="4.6" fill="{INK}"/><circle cx="{hx+14.5}" cy="-26" r="1.7" fill="#fff"/><ellipse cx="{hx+45}" cy="-12" rx="7" ry="5.500" fill="{INK}"/>'
    b += L(f'M{hx+16} 1q10 5 19-1', 3.6) + f'<ellipse cx="{hx+14}" cy="-9" rx="5" ry="3.4" fill="#ff7d92" fill-opacity=".75"/>'
    return G(b, f'translate({x} {y})')


# ---------- ภาพของแต่ละเกม ----------
def add():
    return (bg('#ffd95c', '#8fd06a') + apple(40, 128) + apple(82, 142) +
            sh(160, 172, 40) + plus(160, 98, 1.02, '#ff7a45') +
            apple(234, 142) + apple(284, 142) + apple(259, 100))


def sub():
    return (bg('#7fd0ff', '#9adf7c') + cloud(12, 58, .9) + cloud(120, 38, .7) +
            balloon(62, 52, '#ffd23f', 92, 118) + balloon(108, 40, '#7ddf64', 96, 118) + balloon(150, 62, '#ff9f1c', 100, 118) +
            sh(112, 180, 52) + minus(112, 130, 1.06) +
            balloon(262, 46, '#c08bff', 250, 112) + L('M178 132q44-2 62-28', 5.5, '#fff', ' stroke-dasharray="1 12"') + L('M292 76l10 6M294 54l11-3M286 26l8-8', 5, '#fff'))


def mul():
    d = ''.join(duck(188 + i * 50, 76 + j * 62, .93) for j in range(2) for i in range(3))
    return (bg('#ffb3d1', '#ff8fb8', 160) + d + sh(78, 178, 46) + L('M112 76l30-26', 9) + L('M112 76l30-26', 3.5, '#ffd23f') +
            times(76, 112, 1.05) + P('M146 28l5 11 12 1-9 8 3 12-11-6-10 6 2-12-9-8 12-1z', '#ffe14d', 4) + spark(172, 28, 9) + spark(128, 26, 7) + spark(20, 36, 8))


def hanyao():
    return (bg('#ffc37a', '#f59f4c', 158) + spark(28, 34, 8) + spark(292, 50, 9) + dog(38, 134, 204, cuts=4) + divide(130, 66, .9, leg=False))


def hansan():
    return (bg('#a8e6c9', '#6fcf97', 158) + spark(36, 34, 8) + spark(286, 34, 9) + sh(92, 182, 44) + divide(92, 102, 1.08, '#ff7a45', 'open') + dog(192, 132, 52, '#f0a94e', '#b86a1f', cuts=2))


def shop():
    aw = ''.join(P(f'M{42+i*39.3:.1f} 22h39.3v20a19.7 15 0 0 1-39.3 0z'.replace('.0 ', ' '), '#ff5d5d' if i % 2 == 0 else '#fff') for i in range(6))
    cat = (P('M124 78l-3-26 22 13h32l22-13-3 26c7 32-10 45-35 45s-42-13-35-45z', '#ffb35c') + P('M124 121q35 16 70 0v30h-70z', '#4aa8ff') + face(159, 88, 1.05, 'open') + L('M116 92l-13-3M116 100l-13 3M202 92l13-3M202 100l13 3', 3.5))
    return (bg('#bfe9ff', '#ffd98a', 176) + R(52, 40, 216, 100, 4, '#fff3d6') + cat + aw +
            R(34, 134, 252, 52, 9, '#b9753f') + hl('M50 148h60', .3) +
            R(52, 104, 58, 30, 5, '#5fc774') + C(81, 119, 8, '#dff7e0', 3.5) +
            coin(224, 120, 17) + coin(258, 118, 17) + coin(241, 92, 17) +
            coin(160, 160, 17))


def pack():
    door = (R(58, 14, 204, 174, 12, '#8a94a6') + R(76, 46, 168, 142, 3, '#fff1c9') +
            f'<path d="M76 160h168v26H76z" fill="#e8c98a"/>' + R(76, 46, 26, 142, 2, '#d7dde6') + R(218, 46, 26, 142, 2, '#d7dde6') +
            R(130, 20, 60, 21, 7, INK, 0) + '<path d="M145 36l8-11 8 11z" fill="#7dff8a"/><path d="M165 25h16l-8 11z" fill="#6b6480"/>' + C(284, 104, 12, '#ffd23f') + '<path d="M278 107l6-8 6 8z" fill="#33284a"/>')
    bear = (C(130, 62, 10, '#c97b3d') + C(166, 62, 10, '#c97b3d') + C(148, 78, 25, '#d98d4d') + f'<circle cx="139" cy="75" r="3.400" fill="{INK}"/><circle cx="157" cy="75" r="3.400" fill="{INK}"/><ellipse cx="148" cy="84" rx="5" ry="3.600" fill="{INK}"/>')
    stuff = (P('M176 102V64l15-4 4 42z', '#4aa8ff') + L('M178 74l13-3', 4, '#fff') + bear)
    case = (R(108, 98, 104, 74, 14, '#ff5d5d') + L('M124 100v70M196 100v70', 5, '#ffd23f') + hl('M136 110h20') + face(160, 130, 1.05, 'open') + C(128, 177, 7, INK, 0) + C(192, 177, 7, INK, 0))
    return bg('#c9b8ff', '#a58df0', 176) + door + sh(160, 184, 58, 6) + stuff + case + spark(30, 44, 9) + spark(294, 40, 8) + spark(30, 128, 7)


def equation():
    box = (R(28, 104, 78, 62, 8, '#8f6bff') + R(22, 88, 90, 24, 7, '#a98bff') + P('M67 88c-10-24-34-16-26-4 4 5 16 5 26 4 10 1 22 1 26-4 8-12-16-20-26 4z', '#ffd23f') + T('x', 67, 138, 34, '#fff'))
    eq = (R(130, 100, 60, 24, 11, '#ff9f1c') + R(130, 134, 60, 24, 11, '#ff9f1c') + face(160, 110, .0001))
    def ball(x, y, s, c): return C(x, y, 25, c) + T(s, x, y, 21, '#fff') + hl(f'M{x-15} {y-10}q3-6 8-7', .6, 4)
    return (bg('#ffe9a8', '#ffc861', 164) + sh(67, 170, 48) + sh(258, 170, 46) + box + eq +
            L('M112 62Q160-2 210 50', 6, '#fff', ' stroke-dasharray="3 12"') + P('M224 68l-22-7 14-15z', '#fff', 0) +
            ball(98, 54, '+5', '#1fb58f') + ball(236, 92, '−5', '#ff5d5d') + apple(222, 146, 22) + apple(290, 146, 22) + apple(256, 142, 24))


ART = {f.__name__: f for f in (add, sub, mul, hanyao, hansan, shop, pack, equation)}


def main():
    global FONT
    FONT = TTFont(sys.argv[1])
    out = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'assets', 'games')
    os.makedirs(out, exist_ok=True)
    for k in sys.argv[2:] or ART:
        s = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200"><g stroke-linecap="round" stroke-linejoin="round">{ART[k]()}</g></svg>\n'
        with open(os.path.join(out, k + '.svg'), 'w') as f: f.write(s)
        print(k, len(s))


main()
