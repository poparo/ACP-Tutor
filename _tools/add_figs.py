"""ใส่รูปประกอบโจทย์ ป.2 เทอม 2 กลางภาค (fig = รูปวาดใน figs.js/figs2.js, img = รูปจริงใน assets/story)
รันซ้ำได้: ตรวจข้อความโจทย์ก่อนใส่ทุกข้อ ถ้าข้อความไม่ตรงจะหยุดทันที"""
import json, sys
P = 'data/p2/t2-mid.json'
d = json.load(open(P, encoding='utf-8'))
S = {s['id']: {c['id']: c for c in s['chapters']} for s in d['subjects']}

FIG = {
  ('math', 'time'): {0: 'clock-hands', 12: 'clock-8-00', 14: 'clock-5-20', 15: 'clock-0910-0955', 16: 'clock-10-00-night',
                     26: 'cal-aug', 27: 'milk-exp', 28: 'cal-sep', 29: 'cal-31-sat'},
  ('math', 'shape'): {0: 'shape-tri', 1: 'shape-hex', 2: 'shape-pent', 3: 'shapes-th-4', 5: 'angles-2hex-3sq', 6: 'angles-2tri-1pent',
                      7: 'angles-6-5-7', 8: 'angles-5sq', 10: 'solids-th', 12: 'solids-th', 13: 'solids-th', 14: 'solids-th', 15: 'solids-th',
                      16: 'solids-th', 17: 'solid-cuboid', 18: 'solid-pyramid', 19: 'solid-cylinder', 20: 'solid-cone', 21: 'solids-th',
                      22: 'solids-th', 23: 'solid-cylinder'},
  ('math-ep', 'u8'): {4: 'pie-8-3-eaten', 6: 'fcmp-12/12', 7: 'fadd-14-8-5', 8: 'fadd-15-6-7', 9: 'fadd-8-2-5', 10: 'fsub-16-14-9',
                      11: 'fsub-10-7-3', 12: 'fsub-20-17-9', 14: 'fsub-20-18-11', 15: 'fadd-14-8-5', 16: 'fcmp-5/9,7/9,3/9,2/9',
                      17: 'fcmp-6/11,4/11,9/11,8/11', 18: 'fcmp-7/10,2/10,9/10', 24: 'fadd-9-3-4', 25: 'fsub-6-5-2', 26: 'funit-4,3,5',
                      27: 'funit-4,3,5', 28: 'funit-7,2,6', 29: 'funit-7,2,6', 30: 'fcmp-1/2,10/10', 31: 'fcmp-9/12,12/12',
                      32: 'funit-2,4,10', 33: 'funit-6,2,4', 34: 'pies-3,8', 35: 'funit-5,3'},
  ('math-ep', 'u7'): {3: 'pie-8-3-2', 4: 'pie-8-3-2', 5: 'pie-10-6-eaten', 6: 'fadd-12-4-5', 7: 'fsub-10-9-4', 8: 'pie-6-2-3',
                      14: 'groups-6-8-box', 18: 'groups-5-4-plate'},
  ('math-ep', 'u9'): dict([(i, 'shapes2d-en') for i in (0, 1, 2, 3, 4, 25, 26, 27)] +
                          [(i, 'solids-en') for i in (5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 28, 29, 30, 31, 32)]),
  ('science-ep', 'what'): {3: 'sunbeams', 5: 'sunbeams', 9: 'closed-box', 11: 'glass-vs-wood', 12: 'glass-vs-wood', 13: 'mirror-bounce',
                           14: 'glass-vs-wood', 19: 'glass-vs-wood'},
  ('science-ep', 'sources'): {0: 'ic-sun,star,lightning,candle,bulb,tv', 2: 'ic-torch,candle,lamp,firefly', 3: 'ic-lightning,bulb,sun,star',
                              5: 'moon-reflect', 7: 'sun-stars', 8: 'sun-stars', 10: 'ic-firefly,anglerfish', 11: 'mirror-bounce',
                              15: 'ic-traffic', 18: 'ic-torch,tv,lightning,candle', 19: 'ic-candle', 20: 'ic-star', 21: 'ic-firefly,jellyfish',
                              22: 'ic-fire', 23: 'ic-bulb', 24: 'ic-sunflower', 25: 'ic-anglerfish', 26: 'ic-book'},
  ('science-ep', 'colours'): {0: 'prism', 1: 'prism', 3: 'rainbow', 16: 'shadow-day', 17: 'shadow-day', 18: 'shadow-day', 19: 'shadow-day',
                              24: 'glass-vs-wood', 26: 'plane-shadow', 27: 'sun-tree-shadow', 28: 'sun-tree-shadow', 29: 'sun-tree-shadow'},
  ('science', 'src'): {6: 'moon-reflect', 7: 'ict-bulb,sun,candle,mirror', 8: 'ict-firefly,book,mirror,moon', 9: 'ict-star', 10: 'ict-tv',
                       11: 'ict-lightning', 12: 'ict-torch', 14: 'ict-fire', 15: 'ict-moon', 16: 'ict-phone', 17: 'ict-book'},
  ('science', 'travel'): {12: 'sunbeams'},
  ('science', 'see'): {0: 'closed-box', 2: 'closed-box', 9: 'moon-reflect', 13: 'moon-reflect'},
  ('english', 'town'): {8: 'prep-lamp-on', 12: 'prep-picture-wall', 13: 'prep-cat-under'},
}
# คำที่ต้องเจอในโจทย์ (กันใส่ผิดข้อ ถ้าข้อมูลถูกแก้ลำดับ)
CHECK = {('history', 'r9', 6): 'พระองค์นี้', ('math', 'time', 29): '31 วัน', ('math-ep', 'u8', 34): 'Pizza', ('math-ep', 'u7', 14): 'crayons',
         ('science-ep', 'colours', 26): 'airplane', ('english', 'town', 8): 'lamp', ('science', 'see', 9): 'ดวงจันทร์'}

