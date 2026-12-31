"""วาดรูปการ์ดเกม → assets/games/<id>.svg ธีมสติกเกอร์ (ภาพวาดใหม่ทั้งหมด ไม่ใช้ตัวการ์ตูนของใคร)

ใช้:  python3 _tools/game-art/draw.py <Fredoka-Bold.ttf> <Mali-Bold.ttf> [id ...]
ฟอนต์ใช้แปลงตัวเลขและตัวอักษรเป็นเส้นวาดเท่านั้น (Fredoka = เลข/อังกฤษ, Mali = ไทย, สัญญาอนุญาต OFL ทั้งคู่) ไฟล์ svg ที่ได้ไม่ต้องโหลดฟอนต์
ขนาดภาพ 320x200 ต้องดูรู้เรื่องที่ 170px บนมือถือ

เพิ่มเกมใหม่: เขียนฟังก์ชันชื่อ <id> ที่คืนเฉพาะ "ตัวของ" ไม่ต้องวาดพื้นหลัง ขอบขาว หรือเงา แล้วใส่ชื่อใน ART และสีพื้นใน COVER (แต่ละเกมคนละสี)
sticker() เติมพื้นสีลายจุด ขอบขาวรอบรูป และเงาให้เอง  ของที่เป็นสีขาวให้ใช้ PALE เพราะขาวจะกลืนกับขอบ
ของที่อยู่ข้างในตัวของแล้ว (หน้า ตัวหนังสือ แสงเงา) ห่อด้วย inner() จะได้ไม่คิดขอบซ้ำ ไฟล์เล็กลง
ธีมเดิม (เส้นขอบหนา พื้นหลังคนละสี) อยู่ใน git ก่อน v2.27.0: git show b852807:_tools/game-art/draw.py
"""
import os, re, sys
import xml.etree.ElementTree as ET
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen

INK, PALE, ARROW = '#3b2320', '#dbe8ff', '#7b5cfa'
# สีของธีมสติกเกอร์: สีที่ใช้ในฉาก → สีที่ออกจริง
TONE = {'#ff5d5d': '#ff7b7b', '#ff9f1c': '#ffb03a', '#2fbf8f': '#4cc9a7', '#1fb58f': '#4cc9a7', '#2fa8ff': '#5aa9ff', '#4aa8ff': '#5aa9ff', '#8f6bff': '#7b5cfa', '#ff7a45': '#ff8a4c', '#ffd23f': '#ffcd38'}
FONT = TH = None


def n(v):
    return re.sub(r'\.?0+$', '', f'{v:.1f}') if '.' in f'{v:.1f}' else str(v)


def st(fill, sw=5, extra=''):
    """ชิ้นส่วนไม่มีเส้นขอบดำ คั่นกันด้วยเส้นขาวบาง"""
    return f'fill="{fill}"' + (' stroke="#fff" stroke-width="3"' if sw and fill != 'none' else '') + extra


def inner(body): return f'<g class="in">{body}</g>'


def P(d, fill='none', sw=5, extra=''): return f'<path d="{d}" {st(fill, sw, extra)}/>'
def C(x, y, r, fill, sw=5): return f'<circle cx="{n(x)}" cy="{n(y)}" r="{n(r)}" {st(fill, sw)}/>'
def E(x, y, a, b, fill, sw=5, rot=0): return f'<ellipse cx="{n(x)}" cy="{n(y)}" rx="{n(a)}" ry="{n(b)}" {st(fill, sw)}' + (f' transform="rotate({rot} {n(x)} {n(y)})"' if rot else '') + '/>'
def R(x, y, w, h, r, fill, sw=5): return f'<rect x="{n(x)}" y="{n(y)}" width="{n(w)}" height="{n(h)}" rx="{n(r)}" {st(fill, sw)}/>'
def G(body, t): return f'<g transform="{t}">{body}</g>'
def L(d, sw=5, c=INK, extra=''): return f'<path d="{d}" fill="none" stroke="{c}" stroke-width="{sw}"{extra}/>'
def hl(d, o=.45, sw=6): return inner(f'<path d="{d}" fill="none" stroke="#fff" stroke-opacity="{o}" stroke-width="{sw}"/>')
def arrow(d, sw=6, dash='2 13'): return L(d, sw, ARROW, f' stroke-dasharray="{dash}"' if dash else '')



def T(s, cx, cy, size, fill, out=False, gap=0, font=None):
    """ตัวเลข/ตัวอักษรเป็นเส้นวาด จัดกลางที่ (cx, cy) สูงตัวพิมพ์ = size (out = อยู่นอกตัวของ ต้องมีขอบขาวเอง)"""
    font = font or FONT
    gs, cmap = font.getGlyphSet(), font.getBestCmap()
    k = size / font['OS/2'].sCapHeight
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
    d = f'<path d="{pen.getCommands()}" fill="{fill}"/>'
    return d if out else inner(d)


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
    return inner(e)


# สีพื้นการ์ดของแต่ละเกม: (พื้น, จุด, เงา) ห้ามซ้ำกัน  เกมที่ยังไม่ใส่สีได้ NEW
NEW = ('#ffe27a', '#ffd24d', '#5b3a00')
COVER = {
    'add': ('#ffcded', '#f7bde2', '#522044'), 'sub': ('#088963', '#017a58', '#02402c'),
    'mul': ('#ff9450', '#f68436', '#572500'), 'hansan': ('#748feb', '#6580e3', '#243163'),
    'hanyao': ('#aef0c4', '#9ae5b4', '#024122'), 'shop': ('#ffcc33', '#f3bf02', '#433302'),
    'pack': ('#29d7da', '#0fcacd', '#003e3f'), 'equation': ('#2d78bd', '#096ab5', '#033761'),
    'fraction': ('#49cffc', '#10c3f4', '#013c4d'), 'fracadd': ('#a37fde', '#976fd5', '#3d285c'),
    'decimal': ('#e3d6fe', '#d7c7f7', '#3d285c'), 'percent': ('#f7ab5d', '#ee9c42', '#4f2c00'),
    'weigh': ('#b6b4fe', '#a9a6f7', '#322c61'), 'detect': ('#4fb865', '#35ad53', '#064118'),
    'chef': ('#94f2eb', '#79e7e0', '#023e3b'), 'sort': ('#f59cd8', '#ec8ccd', '#522044'),
    'ruler': ('#ff7d85', '#f66b76', '#5b1d23'), 'clock': ('#0da1de', '#0392cb', '#003a54'),
    'solid': ('#ffd3ad', '#f7c498', '#502b02'), 'area': ('#ff9cb3', '#f78ba5', '#591d2f'),
    'plot': ('#86d489', '#73c977', '#0e4114'), 'matra': ('#daa5fa', '#cf96f2', '#452556'),
    'words': ('#54d8b1', '#2bcda3', '#024030'), 'match': ('#fea387', '#f69374', '#5a210e'),
    'pattern': ('#01ac9f', '#019c91', '#003f39'), 'hunt': ('#ffe27a', '#ffd24d', '#403402'),
    'lift': ('#6e67bd', '#6158b5', '#322c61'), 'sniper': ('#91c1ff', '#7fb4f9', '#0f3562'),
    'chase': ('#3d5a80', '#365176', '#10203a'), 'rift': ('#e06aa6', '#d65d9a', '#54123a'),
}


