# English story pages drawn in the same cute style (style 2). Key = (chapter, panel index).
from cartoonlib import *

M = 1.45
_person, _top_of = person, top_of


def person(cx, by, s=1.0, **k):
    return _person(cx, by, s * M, **k)


def top_of(by, s=1.0, adult=False):
    return _top_of(by, s * M, adult)


BOY = dict(hair=INK, top='#FFD43B', bottom='#1C3F94')
GIRL = dict(hair='#5C3D2E', top='#B2F2BB', bottom='#E64980', skirt=True, long_hair=True)
BEN = dict(hair='#E67700', top='#74C0FC', bottom='#5C940D')
TEACH = dict(adult=True, hair='#5C3D2E', top='#E5DBFF', bottom='#495057', long_hair=True, skirt=True)
SC = {}
BY = 388


def put(key, label_, body, **k):
    SC[key] = (room if k.pop('indoor', False) else svg)(label_, body, **k)


def tiles(n_, y=20, h=310, fill='#fff'):
    w = (620 - (n_ - 1) * 10) / n_
    return [(10 + i * (w + 10), w) for i in range(n_)], ''.join(panel(10 + i * (w + 10), y, w, h, fill) for i in range(n_))


def chip(x, y, t, fill='#FFF3BF', color='#212529', size=21, w=None):
    return label(x, y, t, fill, color, w=w, size=size)


def water(x, y, w, h):
    return f'<rect x="{n(x)}" y="{n(y)}" width="{n(w)}" height="{n(h)}" rx="12" fill="#74C0FC"/><path d="M{n(x + 10)},{n(y + 12)} q12,-8 24,0 t24,0 M{n(x + w - 70)},{n(y + 28)} q12,-8 24,0 t24,0" stroke="#fff" stroke-width="3" fill="none"/>'


def swimmer(x, y, s=1, **k):
    hr = 30 * s * M
    return (f'<path d="M{n(x - hr * 1.6)},{n(y + 6)} q{n(hr * .5)},{n(-hr * .9)} {n(hr * .9)},{n(-hr * .2)}" stroke="#FFD8A8" stroke-width="{n(9 * s * M)}" stroke-linecap="round" fill="none"/>'
            + head(x, y - hr * .4, s * M, **k)
            + f'<path d="M{n(x - hr * 1.4)},{n(y + 10)} q{n(hr * .35)},-8 {n(hr * .7)},0 t{n(hr * .7)},0 t{n(hr * .7)},0 t{n(hr * .7)},0" stroke="#fff" stroke-width="4" fill="none"/>')


def note(x, y, size=30, c='#7048E8'):
    return text(x, y, '♪', size, c)


def pot(x, by, s=1):
    return (f'<rect x="{n(x - 40 * s)}" y="{n(by - 46 * s)}" width="{n(80 * s)}" height="{n(46 * s)}" rx="{n(10 * s)}" fill="#868E96"/>'
            f'<rect x="{n(x - 50 * s)}" y="{n(by - 50 * s)}" width="{n(100 * s)}" height="{n(10 * s)}" rx="5" fill="#495057"/>'
            f'<path d="M{n(x - 14 * s)},{n(by - 60 * s)} q6,-12 0,-24 M{n(x + 12 * s)},{n(by - 60 * s)} q6,-12 0,-24" stroke="#ADB5BD" stroke-width="4" fill="none"/>')


def window_(x, y, w=130, h=100, sunrise=True):
    g = f'<rect x="{n(x)}" y="{n(y)}" width="{n(w)}" height="{n(h)}" rx="8" fill="#FFE8CC" stroke="#B07B45" stroke-width="6"/>'
    if sunrise:
        g += f'<circle cx="{n(x + w / 2)}" cy="{n(y + h - 6)}" r="28" fill="#FFA94D"/><rect x="{n(x + 3)}" y="{n(y + h - 16)}" width="{n(w - 6)}" height="13" fill="#8CE99A"/>'
    return g + f'<path d="M{n(x + w / 2)},{n(y)} v{n(h)} M{n(x)},{n(y + h / 2)} h{n(w)}" stroke="#B07B45" stroke-width="4"/>'


