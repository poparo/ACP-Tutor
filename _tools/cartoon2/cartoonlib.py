# Shared drawing kit for the cute round cartoons (style 2, Pai's pick on 17 Dec).
# Every function returns an SVG fragment string. Canvas is 640 x 400.
import math
import re

SKIN = '#FFD8B5'
INK = '#3B2B26'
F = 'font-family="sans-serif"'


def n(v):
    """short number for SVG output"""
    r = round(v, 1)
    return str(int(r)) if r == int(r) else str(r)


def _alpha(m):
    return f'{m.group(1)}="#{m.group(2)}" {m.group(1)}-opacity="{int(m.group(3), 16) / 255:.2f}"'


def svg(label, body, sky='#D0EBFF', ground='#B2F2BB', gy=330):
    body = re.sub(r'(fill|stroke)="#([0-9A-Fa-f]{6})([0-9A-Fa-f]{2})"', _alpha, body)
    return (f'<svg viewBox="0 0 640 400" role="img" aria-label="{label}" xmlns="http://www.w3.org/2000/svg">'
            f'<rect width="640" height="400" rx="18" fill="{sky}"/>'
            f'<rect y="{gy}" width="640" height="{400 - gy}" fill="{ground}"/>' + body + '</svg>')


def room(label, body, wall='#FFF4E6', floor='#E8C39E', fy=262):
    return svg(label, f'<rect y="{fy}" width="640" height="6" fill="#D4A373"/>' + body, sky=wall, ground=floor, gy=fy)


# ---------------------------------------------------------------- faces and people
def eyes(cx, ey, s, kind='open', gap=12):
    g = ''
    for dx in (-gap, gap):
        ex = cx + dx * s
        if kind in ('sleep', 'happy'):
            d = 1 if kind == 'sleep' else -1
            g += f'<path d="M{n(ex - 5 * s)},{n(ey)} Q{n(ex)},{n(ey + d * 5 * s)} {n(ex + 5 * s)},{n(ey)}" stroke="{INK}" stroke-width="{n(2.6 * s)}" fill="none" stroke-linecap="round"/>'
        else:
            g += f'<ellipse cx="{n(ex)}" cy="{n(ey)}" rx="{n(5.5 * s)}" ry="{n(7 * s)}" fill="{INK}"/>'
            g += f'<circle cx="{n(ex + 1.8 * s)}" cy="{n(ey - 2.6 * s)}" r="{n(2.3 * s)}" fill="#fff"/>'
            g += f'<circle cx="{n(ex - 1.6 * s)}" cy="{n(ey + 2.4 * s)}" r="{n(1.1 * s)}" fill="#fff"/>'
    return g


def mouth(cx, my, s, kind='smile'):
    if kind == 'open':
        return f'<path d="M{n(cx - 7 * s)},{n(my - 1 * s)} Q{n(cx)},{n(my + 11 * s)} {n(cx + 7 * s)},{n(my - 1 * s)} Z" fill="#C92A2A"/>'
    if kind == 'sad':
        return f'<path d="M{n(cx - 6 * s)},{n(my + 4 * s)} Q{n(cx)},{n(my - 2 * s)} {n(cx + 6 * s)},{n(my + 4 * s)}" stroke="{INK}" stroke-width="{n(2.2 * s)}" fill="none" stroke-linecap="round"/>'
    if kind == 'o':
        return f'<ellipse cx="{n(cx)}" cy="{n(my + 2 * s)}" rx="{n(3.5 * s)}" ry="{n(4.5 * s)}" fill="#C92A2A"/>'
    if kind == 'flat':
        return f'<path d="M{n(cx - 5 * s)},{n(my + 2 * s)} h{n(10 * s)}" stroke="{INK}" stroke-width="{n(2.2 * s)}" stroke-linecap="round"/>'
    if kind == 'wavy':
        return f'<path d="M{n(cx - 7 * s)},{n(my + 2 * s)} q{n(2.3 * s)},{n(-3 * s)} {n(4.6 * s)},0 t{n(4.6 * s)},0 t{n(4.6 * s)},0" stroke="{INK}" stroke-width="{n(2 * s)}" fill="none" stroke-linecap="round"/>'
    return f'<path d="M{n(cx - 5 * s)},{n(my)} Q{n(cx)},{n(my + 5 * s)} {n(cx + 5 * s)},{n(my)}" stroke="{INK}" stroke-width="{n(2.2 * s)}" fill="none" stroke-linecap="round"/>'


def head(cx, hy, s=1.0, hair=INK, face='smile', long_hair=False, old=False, bun=False, glasses=False, hat=None, bald=False):
    hr = 32 * s
    g = ''
    if old and hair == INK:
        hair = '#CED4DA'
    if long_hair:
        g += f'<path d="M{n(cx - hr - 2 * s)},{n(hy)} Q{n(cx - hr - 6 * s)},{n(hy + hr * 1.25)} {n(cx - hr * .4)},{n(hy + hr * 1.1)} L{n(cx + hr * .4)},{n(hy + hr * 1.1)} Q{n(cx + hr + 6 * s)},{n(hy + hr * 1.25)} {n(cx + hr + 2 * s)},{n(hy)} Z" fill="{hair}"/>'
    if bun:
        g += f'<circle cx="{n(cx)}" cy="{n(hy - hr * 1.05)}" r="{n(12 * s)}" fill="{hair}"/>'
    g += f'<circle cx="{n(cx)}" cy="{n(hy)}" r="{n(hr)}" fill="{SKIN}"/>'
    if bald:
        g += f'<path d="M{n(cx - hr)},{n(hy + 4 * s)} q{n(-2 * s)},{n(-18 * s)} {n(10 * s)},{n(-24 * s)} M{n(cx + hr)},{n(hy + 4 * s)} q{n(2 * s)},{n(-18 * s)} {n(-10 * s)},{n(-24 * s)}" stroke="{hair}" stroke-width="{n(8 * s)}" fill="none" stroke-linecap="round"/>'
    else:
        g += f'<path d="M{n(cx - hr - 1 * s)},{n(hy + 2 * s)} A{n(hr + 1 * s)},{n(hr + 1 * s)} 0 0 1 {n(cx + hr + 1 * s)},{n(hy + 2 * s)} Q{n(cx + hr * .3)},{n(hy - hr * .45)} {n(cx - hr * .1)},{n(hy - hr * .2)} Q{n(cx - hr * .55)},{n(hy - hr * .45)} {n(cx - hr - 1 * s)},{n(hy + 2 * s)} Z" fill="{hair}"/>'
    ek = {'sleep': 'sleep', 'happy': 'happy', 'sick': 'sleep'}.get(face, 'open')
    g += eyes(cx, hy + 6 * s, s, ek)
    if face == 'angry':
        g += f'<path d="M{n(cx - 19 * s)},{n(hy - 6 * s)} l{n(11 * s)},{n(5 * s)} M{n(cx + 19 * s)},{n(hy - 6 * s)} l{n(-11 * s)},{n(5 * s)}" stroke="{INK}" stroke-width="{n(3 * s)}" stroke-linecap="round"/>'
    if face == 'sad':
        g += f'<path d="M{n(cx - 18 * s)},{n(hy - 3 * s)} l{n(10 * s)},{n(-4 * s)} M{n(cx + 18 * s)},{n(hy - 3 * s)} l{n(-10 * s)},{n(-4 * s)}" stroke="{INK}" stroke-width="{n(2.5 * s)}" stroke-linecap="round"/>'
    for dx in (-12, 12):
        blush = '#B2F2BB' if face == 'sick' else '#FF8FA3'
        g += f'<ellipse cx="{n(cx + dx * 1.7 * s)}" cy="{n(hy + 16 * s)}" rx="{n(6 * s)}" ry="{n(3.6 * s)}" fill="{blush}" opacity=".75"/>'
    mk = {'smile': 'smile', 'happy': 'open', 'open': 'open', 'sad': 'sad', 'angry': 'sad', 'o': 'o', 'sleep': 'flat', 'sick': 'wavy', 'flat': 'flat'}.get(face, 'smile')
    g += mouth(cx, hy + 17 * s, s, mk)
    if glasses or old:
        g += f'<g fill="none" stroke="#495057" stroke-width="{n(2 * s)}"><circle cx="{n(cx - 12 * s)}" cy="{n(hy + 6 * s)}" r="{n(9 * s)}"/><circle cx="{n(cx + 12 * s)}" cy="{n(hy + 6 * s)}" r="{n(9 * s)}"/><path d="M{n(cx - 3 * s)},{n(hy + 5 * s)} h{n(6 * s)}"/></g>'
    g += hat_svg(cx, hy, hr, s, hat)
    return g


def hat_svg(cx, hy, hr, s, hat):
    if hat == 'police':
        return (f'<path d="M{n(cx - hr * .95)},{n(hy - hr * .45)} Q{n(cx)},{n(hy - hr * 1.55)} {n(cx + hr * .95)},{n(hy - hr * .45)} Z" fill="#6B4E2E"/>'
                f'<rect x="{n(cx - hr * 1.05)}" y="{n(hy - hr * .55)}" width="{n(hr * 2.1)}" height="{n(7 * s)}" rx="{n(3 * s)}" fill="#2B2B2B"/>'
                f'<circle cx="{n(cx)}" cy="{n(hy - hr * .85)}" r="{n(4.5 * s)}" fill="#FFD43B"/>')
    if hat == 'fire':
        return (f'<path d="M{n(cx - hr * 1.05)},{n(hy - hr * .3)} Q{n(cx)},{n(hy - hr * 1.6)} {n(cx + hr * 1.05)},{n(hy - hr * .3)} Z" fill="#FFD43B"/>'
                f'<rect x="{n(cx - hr * 1.25)}" y="{n(hy - hr * .38)}" width="{n(hr * 2.5)}" height="{n(7 * s)}" rx="{n(3.5 * s)}" fill="#F59F00"/>')
    if hat == 'nurse':
        return (f'<rect x="{n(cx - hr * .55)}" y="{n(hy - hr * 1.12)}" width="{n(hr * 1.1)}" height="{n(14 * s)}" rx="{n(4 * s)}" fill="#fff" stroke="#DEE2E6"/>'
                f'<path d="M{n(cx - 4 * s)},{n(hy - hr * 1.12 + 7 * s)} h{n(8 * s)} M{n(cx)},{n(hy - hr * 1.12 + 3 * s)} v{n(8 * s)}" stroke="#FA5252" stroke-width="{n(2.5 * s)}"/>')
    if hat in ('cap', 'capred'):
        c1, c2 = ('#228BE6', '#1971C2') if hat == 'cap' else ('#FA5252', '#C92A2A')
        return (f'<path d="M{n(cx - hr)},{n(hy - hr * .3)} Q{n(cx)},{n(hy - hr * 1.45)} {n(cx + hr)},{n(hy - hr * .3)} Z" fill="{c1}"/>'
                f'<rect x="{n(cx)}" y="{n(hy - hr * .42)}" width="{n(hr * 1.3)}" height="{n(6 * s)}" rx="{n(3 * s)}" fill="{c2}"/>')
    if hat == 'farmer':
        return (f'<ellipse cx="{n(cx)}" cy="{n(hy - hr * .55)}" rx="{n(hr * 1.6)}" ry="{n(9 * s)}" fill="#E9C46A"/>'
                f'<path d="M{n(cx - hr * .7)},{n(hy - hr * .55)} Q{n(cx)},{n(hy - hr * 1.7)} {n(cx + hr * .7)},{n(hy - hr * .55)} Z" fill="#E9C46A"/>'
                f'<path d="M{n(cx - hr * .7)},{n(hy - hr * .62)} h{n(hr * 1.4)}" stroke="#C2410C" stroke-width="{n(4 * s)}"/>')
    if hat == 'sun':
        return (f'<ellipse cx="{n(cx)}" cy="{n(hy - hr * .6)}" rx="{n(hr * 1.4)}" ry="{n(8 * s)}" fill="#F783AC"/>'
                f'<path d="M{n(cx - hr * .75)},{n(hy - hr * .6)} Q{n(cx)},{n(hy - hr * 1.6)} {n(cx + hr * .75)},{n(hy - hr * .6)} Z" fill="#F783AC"/>')
    if hat == 'wool':
        return (f'<path d="M{n(cx - hr)},{n(hy - hr * .25)} Q{n(cx)},{n(hy - hr * 1.6)} {n(cx + hr)},{n(hy - hr * .25)} Z" fill="#E64980"/>'
                f'<circle cx="{n(cx)}" cy="{n(hy - hr * 1.12)}" r="{n(8 * s)}" fill="#FFF0F6"/>'
                f'<rect x="{n(cx - hr)}" y="{n(hy - hr * .4)}" width="{n(hr * 2)}" height="{n(8 * s)}" rx="{n(4 * s)}" fill="#FFF0F6"/>')
    if hat == 'mask':  # stranger with a cap pulled down and a face mask
        return (f'<path d="M{n(cx - hr)},{n(hy - hr * .1)} Q{n(cx)},{n(hy - hr * 1.45)} {n(cx + hr)},{n(hy - hr * .1)} Z" fill="#212529"/>'
                f'<rect x="{n(cx - hr * .75)}" y="{n(hy + 10 * s)}" width="{n(hr * 1.5)}" height="{n(16 * s)}" rx="{n(6 * s)}" fill="#495057"/>')
    return ''