def sticker(body, x=22.5, y=14, k=.86, cover=NEW):
    """พื้นสีลายจุด + เงา + ขอบขาวรอบรูป + ตัวของ (ย่อเป็น k วางที่ x, y)"""
    root = ET.fromstring(f'<g>{body}</g>')

    def edge(el, z):
        if el.get('class') == 'in' or el.tag == 'clipPath' or el.get('clip-path') or el.get('fill-opacity'): return ''
        t = el.get('transform')
        if el.tag == 'g':
            m = re.search(r'scale\(([\d.]+)', t or '')
            kids = ''.join(edge(c, z * float(m.group(1)) if m else z) for c in el)
            return f'<g transform="{t}">{kids}</g>' if t and kids else kids
        line = el.get('fill') == 'none'
        geo = ''.join(f' {a}="{el.get(a)}"' for a in ('d', 'cx', 'cy', 'r', 'rx', 'ry', 'x', 'y', 'width', 'height', 'transform') if el.get(a))
        w = (float(el.get('stroke-width', 0)) if line else 0) + 19 / z
        return f'<{el.tag}{geo}{" fill=" + chr(34) + "none" + chr(34) if line else ""} stroke-width="{n(w)}"/>'

    bg, dot, shade = cover
    at = f'translate({x} {y}) scale({k})'
    dots = ''.join(f'<circle cx="{18+i*36+j%2*18}" cy="{16+j*34}" r="5"/>' for i in range(9) for j in range(6))
    for a, b in TONE.items(): body = body.replace(a, b)
    return (f'<rect width="320" height="200" fill="{bg}"/><g fill="{dot}">{dots}</g>'
            f'<g transform="translate(4 6)" fill="{shade}" stroke="{shade}" opacity=".22"><use href="#e"/></g>'
            f'<g fill="#fff" stroke="#fff"><g id="e" transform="{at}">{"".join(edge(c, k) for c in root)}</g></g>'
            f'<g transform="{at}">{body.replace(chr(60) + "g class=" + chr(34) + "in" + chr(34) + ">", "<g>")}</g>')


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
    return G(P('M0-14c-7-8-25-6-25 12 0 17 12 27 19 27 3 0 4-2 6-2s3 2 6 2c7 0 19-10 19-27 0-18-18-20-25-12z', c) + L('M0-13q0-9 5-14', 5) + P('M5-20q9-11 20-5-8 11-20 5z', '#5cbf3a', 4) + hl('M-15-1q0-7 5-9', .6, 5), f'translate({n(x)} {n(y)}) scale({n(k) if k == 1 else round(k, 2)})')


def balloon(x, y, c, tx, ty):
    return L(f'M{x} {y+26}Q{n((x+tx)/2+6)} {n((y+ty)/2+16)} {tx} {ty}', 3.5) + P(f'M{x} {y+22}l-6 9h12z', c, 4) + E(x, y, 21, 25, c) + hl(f'M{x-10} {y-6}q2-8 8-10', .65, 5)


def duck(x, y, s=1):
    return G(P('M-23 0c-4 15 7 21 21 21 16 0 25-8 23-22-7 4-13 1-15-4', '#ffd23f') + P('M-4 8q8 6 15-1', '#ffb703', 4) + C(-5, -10, 15, '#ffd23f') + P('M-19-9q-11-1-11 5 6 4 13 1z', '#ff8c2b', 4) + f'<circle cx="-9" cy="-13" r="3" fill="{INK}"/>', f'translate({n(x)} {n(y)}) scale({s})')


def coin(x, y, r=18):
    return C(x, y, r, '#ffc928') + L(f'M{n(x)} {n(y-r*.62)}v{n(r*1.24)}', 2.6, '#9a6500') + T('B', x, y, r * .82, '#9a6500') + hl(f'M{n(x-r*.6)} {n(y-r*.35)}q{n(r*.15)}-{n(r*.25)} {n(r*.35)}-{n(r*.35)}', .8, 3.5)


RAINBOW = ('#ff7b7b', '#ffb03a', '#4cc9a7', '#5aa9ff', '#b58cff')


def dog(x, y, length, parts):
    """หมาไส้กรอก ตัวแบ่งเป็นช่องสีรุ้งเท่าๆ กัน: ตัวยาว = หารยาว ตัวสั้น = หารสั้น (parts = จำนวนช่อง)"""
    w, k, cid = length, length / parts, f'b{length}'
    b = L('M10 18Q-12 6-8-18', 10, '#e8833a')
    for lx in sorted({26, 54 if w > 120 else 26, w - 58 if w > 120 else w - 30, w - 30}): b += R(lx, 42, 22, 34, 10, '#c9662a', 0)
    b += R(0, 0, w, 54, 27, RAINBOW[0], 0)
    b += inner(f'<clipPath id="{cid}"><rect width="{w}" height="54" rx="27"/></clipPath><g clip-path="url(#{cid})">' + ''.join(R(i * k, 0, k + 1, 54, 0, RAINBOW[i], 0) for i in range(parts)) + '</g>' + ''.join(L(f'M{n(i*k)} 0v54', 5, '#fff', ' stroke-linecap="butt"') for i in range(1, parts)))
    b += E(w - 2, -4, 36, 34, '#f29a4f', 0) + E(w + 30, 8, 22, 14, '#ffc891', 0) + E(w + 48, 1, 7, 6, INK, 0) + E(w - 25, 0, 13, 28, '#a9552a', 0, 8)
    b += inner(L(f'M{w+1}-10q7-8 14 0', 4.5) + P(f'M{w+20} 14q9 10 18 0z', '#d9434e', 0) + E(w, 5, 7, 5, '#ff8e8e', 0))
    return G(b, f'translate({x} {y})')


# ---------- ภาพของแต่ละเกม ----------
def add():
    return (apple(36, 128) + apple(82, 142) +
            plus(160, 98, 1.02, '#ff7a45') +
            apple(234, 142) + apple(284, 142) + apple(259, 100))


def sub():
    return (balloon(62, 52, '#ffd23f', 92, 118) + balloon(108, 40, '#7ddf64', 96, 118) + balloon(150, 62, '#ff9f1c', 100, 118) +
            minus(112, 130, 1.06) +
            balloon(262, 46, '#c08bff', 250, 112) + arrow('M184 140q44-2 58-24', 6, '1 12') + L('M292 76l10 6M294 54l11-3M286 26l8-8', 5, '#ff7a45'))


