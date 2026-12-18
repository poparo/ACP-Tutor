
## เนื้อหาแบบรายบท (ธ.ค. 2569)
- แต่ละวิชาใน `data/<ชั้น>/<ช่วงสอบ>.json` มี `chapters` ได้ แต่ละบทมี 5 แท็บ: อธิบาย (`explain`), Mindmap (`mindmap`), สรุป (`summary`), แบบฝึกหัด (`quiz`), เฉลย
- ข้อปรนัย: `{ "q": "...", "choices": [...], "answer": 0, "explain": "..." }`
- ข้อเติมตัวเลข: `{ "q": "...", "type": "number", "answer": 24, "unit": "ชิ้น" }` (เศษส่วนใส่ `"answer": "5/8"`)
- ข้ออ่านเรื่อง: เพิ่ม `"passage": "เนื้อเรื่อง..."` ในข้อใดก็ได้ จะแสดงกล่องเนื้อเรื่องไว้เหนือคำถาม (ใช้ได้ในข้อสอบรวมด้วย)
- `exam: { "title": "...", "size": 30 }` = สอบรวมทุกบท สุ่มตามจำนวนที่ตั้ง
- เฉลยของแต่ละบทเปิดให้ลูกดูหลังส่งคำตอบครั้งแรก
- โหมดผู้ปกครอง: ติ๊ก "แสดงเฉลย (ผู้ปกครอง)" ที่หัวเว็บ ใส่รหัสจาก `parentPin` ใน `assets/config.js` (เริ่มต้น `0000`) จะเห็นเฉลยทุกข้อ และไม่ส่งคะแนนเข้าชีต ปิดเบราว์เซอร์แล้วโหมดนี้จะปิดเอง
- คะแนนในชีตช่อง Subject จะเป็นแบบ `คณิตศาสตร์ › บทที่ 6 การหาร`

## Branch และการ deploy (ธ.ค. 2569)
- `dev` = ทำงานทุกวัน push ได้ไม่จำกัด ไม่ deploy (เป็น default branch)
- `uat` = merge จาก `dev` เมื่ออยากเช็กก่อนปล่อยจริง ไม่ deploy
- `main` = prod: merge จาก `uat` เมื่อพร้อม แล้ว GitHub Actions (`.github/workflows/pages.yml`) จะ deploy ขึ้น GitHub Pages ที่ https://poparo.github.io/acp-tutor/
- ลำดับ: `dev` → Pull Request → `uat` → Pull Request → `main`
- กด deploy เองได้ที่แท็บ Actions > Deploy to GitHub Pages > Run workflow > เลือก `main`
- `review-site` = branch เดิมที่ผูกกับ Netlify (acp-tutor.netlify.app) push เข้าไปจะ deploy Netlify และใช้เครดิต
