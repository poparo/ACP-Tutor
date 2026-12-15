# Git_For_Kids
For keep Exam summary

เว็บทบทวนบทเรียน ป.1–ป.6 (ป.2 มีเนื้อหาเต็ม ชั้นอื่นมีแค่หัวข้อ)

## เปิดดู
- ดับเบิลคลิก `index.html` ได้เลย (ใช้ข้อมูลจาก `assets/data.js`)
- หรือรันเซิร์ฟเวอร์: `python -m http.server 8000` แล้วเปิด http://localhost:8000

## แก้เนื้อหา
1. แก้ไฟล์ JSON ใน `data/<ชั้น>/<ช่วงสอบ>.json` และสถานะใน `data/catalog.json`
2. รัน `python _tools/build_data.py` เพื่ออัปเดต `assets/data.js` (จำเป็นถ้าจะเปิดแบบดับเบิลคลิก)

## บันทึกคะแนนลง Google Sheet
นำ `apps-script/Code.gs` ไป Deploy เป็น Web app แล้วใส่ URL `/exec` ใน `assets/config.js` ช่อง `sheetUrl`