def person(cx, by, s=1.0, hair=INK, top='#FFFFFF', bottom='#1C3F94', hat=None, pose='stand', skirt=False, long_hair=False,
           adult=False, badge=None, face='smile', old=False, bun=False, glasses=False, bald=False, tie=None, item=None, sleeve=None):
    """A chibi person standing with feet at y=by, centred at cx. s = scale.
    pose: stand, wave, wai, raise, cheer, point (right arm out), pointl (left arm out), hold (hands in front).
    item(x, y) is drawn at the right hand for raise/point/hold, or the left hand for pointl."""
    sleeve = sleeve or top
    bh = (62 if adult else 44) * s
    hr = 32 * s
    hy = by - 16 * s - bh - hr + 6 * s
    g = []
    lw, lh = 11 * s, 18 * s
    for dx in (-10, 10):
        g.append(f'<rect x="{n(cx + dx * s - lw / 2)}" y="{n(by - lh)}" width="{n(lw)}" height="{n(lh)}" rx="{n(5 * s)}" fill="{SKIN}"/>')
        g.append(f'<ellipse cx="{n(cx + dx * s)}" cy="{n(by - 2 * s)}" rx="{n(8 * s)}" ry="{n(4.5 * s)}" fill="{INK}"/>')
    bw = (46 if adult else 42) * s
    top_y = by - 14 * s - bh
    if skirt:
        g.append(f'<path d="M{n(cx - bw / 2)},{n(top_y + bh * .55)} L{n(cx - bw / 2 - 8 * s)},{n(by - 12 * s)} L{n(cx + bw / 2 + 8 * s)},{n(by - 12 * s)} L{n(cx + bw / 2)},{n(top_y + bh * .55)} Z" fill="{bottom}"/>')
    else:
        g.append(f'<rect x="{n(cx - bw / 2)}" y="{n(top_y + bh * .5)}" width="{n(bw)}" height="{n(bh * .5 + 2 * s)}" rx="{n(8 * s)}" fill="{bottom}"/>')
    g.append(f'<rect x="{n(cx - bw / 2)}" y="{n(top_y)}" width="{n(bw)}" height="{n(bh * .62)}" rx="{n(14 * s)}" fill="{top}" stroke="#00000014" stroke-width="{n(1.5 * s)}"/>')
    if tie:
        g.append(f'<path d="M{n(cx)},{n(top_y + 3 * s)} l{n(-5 * s)},{n(8 * s)} l{n(5 * s)},{n(22 * s)} l{n(5 * s)},{n(-22 * s)} Z" fill="{tie}"/>')
    if badge:
        g.append(f'<circle cx="{n(cx + bw * .22)}" cy="{n(top_y + bh * .2)}" r="{n(4.5 * s)}" fill="{badge}"/>')
    aw, ah = 10 * s, 26 * s
    hand = None

    def arm_down(side):
        x = cx + side * (bw / 2 + aw / 2 - 3 * s) - aw / 2
        g.append(f'<rect x="{n(x)}" y="{n(top_y + 6 * s)}" width="{n(aw)}" height="{n(ah)}" rx="{n(5 * s)}" fill="{sleeve}"/>')
        g.append(f'<circle cx="{n(x + aw / 2)}" cy="{n(top_y + 6 * s + ah)}" r="{n(6 * s)}" fill="{SKIN}"/>')

    def arm_line(x0, y0, x1, y1):
        g.append(f'<path d="M{n(x0)},{n(y0)} L{n(x1)},{n(y1)}" stroke="{sleeve}" stroke-width="{n(aw)}" stroke-linecap="round"/>')
        g.append(f'<circle cx="{n(x1)}" cy="{n(y1)}" r="{n(6.2 * s)}" fill="{SKIN}"/>')

    sx_r, sx_l, sy = cx + bw / 2 - 2 * s, cx - bw / 2 + 2 * s, top_y + 9 * s
    if pose == 'wai':
        g.append(f'<path d="M{n(sx_l)},{n(top_y + 8 * s)} Q{n(cx - 10 * s)},{n(top_y + 26 * s)} {n(cx - 2 * s)},{n(top_y + 16 * s)}" stroke="{sleeve}" stroke-width="{n(aw)}" fill="none" stroke-linecap="round"/>')
        g.append(f'<path d="M{n(sx_r)},{n(top_y + 8 * s)} Q{n(cx + 10 * s)},{n(top_y + 26 * s)} {n(cx + 2 * s)},{n(top_y + 16 * s)}" stroke="{sleeve}" stroke-width="{n(aw)}" fill="none" stroke-linecap="round"/>')
        g.append(f'<ellipse cx="{n(cx)}" cy="{n(top_y + 10 * s)}" rx="{n(6 * s)}" ry="{n(11 * s)}" fill="{SKIN}"/>')
    elif pose == 'wave':
        arm_down(-1)
        arm_line(sx_r, sy, sx_r + 14 * s, sy - 26 * s)
    elif pose == 'raise':
        arm_down(-1)
        arm_line(sx_r, sy, sx_r + 6 * s, sy - 34 * s)
        hand = (sx_r + 6 * s, sy - 34 * s)
    elif pose == 'cheer':
        arm_line(sx_l, sy, sx_l - 14 * s, sy - 28 * s)
        arm_line(sx_r, sy, sx_r + 14 * s, sy - 28 * s)
    elif pose == 'point':
        arm_down(-1)
        arm_line(sx_r, sy, sx_r + 28 * s, sy + 2 * s)
        hand = (sx_r + 28 * s, sy + 2 * s)
    elif pose == 'pointl':
        arm_down(1)
        arm_line(sx_l, sy, sx_l - 28 * s, sy + 2 * s)
        hand = (sx_l - 28 * s, sy + 2 * s)
    elif pose == 'hold':
        arm_line(sx_l, sy, cx - 9 * s, top_y + 24 * s)
        arm_line(sx_r, sy, cx + 9 * s, top_y + 24 * s)
        hand = (cx, top_y + 24 * s)
    else:
        arm_down(-1)
        arm_down(1)
        hand = (cx + bw / 2 + 2 * s, top_y + 6 * s + ah)
    g.append(head(cx, hy, s, hair, face, long_hair, old, bun, glasses, hat, bald))
    if item and hand:
        g.append(item(hand[0], hand[1]))
    return '<g>' + ''.join(g) + '</g>'


def top_of(by, s=1.0, adult=False):
    """y of the top of a standing person's head"""
    return by - 16 * s - (62 if adult else 44) * s - 58 * s


def kid(cx, by, s=.8, boy=True, **k):
    """school kid in Thai uniform"""
    d = dict(hair=INK, top='#FFFFFF', bottom='#1C3F94', skirt=not boy, long_hair=not boy)
    d.update(k)
    return person(cx, by, s, **d)


# ---------------------------------------------------------------- scenery
def cloud(x, y, s=1):
    return f'<g fill="#fff"><circle cx="{n(x)}" cy="{n(y)}" r="{n(18 * s)}"/><circle cx="{n(x + 22 * s)}" cy="{n(y - 8 * s)}" r="{n(22 * s)}"/><circle cx="{n(x + 46 * s)}" cy="{n(y)}" r="{n(17 * s)}"/><rect x="{n(x)}" y="{n(y)}" width="{n(46 * s)}" height="{n(16 * s)}"/></g>'


def sun(x, y, r=30):
    return (f'<circle cx="{x}" cy="{y}" r="{r}" fill="#FFD43B"/><circle cx="{x - 9}" cy="{y - 3}" r="3" fill="#E67700"/><circle cx="{x + 9}" cy="{y - 3}" r="3" fill="#E67700"/>'
            f'<path d="M{x - 8},{y + 8} Q{x},{y + 14} {x + 8},{y + 8}" stroke="#E67700" stroke-width="3" fill="none" stroke-linecap="round"/>')


def tree(x, by, s=1, c='#51CF66'):
    return (f'<rect x="{n(x - 8 * s)}" y="{n(by - 70 * s)}" width="{n(16 * s)}" height="{n(70 * s)}" rx="{n(5 * s)}" fill="#A0522D"/>'
            f'<circle cx="{n(x)}" cy="{n(by - 95 * s)}" r="{n(42 * s)}" fill="{c}"/><circle cx="{n(x - 28 * s)}" cy="{n(by - 72 * s)}" r="{n(26 * s)}" fill="{c}"/><circle cx="{n(x + 28 * s)}" cy="{n(by - 72 * s)}" r="{n(26 * s)}" fill="{c}"/>'
            f'<circle cx="{n(x - 12 * s)}" cy="{n(by - 108 * s)}" r="{n(9 * s)}" fill="#fff" opacity=".25"/>')


def label(x, y, t, fill='#fff', color='#212529', w=None, size=21):
    w = w or (tw(t, size) + 24)
    return (f'<rect x="{n(x - w / 2)}" y="{n(y - size + 1)}" width="{n(w)}" height="{n(size + 12)}" rx="10" fill="{fill}" stroke="#00000012"/>'
            f'<text x="{n(x)}" y="{n(y + size * .28)}" font-size="{size}" font-weight="700" text-anchor="middle" fill="{color}" {F}>{t}</text>')