def pin(x, y, c='#FA5252'):
    return f'<path d="M{n(x)},{n(y + 30)} q-24,-26 -24,-44 a24,24 0 1 1 48,0 q0,18 -24,44 Z" fill="{c}"/><circle cx="{n(x)}" cy="{n(y - 14)}" r="9" fill="#fff"/>'


def envelope(x, y, s=1):
    return f'<rect x="{n(x - 22 * s)}" y="{n(y - 15 * s)}" width="{n(44 * s)}" height="{n(30 * s)}" rx="4" fill="#fff" stroke="#C92A2A" stroke-width="3"/><path d="M{n(x - 22 * s)},{n(y - 15 * s)} l{n(22 * s)},{n(16 * s)} l{n(22 * s)},{n(-16 * s)}" stroke="#C92A2A" stroke-width="3" fill="none"/>'


def redcross(x, y, s=1):
    return f'<path d="M{n(x)},{n(y - 16 * s)} v{n(32 * s)} M{n(x - 16 * s)},{n(y)} h{n(32 * s)}" stroke="#FA5252" stroke-width="{n(11 * s)}"/>'


def bread(x, y, s=1):
    return f'<ellipse cx="{n(x)}" cy="{n(y)}" rx="{n(28 * s)}" ry="{n(16 * s)}" fill="#D9A066"/><path d="M{n(x - 12 * s)},{n(y - 10 * s)} l6,10 M{n(x)},{n(y - 12 * s)} l6,10 M{n(x + 12 * s)},{n(y - 10 * s)} l6,10" stroke="#B07B45" stroke-width="3"/>'


def cart(x, y, s=1):
    return f'<path d="M{n(x - 26 * s)},{n(y - 14 * s)} h8 l8,26 h32 l6,-20 h-42" stroke="#2F9E44" stroke-width="4" fill="#D3F9D8"/><circle cx="{n(x - 4)}" cy="{n(y + 18)}" r="5" fill="#495057"/><circle cx="{n(x + 18)}" cy="{n(y + 18)}" r="5" fill="#495057"/>'


def bld(x, by, w, h, c, sign='', ic=''):
    """building with an optional English sign; ic is an svg icon drawn above the door"""
    return building(x, by, w, h, c, sign, sc=('#fff' if sign else c)) + ic


def tvi(x, y):
    return f'<ellipse cx="{n(x)}" cy="{n(y)}" rx="26" ry="16" fill="#fff" stroke="#495057" stroke-width="4"/><circle cx="{n(x)}" cy="{n(y)}" r="8" fill="{INK}"/>'


# ---- present: present simple
b = window_(250, 30) + bed(20, 262, 200, False) + alarm(560, 150, 46, 6, 0)
b += person(420, BY, 1.0, pose='cheer', face='happy', **BOY)
b += chip(560, 60, '6:00') + chip(150, 330, "I get up at", '#fff') + chip(150, 374, "six o'clock.", '#fff')
put(('present', 0), "I get up at six o'clock every day. A boy stretches by his bed, the alarm clock shows six o'clock.", b, indoor=True)

xs, b = tiles(3)
(x0, w), (x1, _), (x2, _) = xs
b += person(x0 + w / 2 - 10, 310, .72, pose='point', face='happy', **BOY) + ball(x0 + w - 36, 294, 18)
b += person(x1 + 55, 310, .68, pose='hold', face='happy', item=lambda x, y: book(x, y + 2, .75, '#4DABF7', True), **GIRL)
b += person(x1 + w - 55, 310, .68, face='happy', **BOY) + text(x1 + w / 2, 80, 'ABC', 30, '#1C7ED6')
b += water(x2 + 12, 200, w - 24, 120) + swimmer(x2 + 60, 236, .55) + swimmer(x2 + w - 60, 250, .55, hair='#5C3D2E', long_hair=True)
b += chip(x0 + w / 2, 362, 'I play football.', '#fff', size=18, w=w - 6) + chip(x1 + w / 2, 362, 'We study English.', '#fff', size=18, w=w - 6) + chip(x2 + w / 2, 362, 'They swim.', '#fff', size=18, w=w - 6)
put(('present', 1), 'I play football. We study English. They swim.', b, sky='#FFF9DB', ground='#FFF9DB', gy=400)