def mul():
    d = ''.join(duck(188 + i * 50, 76 + j * 62, .93) for j in range(2) for i in range(3))
    return (d + L('M112 76l30-26', 6, '#c98a4b') +
            times(76, 112, 1.05) + P('M146 28l5 11 12 1-9 8 3 12-11-6-10 6 2-12-9-8 12-1z', '#ffe14d', 4))


def hanyao():
    return dog(48, 98, 200, 4) + R(108, 50, 78, 18, 9, ARROW, 0) + C(147, 32, 10, ARROW, 0) + C(147, 86, 10, ARROW, 0)


def hansan():
    return divide(74, 102, 1.06, '#ff7a45', 'open') + dog(166, 104, 96, 2)


def shop():
    aw = ''.join(P(f'M{42+i*39.3:.1f} 22h39.3v20a19.7 15 0 0 1-39.3 0z'.replace('.0 ', ' '), '#ff5d5d' if i % 2 == 0 else '#ffe3a3') for i in range(6))
    cat = (P('M124 78l-3-26 22 13h32l22-13-3 26c7 32-10 45-35 45s-42-13-35-45z', '#ffb35c') + P('M124 121q35 16 70 0v30h-70z', '#4aa8ff') + face(159, 88, 1.05, 'open') + inner(L('M116 92l-13-3M116 100l-13 3M202 92l13-3M202 100l13 3', 3.5)))
    return (R(52, 40, 216, 100, 4, '#bfe3ff') + cat + aw +
            R(34, 134, 252, 52, 9, '#b9753f') + hl('M50 148h60', .3) +
            R(52, 104, 58, 30, 5, '#5fc774') + C(81, 119, 8, '#dff7e0', 3.5) +
            coin(224, 120, 17) + coin(258, 118, 17) + coin(241, 92, 17) +
            coin(160, 160, 17))


def pack():
    door = (R(58, 14, 204, 174, 12, '#8a94a6') + R(76, 46, 168, 142, 3, '#fff1c9') +
            f'<path d="M76 160h168v26H76z" fill="#e8c98a"/>' + R(76, 46, 26, 142, 2, '#d7dde6') + R(218, 46, 26, 142, 2, '#d7dde6') +
            R(130, 20, 60, 21, 7, INK, 0) + '<path d="M145 36l8-11 8 11z" fill="#7dff8a"/><path d="M165 25h16l-8 11z" fill="#6b6480"/>' + C(284, 104, 12, '#ffd23f') + '<path d="M278 107l6-8 6 8z" fill="#3b2320"/>')
    bear = (C(130, 62, 10, '#c97b3d') + C(166, 62, 10, '#c97b3d') + C(148, 78, 25, '#d98d4d') + f'<circle cx="139" cy="75" r="3.400" fill="{INK}"/><circle cx="157" cy="75" r="3.400" fill="{INK}"/><ellipse cx="148" cy="84" rx="5" ry="3.600" fill="{INK}"/>')
    stuff = (P('M176 102V64l15-4 4 42z', '#4aa8ff') + L('M178 74l13-3', 4, '#fff') + bear)
    case = (R(108, 98, 104, 74, 14, '#ff5d5d') + L('M124 100v70M196 100v70', 5, '#ffd23f') + hl('M136 110h20') + face(160, 130, 1.05, 'open') + C(128, 177, 7, INK, 0) + C(192, 177, 7, INK, 0))
    return door + stuff + case


def equation():
    box = (R(28, 104, 78, 62, 8, '#8f6bff') + R(22, 88, 90, 24, 7, '#a98bff') + P('M67 88c-10-24-34-16-26-4 4 5 16 5 26 4 10 1 22 1 26-4 8-12-16-20-26 4z', '#ffd23f') + T('x', 67, 138, 34, '#fff'))
    eq = (R(130, 100, 60, 24, 11, '#ff9f1c') + R(130, 134, 60, 24, 11, '#ff9f1c'))
    def ball(x, y, s, c): return C(x, y, 25, c) + T(s, x, y, 21, '#fff') + hl(f'M{x-15} {y-10}q3-6 8-7', .6, 4)
    return (box + eq +
            arrow('M128 38Q164 6 200 44', 6, '2 12') + P('M212 62l-22-7 14-15z', ARROW, 0) +
            ball(98, 54, '+5', '#1fb58f') + ball(236, 92, '−5', '#ff5d5d') + apple(222, 146, 22) + apple(290, 146, 22) + apple(256, 142, 24))


def star(x, y, r, fill='#ffe14d', sw=4):
    import math
    p = [(x + (r if i % 2 == 0 else r * .48) * math.sin(i * math.pi / 5), y - (r if i % 2 == 0 else r * .48) * math.cos(i * math.pi / 5)) for i in range(10)]
    return P('M' + 'L'.join(f'{n(a)} {n(b)}' for a, b in p) + 'z', fill, sw)


def frac_t(a, b, x, y, size=26, c=INK):
    """เศษส่วนแนวตั้ง a/b"""
    return T(a, x, y - size * .85, size, c, True) + L(f'M{n(x-size*.62)} {n(y)}h{n(size*1.24)}', 5.5, c) + T(b, x, y + size * .85, size, c, True)


# ----- การวัดและเวลา -----
def weigh():
    melon = C(0, 0, 35, '#43b85c') + ''.join(L(d, 6, '#1f8a43') for d in ('M-18-26q-10 26 0 52', 'M0-31q-4 30 0 62', 'M18-26q10 26 0 52')) + face(0, 2, .95, 'open')
    berry = P('M0-12c-16-10-28 2-22 18 4 12 14 24 22 24s18-12 22-24c6-16-6-28-22-18z', '#ff4f64') + P('M-16-14q8 2 16-8 8 10 16 8-6 12-16 10-10 2-16-10z', '#5cbf3a', 4) + face(0, 6, .66)
    plank = G(R(-128, -8, 256, 16, 8, '#c98a4b'), 'translate(160 124) rotate(-13)')
    return (P('M160 116l44 62h-88z', '#ffd23f') + face(160, 156, .8) + plank +
            G(melon, 'translate(62 98)') + G(berry, 'translate(256 58)') + L('M160 40v36M146 62l14 15 14-15', 8, ARROW))