def tw(t, size=18):
    """rough text width; Thai vowel and tone marks take no width"""
    marks = set('ัิีึืฺุู็่้๊๋์ํ')
    w = 0
    for ch in t:
        if ch in marks:
            continue
        w += .62 if ord(ch) > 0x0E00 else (.32 if ch in ' .,:!\'il|' else (.66 if ch.isupper() or ch in 'mw' else .55))
    return w * size


def text(x, y, t, size=18, color='#212529', anchor='middle', weight=700):
    return f'<text x="{n(x)}" y="{n(y)}" font-size="{size}" font-weight="{weight}" text-anchor="{anchor}" fill="{color}" {F}>{t}</text>'


def bubble(x, y, t, tail='bl', size=19, fill='#fff', color='#212529', w=None):
    """speech bubble centred at x,y; tail = bl, br, b (bottom left/right/centre) or none"""
    w = w or tw(t, size) + 26
    h = size + 18
    x0, y0 = x - w / 2, y - h / 2
    tx = {'bl': x0 + w * .25, 'br': x0 + w * .75, 'b': x}.get(tail)
    t_svg = ''
    if tx is not None:
        t_svg = f'<path d="M{n(tx - 9)},{n(y0 + h - 2)} L{n(tx + (-6 if tail == "bl" else 6 if tail == "br" else 0))},{n(y0 + h + 16)} L{n(tx + 9)},{n(y0 + h - 2)} Z" fill="{fill}"/>'
    return (f'<rect x="{n(x0)}" y="{n(y0)}" width="{n(w)}" height="{n(h)}" rx="{n(h / 2)}" fill="{fill}" stroke="#00000018"/>' + t_svg +
            text(x, y + size * .34, t, size, color))


def think(x, y, inner, r=46):
    """thought cloud centred at x,y with inner svg already positioned"""
    return (f'<g fill="#fff" stroke="#00000014"><circle cx="{n(x - r * .7)}" cy="{n(y)}" r="{n(r * .6)}"/><circle cx="{n(x)}" cy="{n(y - r * .25)}" r="{n(r * .75)}"/><circle cx="{n(x + r * .7)}" cy="{n(y)}" r="{n(r * .6)}"/>'
            f'<circle cx="{n(x)}" cy="{n(y + r * .3)}" r="{n(r * .55)}"/></g><circle cx="{n(x - r * .9)}" cy="{n(y + r * .95)}" r="7" fill="#fff"/><circle cx="{n(x - r * 1.15)}" cy="{n(y + r * 1.3)}" r="4" fill="#fff"/>' + inner)


def check(x, y, r=20):
    return f'<circle cx="{n(x)}" cy="{n(y)}" r="{r}" fill="#40C057"/><path d="M{n(x - r * .45)},{n(y)} l{n(r * .3)},{n(r * .32)} l{n(r * .55)},{n(-r * .6)}" stroke="#fff" stroke-width="{n(r * .22)}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'


def cross(x, y, r=20):
    return f'<circle cx="{n(x)}" cy="{n(y)}" r="{r}" fill="#FA5252"/><path d="M{n(x - r * .38)},{n(y - r * .38)} l{n(r * .76)},{n(r * .76)} M{n(x + r * .38)},{n(y - r * .38)} l{n(-r * .76)},{n(r * .76)}" stroke="#fff" stroke-width="{n(r * .22)}" stroke-linecap="round"/>'


def heart(x, y, s=1, c='#FA5252'):
    return f'<path d="M{n(x)},{n(y + 14 * s)} C{n(x - 26 * s)},{n(y - 4 * s)} {n(x - 14 * s)},{n(y - 22 * s)} {n(x)},{n(y - 10 * s)} C{n(x + 14 * s)},{n(y - 22 * s)} {n(x + 26 * s)},{n(y - 4 * s)} {n(x)},{n(y + 14 * s)} Z" fill="{c}"/>'


def star(x, y, r=12, c='#FCC419'):
    pts = []
    for i in range(10):
        a = -math.pi / 2 + i * math.pi / 5
        rr = r if i % 2 == 0 else r * .45
        pts.append(f'{n(x + rr * math.cos(a))},{n(y + rr * math.sin(a))}')
    return f'<polygon points="{" ".join(pts)}" fill="{c}"/>'


def panel(x, y, w, h, fill='#fff', stroke='#00000014'):
    return f'<rect x="{n(x)}" y="{n(y)}" width="{n(w)}" height="{n(h)}" rx="16" fill="{fill}" stroke="{stroke}" stroke-width="2"/>'


def house(x, by, w=200, h=120, wall='#FFF3BF', roof='#F08C00', door='#C2410C'):
    return (f'<rect x="{n(x)}" y="{n(by - h)}" width="{n(w)}" height="{n(h)}" rx="8" fill="{wall}"/>'
            f'<path d="M{n(x - 18)},{n(by - h + 6)} L{n(x + w / 2)},{n(by - h - 66)} L{n(x + w + 18)},{n(by - h + 6)} Z" fill="{roof}"/>'
            f'<rect x="{n(x + w / 2 - 22)}" y="{n(by - 64)}" width="44" height="64" rx="8" fill="{door}"/><circle cx="{n(x + w / 2 + 12)}" cy="{n(by - 32)}" r="3.5" fill="#FFD43B"/>'
            f'<rect x="{n(x + 18)}" y="{n(by - h + 26)}" width="42" height="36" rx="6" fill="#A5D8FF"/><rect x="{n(x + w - 60)}" y="{n(by - h + 26)}" width="42" height="36" rx="6" fill="#A5D8FF"/>')


def school(x, by, w=280, h=170):
    win = ''.join(f'<rect x="{n(x + 20 + i * (w - 40) / 4)}" y="{n(by - h + 30)}" width="{n((w - 40) / 4 - 18)}" height="34" rx="6" fill="#A5D8FF"/>' for i in range(4))
    return (f'<rect x="{n(x)}" y="{n(by - h)}" width="{n(w)}" height="{n(h)}" rx="12" fill="#FFF3BF"/><path d="M{n(x - 15)},{n(by - h + 5)} L{n(x + w / 2)},{n(by - h - 55)} L{n(x + w + 15)},{n(by - h + 5)} Z" fill="#F08C00"/>'
            + win + f'<rect x="{n(x + w / 2 - 28)}" y="{n(by - 70)}" width="56" height="70" rx="6" fill="#C2410C"/>'
            + label(x + w / 2, by - h - 14, 'โรงเรียน', size=16))


def board(x, y, w, h, lines=(), color='#2B8A3E'):
    g = f'<rect x="{n(x - 8)}" y="{n(y - 8)}" width="{n(w + 16)}" height="{n(h + 16)}" rx="10" fill="#B07B45"/><rect x="{n(x)}" y="{n(y)}" width="{n(w)}" height="{n(h)}" rx="6" fill="{color}"/>'
    for i, t in enumerate(lines):
        g += text(x + w / 2, y + 34 + i * 32, t, 22, '#fff')
    return g


def desk(x, by, w=110):
    return (f'<rect x="{n(x)}" y="{n(by - 52)}" width="{n(w)}" height="14" rx="5" fill="#D9A066"/>'
            f'<rect x="{n(x + 8)}" y="{n(by - 40)}" width="10" height="40" fill="#B07B45"/><rect x="{n(x + w - 18)}" y="{n(by - 40)}" width="10" height="40" fill="#B07B45"/>')


def table(x, by, w=140, top=70, c='#D9A066'):
    return (f'<rect x="{n(x)}" y="{n(by - top)}" width="{n(w)}" height="14" rx="6" fill="{c}"/>'
            f'<rect x="{n(x + 10)}" y="{n(by - top + 12)}" width="12" height="{n(top - 12)}" fill="#B07B45"/><rect x="{n(x + w - 22)}" y="{n(by - top + 12)}" width="12" height="{n(top - 12)}" fill="#B07B45"/>')


def chair(x, by, c='#E67700'):
    return (f'<rect x="{n(x)}" y="{n(by - 100)}" width="12" height="100" rx="5" fill="{c}"/><rect x="{n(x)}" y="{n(by - 52)}" width="64" height="12" rx="5" fill="{c}"/>'
            f'<rect x="{n(x + 52)}" y="{n(by - 48)}" width="12" height="48" rx="5" fill="{c}"/><rect x="{n(x)}" y="{n(by - 100)}" width="12" height="48" rx="5" fill="{c}"/>')


def bed(x, by, w=200, made=True, c='#74C0FC'):
    g = (f'<rect x="{n(x)}" y="{n(by - 90)}" width="16" height="90" rx="6" fill="#B07B45"/><rect x="{n(x + w - 16)}" y="{n(by - 60)}" width="16" height="60" rx="6" fill="#B07B45"/>'
         f'<rect x="{n(x + 8)}" y="{n(by - 52)}" width="{n(w - 16)}" height="30" rx="8" fill="#fff"/>'
         f'<rect x="{n(x + 20)}" y="{n(by - 70)}" width="54" height="22" rx="10" fill="#fff" stroke="#DEE2E6"/>')
    if made:
        g += f'<rect x="{n(x + 78)}" y="{n(by - 58)}" width="{n(w - 92)}" height="26" rx="8" fill="{c}"/><path d="M{n(x + 84)},{n(by - 50)} h{n(w - 104)}" stroke="#fff" stroke-width="3" opacity=".6"/>'
    else:
        g += f'<path d="M{n(x + 60)},{n(by - 52)} q30,-30 60,-6 q30,-22 {n(w - 130)},10 l0,26 h-{n(w - 70)} Z" fill="{c}"/>'
    return g


def tv(x, y, w=150, h=100, on=True, show=None):
    g = (f'<rect x="{n(x)}" y="{n(y)}" width="{n(w)}" height="{n(h)}" rx="12" fill="#343A40"/><rect x="{n(x + 10)}" y="{n(y + 10)}" width="{n(w - 20)}" height="{n(h - 20)}" rx="6" fill="{"#74C0FC" if on else "#495057"}"/>'
         f'<rect x="{n(x + w / 2 - 25)}" y="{n(y + h)}" width="50" height="10" fill="#495057"/><rect x="{n(x + w / 2 - 40)}" y="{n(y + h + 8)}" width="80" height="8" rx="4" fill="#343A40"/>')
    if on and show is None:
        g += f'<circle cx="{n(x + w / 2)}" cy="{n(y + h / 2 + 6)}" r="{n(h * .22)}" fill="#FFD43B"/><path d="M{n(x + 20)},{n(y + h - 18)} q{n(w * .2)},-24 {n(w * .4)},0 t{n(w * .4 - 40)},0" stroke="#51CF66" stroke-width="10" fill="none"/>'
    elif show:
        g += show
    return g


def bulb(x, y, on=True):
    c = '#FFE066' if on else '#DEE2E6'
    g = f'<circle cx="{n(x)}" cy="{n(y)}" r="20" fill="{c}"/><rect x="{n(x - 9)}" y="{n(y + 16)}" width="18" height="14" rx="3" fill="#868E96"/>'
    if on:
        g += ''.join(f'<path d="M{n(x + 28 * math.cos(a))},{n(y + 28 * math.sin(a))} l{n(9 * math.cos(a))},{n(9 * math.sin(a))}" stroke="#FAB005" stroke-width="3" stroke-linecap="round"/>' for a in [i * math.pi / 4 - math.pi for i in range(5)])
    return g


