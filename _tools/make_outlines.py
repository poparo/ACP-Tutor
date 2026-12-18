# สร้างไฟล์โครง (หัวข้อตามหลักสูตรแกนกลาง) ของชั้นที่ยังไม่มีเนื้อหา
# รูปแบบ: OUT[grade][period][subject] = "หัวข้อ 1 / หัวข้อ 2"
import json, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SUBJ = {
 "thai": ("ภาษาไทย", "📖", "#E76F51", "th"), "math": ("คณิตศาสตร์", "➗", "#2A9D8F", "th"),
 "science": ("วิทยาศาสตร์", "🧪", "#F4A261", "th"), "social": ("สังคมศึกษา", "🏘️", "#6A994E", "th"),
 "history": ("ประวัติศาสตร์", "📅", "#B5838D", "th"), "english": ("ภาษาอังกฤษ", "🔤", "#3A86FF", "en")}
PN = {"t1-mid": "เทอม 1 กลางภาค", "t1-final": "เทอม 1 ปลายภาค", "t2-mid": "เทอม 2 กลางภาค", "t2-final": "เทอม 2 ปลายภาค"}
O = {
"p1": {
 "t1-mid": {"math": "จำนวน 1–10 และ 0 / การบวกและการลบไม่เกิน 10", "science": "ตัวเรา อวัยวะและหน้าที่ / พืชและสัตว์รอบตัว", "thai": "พยัญชนะ สระ วรรณยุกต์ / ภาษาพาที บทแรกๆ", "social": "ตัวเรา / ครอบครัวของเรา", "history": "วัน เดือน ปี / การนับเวลา", "english": "Hello and greetings / Numbers 1–10"},
 "t1-final": {"math": "จำนวน 11–20 / การบวกและการลบไม่เกิน 20 / แบบรูป", "science": "ที่อยู่ของพืชและสัตว์", "thai": "มาตราแม่ ก กา / ภาษาพาที", "social": "พระพุทธศาสนาเบื้องต้น / การทำความดี", "history": "เรื่องราวของตนเองและครอบครัว", "english": "Colours / Classroom objects"},
 "t2-mid": {"math": "การวัดความยาว / การชั่ง", "science": "วัสดุรอบตัว", "thai": "คำที่มีตัวสะกด / ภาษาพาที", "social": "โรงเรียนของเรา / ข้อตกลงในห้องเรียน", "history": "สัญลักษณ์ชาติไทย", "english": "Animals / My family"},
 "t2-final": {"math": "จำนวนถึง 100 / การบวกและการลบถึง 100 / รูปเรขาคณิต / แผนภูมิรูปภาพ", "science": "ท้องฟ้ากลางวันและกลางคืน / หิน", "thai": "คำคล้องจอง / ภาษาพาที", "social": "สินค้าและบริการ / สิ่งแวดล้อมรอบตัว", "history": "บุคคลสำคัญในท้องถิ่น", "english": "Fruit / Body parts"}},
"p2": {
 "t1-final": {"math": "จำนวนถึง 1,000 / การบวกและการลบ / การวัดความยาว", "science": "ส่วนประกอบของพืช / พืชต้องการอะไร", "thai": "มาตราตัวสะกด / ภาษาพาที", "social": "พระพุทธศาสนา / ศาสนพิธี", "history": "การนับเวลา", "english": "My family / Toys"}},
"p3": {
 "t1-mid": {"math": "จำนวนถึง 100,000 / การบวกและการลบ", "science": "ร่างกายเรา / วัฏจักรชีวิตของสิ่งมีชีวิต", "thai": "คำควบกล้ำ / อักษรนำ / ภาษาพาที", "social": "พุทธประวัติ / หลักธรรม", "history": "การนับเวลา ทศวรรษ ศตวรรษ", "english": "My school / Daily routine"},
 "t1-final": {"math": "การคูณ / การหาร", "science": "ความต้องการของสิ่งมีชีวิต", "thai": "คำที่มี รร / คำนาม / ภาษาพาที", "social": "ศาสนพิธี / มารยาทชาวพุทธ", "history": "ชุมชนในอดีต", "english": "My house"},
 "t2-mid": {"math": "เงิน / เวลา / การวัดความยาว", "science": "แรงและแม่เหล็ก / พลังงานไฟฟ้า", "thai": "คำกริยา / คำสรรพนาม / ภาษาพาที", "social": "พลเมืองดี / วันสำคัญ", "history": "วันสำคัญของชาติ", "english": "Food / Weather"},
 "t2-final": {"math": "น้ำหนักและปริมาตร / เศษส่วน / แผนภูมิ", "science": "ดวงอาทิตย์ โลก ดวงจันทร์ / อากาศ", "thai": "ประโยค / การเขียนจดหมาย", "social": "สินค้าและบริการ / ทรัพยากรธรรมชาติ", "history": "พระมหากษัตริย์และบุคคลสำคัญ", "english": "Hobbies / Sports"}},
"p4": {
 "t1-mid": {"math": "จำนวนนับที่มากกว่า 100,000 / การบวกและการลบ", "science": "สิ่งมีชีวิตและการจำแนก", "thai": "คำนาม / คำสรรพนาม", "social": "พระพุทธศาสนา / ชาดก", "history": "ยุคสมัยทางประวัติศาสตร์ / ศักราช", "english": "Family / Jobs"},
 "t1-final": {"math": "การคูณ / การหาร", "science": "ส่วนประกอบของพืช", "thai": "คำกริยา / ภาษาพาที", "social": "หน้าที่พลเมือง", "history": "ดินแดนไทยก่อนสุโขทัย", "english": "Places in town"},
 "t2-mid": {"math": "มุม / เส้นขนาน / เศษส่วน", "science": "สมบัติของวัสดุ / แสง", "thai": "ประโยค / สำนวน", "social": "การผลิตและการบริโภค", "history": "อาณาจักรสุโขทัย", "english": "Shopping / Telling the time"},
 "t2-final": {"math": "ทศนิยม / พื้นที่ / เวลา", "science": "สถานะของสสาร / ดวงจันทร์และระบบสุริยะ", "thai": "การเขียน / คำราชาศัพท์เบื้องต้น", "social": "จังหวัดของเรา / แผนที่", "history": "บุคคลสำคัญสมัยสุโขทัย", "english": "Travel / was and were"}},
"p5": {
 "t1-mid": {"math": "เศษส่วน / การบวกและการลบเศษส่วน", "science": "พืชและสัตว์ / ห่วงโซ่อาหาร", "thai": "คำบุพบท / คำสันธาน", "social": "พระพุทธศาสนา / หลักธรรม", "history": "หลักฐานทางประวัติศาสตร์", "english": "Hobbies / Health"},
 "t1-final": {"math": "การคูณและการหารเศษส่วน / ทศนิยม", "science": "การถ่ายทอดลักษณะทางพันธุกรรม", "thai": "ประโยค / ภาษาพาที", "social": "สิทธิ หน้าที่ พลเมือง", "history": "อาณาจักรอยุธยา", "english": "Past simple"},
 "t2-mid": {"math": "บัญญัติไตรยางศ์ / ร้อยละ / เส้นตั้งฉากและเส้นขนาน", "science": "สมบัติและการเปลี่ยนแปลงของสาร / แรง", "thai": "คำราชาศัพท์ / สำนวน", "social": "เศรษฐศาสตร์ / สหกรณ์", "history": "สมัยธนบุรี", "english": "Directions / Weather"},
 "t2-final": {"math": "รูปสี่เหลี่ยม / ปริมาตร / กราฟเส้น", "science": "เสียง / ดาว / วัฏจักรน้ำ", "thai": "การเขียนเรียงความ / วรรณคดี", "social": "ภูมิภาคของประเทศไทย", "history": "ภูมิปัญญาไทย", "english": "will and going to"}},
"p6": {
 "t1-mid": {"math": "ห.ร.ม. และ ค.ร.น. / เศษส่วน", "science": "สารอาหาร / ระบบย่อยอาหาร", "thai": "คำภาษาต่างประเทศในภาษาไทย", "social": "ศาสนา / หลักธรรม", "history": "สมัยรัตนโกสินทร์", "english": "Comparatives / Superlatives"},
 "t1-final": {"math": "ทศนิยม / การคูณและการหารทศนิยม", "science": "การแยกสารผสม", "thai": "ประโยคซับซ้อน", "social": "ประชาธิปไตย", "history": "การปฏิรูปสมัยรัชกาลที่ 5", "english": "Past simple"},
 "t2-mid": {"math": "อัตราส่วน / ร้อยละ / แบบรูป", "science": "ไฟฟ้า / วงจรไฟฟ้า", "thai": "โวหาร / สำนวน", "social": "การออม / ธนาคาร", "history": "ภูมิปัญญาไทยสมัยรัตนโกสินทร์", "english": "Present continuous / Future"},
 "t2-final": {"math": "วงกลม / รูปเรขาคณิตสามมิติ / แผนภูมิรูปวงกลม", "science": "สุริยุปราคาและจันทรุปราคา / หิน / ภัยพิบัติ", "thai": "การเขียนจดหมาย / วรรณคดี", "social": "ภูมิศาสตร์อาเซียน", "history": "ประเทศไทยกับอาเซียน", "english": "Reading passages"}}}