n = 0
for (sid, cid), m in FIG.items():
  quiz = S[sid][cid]['quiz']
  for i, f in m.items():
    k = (sid, cid, i)
    if k in CHECK and CHECK[k] not in quiz[i]['q']: sys.exit('mismatch %s' % (k,))
    quiz[i]['fig'] = f; n += 1

q = S['history']['r9']['quiz'][6]
assert CHECK[('history', 'r9', 6)] in q['q']
q['img'] = [{'src': 'king_r9.jpg', 'cap': 'ในหลวงพระองค์นี้'}]

def add_topic(c, t):
  c['explain'] = [x for x in c['explain'] if x.get('title') != t['title']] + [t]

add_topic(S['science-ep']['sources'], {
  'title': 'Star or planet? ดาวฤกษ์ กับ ดาวเคราะห์', 'listen': True, 'fig': 'star-planet',
  'text': "A star is a huge ball of very hot gas. A star makes its own light and heat. The Sun is a star. "
          "It is the closest star to Earth, so it looks big and bright. Other stars are very, very far away, so they look like tiny dots at night. "
          "A planet does not make its own light. A planet goes around the Sun. We can see some planets because they reflect light from the Sun. "
          "Earth is a planet. We live on planet Earth. The Moon is not a star and not a planet. It goes around Earth and reflects sunlight.",
  'th': "ดาวฤกษ์ (star) คือก้อนแก๊สร้อนจัดขนาดใหญ่มาก ดาวฤกษ์มีแสงและความร้อนในตัวเอง ดวงอาทิตย์ก็เป็นดาวฤกษ์ "
        "เป็นดาวฤกษ์ที่อยู่ใกล้โลกที่สุด เราจึงเห็นใหญ่และสว่างมาก ดาวฤกษ์ดวงอื่นอยู่ไกลมาก ๆ ตอนกลางคืนจึงเห็นเป็นจุดเล็ก ๆ "
        "ดาวเคราะห์ (planet) ไม่มีแสงในตัวเอง ดาวเคราะห์โคจรรอบดวงอาทิตย์ เรามองเห็นดาวเคราะห์บางดวงได้เพราะมันสะท้อนแสงจากดวงอาทิตย์ "
        "โลกเป็นดาวเคราะห์ เราอาศัยอยู่บนดาวเคราะห์ชื่อโลก ส่วนดวงจันทร์ไม่ใช่ดาวฤกษ์และไม่ใช่ดาวเคราะห์ ดวงจันทร์โคจรรอบโลกและสะท้อนแสงอาทิตย์",
  'table': {'head': ['', 'Star ดาวฤกษ์', 'Planet ดาวเคราะห์'],
            'rows': [['Own light? มีแสงเอง?', 'Yes ✓ มี', 'No ✗ ไม่มี'],
                     ['Example ตัวอย่าง', 'the Sun ดวงอาทิตย์', 'Earth โลก, Mars ดาวอังคาร'],
                     ['Light source? แหล่งกำเนิดแสง?', 'Yes, natural ใช่ (ธรรมชาติ)', 'No, it reflects light ไม่ใช่ (สะท้อนแสง)']]},
  'tip': 'Star = makes light ✨ • Planet = reflects light 🪞'})
add_topic(S['science']['src'], {
  'title': 'ดาวฤกษ์ กับ ดาวเคราะห์ ต่างกันอย่างไร', 'listen': True, 'fig': 'star-planet',
  'text': "ดาวฤกษ์ มีแสงสว่างในตัวเอง จึงเป็นแหล่งกำเนิดแสงตามธรรมชาติ ดวงอาทิตย์ก็เป็นดาวฤกษ์ที่อยู่ใกล้โลกที่สุด "
          "ส่วนดาวเคราะห์ ไม่มีแสงในตัวเอง แต่โคจรรอบดวงอาทิตย์ และสะท้อนแสงจากดวงอาทิตย์ โลกของเราก็เป็นดาวเคราะห์ "
          "ดวงจันทร์ก็ไม่มีแสงในตัวเองเหมือนกัน เราเห็นดวงจันทร์สว่างเพราะมันสะท้อนแสงอาทิตย์",
  'points': ['**ดาวฤกษ์** = มีแสงในตัวเอง ✓ เป็นแหล่งกำเนิดแสง (เช่น ดวงอาทิตย์)',
             '**ดาวเคราะห์** = ไม่มีแสงในตัวเอง ✗ สะท้อนแสงอาทิตย์ (เช่น โลก ดาวอังคาร)',
             '**ดวงจันทร์** = ไม่มีแสงในตัวเอง ✗ สะท้อนแสงอาทิตย์']})

json.dump(d, open(P, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('figs', n, 'img 1, topics 2')