def switch(x, y, on=False):
    return f'<rect x="{n(x)}" y="{n(y)}" width="34" height="50" rx="6" fill="#fff" stroke="#ADB5BD" stroke-width="2"/><rect x="{n(x + 10)}" y="{n(y + (8 if on else 24))}" width="14" height="18" rx="3" fill="#868E96"/>'


def vase(x, by, broken=False, c='#4DABF7'):
    if not broken:
        return f'<path d="M{n(x - 14)},{n(by - 70)} h28 q-4,14 8,26 q14,16 0,40 q-6,6 -18,4 h-8 q-12,2 -18,-4 q-14,-24 0,-40 q12,-12 8,-26 Z" fill="{c}"/><path d="M{n(x - 8)},{n(by - 30)} h16" stroke="#fff" stroke-width="3"/>'
    return (f'<path d="M{n(x - 40)},{n(by)} l14,-22 l16,10 l-6,12 Z" fill="{c}"/><path d="M{n(x)},{n(by)} l8,-26 l18,8 l2,18 Z" fill="{c}"/>'
            f'<path d="M{n(x + 34)},{n(by)} l10,-14 l14,6 l-4,8 Z" fill="{c}"/><path d="M{n(x - 12)},{n(by)} l4,-10 l10,4 Z" fill="{c}"/>'
            f'<path d="M{n(x - 30)},{n(by - 40)} l6,6 M{n(x + 30)},{n(by - 44)} l-5,7 M{n(x)},{n(by - 52)} v8" stroke="#868E96" stroke-width="3" stroke-linecap="round"/>')


def broom(x, by, s=1):
    return (f'<rect x="{n(x - 3 * s)}" y="{n(by - 110 * s)}" width="{n(6 * s)}" height="{n(80 * s)}" rx="3" fill="#B07B45"/>'
            f'<path d="M{n(x - 6 * s)},{n(by - 34 * s)} h{n(12 * s)} l{n(16 * s)},{n(34 * s)} h{n(-44 * s)} Z" fill="#E9C46A"/>'
            f'<path d="M{n(x - 10 * s)},{n(by - 24 * s)} h{n(20 * s)}" stroke="#C2410C" stroke-width="{n(3 * s)}"/>')


def bin_(x, by, c='#40C057', s=1, sign=True):
    g = (f'<path d="M{n(x - 24 * s)},{n(by - 58 * s)} h{n(48 * s)} l{n(-5 * s)},{n(58 * s)} h{n(-38 * s)} Z" fill="{c}"/>'
         f'<rect x="{n(x - 28 * s)}" y="{n(by - 66 * s)}" width="{n(56 * s)}" height="{n(10 * s)}" rx="4" fill="{c}" stroke="#00000020"/>')
    if sign:
        g += f'<path d="M{n(x - 8 * s)},{n(by - 34 * s)} a{n(9 * s)},{n(9 * s)} 0 1 0 {n(16 * s)},0" stroke="#fff" stroke-width="{n(3 * s)}" fill="none"/><path d="M{n(x + 8 * s)},{n(by - 34 * s)} l{n(-4 * s)},{n(-6 * s)} l{n(7 * s)},0 Z" fill="#fff"/>'
    return g


def book(x, y, s=1, c='#FA5252', open_=False):
    if open_:
        return (f'<path d="M{n(x)},{n(y)} q{n(-20 * s)},{n(-10 * s)} {n(-42 * s)},{n(-4 * s)} v{n(40 * s)} q{n(22 * s)},{n(-6 * s)} {n(42 * s)},{n(4 * s)} Z" fill="#fff" stroke="{c}" stroke-width="{n(3 * s)}"/>'
                f'<path d="M{n(x)},{n(y)} q{n(20 * s)},{n(-10 * s)} {n(42 * s)},{n(-4 * s)} v{n(40 * s)} q{n(-22 * s)},{n(-6 * s)} {n(-42 * s)},{n(4 * s)} Z" fill="#fff" stroke="{c}" stroke-width="{n(3 * s)}"/>'
                f'<path d="M{n(x - 34 * s)},{n(y + 6 * s)} h{n(24 * s)} M{n(x - 34 * s)},{n(y + 14 * s)} h{n(24 * s)} M{n(x + 10 * s)},{n(y + 6 * s)} h{n(24 * s)} M{n(x + 10 * s)},{n(y + 14 * s)} h{n(24 * s)}" stroke="#ADB5BD" stroke-width="{n(2 * s)}"/>')
    return f'<rect x="{n(x - 18 * s)}" y="{n(y - 24 * s)}" width="{n(36 * s)}" height="{n(48 * s)}" rx="{n(4 * s)}" fill="{c}"/><rect x="{n(x - 12 * s)}" y="{n(y - 16 * s)}" width="{n(22 * s)}" height="{n(10 * s)}" rx="2" fill="#fff" opacity=".8"/>'


def bag(x, y, s=1, c='#E64980'):
    return f'<rect x="{n(x - 20 * s)}" y="{n(y - 22 * s)}" width="{n(40 * s)}" height="{n(44 * s)}" rx="{n(10 * s)}" fill="{c}"/><rect x="{n(x - 14 * s)}" y="{n(y)}" width="{n(28 * s)}" height="{n(14 * s)}" rx="{n(4 * s)}" fill="#fff" opacity=".5"/>'


def briefcase(x, y, s=1):
    return f'<rect x="{n(x - 22 * s)}" y="{n(y)}" width="{n(44 * s)}" height="{n(32 * s)}" rx="{n(5 * s)}" fill="#8B5E34"/><rect x="{n(x - 9 * s)}" y="{n(y - 8 * s)}" width="{n(18 * s)}" height="{n(10 * s)}" rx="3" fill="none" stroke="#5C3D2E" stroke-width="{n(3 * s)}"/><rect x="{n(x - 22 * s)}" y="{n(y + 12 * s)}" width="{n(44 * s)}" height="{n(4 * s)}" fill="#5C3D2E"/>'


def coin(x, y, r=12):
    return f'<circle cx="{n(x)}" cy="{n(y)}" r="{r}" fill="#FCC419" stroke="#F08C00" stroke-width="2"/>' + text(x, y + r * .4, '฿', r * 1.1, '#E67700')


def ball(x, y, r=16):
    return (f'<circle cx="{n(x)}" cy="{n(y)}" r="{r}" fill="#fff" stroke="#212529" stroke-width="2"/>'
            f'<polygon points="{n(x)},{n(y - r * .4)} {n(x + r * .38)},{n(y - r * .12)} {n(x + r * .24)},{n(y + r * .32)} {n(x - r * .24)},{n(y + r * .32)} {n(x - r * .38)},{n(y - r * .12)}" fill="#212529"/>')


def ballot(x, by, s=1):
    return (f'<rect x="{n(x - 40 * s)}" y="{n(by - 70 * s)}" width="{n(80 * s)}" height="{n(70 * s)}" rx="{n(8 * s)}" fill="#E7F5FF" stroke="#1C3F94" stroke-width="{n(3 * s)}"/>'
            f'<rect x="{n(x - 22 * s)}" y="{n(by - 74 * s)}" width="{n(44 * s)}" height="{n(8 * s)}" rx="3" fill="#1C3F94"/>'
            f'<rect x="{n(x - 10 * s)}" y="{n(by - 100 * s)}" width="{n(20 * s)}" height="{n(28 * s)}" rx="2" fill="#fff" stroke="#ADB5BD"/><path d="M{n(x - 5 * s)},{n(by - 88 * s)} l{n(4 * s)},{n(4 * s)} l{n(7 * s)},{n(-8 * s)}" stroke="#2F9E44" stroke-width="{n(2.5 * s)}" fill="none"/>'
            + text(x, by - 26 * s, 'เลือกตั้ง', 15 * s, '#1C3F94'))


def palette(x, y, s=1):
    cols = ['#FA5252', '#FCC419', '#40C057', '#228BE6', '#BE4BDB']
    g = f'<path d="M{n(x)},{n(y - 30 * s)} c{n(40 * s)},0 {n(50 * s)},{n(30 * s)} {n(30 * s)},{n(44 * s)} c{n(-12 * s)},{n(8 * s)} {n(-6 * s)},{n(-10 * s)} {n(-22 * s)},{n(4 * s)} c{n(-20 * s)},{n(16 * s)} {n(-50 * s)},{n(6 * s)} {n(-48 * s)},{n(-20 * s)} c0,{n(-18 * s)} {n(16 * s)},{n(-28 * s)} {n(40 * s)},{n(-28 * s)} Z" fill="#F1D3A8"/>'
    for i, c in enumerate(cols):
        a = math.pi * (1.05 + i * .2)
        g += f'<circle cx="{n(x + 2 * s + 24 * s * math.cos(a) + 6 * s)}" cy="{n(y + 2 * s + 18 * s * math.sin(a) + 4 * s)}" r="{n(6 * s)}" fill="{c}"/>'
    return g


def easel(x, by, pic=''):
    return (f'<path d="M{n(x - 40)},{n(by)} L{n(x)},{n(by - 170)} L{n(x + 40)},{n(by)}" stroke="#B07B45" stroke-width="8" fill="none" stroke-linecap="round"/>'
            f'<rect x="{n(x - 60)}" y="{n(by - 160)}" width="120" height="90" rx="6" fill="#fff" stroke="#DEE2E6" stroke-width="3"/>' + pic +
            f'<rect x="{n(x - 66)}" y="{n(by - 72)}" width="132" height="8" rx="3" fill="#B07B45"/>')


def door(x, by, w=90, h=180, c='#C2410C', lock=False):
    g = f'<rect x="{n(x)}" y="{n(by - h)}" width="{n(w)}" height="{n(h)}" rx="8" fill="{c}"/><rect x="{n(x + 10)}" y="{n(by - h + 12)}" width="{n(w - 20)}" height="{n(h * .38)}" rx="5" fill="#00000018"/><circle cx="{n(x + w - 16)}" cy="{n(by - h / 2)}" r="6" fill="#FFD43B"/>'
    if lock:
        lx, ly = x + w - 16, by - h / 2 + 30
        g += f'<path d="M{n(lx - 8)},{n(ly)} v-8 a8,8 0 0 1 16,0 v8" stroke="#868E96" stroke-width="4" fill="none"/><rect x="{n(lx - 12)}" y="{n(ly)}" width="24" height="20" rx="4" fill="#FCC419"/>'
    return g


def calendar(x, y, w=160, h=130, title='', marks=()):
    g = f'<rect x="{n(x)}" y="{n(y)}" width="{n(w)}" height="{n(h)}" rx="10" fill="#fff" stroke="#DEE2E6" stroke-width="2"/><rect x="{n(x)}" y="{n(y)}" width="{n(w)}" height="30" rx="10" fill="#FA5252"/>'
    g += text(x + w / 2, y + 21, title, 15, '#fff')
    cw, ch = (w - 20) / 5, (h - 44) / 3
    for r in range(3):
        for c in range(5):
            cx, cy = x + 10 + c * cw, y + 38 + r * ch
            g += f'<rect x="{n(cx + 2)}" y="{n(cy + 2)}" width="{n(cw - 4)}" height="{n(ch - 4)}" rx="3" fill="{marks[(r * 5 + c) % len(marks)] if marks else "#E7F5FF"}"/>'
    return g