def detect():
    ears = P('M52 92l-14-52 42 22z', '#ff8a3c') + P('M148 92l14-52-42 22z', '#ff8a3c') + P('M55 76l-7-22 18 10z', '#ffd9bd', 0) + P('M145 76l7-22-18 10z', '#ffd9bd', 0)
    head = 'M44 104q0-44 56-44t56 44q0 22-24 36-18 14-32 14t-32-14q-24-14-24-36z'
    fox = (ears + P(head, '#ff8a3c') + P('M48 112q28-6 52 16 24-22 52-16-2 16-20 26-18 13-32 13t-32-13q-18-10-20-26z', '#fff3e2', 0, ' stroke="#fff3e2" stroke-width="4"') + face(100, 104, 1.15, 'none') + E(100, 126, 7.5, 5.5, INK, 0) + L('M90 136q5 5 10 0 5 5 10 0', 3.6))
    hat = P('M72 58q2-40 28-40t28 40z', '#8a5a34') + P('M71 56q29-10 58 0v-11q-29-10-58 0z', '#ff5d5d', 4) + E(100, 60, 44, 9, '#a9713f')
    body = P('M40 204q4-52 60-52t60 52z', '#b98046') + P('M80 160l20 22 20-22', '#fff', 4)
    lens = L('M246 134l34 40', 17, '#ff5d5d') + C(218, 98, 54, '#ffd23f') + C(218, 98, 43, '#fff')
    tick = ''.join(f'<path d="M218 62v8" stroke="{INK}" stroke-width="5" transform="rotate({a} 218 98)"/>' for a in range(0, 360, 90))
    hands = L('M218 98V76', 6.5) + L('M218 98l20 12', 5, '#ff5d5d') + C(218, 98, 5, INK, 0)
    return body + fox + hat + lens + tick + hands


def chef():
    hat = P('M-34 14c-24-2-26-36 0-36 4-22 34-26 44-8 22-10 40 12 26 30-6 8-12 10-18 12l2 18h-52z', PALE) + L('M-27 20h46', 7, '#ff5d5d')
    jug = (L('M206 92q38-4 36 26t-40 30', 12, '#8fc7f5') + P('M98 62h112l-8 112q-1 10-11 10h-74q-10 0-11-10z', '#c4e4ff') +
           P('M103 104q26-10 52 0t50 0l-5 68q-1 9-9 9h-74q-9 0-9-9z', '#4fb6ff', 0) + L('M184 84h18M188 104h12M182 124h17M187 144h10', 4.5) + hl('M114 76l5 74', .75, 6))
    milk = P('M30 122l12-20h26l12 20v58h-50z', PALE) + P('M30 140h50v24h-50z', '#ff7d92', 4) + R(42, 90, 26, 14, 4, '#ff5d5d', 4)
    cup = P('M256 134h48l-6 46h-36z', PALE) + P('M260 148h40l-4 30h-32z', '#ff9f1c', 0) + L('M282 146l10-32 12-4', 5, '#ff5d5d')
    return milk + cup + jug + face(146, 136, 1.05, 'open') + G(hat, 'translate(150 46) rotate(-7)')


def sort():
    def blob(x, w, h, c, m, hair):
        y = 170
        return hair + P(f'M{x} {y}V{y-h+w/2}a{n(w/2)} {n(w/2)} 0 0 1 {w} 0V{y}q-{n(w/6)}-10-{n(w/3)} 0-{n(w/6)}-10-{n(w/3)} 0-{n(w/6)}-10-{n(w/3)} 0z', c) + face(x + w / 2, y - h + w / 2 + 4, .98 if w > 56 else .82, m) + hl(f'M{x+10} {y-h+w/2}q2-10 9-14', .5, 5)
    return (blob(30, 66, 142, '#8f6bff', 'open', L('M54 32l-8-16M72 32l8-16', 5) + C(45, 15, 5, '#ffd23f', 4) + C(81, 15, 5, '#ffd23f', 4)) +
            blob(122, 64, 102, '#2fbf8f', 'smile', L('M154 70V52', 5) + C(154, 50, 6, '#ff5d5d', 4)) + blob(216, 58, 64, '#ff7a45', 'open', '') +
            arrow('M126 32Q204 26 256 72') + P('M268 86l-22-9 17-15z', ARROW, 0))


def ruler():
    x0, k = 38, 40.6
    ticks = ''.join(L(f'M{n(x0+i*k/2)} 126v{17 if i % 2 == 0 else 10}', 4) for i in range(13))
    nums = ''.join(T(str(i), x0 + i * k, 160, 18, INK) for i in range(7))
    pencil = (P(f'M{x0} 56h18v52h-18q-0 0 0 0z', '#ff8fb8') + P(f'M{x0+18} 56h14v52h-14z', '#cfd6e4') + P(f'M{x0+32} 56h126v52h-126z', '#2fa8ff') + P(f'M{x0+158} 56l45 26-45 26z', '#ffe2b8') + P(f'M{x0+189} 74l14 8-14 8z', INK, 0) + hl(f'M{x0+44} 68h60', .5) + face(x0 + 98, 82, 1, 'open'))
    end = x0 + 5 * k
    return (R(20, 124, 280, 56, 10, '#ffd23f') + ticks + nums + 
            L(f'M{x0+8} 34H{n(end-8)}M{x0+18} 24l-11 10 11 10M{n(end-18)} 24l11 10-11 10', 6.5, ARROW) + pencil)


def clock():
    sun = ''.join(f'<path d="M44 14v-9" stroke="#ff9f1c" stroke-width="6" transform="rotate({a} 44 46)"/>' for a in range(0, 360, 45)) + C(44, 46, 20, '#ffd23f')
    moon = P('M284 22a26 26 0 1 0 18 42 24 24 0 0 1-18-42z', ARROW)
    ticks = ''.join(f'<path d="M160 60v9" stroke="{INK}" stroke-width="5.500" transform="rotate({a} 160 112)"/>' for a in range(0, 360, 30) if a % 90) + T('12', 160, 66, 15, INK) + T('3', 205, 112, 15, INK) + T('9', 115, 112, 15, INK) + T('6', 160, 157, 15, INK)
    return (sun + moon + L('M124 164l-14 20M196 164l14 20', 10) + E(116, 46, 22, 15, '#ffb703', 5, -38) + E(204, 46, 22, 15, '#ffb703', 5, 38) + L('M160 46V30M150 28h20', 7) +
            C(160, 112, 67, '#ff5d5d') + C(160, 112, 54, '#fff') + ticks + face(160, 122, .95, 'open') + L('M160 104l-20-13', 7) + L('M160 104l27-19', 5, '#2f7de1') + C(160, 104, 5, INK, 0))


# ----- เศษส่วนและทศนิยม -----
def fraction():
    def sec(dx, dy, a0, a1, big):
        import math
        q = lambda r, a: f'{n(114+dx+r*math.cos(math.radians(a)))} {n(106+dy+r*math.sin(math.radians(a)))}'
        c = f'{114+dx} {106+dy}'
        return P(f'M{c}L{q(76,a0)}A76 76 0 {big} 1 {q(76,a1)}z', '#e39a45') + P(f'M{c}L{q(62,a0)}A62 62 0 {big} 1 {q(62,a1)}z', '#ffd863', 4)
    pep = lambda x, y, r=9: C(x, y, r, '#f0503f', 3.5)
    cuts = L('M114 106v70M114 106H44', 5, '#fff')
    return (sec(0, 0, 0, 270, 1) + cuts + pep(84, 74, 10) + pep(94, 146) + pep(146, 138, 10) + pep(66, 128, 8) +
            sec(24, -24, -90, 0, 0) + face(167, 58, .82, 'open') + frac_t('1', '4', 268, 104, 34, ARROW))