xs, b = tiles(3)
(x0, w), (x1, _), (x2, _) = xs
b += tv(x0 + 30, 84, 140, 90) + person(x0 + w / 2, 315, .72, face='o', **BOY)
b += bld(x1 + 30, 205, 140, 120, '#FFF3BF', 'SCHOOL') + person(x1 + w / 2, 315, .72, pose='wave', face='happy', item=None, **dict(GIRL, top='#fff', bottom='#1C3F94')) + bag(x1 + w / 2 + 40, 250, .8)
b += cat(x2 + w / 2, 300, 1.2, sleep=True) + text(x2 + w / 2 + 40, 160, 'z z Z', 26, '#7048E8')
b += chip(x0 + w / 2, 362, 'He watches TV.', '#fff', size=18, w=w - 6) + chip(x1 + w / 2, 362, 'She goes to school.', '#fff', size=17, w=w - 6) + chip(x2 + w / 2, 362, 'It sleeps.', '#fff', size=18, w=w - 6)
b += chip(x0 + w / 2, 50, '+ es', '#FFE3E3', '#C92A2A', size=18) + chip(x1 + w / 2, 50, '+ es', '#FFE3E3', '#C92A2A', size=18) + chip(x2 + w / 2, 50, '+ s', '#FFE3E3', '#C92A2A', size=18)
put(('present', 2), 'He watches TV. She goes to school. It sleeps.', b, sky='#FFF9DB', ground='#FFF9DB', gy=400)

b = ''
rows = [('play', 'plays', '+ s', ball(70, 52, 16)), ('watch', 'watches', '+ es', tvi(70, 122)), ('brush', 'brushes', '+ es', toothbrush(62, 186, .8)),
        ('go', 'goes', '+ es', bag(70, 262, .9)), ('study', 'studies', 'y → ies', book(70, 302, .7, '#7048E8', True))]
for i, (a, z, rule, ic) in enumerate(rows):
    y = 52 + i * 70
    b += f'<rect x="20" y="{y - 30}" width="600" height="60" rx="14" fill="#fff" stroke="#DEE2E6" stroke-width="2"/>' + ic
    b += text(190, y + 9, a, 28, '#1C3F94') + text(290, y + 9, '→', 28, '#495057') + text(400, y + 9, z, 28, '#C92A2A')
    b += chip(550, y, rule, '#FFF3BF', size=19, w=110)
put(('present', 4), 'Verbs with he, she, it: play to plays, watch to watches, brush to brushes, go to goes, study to studies.', b, sky='#E7F5FF', ground='#E7F5FF', gy=400)

xs, b = tiles(2)
(x0, w), (x1, _) = xs
b += person(x0 + w / 2 - 30, 315, .8, face='flat', **GIRL) + ball(x0 + w / 2 + 70, 296, 20) + cross(x0 + w / 2 + 70, 240, 22)
b += tv(x1 + 40, 60, 140, 90, False) + cross(x1 + 240, 105, 22) + person(x1 + w / 2 + 60, 315, .8, face='flat', **BOY)
b += chip(x0 + w / 2, 362, "I don't play.", '#fff') + chip(x1 + w / 2, 362, "He doesn't watch TV.", '#fff')
b += chip(x0 + w / 2, 60, "I + don't", '#FFE3E3', '#C92A2A') + chip(x1 + 90, 220, "He + doesn't", '#FFE3E3', '#C92A2A')
put(('present', 6), "I don't play. He doesn't watch TV.", b, sky='#FFF9DB', ground='#FFF9DB', gy=400)

xs, b = tiles(2)
(x0, w), (x1, _) = xs
b += person(x0 + 70, 320, .78, face='o', pose='point', **GIRL) + person(x0 + w - 70, 320, .78, face='happy', pose='cheer', **BOY) + ball(x0 + w - 30, 304, 14)
b += bubble(x0 + w / 2 - 20, 60, 'Do you play football?', 'bl', size=18) + bubble(x0 + w / 2 + 40, 120, 'Yes, I do.', 'br', size=18, fill='#EBFBEE')
b += person(x1 + 70, 320, .78, face='o', pose='point', **dict(BOY, top='#FFA8A8')) + person(x1 + w - 70, 320, .78, face='flat', **BEN)
b += bubble(x1 + w / 2 - 20, 60, 'Does Peter play?', 'bl', size=18) + bubble(x1 + w / 2 + 30, 120, "No, he doesn't.", 'br', size=18, fill='#FFE3E3')
b += chip(x1 + w - 70, 182, 'Peter', '#fff', size=17)
put(('present', 8), "Do you play football? Yes, I do. Does Peter play? No, he doesn't.", b, sky='#FFF9DB', ground='#FFF9DB', gy=400)