def tap(x, y, drip=False):
    g = f'<rect x="{n(x - 6)}" y="{n(y - 30)}" width="12" height="30" fill="#ADB5BD"/><rect x="{n(x - 6)}" y="{n(y - 6)}" width="40" height="14" rx="6" fill="#ADB5BD"/><rect x="{n(x + 24)}" y="{n(y + 4)}" width="10" height="12" fill="#868E96"/><rect x="{n(x - 14)}" y="{n(y - 40)}" width="28" height="10" rx="5" fill="#FA5252"/>'
    if drip:
        g += f'<path d="M{n(x + 29)},{n(y + 22)} q-6,10 0,14 q6,-4 0,-14" fill="#4DABF7"/>'
    return g


def slide_(x, by):
    return (f'<path d="M{n(x)},{n(by)} L{n(x)},{n(by - 130)}" stroke="#868E96" stroke-width="8"/><path d="M{n(x + 40)},{n(by)} L{n(x + 40)},{n(by - 130)}" stroke="#868E96" stroke-width="8"/>'
            + ''.join(f'<path d="M{n(x)},{n(by - 30 - i * 30)} h40" stroke="#868E96" stroke-width="6"/>' for i in range(4))
            + f'<path d="M{n(x + 40)},{n(by - 130)} q40,10 70,70 q20,50 60,60" stroke="#FCC419" stroke-width="20" fill="none" stroke-linecap="round"/>'
            + f'<rect x="{n(x - 6)}" y="{n(by - 140)}" width="52" height="14" rx="6" fill="#FA5252"/>')


def swing(x, by, kid_svg=''):
    return (f'<path d="M{n(x - 70)},{n(by)} L{n(x - 50)},{n(by - 170)} L{n(x + 50)},{n(by - 170)} L{n(x + 70)},{n(by)}" stroke="#E03131" stroke-width="8" fill="none" stroke-linejoin="round"/>'
            f'<path d="M{n(x - 22)},{n(by - 170)} v110 M{n(x + 22)},{n(by - 170)} v110" stroke="#868E96" stroke-width="3"/><rect x="{n(x - 30)}" y="{n(by - 62)}" width="60" height="10" rx="4" fill="#B07B45"/>' + kid_svg)


def river(y, h=50):
    return (f'<path d="M0,{n(y)} q80,-12 160,0 t160,0 t160,0 t160,0 v{h} h-640 Z" fill="#4DABF7"/>'
            f'<path d="M40,{n(y + 20)} q20,-6 40,0 M260,{n(y + 26)} q20,-6 40,0 M470,{n(y + 18)} q20,-6 40,0" stroke="#fff" stroke-width="3" fill="none" opacity=".7"/>')


def fish(x, y, s=1, c='#FD7E14', face=True):
    g = (f'<path d="M{n(x + 22 * s)},{n(y)} l{n(20 * s)},{n(-14 * s)} v{n(28 * s)} Z" fill="{c}"/>'
         f'<ellipse cx="{n(x)}" cy="{n(y)}" rx="{n(28 * s)}" ry="{n(19 * s)}" fill="{c}"/>')
    if face:
        g += f'<circle cx="{n(x - 12 * s)}" cy="{n(y - 4 * s)}" r="{n(4.5 * s)}" fill="{INK}"/><circle cx="{n(x - 10.5 * s)}" cy="{n(y - 6 * s)}" r="{n(1.6 * s)}" fill="#fff"/><path d="M{n(x - 24 * s)},{n(y + 6 * s)} q{n(4 * s)},{n(4 * s)} {n(8 * s)},0" stroke="{INK}" stroke-width="{n(2 * s)}" fill="none"/>'
    return g


def speaker(x, y, loud=True):
    g = f'<path d="M{n(x - 20)},{n(y - 12)} h14 l18,-16 v56 l-18,-16 h-14 Z" fill="#495057"/>'
    if loud:
        g += ''.join(f'<path d="M{n(x + 20 + i * 12)},{n(y - 16 - i * 6)} q{n(10 + i * 4)},{n(16 + i * 6)} 0,{n(32 + i * 12)}" stroke="#FA5252" stroke-width="4" fill="none" stroke-linecap="round"/>' for i in range(3))
    else:
        g += f'<path d="M{n(x + 22)},{n(y - 8)} q8,8 0,16" stroke="#40C057" stroke-width="4" fill="none" stroke-linecap="round"/>'
    return g


def clock(x, y, r=40, h=6, m=0):
    g = f'<circle cx="{n(x)}" cy="{n(y)}" r="{r}" fill="#fff" stroke="#FA5252" stroke-width="6"/>'
    for i in range(12):
        a = i * math.pi / 6
        g += f'<circle cx="{n(x + r * .78 * math.sin(a))}" cy="{n(y - r * .78 * math.cos(a))}" r="{n(r * .05 + .5)}" fill="#495057"/>'
    ah = (h % 12 + m / 60) * math.pi / 6
    am = m * math.pi / 30
    g += f'<path d="M{n(x)},{n(y)} L{n(x + r * .45 * math.sin(ah))},{n(y - r * .45 * math.cos(ah))}" stroke="#212529" stroke-width="{n(r * .1)}" stroke-linecap="round"/>'
    g += f'<path d="M{n(x)},{n(y)} L{n(x + r * .7 * math.sin(am))},{n(y - r * .7 * math.cos(am))}" stroke="#212529" stroke-width="{n(r * .06)}" stroke-linecap="round"/>'
    return g


def alarm(x, y, r=40, h=6, m=0):
    return (f'<circle cx="{n(x - r * .7)}" cy="{n(y - r * .85)}" r="{n(r * .32)}" fill="#FA5252"/><circle cx="{n(x + r * .7)}" cy="{n(y - r * .85)}" r="{n(r * .32)}" fill="#FA5252"/>'
            f'<path d="M{n(x - r * .6)},{n(y + r * .8)} l{n(-r * .25)},{n(r * .35)} M{n(x + r * .6)},{n(y + r * .8)} l{n(r * .25)},{n(r * .35)}" stroke="#495057" stroke-width="5" stroke-linecap="round"/>'
            + clock(x, y, r, h, m))


def magnifier(x, y, r=26):
    return f'<circle cx="{n(x)}" cy="{n(y)}" r="{r}" fill="#E7F5FF" fill-opacity=".6" stroke="#495057" stroke-width="7"/><path d="M{n(x + r * .72)},{n(y + r * .72)} l{n(r * .8)},{n(r * .8)}" stroke="#B07B45" stroke-width="11" stroke-linecap="round"/>'


def paper(x, y, w=110, h=140, title='', rows=4, tick=False, c='#fff'):
    g = f'<rect x="{n(x)}" y="{n(y)}" width="{n(w)}" height="{n(h)}" rx="8" fill="{c}" stroke="#DEE2E6" stroke-width="2"/>'
    if title:
        g += text(x + w / 2, y + 26, title, 16, '#1C3F94')
    for i in range(rows):
        yy = y + (44 if title else 24) + i * 22
        g += f'<path d="M{n(x + (34 if tick else 16))},{n(yy)} h{n(w - (50 if tick else 32))}" stroke="#ADB5BD" stroke-width="4" stroke-linecap="round"/>'
        if tick:
            g += f'<path d="M{n(x + 12)},{n(yy - 1)} l5,5 l9,-10" stroke="#40C057" stroke-width="3.5" fill="none" stroke-linecap="round"/>'
    return g


def thermometer(x, y, s=1):
    return f'<rect x="{n(x - 4 * s)}" y="{n(y - 30 * s)}" width="{n(8 * s)}" height="{n(34 * s)}" rx="{n(4 * s)}" fill="#fff" stroke="#ADB5BD"/><circle cx="{n(x)}" cy="{n(y + 6 * s)}" r="{n(7 * s)}" fill="#FA5252"/><rect x="{n(x - 2 * s)}" y="{n(y - 14 * s)}" width="{n(4 * s)}" height="{n(20 * s)}" fill="#FA5252"/>'


def phone(x, y):
    return f'<rect x="{n(x - 9)}" y="{n(y - 16)}" width="18" height="32" rx="4" fill="#343A40"/><rect x="{n(x - 6)}" y="{n(y - 12)}" width="12" height="20" rx="2" fill="#74C0FC"/>'


def snow(x, y, r=10):
    return f'<g stroke="#fff" stroke-width="3" stroke-linecap="round">' + ''.join(f'<path d="M{n(x - r * math.cos(a))},{n(y - r * math.sin(a))} L{n(x + r * math.cos(a))},{n(y + r * math.sin(a))}"/>' for a in (0, math.pi / 3, 2 * math.pi / 3)) + '</g>'


def wind(x, y):
    return f'<path d="M{n(x)},{n(y)} h50 q14,0 14,-12 q0,-10 -10,-10 M{n(x)},{n(y + 18)} h70 q14,0 14,12 q0,10 -10,10" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/>'


def building(x, by, w, h, c, sign, roof=None, sc='#fff', icon=''):
    g = f'<rect x="{n(x)}" y="{n(by - h)}" width="{n(w)}" height="{n(h)}" rx="8" fill="{c}"/>'
    if roof:
        g += f'<path d="M{n(x - 10)},{n(by - h + 4)} L{n(x + w / 2)},{n(by - h - 36)} L{n(x + w + 10)},{n(by - h + 4)} Z" fill="{roof}"/>'
    rows = max(1, int((h - 80) / 40))
    for r in range(rows):
        for c2 in range(max(1, int(w / 50))):
            g += f'<rect x="{n(x + 12 + c2 * (w - 24) / max(1, int(w / 50)))}" y="{n(by - h + 40 + r * 40)}" width="{n((w - 24) / max(1, int(w / 50)) - 10)}" height="24" rx="4" fill="#E7F5FF"/>'
    g += f'<rect x="{n(x + w / 2 - 16)}" y="{n(by - 44)}" width="32" height="44" rx="5" fill="#495057" opacity=".8"/>'
    g += label(x + w / 2, by - h + 16, sign, sc, size=14, w=max(w - 8, tw(sign, 14) + 16))
    return g + icon


def fence(x0, x1, by, h=80, c='#E9C46A'):
    g = f'<rect x="{n(x0)}" y="{n(by - h * .7)}" width="{n(x1 - x0)}" height="10" fill="{c}"/><rect x="{n(x0)}" y="{n(by - h * .3)}" width="{n(x1 - x0)}" height="10" fill="{c}"/>'
    x = x0
    while x < x1:
        g += f'<path d="M{n(x)},{n(by)} v{n(-h)} l9,-12 l9,12 v{n(h)} Z" fill="{c}" stroke="#00000014"/>'
        x += 30
    return g


# ---------------------------------------------------------------- animals (cute and round)
def _eye(x, y, s):
    return f'<circle cx="{n(x)}" cy="{n(y)}" r="{n(5 * s)}" fill="{INK}"/><circle cx="{n(x + 1.6 * s)}" cy="{n(y - 2 * s)}" r="{n(1.8 * s)}" fill="#fff"/>'


