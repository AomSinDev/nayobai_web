# นโยบายรัฐ · บทเรียนออนไลน์ (React + Vite)

เว็บบทเรียนวิชาสังคมศึกษา 5 ม.6 ประกอบด้วยแบบทดสอบก่อนเรียน เนื้อหา แบบทดสอบหลังเรียน เกมจับคู่ คะแนน และสถานะการส่งงาน

## รันในเครื่อง

```bash
npm install
npm run dev
```

เปิด URL ที่แสดงในเทอร์มินัล (ปกติคือ http://localhost:5173)

## build สำหรับขึ้นเว็บ

```bash
npm run build
```

ผลลัพธ์จะอยู่ในโฟลเดอร์ `dist/`

## deploy

- Vercel หรือ Netlify: import repo แล้วตั้งค่า build command เป็น `npm run build` และ output directory เป็น `dist`
- ไม่ต้องมี environment variable ในเวอร์ชันปัจจุบัน

## แก้ไขข้อมูล

ข้อมูลทั้งหมดอยู่ใน `src/data.js`
- `ECON`, `PROBLEMS`, `EXTRA` คือเนื้อหาในแท็บเนื้อหา
- `SLIDES` คือ id ของไฟล์ Google Drive (ไฟล์ต้องแชร์เป็น "ทุกคนที่มีลิงก์")
- `PRE_QUIZ` และ `POST_QUIZ` คือข้อสอบ โดย `a` คือ index ของคำตอบที่ถูก เริ่มนับจาก 0
- `GAME_PAIRS` คือคู่สำหรับเกมจับคู่

## ข้อมูลที่เก็บ

ตอนนี้ข้อมูลผู้ใช้และคะแนนเก็บใน localStorage ของเบราว์เซอร์ ยังไม่ได้เชื่อมฐานข้อมูล
ดูตัวอย่างตัวแปรสำหรับ Supabase ได้ที่ `.env.example`
