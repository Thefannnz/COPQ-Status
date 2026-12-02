# COPQ Status & Input Hub

ระบบบริหารจัดการ ติดตามสถานะ และคัดแยกบิลต้นทุนคุณภาพ (**COPQ / COGQ**) แบบ 2 ศูนย์ข้อมูล (**Risk Management** และ **Quality Center**) เพื่อเตรียมข้อมูลออกเอกสาร **e-Memo ในระบบ SAP** พร้อมระบบ AI OCR และแจ้งเตือนอัตโนมัติเข้า Microsoft Outlook

## ความสามารถหลักของระบบ (Features - Version path3)

- **AI OCR อ่านบิลอัตโนมัติ:** รองรับการอัปโหลดรูปภาพบิล/ใบเสร็จ และดึงข้อมูลเลขที่บิล วันที่ หน่วยงาน ประเภทต้นทุน รายละเอียด และยอดเงินเข้าสู่ตารางตรวจสอบโดยอัตโนมัติ
- **ระบบคัดแยก 2 Hubs (RM & QC):** แยกจัดการข้อมูลและสิทธิ์มุมมองเฉพาะฝ่ายผ่าน URL Parameter (`?hub=rm` และ `?hub=qc`)
- **Export Excel แยกฝ่ายสำหรับ SAP e-Memo:** ส่งออกไฟล์ `.xlsx` (`COPQ_RM_eMemo` และ `COPQ_QC_eMemo`) ตามรูปแบบมาตรฐานพร้อมใช้งาน
- **ระบบแจ้งเตือนอัตโนมัติผ่าน Google Apps Script HTTP API:** เชื่อมต่อ Google Apps Script Webhook เพื่อส่งอีเมลแจ้งเตือนเข้า Microsoft Outlook ของผู้ดูแลแต่ละฝ่ายทันทีที่กด Export
- **รองรับการเชื่อมต่อ Power BI:** ส่งออกไฟล์ `.csv` สำหรับนำเข้าสู่ Power BI Dashboard เพื่อวิเคราะห์แนวโน้มและสาเหตุหลัก (Root Cause Analysis)

## โครงสร้างไฟล์ (Project Structure)

- `index.html` — โครงสร้างหน้าเว็บหลัก หน้าต่างนำเข้า AI OCR ตาราง Central COPQ Data Hub และหน้าต่างตั้งค่าแจ้งเตือน
- `app.js` — ระบบประมวลผลข้อมูล การส่งออกไฟล์ Excel และการเชื่อมต่อ Google Apps Script Webhook
- `style.css` — การออกแบบส่วนติดต่อผู้ใช้งาน (UI/UX)
- `README.md` — เอกสารอธิบายโครงสร้างและความสามารถของระบบ