def _blush(x, y, s):
    return f'<ellipse cx="{n(x)}" cy="{n(y)}" rx="{n(5 * s)}" ry="{n(3 * s)}" fill="#FF8FA3" opacity=".7"/>'


def legs4(x, by, s, c, span=34):
    return ''.join(f'<rect x="{n(x + dx * s - 5 * s)}" y="{n(by - 26 * s)}" width="{n(10 * s)}" height="{n(26 * s)}" rx="{n(4 * s)}" fill="{c}"/>' for dx in (-span, -span + 16, span - 16, span))


def cat(x, by, s=1, c='#FFA94D', sleep=False):
    hy = by - 70 * s
    g = f'<path d="M{n(x + 34 * s)},{n(by - 20 * s)} q{n(34 * s)},{n(-6 * s)} {n(26 * s)},{n(-44 * s)}" stroke="{c}" stroke-width="{n(9 * s)}" fill="none" stroke-linecap="round"/>'
    g += f'<ellipse cx="{n(x)}" cy="{n(by - 22 * s)}" rx="{n(40 * s)}" ry="{n(24 * s)}" fill="{c}"/>'
    g += f'<path d="M{n(x - 30 * s)},{n(hy - 14 * s)} l{n(4 * s)},{n(-24 * s)} l{n(16 * s)},{n(14 * s)} Z M{n(x + 30 * s)},{n(hy - 14 * s)} l{n(-4 * s)},{n(-24 * s)} l{n(-16 * s)},{n(14 * s)} Z" fill="{c}"/>'
    g += f'<circle cx="{n(x)}" cy="{n(hy)}" r="{n(32 * s)}" fill="{c}"/>'
    if sleep:
        g += f'<path d="M{n(x - 16 * s)},{n(hy)} q{n(5 * s)},{n(5 * s)} {n(10 * s)},0 M{n(x + 6 * s)},{n(hy)} q{n(5 * s)},{n(5 * s)} {n(10 * s)},0" stroke="{INK}" stroke-width="{n(2.5 * s)}" fill="none" stroke-linecap="round"/>'
    else:
        g += _eye(x - 11 * s, hy - 2 * s, s) + _eye(x + 11 * s, hy - 2 * s, s)
    g += f'<path d="M{n(x - 4 * s)},{n(hy + 9 * s)} q{n(4 * s)},{n(4 * s)} {n(8 * s)},0" stroke="{INK}" stroke-width="{n(2 * s)}" fill="none"/><circle cx="{n(x)}" cy="{n(hy + 7 * s)}" r="{n(2.6 * s)}" fill="#E64980"/>'
    g += f'<path d="M{n(x - 16 * s)},{n(hy + 8 * s)} h{n(-16 * s)} M{n(x + 16 * s)},{n(hy + 8 * s)} h{n(16 * s)}" stroke="{INK}" stroke-width="{n(1.5 * s)}"/>'
    g += _blush(x - 20 * s, hy + 12 * s, s) + _blush(x + 20 * s, hy + 12 * s, s)
    return g


def dog(x, by, s=1, c='#B07B45'):
    hy = by - 74 * s
    g = f'<path d="M{n(x + 38 * s)},{n(by - 34 * s)} q{n(22 * s)},{n(-10 * s)} {n(18 * s)},{n(-30 * s)}" stroke="{c}" stroke-width="{n(9 * s)}" fill="none" stroke-linecap="round"/>'
    g += legs4(x, by, s, c, 30) + f'<ellipse cx="{n(x)}" cy="{n(by - 34 * s)}" rx="{n(42 * s)}" ry="{n(22 * s)}" fill="{c}"/>'
    g += f'<circle cx="{n(x - 18 * s)}" cy="{n(hy)}" r="{n(32 * s)}" fill="{c}"/>'
    g += f'<ellipse cx="{n(x - 46 * s)}" cy="{n(hy + 6 * s)}" rx="{n(10 * s)}" ry="{n(20 * s)}" fill="#7F5539"/><ellipse cx="{n(x + 10 * s)}" cy="{n(hy + 6 * s)}" rx="{n(10 * s)}" ry="{n(20 * s)}" fill="#7F5539"/>'
    g += f'<ellipse cx="{n(x - 18 * s)}" cy="{n(hy + 12 * s)}" rx="{n(14 * s)}" ry="{n(10 * s)}" fill="#F1D3A8"/><ellipse cx="{n(x - 18 * s)}" cy="{n(hy + 7 * s)}" rx="{n(5 * s)}" ry="{n(3.5 * s)}" fill="{INK}"/>'
    g += _eye(x - 29 * s, hy - 6 * s, s) + _eye(x - 7 * s, hy - 6 * s, s)
    g += f'<path d="M{n(x - 22 * s)},{n(hy + 14 * s)} q{n(4 * s)},{n(4 * s)} {n(8 * s)},0" stroke="{INK}" stroke-width="{n(2 * s)}" fill="none"/>'
    return g


def cow(x, by, s=1):
    hy = by - 86 * s
    g = legs4(x, by, s, '#fff', 40) + ''.join(f'<rect x="{n(x + dx * s - 5 * s)}" y="{n(by - 8 * s)}" width="{n(10 * s)}" height="{n(8 * s)}" rx="2" fill="#495057"/>' for dx in (-40, -24, 24, 40))
    g += f'<ellipse cx="{n(x)}" cy="{n(by - 44 * s)}" rx="{n(54 * s)}" ry="{n(30 * s)}" fill="#fff" stroke="#00000014"/>'
    g += f'<ellipse cx="{n(x + 14 * s)}" cy="{n(by - 54 * s)}" rx="{n(16 * s)}" ry="{n(11 * s)}" fill="#343A40"/><ellipse cx="{n(x + 28 * s)}" cy="{n(by - 34 * s)}" rx="{n(10 * s)}" ry="{n(7 * s)}" fill="#343A40"/>'
    g += f'<path d="M{n(x + 52 * s)},{n(by - 50 * s)} q{n(14 * s)},{n(10 * s)} {n(6 * s)},{n(28 * s)}" stroke="#343A40" stroke-width="{n(4 * s)}" fill="none"/>'
    hx = x - 44 * s
    g += f'<path d="M{n(hx - 22 * s)},{n(hy - 20 * s)} q{n(-6 * s)},{n(-14 * s)} {n(-14 * s)},{n(-12 * s)} M{n(hx + 22 * s)},{n(hy - 20 * s)} q{n(6 * s)},{n(-14 * s)} {n(14 * s)},{n(-12 * s)}" stroke="#E9C46A" stroke-width="{n(6 * s)}" fill="none" stroke-linecap="round"/>'
    g += f'<ellipse cx="{n(hx - 30 * s)}" cy="{n(hy - 6 * s)}" rx="{n(12 * s)}" ry="{n(7 * s)}" fill="#fff" stroke="#00000014"/><ellipse cx="{n(hx + 30 * s)}" cy="{n(hy - 6 * s)}" rx="{n(12 * s)}" ry="{n(7 * s)}" fill="#fff" stroke="#00000014"/>'
    g += f'<circle cx="{n(hx)}" cy="{n(hy)}" r="{n(30 * s)}" fill="#fff" stroke="#00000014"/><ellipse cx="{n(hx)}" cy="{n(hy + 16 * s)}" rx="{n(22 * s)}" ry="{n(14 * s)}" fill="#FFC9C9"/>'
    g += f'<circle cx="{n(hx - 8 * s)}" cy="{n(hy + 16 * s)}" r="{n(3 * s)}" fill="#C92A2A"/><circle cx="{n(hx + 8 * s)}" cy="{n(hy + 16 * s)}" r="{n(3 * s)}" fill="#C92A2A"/>'
    g += _eye(hx - 11 * s, hy - 6 * s, s) + _eye(hx + 11 * s, hy - 6 * s, s)
    return g


def sheep(x, by, s=1):
    g = legs4(x, by, s, '#495057', 26)
    for dx, dy in ((-26, 0), (0, -10), (26, 0), (-14, 14), (14, 14), (0, 6)):
        g += f'<circle cx="{n(x + dx * s)}" cy="{n(by - 46 * s + dy * s)}" r="{n(22 * s)}" fill="#fff" stroke="#00000010"/>'
    hx, hy = x - 40 * s, by - 62 * s
    g += f'<ellipse cx="{n(hx - 16 * s)}" cy="{n(hy)}" rx="{n(10 * s)}" ry="{n(5 * s)}" fill="#495057"/><ellipse cx="{n(hx + 16 * s)}" cy="{n(hy)}" rx="{n(10 * s)}" ry="{n(5 * s)}" fill="#495057"/>'
    g += f'<ellipse cx="{n(hx)}" cy="{n(hy + 4 * s)}" rx="{n(18 * s)}" ry="{n(22 * s)}" fill="#495057"/><circle cx="{n(hx)}" cy="{n(hy - 16 * s)}" r="{n(12 * s)}" fill="#fff"/>'
    g += f'<circle cx="{n(hx - 7 * s)}" cy="{n(hy + 2 * s)}" r="{n(3.5 * s)}" fill="#fff"/><circle cx="{n(hx + 7 * s)}" cy="{n(hy + 2 * s)}" r="{n(3.5 * s)}" fill="#fff"/><circle cx="{n(hx - 7 * s)}" cy="{n(hy + 2 * s)}" r="{n(1.8 * s)}" fill="{INK}"/><circle cx="{n(hx + 7 * s)}" cy="{n(hy + 2 * s)}" r="{n(1.8 * s)}" fill="{INK}"/>'
    return g


def goat(x, by, s=1):
    c = '#E9ECEF'
    hx, hy = x - 42 * s, by - 80 * s
    g = legs4(x, by, s, c, 30) + f'<ellipse cx="{n(x)}" cy="{n(by - 40 * s)}" rx="{n(44 * s)}" ry="{n(24 * s)}" fill="{c}" stroke="#00000014"/>'
    g += f'<path d="M{n(x + 42 * s)},{n(by - 50 * s)} l{n(10 * s)},{n(-12 * s)}" stroke="{c}" stroke-width="{n(8 * s)}" stroke-linecap="round"/>'
    g += f'<path d="M{n(hx - 8 * s)},{n(hy - 18 * s)} q{n(-4 * s)},{n(-24 * s)} {n(16 * s)},{n(-24 * s)} M{n(hx + 8 * s)},{n(hy - 18 * s)} q{n(4 * s)},{n(-20 * s)} {n(20 * s)},{n(-14 * s)}" stroke="#ADB5BD" stroke-width="{n(6 * s)}" fill="none" stroke-linecap="round"/>'
    g += f'<ellipse cx="{n(hx)}" cy="{n(hy)}" rx="{n(22 * s)}" ry="{n(26 * s)}" fill="{c}" stroke="#00000014"/><path d="M{n(hx - 6 * s)},{n(hy + 24 * s)} l{n(6 * s)},{n(16 * s)} l{n(6 * s)},{n(-16 * s)} Z" fill="#ADB5BD"/>'
    g += _eye(hx - 8 * s, hy - 4 * s, s * .9) + _eye(hx + 8 * s, hy - 4 * s, s * .9)
    g += f'<ellipse cx="{n(hx - 24 * s)}" cy="{n(hy - 6 * s)}" rx="{n(10 * s)}" ry="{n(5 * s)}" fill="{c}" stroke="#00000014"/><ellipse cx="{n(hx + 24 * s)}" cy="{n(hy - 6 * s)}" rx="{n(10 * s)}" ry="{n(5 * s)}" fill="{c}" stroke="#00000014"/>'
    return g