def fracadd():
    def bar(x, parts, c):
        w = 98 / parts
        return (R(x, 44, 98, 62, 9, PALE, 0) + P(f'M{n(x+w)} 44H{x+9}q-9 0-9 9v44q0 9 9 9H{n(x+w)}z', c, 0) + L(' '.join(f'M{n(x+i*w)} 44v62' for i in range(1, parts)), 4, '#fff'))
    return (bar(10, 2, '#ff7a45') + bar(212, 4, '#ffd23f') + plus(160, 88, .76, '#ff5d8f') +
            frac_t('1', '2', 59, 148, 23) + frac_t('1', '4', 261, 148, 23) + hl('M20 56h24', .55, 5))


def decimal():
    dot = L('M-10 20l-14 16M10 20l16 12', 6) + L('M-24 36l-7-5M26 32l3-8', 9) + L('M-24 2l-16 10M24 0l14-12', 6) + C(0, 0, 29, '#ff4f64') + hl('M-16-12q3-7 9-9', .6, 5) + face(3, -1, .92, 'open')
    return (T('2', 74, 92, 96, '#ff8a4c', True) + T('5', 252, 92, 96, '#2fbf8f', True) + G(dot, 'translate(162 122)') +
            L('M18 184h284', 6, '#5aa9ff') + ''.join(L(f'M{26+i*26.8:.1f} {174 if i % 5 == 0 else 178}v{20 if i % 5 == 0 else 12}', 5, '#5aa9ff') for i in range(11)))


def percent():
    tag = P('M-92-6l38-50h132q12 0 12 12v96q0 12-12 12h-132l-38-50q-5-10 0-20z', '#ff4f64') + C(-62, 4, 9, '#fff') + T('50%', 18, -22, 42, '#fff') + face(18, 26, 1.1, 'open') + hl('M-44-44h34', .5)
    gift = R(-30, -14, 60, 46, 6, '#2fbf8f') + R(-36, -26, 72, 18, 6, '#46d8a6') + L('M0-26v58', 9, '#ffe14d') + P('M0-28c-8-22-30-14-24-4 4 6 16 6 24 4 8 2 20 2 24-4 6-10-16-18-24 4z', '#ffe14d', 4)
    conf = ''.join(f'<rect x="{x}" y="{y}" width="11" height="7" rx="2" fill="{c}" transform="rotate({a} {x} {y})"/>' for x, y, a, c in ((34, 34, 20, '#2f7de1'), (70, 20, -30, '#ff4f64'), (258, 24, 40, '#8f6bff'), (292, 56, -20, '#ff7a45'), (18, 150, 30, '#2fbf8f'), (228, 14, 10, '#2f7de1')))
    return conf + L('M62 104Q26 92 24 56', 5) + G(tag, 'translate(134 104) rotate(-6)') + G(gift, 'translate(268 150)')


# ----- รูปทรงและกราฟ -----
def solid():
    ball = (C(66, 128, 46, '#ff5d5d') + P('M66 82c-24 22-24 70 0 92 24-22 24-70 0-92z', '#ffd23f', 4) + face(66, 128, 1.02, 'open'))
    can = (P('M126 58v106q0 14 38 14t38-14V58z', '#2fa8ff') + P('M126 88q38 16 76 0v62q-38 16-76 0z', '#ffd23f', 4) + E(164, 58, 38, 14, '#cfe6f7') + E(164, 57, 13, 5, '#8fb4cc', 3.5) + face(164, 124, 1.02))
    cone = (P('M256 40q4-4 8 0l38 122q0 15-42 15t-42-15z', '#ff9f1c') + P('M241 90q19 9 38 0l8 26q-27 10-54 0z', '#5aa9ff', 4) + face(260, 142, .95, 'open') + star(260, 34, 16))
    return ball + can + cone


def area():
    x0, y0, k = 26, 34, 37
    g = R(x0 - 7, y0 - 7, 5 * k + 14, 4 * k + 14, 9, '#5aa9ff')
    for r in range(4):
        for c in range(5):
            on = r > 1 or (r == 1 and c < 3)
            g += R(x0 + c * k + 2, y0 + r * k + 2, k - 4, k - 4, 6, ('#ffd23f' if (r + c) % 2 else '#ff9f1c') if on else '#ece6f7', 3.5 if on else 0)
    tile = L('M-14 30v22M14 30v22', 6) + L('M-14 52h-7M14 52h7', 9) + L('M-34 6l-18-14M34 6l12 14', 6) + R(-34, -32, 68, 64, 13, '#2fbf8f') + hl('M-22-21h18') + face(0, 0, 1.02, 'open')
    small = G(R(-15, -15, 30, 30, 6, '#ffd23f', 4), 'translate(206 72) rotate(12)')
    return g + L('M192 44q-14-14-30 6', 5.5, INK, ' stroke-dasharray="1 10"') + G(tile, 'translate(268 122)') + small


def plot():
    def bar(x, h, c, m): return R(x, 168 - h, 50, h, 8, c) + face(x + 25, 168 - h + 26, .82, m) + hl(f'M{x+10} {168-h+10}h14', .5, 5)
    pts = [(83, 100), (151, 68), (219, 38)]
    return (
            bar(58, 48, '#ff7a45', 'smile') + bar(126, 80, '#ffd23f', 'smile') + bar(194, 108, '#8f6bff', 'open') +
            L('M40 20v148h264', 7) + L('M83 100L151 68L219 38L270 34', 7, '#ff4f64') + ''.join(C(x, y, 9, '#ff4f64') for x, y in pts) + star(280, 34, 22))


# ----- ภาษา -----
def matra():
    def wheel(x, r=13): return C(x, 166, r, '#5b5370') + C(x, 166, r * .35, '#fff', 0)
    def car(x, ch, c): return L(f'M{x+58} 146h16', 8) + R(x, 92, 60, 60, 9, c) + R(x + 9, 101, 42, 40, 6, '#fff', 4) + T(ch, x + 30, 121, 25, INK, font=TH) + wheel(x + 15) + wheel(x + 45)
    eng = (R(216, 66, 46, 86, 8, '#ff5d5d') + R(208, 54, 62, 16, 7, '#ffd23f') + R(226, 78, 27, 25, 5, '#cdefff', 4) + P('M258 98h26q24 0 24 27t-24 27h-26z', '#ff5d5d') + P('M272 98l-4-28h24l-4 28z', '#5b5370') + face(280, 122, .82, 'open') + wheel(234, 17) + wheel(268) + wheel(294))
    smoke = C(272, 40, 11, '#c4d6f5', 0) + C(250, 28, 14, '#c4d6f5', 0) + C(222, 22, 17, '#c4d6f5', 0) + C(194, 22, 11, '#c4d6f5', 0)
    rail = L('M4 186h308', 8, '#a9713f')
    return rail + smoke + car(6, 'ก', '#2fa8ff') + car(74, 'ด', '#2fbf8f') + car(142, 'บ', '#ff9f1c') + eng