b = text(320, 50, 'How often?', 30, '#1C3F94')
lv = [('always', '100%', '#2F9E44', 5), ('usually', '', '#74B816', 4), ('often', '', '#FAB005', 3), ('sometimes', '', '#FD7E14', 2), ('never', '0%', '#E03131', 0)]
for i, (wd, pc, c, k) in enumerate(lv):
    y = 92 + i * 60
    b += text(110, y + 26, wd, 24, '#212529')
    for j in range(5):
        b += f'<rect x="{200 + j * 64}" y="{y}" width="56" height="40" rx="8" fill="{c if j < k else "#E9ECEF"}"/>'
    if pc:
        b += chip(560, y + 20, pc, '#fff', size=20, w=80)
b += alarm(580, 220, 30, 7, 0)
put(('present', 10), 'always 100 percent, usually, often, sometimes, never 0 percent', b, sky='#F8F9FA', ground='#F8F9FA', gy=400)

# ---- farm
b = sun(580, 55) + fence(0, 640, 300, 70) + cow(320, 300, 1.5)
b += person(80, BY, .82, pose='point', face='happy', **GIRL) + person(210, BY, .82, pose='cheer', face='happy', **BOY) + person(570, BY, .82, face='flat', **BEN)
b += bubble(90, 110, 'A: I like cows.', 'b', size=18) + bubble(250, 60, 'B: So do I!', 'b', size=18, fill='#EBFBEE') + bubble(540, 150, "C: I don't.", 'b', size=18, fill='#FFE3E3')
put(('farm', 0), "A: I like cows. B: So do I! C: I don't.", b)

b = cloud(80, 50) + fence(0, 640, 320, 60) + chicken(130, 360, 1.3)
b += sheep(370, 350, 1.05) + sheep(470, 380, 1.05) + sheep(570, 350, 1.05)
b += chip(130, 160, 'There is a chicken.', '#fff') + chip(470, 160, 'There are three sheep.', '#fff')
b += chip(130, 206, '1 = is', '#FFF3BF', size=19) + chip(470, 206, '3 = are', '#FFF3BF', size=19)
put(('farm', 2), 'There is a chicken. There are three sheep.', b, gy=300)

b = sun(70, 55) + horse(190, 330, 1.5) + '<path d="M40,250 h-30 M50,280 h-36 M44,310 h-28" stroke="#fff" stroke-width="5" stroke-linecap="round"/>'
b += water(380, 270, 240, 110) + fish(500, 320, 1.4)
b += check(190, 140, 22) + chip(190, 92, 'A horse can run fast.', '#fff') + cross(500, 190, 22) + chip(500, 142, "A fish can't walk.", '#fff')
put(('farm', 4), "A horse can run fast. A fish can't walk.", b, gy=330)

b = chair(150, 330, '#E67700') + cat(186, 280, 1.0)
b += water(360, 250, 260, 120) + duck(440, 300, 1.0, True) + duck(540, 320, 1.0, True)
b += chip(170, 60, 'Where is the cat?', '#fff', size=19) + chip(170, 104, "It's on the chair.", '#EBFBEE', size=19)
b += chip(490, 60, 'Where are the ducks?', '#fff', size=19) + chip(490, 104, 'They are in the pond.', '#EBFBEE', size=19)
put(('farm', 6), "Where is the cat? It's on the chair. Where are the ducks? They are in the pond.", b, gy=330)