def chicken(x, by, s=1, c='#fff'):
    g = f'<path d="M{n(x - 8 * s)},{n(by - 18 * s)} v{n(18 * s)} M{n(x + 8 * s)},{n(by - 18 * s)} v{n(18 * s)}" stroke="#F08C00" stroke-width="{n(4 * s)}" stroke-linecap="round"/>'
    g += f'<path d="M{n(x + 30 * s)},{n(by - 44 * s)} l{n(16 * s)},{n(-18 * s)} l{n(2 * s)},{n(26 * s)} Z" fill="{c}" stroke="#00000014"/>'
    g += f'<ellipse cx="{n(x)}" cy="{n(by - 40 * s)}" rx="{n(34 * s)}" ry="{n(26 * s)}" fill="{c}" stroke="#00000014"/>'
    hx, hy = x - 22 * s, by - 66 * s
    g += f'<circle cx="{n(hx)}" cy="{n(hy)}" r="{n(20 * s)}" fill="{c}" stroke="#00000014"/>'
    g += f'<path d="M{n(hx - 8 * s)},{n(hy - 16 * s)} q{n(3 * s)},{n(-14 * s)} {n(8 * s)},{n(-2 * s)} q{n(5 * s)},{n(-12 * s)} {n(9 * s)},{n(2 * s)} Z" fill="#FA5252"/>'
    g += f'<path d="M{n(hx - 18 * s)},{n(hy + 2 * s)} l{n(-14 * s)},{n(4 * s)} l{n(14 * s)},{n(6 * s)} Z" fill="#FCC419"/><ellipse cx="{n(hx - 14 * s)}" cy="{n(hy + 14 * s)}" rx="{n(4 * s)}" ry="{n(6 * s)}" fill="#FA5252"/>'
    g += _eye(hx - 4 * s, hy - 3 * s, s * .9)
    g += f'<path d="M{n(x - 4 * s)},{n(by - 44 * s)} q{n(14 * s)},{n(16 * s)} {n(26 * s)},{n(-2 * s)}" stroke="#00000020" stroke-width="{n(3 * s)}" fill="none"/>'
    return g


def duck(x, by, s=1, swim=False):
    c = '#FFE066'
    g = ''
    if not swim:
        g += f'<path d="M{n(x - 6 * s)},{n(by - 16 * s)} v{n(14 * s)} h{n(-8 * s)} M{n(x + 8 * s)},{n(by - 16 * s)} v{n(14 * s)} h{n(-8 * s)}" stroke="#F08C00" stroke-width="{n(4 * s)}" fill="none" stroke-linecap="round"/>'
    g += f'<path d="M{n(x + 28 * s)},{n(by - 34 * s)} l{n(14 * s)},{n(-10 * s)} l{n(-2 * s)},{n(18 * s)} Z" fill="{c}"/>'
    g += f'<ellipse cx="{n(x)}" cy="{n(by - 30 * s)}" rx="{n(32 * s)}" ry="{n(20 * s)}" fill="{c}"/>'
    hx, hy = x - 20 * s, by - 58 * s
    g += f'<circle cx="{n(hx)}" cy="{n(hy)}" r="{n(18 * s)}" fill="{c}"/><path d="M{n(hx - 14 * s)},{n(hy + 2 * s)} q{n(-16 * s)},{n(-2 * s)} {n(-18 * s)},{n(6 * s)} q{n(8 * s)},{n(6 * s)} {n(18 * s)},{n(2 * s)} Z" fill="#FD7E14"/>'
    g += _eye(hx - 2 * s, hy - 4 * s, s * .9) + f'<path d="M{n(x - 6 * s)},{n(by - 34 * s)} q{n(14 * s)},{n(12 * s)} {n(24 * s)},0" stroke="#FAB005" stroke-width="{n(3 * s)}" fill="none"/>'
    return g


def horse(x, by, s=1, run=True):
    c = '#B07B45'
    g = ''
    if run:
        for dx, ang in ((-36, 25), (-20, -20), (24, 20), (40, -25)):
            g += f'<rect x="{n(x + dx * s - 5 * s)}" y="{n(by - 34 * s)}" width="{n(10 * s)}" height="{n(34 * s)}" rx="{n(4 * s)}" fill="{c}" transform="rotate({ang} {n(x + dx * s)} {n(by - 32 * s)})"/>'
    else:
        g += legs4(x, by, s, c, 38)
    g += f'<path d="M{n(x + 46 * s)},{n(by - 54 * s)} q{n(30 * s)},{n(-4 * s)} {n(28 * s)},{n(26 * s)}" stroke="#5C3D2E" stroke-width="{n(10 * s)}" fill="none" stroke-linecap="round"/>'
    g += f'<ellipse cx="{n(x)}" cy="{n(by - 50 * s)}" rx="{n(50 * s)}" ry="{n(24 * s)}" fill="{c}"/>'
    g += f'<path d="M{n(x - 30 * s)},{n(by - 56 * s)} L{n(x - 46 * s)},{n(by - 104 * s)}" stroke="{c}" stroke-width="{n(26 * s)}" stroke-linecap="round"/>'
    g += f'<path d="M{n(x - 36 * s)},{n(by - 112 * s)} q{n(10 * s)},{n(20 * s)} {n(16 * s)},{n(50 * s)}" stroke="#5C3D2E" stroke-width="{n(10 * s)}" fill="none" stroke-linecap="round"/>'
    hx, hy = x - 56 * s, by - 112 * s
    g += f'<ellipse cx="{n(hx)}" cy="{n(hy)}" rx="{n(26 * s)}" ry="{n(20 * s)}" fill="{c}" transform="rotate(-20 {n(hx)} {n(hy)})"/><ellipse cx="{n(hx - 18 * s)}" cy="{n(hy + 8 * s)}" rx="{n(13 * s)}" ry="{n(10 * s)}" fill="#D9A066"/>'
    g += f'<path d="M{n(hx + 6 * s)},{n(hy - 16 * s)} l{n(4 * s)},{n(-16 * s)} l{n(8 * s)},{n(14 * s)} Z" fill="{c}"/>'
    g += _eye(hx - 2 * s, hy - 4 * s, s) + f'<circle cx="{n(hx - 22 * s)}" cy="{n(hy + 8 * s)}" r="{n(2 * s)}" fill="{INK}"/>'
    return g


def spider(x, y, s=1):
    g = ''
    for side in (-1, 1):
        for i in range(4):
            a = (-50 + i * 30) * math.pi / 180
            kx, ky = x + side * 34 * s * math.cos(a), y + 30 * s * math.sin(a)
            g += f'<path d="M{n(x + side * 14 * s)},{n(y + (i - 1.5) * 5 * s)} Q{n(kx)},{n(ky - 18 * s)} {n(x + side * 52 * s * math.cos(a))},{n(y + 26 * s + i * 6 * s)}" stroke="#343A40" stroke-width="{n(5 * s)}" fill="none" stroke-linecap="round"/>'
    g += f'<circle cx="{n(x)}" cy="{n(y)}" r="{n(26 * s)}" fill="#343A40"/>'
    g += f'<circle cx="{n(x - 9 * s)}" cy="{n(y - 4 * s)}" r="{n(7 * s)}" fill="#fff"/><circle cx="{n(x + 9 * s)}" cy="{n(y - 4 * s)}" r="{n(7 * s)}" fill="#fff"/><circle cx="{n(x - 8 * s)}" cy="{n(y - 3 * s)}" r="{n(3.5 * s)}" fill="{INK}"/><circle cx="{n(x + 10 * s)}" cy="{n(y - 3 * s)}" r="{n(3.5 * s)}" fill="{INK}"/>'
    g += f'<path d="M{n(x - 6 * s)},{n(y + 10 * s)} q{n(6 * s)},{n(6 * s)} {n(12 * s)},0" stroke="#fff" stroke-width="{n(2 * s)}" fill="none"/>' + _blush(x - 16 * s, y + 8 * s, s) + _blush(x + 16 * s, y + 8 * s, s)
    return g


def teddy(x, y, s=1):
    c = '#C08552'
    return (f'<circle cx="{n(x - 16 * s)}" cy="{n(y - 26 * s)}" r="{n(9 * s)}" fill="{c}"/><circle cx="{n(x + 16 * s)}" cy="{n(y - 26 * s)}" r="{n(9 * s)}" fill="{c}"/>'
            f'<ellipse cx="{n(x)}" cy="{n(y + 18 * s)}" rx="{n(20 * s)}" ry="{n(18 * s)}" fill="{c}"/><circle cx="{n(x)}" cy="{n(y - 10 * s)}" r="{n(20 * s)}" fill="{c}"/>'
            f'<ellipse cx="{n(x)}" cy="{n(y - 4 * s)}" rx="{n(8 * s)}" ry="{n(6 * s)}" fill="#F1D3A8"/><circle cx="{n(x)}" cy="{n(y - 6 * s)}" r="{n(2.5 * s)}" fill="{INK}"/>'
            + _eye(x - 8 * s, y - 14 * s, s * .7) + _eye(x + 8 * s, y - 14 * s, s * .7))


def box(x, by, w=110, h=80, c='#E9C46A', open_=True):
    g = f'<rect x="{n(x)}" y="{n(by - h)}" width="{n(w)}" height="{n(h)}" rx="6" fill="{c}"/>'
    if open_:
        g += f'<path d="M{n(x)},{n(by - h)} l-22,-22 h40 l20,22 Z M{n(x + w)},{n(by - h)} l22,-22 h-40 l-20,22 Z" fill="#D4A373"/>'
    return g + f'<path d="M{n(x + w / 2)},{n(by - h)} v{n(h)}" stroke="#D4A373" stroke-width="4"/>'


def tractor(x, by, s=1):
    return (f'<rect x="{n(x - 50 * s)}" y="{n(by - 70 * s)}" width="{n(80 * s)}" height="{n(40 * s)}" rx="{n(8 * s)}" fill="#FA5252"/>'
            f'<rect x="{n(x - 6 * s)}" y="{n(by - 118 * s)}" width="{n(46 * s)}" height="{n(56 * s)}" rx="{n(6 * s)}" fill="#FA5252"/><rect x="{n(x + 2 * s)}" y="{n(by - 110 * s)}" width="{n(30 * s)}" height="{n(26 * s)}" rx="4" fill="#E7F5FF"/>'
            f'<rect x="{n(x - 40 * s)}" y="{n(by - 96 * s)}" width="{n(8 * s)}" height="{n(28 * s)}" fill="#495057"/>'
            f'<circle cx="{n(x + 20 * s)}" cy="{n(by - 30 * s)}" r="{n(30 * s)}" fill="#343A40"/><circle cx="{n(x + 20 * s)}" cy="{n(by - 30 * s)}" r="{n(12 * s)}" fill="#FCC419"/>'
            f'<circle cx="{n(x - 40 * s)}" cy="{n(by - 18 * s)}" r="{n(18 * s)}" fill="#343A40"/><circle cx="{n(x - 40 * s)}" cy="{n(by - 18 * s)}" r="{n(7 * s)}" fill="#FCC419"/>')