def words():
    import math
    mane = 'M' + ' '.join((f'{n(160+50*math.cos(a))} {n(84+46*math.sin(a))}' if i == 0 else f'A15 15 0 0 1 {n(160+50*math.cos(a))} {n(84+46*math.sin(a))}') for i, a in ((i, i * math.pi / 6) for i in range(13))) + 'z'
    lion = P(mane, '#d9702b') + C(132, 56, 10, '#ffc34d', 4.5) + C(188, 56, 10, '#ffc34d', 4.5) + C(160, 86, 36, '#ffc34d') + face(160, 82, 1, 'none') + E(160, 95, 6.5, 4.5, INK, 0) + L('M160 99v4M150 104q5 6 10 0 5 6 10 0', 3.6)
    book = (P('M160 140q-46-26-124-12v52q78-12 124 10 46-22 124-10v-52q-78-14-124 12z', '#2f7de1') + P('M160 136q-44-22-112-12v46q68-10 112 12 44-22 112-12v-46q-68-10-112 12z', '#eaf1ff') + L('M160 136v46', 4, '#b9c6dd') + L('M66 138q38-3 72 9M66 153q38-3 72 9M254 138q-38-3-72 9M254 153q-38-3-72 9', 4.5, '#b9c6dd'))
    def tl(x, y, s, c, a): return G(R(-23, -23, 46, 46, 10, c) + T(s, 0, 0, 25, '#fff'), f'translate({x} {y}) rotate({a})')
    return lion + book + tl(48, 62, 'A', '#ff5d5d', -10) + tl(272, 62, 'C', '#8f6bff', 10) + tl(230, 30, 'B', '#ff9f1c', -4)


# ----- ความจำและสังเกต -----
def match():
    frog = P('M-26-6c-6-20 14-28 20-14h12c6-14 26-6 20 14 6 24-8 32-26 32s-32-8-26-32z', '#5cc84f', 4.5) + C(-15, -16, 6, '#fff', 3.5) + C(15, -16, 6, '#fff', 3.5) + f'<circle cx="-14" cy="-16" r="3" fill="{INK}"/><circle cx="14" cy="-16" r="3" fill="{INK}"/>' + L('M-12 6q12 12 24 0', 4) + '<ellipse cx="-19" cy="4" rx="4.500" ry="3" fill="#ff7d92"/><ellipse cx="19" cy="4" rx="4.500" ry="3" fill="#ff7d92"/>'
    def front(x, y, a): return G(R(-42, -56, 84, 112, 13, '#5aa9ff') + R(-32, -46, 64, 92, 8, '#ffe9a8', 0) + G(frog, 'translate(0 0) scale(1.12)'), f'translate({x} {y}) rotate({a})')
    back = G(R(-42, -56, 84, 112, 13, '#8f6bff') + R(-31, -45, 62, 90, 8, '#a98bff', 3.5) + T('?', 0, 0, 48, '#fff'), 'translate(160 116)')
    return (back + front(62, 104, -9) + front(258, 104, 9) + star(160, 28, 17))


def pattern():
    cs = ['#ffd23f', '#ff5d8f', '#ffd23f', '#ff5d8f']
    xs = [(104, 134), (148, 116), (192, 134), (236, 116)]
    body = ''.join(L(f'M{x-8} {y+24}v14M{x+10} {y+24}v14', 6) + C(x, y, 29, c) + (star(x, y, 15, '#fff', 0) if i % 2 == 0 else P(f'M{x} {y+14}c-26-16-16-32 0-20 16-12 26 4 0 20z', '#fff', 0)) for i, ((x, y), c) in reversed(list(enumerate(zip(xs, cs)))))
    q = f'<circle cx="284" cy="130" r="27" fill="#fff" stroke="{ARROW}" stroke-width="5" stroke-dasharray="9 9"/>' + T('?', 284, 130, 30, '#8f6bff')
    head = L('M40 70q-4-22-20-26M66 66q4-22 20-28', 5) + C(19, 43, 6, '#ff5d5d', 4) + C(88, 37, 6, '#ff5d5d', 4) + L('M46 136v20M66 136v20', 6) + C(54, 104, 42, '#7ed957') + face(54, 102, 1.2, 'open') + hl('M26 88q4-12 14-16', .5)
    return q + body + head


def hunt():
    nums = [['7', '12', '2', '20', '5'], ['3', '25', '9', '1', '14']]
    on = {'1': '#ffd23f', '2': '#ffd23f', '3': '#ffd23f'}
    k = 50
    mon = P('M88 92V66q0-48 72-48t72 48v26z', '#8f6bff') + L('M116 26l-10-16M204 26l10-16', 6) + C(105, 9, 6, '#ffd23f', 4) + C(215, 9, 6, '#ffd23f', 4)
    for x in (134, 186): mon += C(x, 52, 19, '#fff', 4.5) + f'<circle cx="{x+2}" cy="59" r="9" fill="{INK}"/><circle cx="{x+5}" cy="55" r="3" fill="#fff"/>'
    b = R(24, 76, 272, 116, 14, '#0e7580')
    for r, row in enumerate(nums):
        for c, t in enumerate(row):
            x, y = 35 + c * k + 0, 85 + r * k
            b += R(x + 2, y + 2, k - 4, k - 4, 9, on.get(t, '#fff'), 4) + T(t, x + k / 2, y + k / 2, 21, INK)
    grip = ''.join(R(x, 64, 13, 24, 6, '#8f6bff', 4) for x in (62, 75, 88, 219, 232, 245))
    return mon + b + grip