cat = json.load(open(os.path.join(ROOT, "data/catalog.json")))
for g in cat["grades"]:
    for p in g["periods"]:
        sub = O.get(g["id"], {}).get(p["id"])
        if not sub: continue
        doc = {"grade": g["id"], "period": p["id"], "title": g["name"] + " " + PN[p["id"]], "source": "outline", "updated": "2026-12-15",
               "notice": "ตอนนี้มีแค่ **หัวข้อตามหลักสูตรแกนกลาง** (ประมาณการ) พอได้ขอบเขตสอบจริงของโรงเรียนแล้วค่อยใส่เนื้อหาและแบบฝึกหัด",
               "subjects": []}
        for sid, txt in sub.items():
            n, ic, col, lang = SUBJ[sid]
            doc["subjects"].append({"id": sid, "name": n, "icon": ic, "color": col, "lang": lang,
                                    "topics": [{"title": t.strip()} for t in txt.split("/")], "quiz": []})
        os.makedirs(os.path.join(ROOT, "data", g["id"]), exist_ok=True)
        json.dump(doc, open(os.path.join(ROOT, "data", g["id"], p["id"] + ".json"), "w"), ensure_ascii=False, indent=1)
        p["status"] = "outline"
        p.pop("note", None)
json.dump(cat, open(os.path.join(ROOT, "data/catalog.json"), "w"), ensure_ascii=False, indent=1)
print("ok")