xs, b = tiles(3)
(x0, w), (x1, _), (x2, _) = xs
b += cow(x0 + w / 2, 260, .9) + spider(x1 + w / 2, 180, 1.4) + chicken(x2 + w / 2, 260, 1.2)
b += chip(x0 + w / 2, 300, '4 legs', '#FFF3BF') + chip(x1 + w / 2, 300, '8 legs', '#FFF3BF') + chip(x2 + w / 2, 300, '2 legs', '#FFF3BF')
b += chip(x0 + w / 2, 362, 'Cows', '#fff', size=19) + chip(x1 + w / 2, 362, 'A spider', '#fff', size=19) + chip(x2 + w / 2, 362, 'A chicken', '#fff', size=19)
b += chip(320, 46, 'have got / has got', '#E7F5FF', size=19)
put(('farm', 7), 'Cows have got four legs. A spider has got eight legs. A chicken has got two legs.', b, sky='#EBFBEE', ground='#EBFBEE', gy=400)

# ---- town: places and prepositions
xs, b = tiles(3)
(x0, w), (x1, _), (x2, _) = xs
b += teddy(x0 + w / 2, 200, 1.1) + box(x0 + 40, 280, w - 80, 90)
b += table(x1 + 30, 280, w - 60, 70) + teddy(x1 + w / 2, 196, 1.1)
b += teddy(x2 + w / 2, 272, .9) + bed(x2 + 12, 250, w - 24)
b += chip(x0 + w / 2, 340, 'in', '#FFF3BF', size=26) + chip(x1 + w / 2, 340, 'on', '#FFF3BF', size=26) + chip(x2 + w / 2, 340, 'under', '#FFF3BF', size=26)
b += chip(320, 380, 'The toy is in the box.', '#fff', size=18)
put(('town', 0), 'The toy is in the box, on the table, under the bed.', b, sky='#FFF4E6', ground='#FFF4E6', gy=400)

xs, b = tiles(2)
(x0, w), (x1, _) = xs
b += bld(x0 + 20, 260, 130, 170, '#FFE8CC', 'BANK', text(x0 + 85, 196, '$', 34, '#E67700')) + bld(x0 + 160, 260, 130, 150, '#FFC9C9', 'POST OFFICE', envelope(x0 + 225, 196))
b += '<path d="M108,290 h120" stroke="#1C7ED6" stroke-width="5" marker-end="none"/><path d="M108,290 l10,-8 v16 Z M228,290 l-10,-8 v16 Z" fill="#1C7ED6"/>'
b += chip(x0 + w / 2, 316, 'next to', '#FFF3BF', size=22)
b += table(x1 + 14, 260, 80, 60) + bed(x1 + 100, 260, 110) + box(x1 + 220, 260, 70, 60)
b += teddy(x1 + 254, 214, .5)
b += chip(x1 + w / 2, 316, 'between', '#FFF3BF', size=22)
b += chip(x0 + w / 2, 362, 'The bank is next to the post office.', '#fff', size=15, w=w - 6) + chip(x1 + w / 2, 362, 'The bed is between the table and the toy box.', '#fff', size=13, w=w - 6)
put(('town', 1), 'The bank is next to the post office. The bed is between the table and the toy box.', b, sky='#E7F5FF', ground='#E7F5FF', gy=400)

xs, b = tiles(2)
(x0, w), (x1, _) = xs
b += board(x0 + 40, 50, w - 80, 120, ('A B C',)) + person(x0 + w / 2, 330, .8, pose='point', **TEACH)
b += coat(x1 + 150, 140, 1.3) + door(x1 + 30, 330, 130, 280, '#C2410C')
b += chip(x0 + w / 2, 140, 'in front of', '#FFF3BF') + chip(x1 + 230, 80, 'behind', '#FFF3BF')
b += chip(x0 + w / 2, 362, 'The teacher is in front of the board.', '#fff', size=14, w=w - 6) + chip(x1 + w / 2, 362, 'The coat is behind the door.', '#fff', size=16, w=w - 6)
put(('town', 2), 'The teacher is in front of the board. The coat is behind the door.', b, sky='#FFF4E6', ground='#FFF4E6', gy=400)

b = ''
places = [('school', '#FFF3BF', lambda x, y: text(x, y + 10, 'ABC', 24, '#1C7ED6')), ('hospital', '#fff', redcross), ('bank', '#FFE8CC', lambda x, y: text(x, y + 12, '$', 34, '#E67700')),
          ('post office', '#FFC9C9', envelope), ('park', None, None), ('supermarket', '#D3F9D8', cart), ('library', '#E5DBFF', lambda x, y: book(x, y + 4, .9, '#7048E8', True)), ('bakery', '#FFDEEB', bread)]