def lift():
    """ลิฟต์หลอน: ลิฟต์เก่าสีแดงแง้มอยู่ มีผีผ้าขาวตัวจิ๋วโผล่มาทัก"""
    fl = lambda x, y: P(f'M{x} {y+17}c-9-10-10-15-5-21 0 5 3 6 4 6-1-7 3-12 7-15-1 7 7 10 7 19 0 7-5 12-13 11z', '#7fe3ff', 4)
    frame = R(84, 34, 152, 142, 12, '#ffd23f') + R(98, 48, 124, 128, 5, '#2c2350')
    ghost = P('M122 172v-56q0-44 38-44t38 44v56l-12-9-13 9-13-9-13 9-13-9z', '#fff') + face(160, 112, 1.15, 'open') + E(124, 142, 9, 7, '#fff', 4.5, -20) + E(196, 142, 9, 7, '#fff', 4.5, 20)
    door = lambda x, h: R(x, 48, 26, 128, 3, '#ff5d5d') + L(f'M{x+h} 60v104', 4.5, '#ff9a8f')
    sign = R(118, 8, 84, 32, 9, INK) + ''.join(P(f'M{x} 17h13l-6.500 13z', c, 0) for x, c in ((130, '#ff5d5d'), (153, '#ffd23f'), (176, '#ff5d5d')))
    btn = R(252, 92, 30, 46, 9, PALE) + P('M260 110l7-9 7 9z', '#8f6bff', 0) + P('M260 120l7 9 7-9z', '#ff9f1c', 0)
    return frame + ghost + door(98, 8) + door(196, 18) + sign + btn + fl(44, 74) + fl(280, 48)


def sniper():
    """ตำรวจสไนเปอร์: มองผ่านกล้องเล็ง เจอโจรถือถุงในหมู่คนเดินถนน (ปืนยิงตาข่าย)"""
    def man(x, y, s, body, hair, hat='', mood='smile'):
        return G(R(-24, 24, 48, 62, 18, body) + C(0, 0, 29, '#ffd9b0') + P('M-29-3q0-28 29-28t29 28q-29-15-58 0z', hair) + hat + face(0, 4, .9, mood), f'translate({x} {y}) scale({s})')
    cap = P('M-31-13q2-28 31-28t31 28z', '#2f7df0') + P('M-31-13q31-12 66 3-34 6-66-3z', '#1d5bbf') + star(0, -27, 8, '#ffd23f', 0)
    left = man(32, 116, 1, '#ff9f1c', '#7a4a21', cap, 'open')
    right = man(292, 116, 1, '#5cc84f', '#33284a')
    mask = f'<path d="M-29-6q29-9 58 0v13q-14 7-24 0l-5-5-5 5q-10 7-24 0z" fill="{INK}"/>' + E(-13, 1, 6.5, 6, '#fff', 0) + E(13, 1, 6.5, 6, '#fff', 0) + f'<circle cx="-10" cy="1" r="3" fill="{INK}"/><circle cx="16" cy="1" r="3" fill="{INK}"/>'
    crook = G(R(-29, 26, 58, 70, 20, '#fff') + L('M-27 44h54M-27 61h54M-27 78h54', 8) + C(0, 0, 31, '#ffd9b0') + P('M-31-6q0-29 31-29t31 29q-31-10-62 0z', '#ff5d5d') + mask + L('M-8 15q9 7 17-1', 3.6), 'translate(152 92)')
    bag = P('M196 128q-7-10 2-15h20q9 5 2 15 17 11 15 27-2 15-27 15t-27-15q-2-16 15-27z', '#ffd23f') + star(208, 150, 10, '#9a6500', 0)
    lens = '<circle cx="164" cy="104" r="80" fill="#c9f1ff"/>'
    ring = C(164, 104, 88, '#ff5d5d', 0)
    cross = inner(L('M164 14v30M164 164v30M74 104h30M224 104h30', 7))
    clip = '<clipPath id="lens"><circle cx="164" cy="104" r="80"/></clipPath>'
    return left + right + ring + inner(clip + f'<g clip-path="url(#lens)">{lens}<path d="M70 164h190v40H70z" fill="#8fd9a8"/>' + crook + bag + '</g>') + hl('M104 72q12-24 34-32', .7) + cross


def runner(x, y, s, shirt, stripe, hair, mood='open', d=1):
    """เด็กวิ่งหนีเข้าหาเรา: เสื้อลายขวาง กางเกงยีน (d = ขาข้างที่ก้าว)"""
    leg = P(f'M{-15*d} 66q{-6*d} 18 {-2*d} 34h{15*d}q{4*d}-18 {2*d}-34z', '#4a6fa8') + P(f'M{1*d} 66h{17*d}q{8*d} 10 {14*d} 14l{-7*d} 13q{-18*d}-6 {-24*d}-20z', '#5b82bd') + E(-8*d, 104, 12, 6.5, '#fff6e0') + E(33*d, 88, 7, 10, '#fff6e0', 5, 35*d)
    arm = P(f'M{-20*d} 34q{-22*d}-2 {-24*d}-22l{11*d}-3q{3*d} 11 {17*d} 11z', shirt) + C(-39*d, 7, 7, '#ffd9b0') + P(f'M{19*d} 36q{20*d} 8 {24*d} 24l{-10*d} 5q{-7*d}-10 {-18*d}-13z', shirt) + C(39*d, 65, 7, '#ffd9b0')
    body = R(-22, 26, 44, 44, 13, shirt) + inner(f'<path d="M-20.500 41h41M-20.500 56h41" stroke="{stripe}" stroke-width="6.5" stroke-linecap="butt"/>')
    return G(leg + arm + body + C(0, 0, 30, '#ffd9b0') + hair + face(0, 7, .95, mood) + (L('M-19-4l10-5M19-4l-10-5', 3.6) if mood == 'oh' else ''), f'translate({x} {y}) scale({s})')


SPIKY = P('M-31 2q-3-14 2-22l-3-11 11 3 3-12 10 8 7-12 7 11 11-7 1 12 10-1-4 11q6 9 4 20-8-13-28-13t-31 13z', '#33241f')
FRINGE = P('M-31 5q-6-37 31-38 37 1 31 38-5-14-14-17-20 8-34 1-11 4-14 16z', '#4a3026')


def krasue(x, y, s, mood='smile'):
    """กระสือแบบการ์ตูน: หัวลอยผมบ๊อบ มีแสงเขียวกับหางไฟ ไม่มีเลือด"""
    tail = P('M-17 24q-4 26 7 38-5 18 6 34 1-17 9-26 9 10 5 25 14-16 8-34 10-15 3-37z', '#8fffb0') + inner('<path d="M-5 36q-2 22 6 40M8 36q4 14 1 28" fill="none" stroke="#d9ffe4" stroke-width="5"/>')
    head = P('M-42 24q-12-68 42-68t42 68q-10 9-22 6h-40q-12 3-22-6z', '#241a2e') + E(0, 2, 28, 29, '#e4f7dc')
    bang = P('M-29-3q0-27 29-28 29 1 29 28-14-9-29-9t-29 9z', '#241a2e', 0)
    eye = inner('<circle cx="-12" cy="5" r="7.500" fill="#ff5d5d"/><circle cx="12" cy="5" r="7.500" fill="#ff5d5d"/><circle cx="-11" cy="5" r="3" fill="#fff"/><circle cx="13" cy="5" r="3" fill="#fff"/><path d="M-22-6l15 5M22-6l-15 5" stroke="#241a2e" stroke-width="4"/>' + f'<path d="M-15 16q15 7 30 0-2 14-15 14t-15-14z" fill="{INK}"/><path d="M-10 18l4 6 4-5 3 5 4-5 3 4 3-5z" fill="#fff"/>')
    return G(tail + head + bang + eye, f'translate({x} {y}) scale({s})')