def bike(x, by, s=1, c='#228BE6'):
    return (f'<circle cx="{n(x - 40 * s)}" cy="{n(by - 26 * s)}" r="{n(24 * s)}" fill="none" stroke="#343A40" stroke-width="{n(5 * s)}"/><circle cx="{n(x + 40 * s)}" cy="{n(by - 26 * s)}" r="{n(24 * s)}" fill="none" stroke="#343A40" stroke-width="{n(5 * s)}"/>'
            f'<path d="M{n(x - 40 * s)},{n(by - 26 * s)} L{n(x - 6 * s)},{n(by - 26 * s)} L{n(x + 22 * s)},{n(by - 64 * s)} L{n(x - 18 * s)},{n(by - 64 * s)} Z M{n(x + 22 * s)},{n(by - 64 * s)} L{n(x + 40 * s)},{n(by - 26 * s)} M{n(x - 18 * s)},{n(by - 64 * s)} l{n(-4 * s)},{n(-8 * s)} M{n(x + 22 * s)},{n(by - 64 * s)} l{n(4 * s)},{n(-14 * s)} h{n(10 * s)}" stroke="{c}" stroke-width="{n(6 * s)}" fill="none" stroke-linejoin="round" stroke-linecap="round"/>')


def tshirt(x, y, s=1, c='#4DABF7', print_=None):
    g = f'<path d="M{n(x - 18 * s)},{n(y - 30 * s)} l{n(-26 * s)},{n(14 * s)} l{n(10 * s)},{n(18 * s)} l{n(12 * s)},{n(-6 * s)} v{n(44 * s)} h{n(44 * s)} v{n(-44 * s)} l{n(12 * s)},{n(6 * s)} l{n(10 * s)},{n(-18 * s)} l{n(-26 * s)},{n(-14 * s)} q{n(-18 * s)},{n(14 * s)} {n(-36 * s)},0 Z" fill="{c}"/>'
    if print_:
        g += print_
    return g


def dress(x, y, s=1, c='#FA5252'):
    return f'<path d="M{n(x - 12 * s)},{n(y - 34 * s)} h{n(24 * s)} l{n(4 * s)},{n(24 * s)} l{n(22 * s)},{n(46 * s)} h{n(-76 * s)} l{n(22 * s)},{n(-46 * s)} Z" fill="{c}"/><path d="M{n(x - 16 * s)},{n(y - 10 * s)} h{n(32 * s)}" stroke="#fff" stroke-width="{n(4 * s)}"/>'


def jeans(x, y, s=1):
    return f'<path d="M{n(x - 22 * s)},{n(y - 34 * s)} h{n(44 * s)} l{n(4 * s)},{n(70 * s)} h{n(-20 * s)} l{n(-6 * s)},{n(-44 * s)} l{n(-6 * s)},{n(44 * s)} h{n(-20 * s)} Z" fill="#364FC7"/><path d="M{n(x - 22 * s)},{n(y - 26 * s)} h{n(44 * s)}" stroke="#748FFC" stroke-width="{n(3 * s)}"/>'


def capi(x, y, s=1, c='#228BE6'):
    return f'<path d="M{n(x - 24 * s)},{n(y)} Q{n(x)},{n(y - 40 * s)} {n(x + 24 * s)},{n(y)} Z" fill="{c}"/><rect x="{n(x)}" y="{n(y - 5 * s)}" width="{n(36 * s)}" height="{n(8 * s)}" rx="{n(4 * s)}" fill="#1864AB"/>'


def hati(x, y, s=1, c='#E9C46A'):
    return f'<ellipse cx="{n(x)}" cy="{n(y)}" rx="{n(36 * s)}" ry="{n(9 * s)}" fill="{c}"/><path d="M{n(x - 20 * s)},{n(y)} Q{n(x)},{n(y - 40 * s)} {n(x + 20 * s)},{n(y)} Z" fill="{c}"/><path d="M{n(x - 20 * s)},{n(y - 4 * s)} h{n(40 * s)}" stroke="#C2410C" stroke-width="{n(4 * s)}"/>'


def coat(x, y, s=1, c='#E8590C', print_=None):
    g = (f'<path d="M{n(x - 20 * s)},{n(y - 36 * s)} l{n(-26 * s)},{n(12 * s)} v{n(60 * s)} h{n(16 * s)} v{n(-34 * s)} v{n(42 * s)} h{n(60 * s)} v{n(-42 * s)} v{n(34 * s)} h{n(16 * s)} v{n(-60 * s)} l{n(-26 * s)},{n(-12 * s)} l{n(-20 * s)},{n(16 * s)} Z" fill="{c}"/>'
         f'<path d="M{n(x)},{n(y - 20 * s)} v{n(58 * s)}" stroke="#00000030" stroke-width="{n(3 * s)}"/>' + ''.join(f'<circle cx="{n(x + 6 * s)}" cy="{n(y - 8 * s + i * 14 * s)}" r="{n(3 * s)}" fill="#fff"/>' for i in range(3)))
    if print_:
        g += print_
    return g


def gloves(x, y, s=1, c='#BE4BDB'):
    g = ''
    for dx in (-20, 20):
        gx = x + dx * s
        g += f'<rect x="{n(gx - 14 * s)}" y="{n(y - 10 * s)}" width="{n(28 * s)}" height="{n(34 * s)}" rx="{n(12 * s)}" fill="{c}"/><rect x="{n(gx + (8 if dx > 0 else -18) * s)}" y="{n(y - 4 * s)}" width="{n(10 * s)}" height="{n(18 * s)}" rx="{n(5 * s)}" fill="{c}"/><rect x="{n(gx - 14 * s)}" y="{n(y + 18 * s)}" width="{n(28 * s)}" height="{n(8 * s)}" rx="3" fill="#fff" opacity=".6"/>'
    return g


def socks(x, y, s=1, c='#20C997'):
    return ''.join(f'<path d="M{n(x + dx * s - 8 * s)},{n(y - 26 * s)} h{n(16 * s)} v{n(30 * s)} h{n(12 * s)} a{n(8 * s)},{n(8 * s)} 0 0 1 0,{n(16 * s)} h{n(-28 * s)} Z" fill="{c}"/><rect x="{n(x + dx * s - 8 * s)}" y="{n(y - 26 * s)}" width="{n(16 * s)}" height="{n(6 * s)}" fill="#fff" opacity=".6"/>' for dx in (-14, 14))


def shoes(x, y, s=1, c='#495057'):
    return ''.join(f'<path d="M{n(x + dx * s - 16 * s)},{n(y)} v{n(-14 * s)} q{n(10 * s)},{n(-6 * s)} {n(16 * s)},{n(2 * s)} q{n(16 * s)},{n(2 * s)} {n(18 * s)},{n(12 * s)} Z" fill="{c}"/><rect x="{n(x + dx * s - 17 * s)}" y="{n(y - 2 * s)}" width="{n(36 * s)}" height="{n(5 * s)}" rx="2" fill="#fff"/>' for dx in (-18, 18))


def toothbrush(x, y, s=1):
    return f'<rect x="{n(x - 40 * s)}" y="{n(y - 4 * s)}" width="{n(70 * s)}" height="{n(9 * s)}" rx="{n(4 * s)}" fill="#4DABF7" transform="rotate(-20 {n(x)} {n(y)})"/><rect x="{n(x + 16 * s)}" y="{n(y - 16 * s)}" width="{n(18 * s)}" height="{n(12 * s)}" rx="2" fill="#fff" stroke="#ADB5BD" transform="rotate(-20 {n(x)} {n(y)})"/>'


def pizza(x, y, s=1):
    return f'<path d="M{n(x)},{n(y + 30 * s)} L{n(x - 32 * s)},{n(y - 28 * s)} Q{n(x)},{n(y - 46 * s)} {n(x + 32 * s)},{n(y - 28 * s)} Z" fill="#FFD43B"/><path d="M{n(x - 32 * s)},{n(y - 28 * s)} Q{n(x)},{n(y - 46 * s)} {n(x + 32 * s)},{n(y - 28 * s)}" stroke="#D9A066" stroke-width="{n(8 * s)}" fill="none"/>' + ''.join(f'<circle cx="{n(x + dx * s)}" cy="{n(y + dy * s)}" r="{n(5 * s)}" fill="#E03131"/>' for dx, dy in ((-10, -18), (10, -14), (0, 2)))


def ear(x, y, s=1):
    return f'<path d="M{n(x - 10 * s)},{n(y + 20 * s)} q{n(-14 * s)},{n(-40 * s)} {n(14 * s)},{n(-44 * s)} q{n(24 * s)},{n(4 * s)} {n(12 * s)},{n(30 * s)} q{n(-8 * s)},{n(12 * s)} {n(-6 * s)},{n(22 * s)} q{n(-12 * s)},{n(8 * s)} {n(-20 * s)},{n(-8 * s)} Z" fill="{SKIN}" stroke="#E8590C" stroke-width="{n(2 * s)}"/><path d="M{n(x)},{n(y + 4 * s)} q{n(-2 * s)},{n(-16 * s)} {n(10 * s)},{n(-12 * s)}" stroke="#E8590C" stroke-width="{n(2.5 * s)}" fill="none"/>'


def flagpole(x, by, h=200):
    u = 72 / 6
    cols = ['#E03131', '#fff', '#1C3F94', '#1C3F94', '#fff', '#E03131']
    return (f'<rect x="{n(x - 4)}" y="{n(by - h)}" width="8" height="{h}" rx="4" fill="#868E96"/><circle cx="{n(x)}" cy="{n(by - h - 2)}" r="7" fill="#FFD43B"/>'
            + ''.join(f'<rect x="{n(x + 4)}" y="{n(by - h + 6 + i * u)}" width="100" height="{n(u + .5)}" fill="{c}"/>' for i, c in enumerate(cols)))


def sink(x, by, dishes=True):
    g = f'<rect x="{n(x)}" y="{n(by - 90)}" width="170" height="90" rx="8" fill="#DEE2E6"/><rect x="{n(x - 6)}" y="{n(by - 98)}" width="182" height="14" rx="6" fill="#ADB5BD"/>' + tap(x + 86, by - 112)
    if dishes:
        g += f'<ellipse cx="{n(x + 40)}" cy="{n(by - 104)}" rx="26" ry="8" fill="#fff" stroke="#ADB5BD"/><ellipse cx="{n(x + 40)}" cy="{n(by - 112)}" rx="26" ry="8" fill="#fff" stroke="#ADB5BD"/>'
        g += ''.join(f'<circle cx="{n(x + 120 + dx)}" cy="{n(by - 110 + dy)}" r="{r}" fill="#fff" stroke="#A5D8FF" stroke-width="2"/>' for dx, dy, r in ((0, 0, 8), (14, -10, 6), (24, 2, 7)))
    return g


def nums_icon(x, y):
    return text(x, y + 10, '123', 30, '#1C3F94')