for i, (nm, c, ic) in enumerate(places):
    x = 14 + (i % 4) * 156
    by = 178 + (i // 4) * 190
    if c is None:
        b += tree(x + 40, by, .55) + tree(x + 100, by, .7) + '<rect x="%s" y="%s" width="40" height="8" rx="3" fill="#B07B45"/>' % (n(x + 50), n(by - 22))
    else:
        b += bld(x + 10, by, 126, 120, c, '', ic(x + 73, by - 92))
    b += chip(x + 73, by + 20, nm, '#fff', size=17, w=140)
put(('town', 4), 'Places in town: school, hospital, bank, post office, park, supermarket, library, bakery.', b, sky='#D0EBFF', ground='#B2F2BB', gy=400)

b = sun(60, 50) + '<rect x="0" y="300" width="640" height="40" fill="#868E96"/>'
b += bld(20, 300, 150, 170, '#FFE8CC', 'BANK', text(95, 236, '$', 34, '#E67700')) + bld(180, 300, 150, 150, '#FFC9C9', 'POST OFFICE', envelope(255, 236)) + bld(470, 300, 160, 200, '#fff', 'HOSPITAL', redcross(550, 236))
b += person(400, BY, .78, pose='point', face='o', **GIRL)
b += bubble(400, 92, 'Where is the post office?', 'b', size=17) + chip(255, 360, "It's next to the bank.", '#EBFBEE', size=17)
b += chip(420, 40, 'How many hospitals? There is one.', '#FFF3BF', size=16)
put(('town', 6), "Where is the post office? It's next to the bank. How many hospitals are there? There is one.", b, ground='#B2F2BB', gy=340)

# ---- clothes
b = '<path d="M20,40 h600" stroke="#868E96" stroke-width="6" stroke-linecap="round"/>'
items = [('T-shirt', tshirt), ('dress', dress), ('jeans', jeans), ('cap', capi), ('hat', hati), ('coat', coat), ('gloves', gloves), ('socks', socks), ('shoes', shoes)]
for i, (nm, f) in enumerate(items):
    x = 70 + (i % 5) * 125
    y = 100 + (i // 5) * 170
    if i >= 5:
        x += 62
    b += f(x, y, 1.15) + chip(x, y + 92, nm, '#fff', size=19, w=110)
put(('clothes', 0), 'Clothes: T-shirt, dress, jeans, cap, hat, coat, gloves, socks, shoes.', b, sky='#FFF0F6', ground='#FFF0F6', gy=400)

b = person(180, BY, 1.0, face='happy', pose='wave', **dict(BOY, top='#339AF0')) + person(460, BY, 1.0, face='happy', pose='wave', **dict(GIRL, top='#FA5252', bottom='#FA5252'))
b += chip(180, 60, 'I have got', '#E7F5FF') + chip(180, 104, 'a blue T-shirt.', '#fff')
b += chip(460, 60, 'She has got', '#FFE3E3') + chip(460, 104, 'a red dress.', '#fff')
put(('clothes', 2), 'I have got a blue T-shirt. She has got a red dress.', b, indoor=True)

xs, b = tiles(2)
(x0, w), (x1, _) = xs
b += person(x0 + 90, 320, .8, face='flat', pose='cheer', **GIRL) + gloves(x0 + 230, 140, 1.1) + cross(x0 + 230, 210, 22)
b += person(x1 + 90, 320, .8, face='flat', **BOY) + hati(x1 + 230, 140, 1.3) + cross(x1 + 230, 210, 22)
b += chip(x0 + w / 2, 362, "I haven't got gloves.", '#fff', size=18, w=w - 6) + chip(x1 + w / 2, 362, "He hasn't got a hat.", '#fff', size=18, w=w - 6)
put(('clothes', 3), "I haven't got gloves. He hasn't got a hat.", b, sky='#FFF0F6', ground='#FFF0F6', gy=400)

xs, b = tiles(2)
(x0, w), (x1, _) = xs
b += hati(x0 + 80, 130, 1.3) + coat(x0 + 230, 150, 1.2) + chip(x0 + w / 2 + 6, 140, 'and', '#FFF3BF', size=24)
b += chip(x0 + w / 2, 290, 'a hat and a coat', '#fff')
b += person(x1 + 80, 320, .8, face='happy', **dict(BOY, top='#339AF0')) + check(x1 + 80, 90, 20)
b += hati(x1 + 230, 150, 1.2) + cross(x1 + 230, 220, 22) + chip(x1 + w / 2 + 10, 90, 'but', '#FFF3BF', size=24)
b += chip(x1 + w / 2, 362, "I have got a T-shirt, but I haven't got a hat.", '#fff', size=13, w=w - 6)
put(('clothes', 5), "a hat and a coat. I have got a T-shirt, but I haven't got a hat.", b, sky='#FFF0F6', ground='#FFF0F6', gy=400)

# ---- reading: how to read a story and answer
xs, b = tiles(3)
(x0, w), (x1, _), (x2, _) = xs
for i, (x, _) in enumerate(xs):
    b += f'<circle cx="{n(x + 30)}" cy="50" r="22" fill="#1C7ED6"/>' + text(x + 30, 59, str(i + 1), 24, '#fff')
b += paper(x0 + 40, 80, 120, 150, 'Questions', 4)
b += paper(x1 + 40, 80, 120, 150, 'Questions', 4) + '<rect x="%s" y="146" width="60" height="16" rx="5" fill="#FFE066" opacity=".9"/>' % n(x1 + 70) + magnifier(x1 + 140, 200, 30)
b += book(x2 + w / 2, 140, 1.9, '#7048E8', True) + '<rect x="%s" y="146" width="50" height="14" rx="5" fill="#FFE066" opacity=".9"/>' % n(x2 + w / 2 + 14) + check(x2 + w / 2, 250, 20)
b += chip(x0 + w / 2, 300, 'Read the questions', '#fff', size=16, w=w - 6) + chip(x1 + w / 2, 300, 'Find the key words', '#fff', size=16, w=w - 6) + chip(x2 + w / 2, 300, 'Find them in the story', '#fff', size=15, w=w - 6)
put(('reading', 0), 'Read the questions. Find the key words. Find them in the story.', b, sky='#E7F5FF', ground='#E7F5FF', gy=400)

b = ''
qs = [('When', 'a time', alarm(560, 50, 22, 6, 0)), ('Where', 'a place', pin(560, 128)), ('What colour', 'a colour', palette(560, 186, .7)),
      ('How many', 'a number', nums_icon(560, 254)), ('Why', 'because ...', think(560, 322, text(560, 330, '?', 26, '#1C3F94'), 22))]
for i, (q, a, ic) in enumerate(qs):
    y = 50 + i * 70
    b += f'<rect x="20" y="{y - 30}" width="600" height="60" rx="14" fill="#fff" stroke="#DEE2E6" stroke-width="2"/>'
    b += text(140, y + 9, q, 26, '#1C3F94') + text(275, y + 9, '→', 26, '#495057') + text(400, y + 9, a, 26, '#C92A2A') + ic
put(('reading', 1), 'When asks for a time, Where a place, What colour a colour, How many a number, Why because.', b, sky='#E7F5FF', ground='#E7F5FF', gy=400)

b = sun(560, 50) + house(20, 280, 150, 110, '#FFF3BF', '#E8590C') + fence(0, 640, 300, 50)
b += alarm(220, 80, 30, 6, 0) + chip(220, 134, '6:00', '#fff', size=18)
b += person(270, BY, .9, pose='point', face='happy', **BEN) + chip(270, 200, 'Ben', '#FFF3BF')
b += cow(420, 300, .85) + chicken(350, 340, .7) + chicken(560, 300, .7)
b += dog(150, 380, 1.3, '#8B5E34') + water(470, 330, 160, 60) + cross(550, 300, 18)
b += chip(150, 250, 'big brown dog', '#fff', size=16)
put(('reading', 3), "Ben lives on a farm. He gets up at six o'clock. He feeds the cows and the chickens. He has got a big brown dog. The dog can run fast, but it can't swim.", b, gy=300)

b = paper(30, 30, 300, 330, 'True or False?', 0) + magnifier(560, 90, 40)
st = [('Ben gets up at six.', True), ('Ben has got a cat.', False), ('The dog can swim.', False), ('Ben feeds the cows.', True)]
for i, (t, ok) in enumerate(st):
    y = 120 + i * 60
    b += text(48, y + 6, t, 18, '#212529', 'start') + (check(300, y, 16) if ok else cross(300, y, 16))
b += chip(490, 200, 'Check each word', '#FFF3BF') + chip(490, 246, 'with the story.', '#FFF3BF')
b += book(490, 300, 1.4, '#7048E8', True)
put(('reading', 4), 'Check each word with the story: true or false.', b, sky='#E7F5FF', ground='#E7F5FF', gy=400)

# ---- hobby
b = ''
hb = [('swimming', lambda x, y: water(x - 60, y - 40, 120, 70) + swimmer(x, y - 6, .45)),
      ('reading', lambda x, y: book(x, y - 26, 1.4, '#7048E8', True)),
      ('riding a bike', lambda x, y: bike(x, y + 20, .85)),
      ('playing football', lambda x, y: ball(x, y - 10, 30)),
      ('painting', lambda x, y: palette(x, y - 14, .9)),
      ('singing', lambda x, y: note(x - 20, y - 4, 46) + note(x + 24, y - 24, 36, '#F06595')),
      ('cooking', lambda x, y: pot(x, y + 20, .9))]
for i, (nm, f) in enumerate(hb):
    if i < 4:
        x, y = 86 + i * 156, 110
    else:
        x, y = 164 + (i - 4) * 156, 290
    b += panel(x - 72, y - 92, 144, 170, '#fff') + f(x, y) + chip(x, y + 54, nm, '#FFF3BF', size=15, w=138)
put(('hobby', 0), 'Hobbies: swimming, reading, riding a bike, playing football, painting, singing, cooking.', b, sky='#EBFBEE', ground='#EBFBEE', gy=400)

xs, b = tiles(3)
(x0, w), (x1, _), (x2, _) = xs
b += person(x0 + w / 2 - 10, 300, .72, pose='cheer', face='happy', **BOY) + ball(x0 + w - 36, 284, 18) + heart(x0 + 40, 70, 1)
b += water(x1 + 12, 180, w - 24, 140) + swimmer(x1 + w / 2, 236, .6, **{k: v for k, v in GIRL.items() if k in ('hair', 'long_hair')}) + heart(x1 + 40, 70, 1)
b += person(x2 + w / 2, 300, .72, pose='hold', face='happy', item=lambda x, y: book(x, y + 2, .75, '#7048E8', True), **BEN) + heart(x2 + 40, 70, 1)
b += chip(x0 + w / 2, 352, 'I like playing', '#fff', size=16, w=w - 6) + chip(x0 + w / 2, 386, 'football.', '#fff', size=16, w=w - 6)
b += chip(x1 + w / 2, 352, 'She likes', '#fff', size=16, w=w - 6) + chip(x1 + w / 2, 386, 'swimming.', '#fff', size=16, w=w - 6)
b += chip(x2 + w / 2, 352, 'I enjoy', '#fff', size=16, w=w - 6) + chip(x2 + w / 2, 386, 'reading.', '#fff', size=16, w=w - 6)
put(('hobby', 2), 'I like playing football. She likes swimming. I enjoy reading.', b, sky='#EBFBEE', ground='#EBFBEE', gy=400)

b = ''
rows = [('read', 'reading', '+ ing', book(70, 66, .8, '#7048E8', True)), ('ride', 'riding', 'drop e', bike(70, 196, .5)), ('swim', 'swimming', 'double m', water(30, 260, 80, 50))]
for i, (a, z, rule, ic) in enumerate(rows):
    y = 80 + i * 110
    b += f'<rect x="20" y="{y - 44}" width="600" height="88" rx="16" fill="#fff" stroke="#DEE2E6" stroke-width="2"/>' + ic
    b += text(190, y + 11, a, 32, '#1C3F94') + text(290, y + 11, '→', 32, '#495057') + text(420, y + 11, z, 32, '#C92A2A')
    b += chip(565, y, rule, '#FFF3BF', size=18, w=100)
put(('hobby', 3), 'read to reading, ride to riding (drop e), swim to swimming (double m).', b, sky='#EBFBEE', ground='#EBFBEE', gy=400)
