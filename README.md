# COPQ Status & Input Hub (`path3.3` / `v3.4`)

ระบบบริหารจัดการ ติดตามสถานะ และคัดแยกบิลต้นทุนคุณภาพ (**COPQ / COGQ**) แบบ 2 ศูนย์ข้อมูล (**Risk Management** และ **Quality Center**) เพื่อเตรียมข้อมูลออกเอกสาร **e-Memo ในระบบ SAP** พร้อมระบบ **AI OCR Multi-Provider**, **Google Sheets 2-Way Cloud Sync** และแจ้งเตือนอัตโนมัติเข้า **Microsoft Outlook**

---

## ความสามารถหลักของระบบ (Features — Version `path3.3` / `v3.4`)

- **แสดงป้ายระบุเวอร์ชันและ Git Path บนหน้าเว็บ (`Path: path3.3 • v3.4`):** แสดงแถบสถานะเวอร์ชันและ Branch ปัจจุบันบริเวณมุมซ้ายบนของ Header เพื่อให้ง่ายต่อการตรวจสอบการ Deploy และแยกสภาพแวดล้อมการทำงาน
- **ซิงค์ฐานข้อมูลกลางแบบ 2 ทางผ่าน Google Sheets (`Google Sheets 2-Way Cloud Sync`):**
  - ดึงรายการบิลและสถานะล่าสุดจาก Google Sheets อัตโนมัติทันทีที่เปิดหน้าเว็บ (`syncRecordsFromGoogleSheet`) ทำให้ผู้ใช้งานทุกเครื่อง (ทั้งผู้กรอกข้อมูลและผู้รับลิงก์ในอีเมล) เห็นข้อมูลในตารางตรงกัน 100%
  - บันทึกและอัปเดตข้อมูลแบบเรียลไทม์ (`pushSyncActionToSheet`) ทั้งการเพิ่มบิลใหม่ (`insert`) การสลับฝ่ายรับผิดชอบ (`update_hub`) การอัปเดตสถานะ `e-Memo SAP` (`update_status`) และการล้างข้อมูล (`clear`) พร้อมระบบป้องกันข้อมูลสูญหายด้วย `localStorage` สำรองในเครื่อง
- **AI Bill / Invoice OCR (รองรับทั้งไฟล์รูปภาพและ PDF หลายหน้า):**
  - รองรับการเชื่อมต่อ AI หลายค่าย ได้แก่ **Local AI (`Qwen2.5-VL` ผ่าน LM Studio / Local Server)**, **Google Gemini**, **OpenAI (`GPT-4o`)**, **Anthropic Claude**, **Alibaba Qwen** และ **Custom OpenAI-Compatible Endpoint**
  - แปลงไฟล์ PDF หลายหน้าเป็นภาพความละเอียดสูงอัตโนมัติ (`PDF.js`) และสกัดเลขที่บิล วันที่ หน่วยงาน ประเภทต้นทุน สาเหตุหลัก รายละเอียด และยอดเงินสุทธิเข้าสู่ตารางตรวจสอบ (Staging Table)
- **ระบบคัดแยก 2 Hubs (`RM` & `QC`) และมุมมองเฉพาะฝ่าย (`Portal Scope`):**
  - คัดแยกบิลเข้าศูนย์ **Risk Management (RM)** และ **Quality Center (QC)** อัตโนมัติ พร้อมรองรับการเปิดลิงก์เฉพาะฝ่ายผ่าน URL Parameter (`?hub=rm` และ `?hub=qc`)
- **Export Excel แยกฝ่ายสำหรับ SAP e-Memo และแจ้งเตือน Outlook อัตโนมัติ:**
  - ส่งออกไฟล์ `.xlsx` แยกฝ่าย (`COPQ_RM_eMemo` และ `COPQ_QC_eMemo`) พร้อมยิงคำขอไปยัง **Google Apps Script HTTP API** เพื่อส่งอีเมลแจ้งเตือนเข้า Microsoft Outlook ของผู้ดูแลแต่ละฝ่ายทันทีที่กด Export และซิงค์ข้อมูลล่าสุดก่อนส่งออก
- **ระบบเฝ้าระวังบิลมูลค่าสูง (>10,000 บาท) และส่งออกข้อมูลสู่ Power BI:**
  - ไฮไลต์รายการที่มียอดความสูญเสียเกิน 10,000 บาทอัตโนมัติ และรองรับการ Export ไฟล์ `.csv` สำหรับนำเข้าสู่ Power BI Dashboard

---

## โครงสร้างไฟล์ (Project Structure)

- `index.html` — โครงสร้างหน้าเว็บหลัก ป้ายแสดงเวอร์ชัน/Path บน Header หน้าต่างนำเข้า AI OCR, Excel/CSV Batch Import, Manual Case Entry, ตาราง Central COPQ Data Hub และหน้าต่างตั้งค่าแจ้งเตือน/AI Provider
- `app.js` — ระบบประมวลผลหลัก (`v3.4`), การซิงค์ข้อมูล 2 ทางกับ Google Sheets (`doGet` / `doPost`), การเชื่อมต่อ Multi-Provider AI OCR, การส่งออกไฟล์ Excel/CSV และการยิงแจ้งเตือนผ่าน Google Apps Script Webhook
- `style.css` — การออกแบบส่วนติดต่อผู้ใช้งาน (UI/UX) แอนิเมชันแถบสถานะและการพิมพ์เอกสาร
- `README.md` — เอกสารอธิบายภาพรวม สถาปัตยกรรม และความสามารถของระบบในเวอร์ชัน `path3.3`

---

## การตั้งค่าการเชื่อมต่อฐานข้อมูลกลาง (Google Sheets + Apps Script)

1. กำหนด URL ของ Google Apps Script Web App (`/exec`) ในหน้า **ตั้งค่าแจ้งเตือน Outlook** บนแถบเมนูด้านบน (หรือใช้ค่าเริ่มต้น `DEFAULT_APPS_SCRIPT_WEBHOOK_URL` ใน `app.js`)
2. ตรวจสอบให้ค่า `SHEET_ACCESS_KEY` (`COPQ2026`) ใน `app.js` ตรงกับ `ACCESS_KEY` ในฝั่ง Google Apps Script (`Code.gs`) เพื่อให้สามารถอ่านและเขียนข้อมูลลง Google Sheets ได้อย่างปลอดภัย
