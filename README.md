
## เนื้อหาแบบรายบท (ธ.ค. 2569)
- สเปกและ format ไฟล์ JSON ฉบับหลังปรับปรุงใหม่: [docs/content-spec.md](docs/content-spec.md)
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
- `uat` = รับ Pull Request จาก `dev` เมื่ออยากเช็กก่อนปล่อยจริง ไม่ deploy
- `main` = prod: รับ Pull Request จาก `uat` เท่านั้น แล้ว GitHub Actions deploy ขึ้น https://poparo.github.io/acp-tutor/
- ลำดับ: `dev` → Pull Request → `uat` → Pull Request → `main`
- `review-site` = branch เดิมที่ผูกกับ Netlify (acp-tutor.netlify.app) push เข้าไปจะ deploy Netlify และใช้เครดิต

## CI/CD
- **CI** (`.github/workflows/ci.yml`): ทุก PR เข้า `uat`/`main` และทุก push เข้า `dev` จะรัน
  - `check-site`: `node .github/ci/check-site.js` เช็ก syntax JS, `assets/data.js` ตรงกับ `data/`, ข้อสอบครบ (โจทย์ ตัวเลือก เฉลย), รูป `fig`/`img` มีจริง (รันเองในเครื่องได้)
  - `branch-flow`: PR เข้า `main` ต้องมาจาก `uat` หรือ `hotfix/*` (เปลี่ยนปลายทาง PR แล้วเช็กรันใหม่เอง)
- **CD** (`.github/workflows/pages.yml`): merge เข้า `main` → build → **รอกด Approve** (environment `github-pages`) → deploy → ติด tag + สร้าง Release เช่น `v1.0.3`
- เลขเวอร์ชันขยับเลขท้ายเอง อยากขึ้นเลขใหญ่ให้แก้ไฟล์ `VERSION` (เช่น `1.1.0`)
- ดูว่าเว็บเป็นเวอร์ชันไหน: https://poparo.github.io/acp-tutor/version.txt
- **ย้อนเวอร์ชัน (rollback)**: Actions > Deploy to GitHub Pages > Run workflow > branch `main` > ใส่ tag เก่า เช่น `v1.0.1` > Run แล้วกด Approve