def chase():
    """เกมหนีผี: เด็กสองคนวิ่งหนีออกจากทางเดินมืด กระสือเรืองแสงลอยไล่หลัง"""
    hall = P('M44 184V44q0-28 28-28h176q28 0 28 28v140z', '#1c2747') + inner('<path d="M50 178l62-52h96l62 52z" fill="#31406f"/><path d="M112 126V56h96v70z" fill="#0f1730"/><path d="M66 158V60l26 14v66zM254 158V60l-26 14v66z" fill="#2f5b52"/><circle cx="87" cy="106" r="3" fill="#ffd23f"/><circle cx="233" cy="106" r="3" fill="#ffd23f"/><circle cx="160" cy="78" r="50" fill="#8fffb0" fill-opacity=".22"/>')
    return hall + krasue(160, 68, 1.16) + runner(86, 88, 1, '#ffd23f', '#9aa3ad', SPIKY, 'oh', 1) + runner(234, 92, 1, '#5cc84f', '#fff', FRINGE, 'oh', -1)


def block_kid(x, y, s, shirt, stripe, hair, d=1):
    """เด็กตัวบล็อกถือปืนพลังงานแบบของเล่น (d = 1 หันขวา)"""
    b = R(-17, 58, 15, 34, 2, '#4a6fa8') + R(2, 58, 15, 34, 2, '#5b82bd') + R(-20, 22, 40, 38, 3, shirt) + inner(f'<path d="M-18.500 34h37M-18.500 47h37" stroke="{stripe}" stroke-width="6.5" stroke-linecap="butt"/>')
    head = R(-26, -28, 52, 50, 4, '#ffd9b0') + P(hair, '#33241f') + inner(f'<rect x="1" y="-6" width="7" height="11" fill="{INK}"/><rect x="16" y="-6" width="7" height="11" fill="{INK}"/><rect x="5" y="-6" width="3" height="4" fill="#fff"/><rect x="20" y="-6" width="3" height="4" fill="#fff"/><path d="M4 11h13v5H4z" fill="#c2364d"/>')
    gun = R(10, 28, 46, 17, 3, '#3a3f7a') + R(52, 31, 12, 11, 2, '#8fe9ff') + R(16, 43, 11, 14, 2, '#3a3f7a') + inner('<path d="M18 36.500h28" stroke="#8fe9ff" stroke-width="5"/>') + R(-6, 32, 26, 12, 3, shirt) + R(18, 32, 11, 12, 2, '#ffd9b0')
    return G(b + head + gun, f'translate({x} {y}) scale({s*d} {s})')


def rift():
    """Rift Monster Shooter: ปีศาจตัวบล็อกโผล่จากรอยแยกสีม่วง เด็กสองคนยิงพลังงานใส่จากสองข้าง ลูกแก้ว 5 สี ลูกหนึ่งอยู่กับปีศาจ"""
    hole = P('M222 6L256 34L268 78L262 128L236 172L206 186L178 160L166 116L170 66L190 28z', '#5a2fc2') + inner('<path d="M220 24L244 44L253 80L248 124L228 158L207 168L189 148L180 114L183 72L198 40z" fill="#8f5bff"/><path d="M219 46L234 60L240 86L236 118L222 142L208 148L198 134L193 110L195 80L204 58z" fill="#d3b8ff"/>')
    imp = R(188, 116, 18, 34, 3, '#1f9c86') + R(222, 116, 18, 34, 3, '#1f9c86') + R(180, 62, 70, 62, 5, '#2fc4a8') + R(166, 80, 16, 34, 3, '#1f9c86') + R(248, 80, 16, 34, 3, '#1f9c86') + P('M184 62V44h12v18zM234 62V44h12v18z', '#ffcf33')
    eyes = inner(f'<rect x="188" y="76" width="22" height="20" fill="#fff"/><rect x="220" y="76" width="22" height="20" fill="#fff"/><rect x="190" y="82" width="10" height="12" fill="{INK}"/><rect x="222" y="82" width="10" height="12" fill="{INK}"/><path d="M190 104h50v12h-50z" fill="{INK}"/><path d="M194 104h8v6h-8zM210 104h8v6h-8zM226 104h8v6h-8z" fill="#fff"/>')
    shot = R(96, 118, 9, 9, 2, '#8fe9ff') + R(215, 118, 9, 9, 2, '#8fe9ff')
    orbs = ''.join(C(x, y, 10, c) + inner(f'<circle cx="{x-3}" cy="{y-3}" r="3" fill="#fff"/>') for x, y, c in ((34, 28, '#ff4d5e'), (76, 16, '#3fa9ff'), (244, 16, '#39c96a'), (286, 28, '#ffcf33'), (160, 146, '#b25cff')))
    flat = 'M-29-10V-32H29V-12H12V-18H-12V-10z'
    spiky = 'M-29-8V-30H-24V-42H-15V-32H-8V-46H2V-32H9V-43H18V-32H29V-14H14V-20H-10V-8z'
    return G(hole + imp + eyes, 'translate(-55 6) scale(1)') + orbs + shot + block_kid(38, 90, .9, '#5cc84f', '#fff', flat) + block_kid(282, 90, .9, '#ffd23f', '#9aa3ad', spiky, -1)


ART = {f.__name__: f for f in (add, sub, mul, hanyao, hansan, shop, pack, equation, weigh, detect, chef, sort, ruler, clock,
                                fraction, fracadd, decimal, percent, solid, area, plot, matra, words, match, pattern, hunt)}  # lift sniper chase rift ใช้ภาพจริงจากเกมแล้ว (homemade-covers.js)


# วางตำแหน่งเองเฉพาะรูปที่ค่าปกติไม่พอดี: x, y, ขนาด
FIT = {'detect': (28, 9, .84), 'sniper': (22.5, 10, .84)}


def main():
    global FONT, TH
    FONT, TH = TTFont(sys.argv[1]), TTFont(sys.argv[2])
    out = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'assets', 'games')
    os.makedirs(out, exist_ok=True)
    for k in sys.argv[3:] or ART:
        s = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 200"><g stroke-linecap="round" stroke-linejoin="round">{sticker(ART[k](), *FIT.get(k, ()), cover=COVER.get(k, NEW))}</g></svg>\n'
        with open(os.path.join(out, k + '.svg'), 'w') as f: f.write(s)
        print(k, len(s))


main()
