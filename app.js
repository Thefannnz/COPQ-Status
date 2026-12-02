const SHEET_ID = "วาง_SHEET_ID_ของคุณที่นี่";
const SHEET_NAME = "Logs";
const ACCESS_KEY = "COPQ2026"; // รหัสผ่านสำหรับเข้าดูข้อมูลบนเว็บ (เปลี่ยนได้ตามต้องการ)

// 1. ขาดึงข้อมูล: หน้าเว็บเรียกใช้เพื่อโหลดรายการทั้งหมดจาก Google Sheets
function doGet(e) {
  const key = e.parameter.key;
  if (key !== ACCESS_KEY) {
    return ContentService.createTextOutput(JSON.stringify({ status: "error", message: "รหัสผ่านไม่ถูกต้อง" }))
      .setMimeType(ContentService.MimeType.JSON);
  }

  const sheet = SpreadsheetApp.openById(SHEET_ID).getSheetByName(SHEET_NAME);
  const rows = sheet.getDataRange().getValues();
  const headers = rows[0];
  const data = [];

  for (let i = 1; i < rows.length; i++) {
    let obj = {};
    for (let j = 0; j < headers.length; j++) {
      obj[headers[j]] = rows[i][j];
    }
    data.push(obj);
  }

  return ContentService.createTextOutput(JSON.stringify({ status: "success", data: data }))
    .setMimeType(ContentService.MimeType.JSON);
}

// 2. ขาบันทึกข้อมูล: บันทึกลง Google Sheets (หรืออัปเดตสถานะเดิม) + ส่งอีเมลแจ้งเตือน
function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    if (data.key !== ACCESS_KEY) {
      return ContentService.createTextOutput(JSON.stringify({ status: "error", message: "Access Denied" }))
        .setMimeType(ContentService.MimeType.JSON);
    }

    const sheet = SpreadsheetApp.openById(SHEET_ID).getSheetByName(SHEET_NAME);
    const rows = sheet.getDataRange().getValues();
    const caseId = data.case_id || "COPQ-" + new Date().getTime();
    const now = new Date();
    const cleanAmount = parseFloat(String(data.amount).replace(/,/g, "")) || 0;

    // เช็กว่ามี Case_ID นี้อยู่แล้วหรือไม่ (กรณีคนที่สองกดเข้ามาอัปเดตสถานะ)
    let updated = false;
    for (let i = 1; i < rows.length; i++) {
      if (rows[i][0] === caseId) {
        sheet.getRange(i + 1, 6).setValue(data.status); // อัปเดตคอลัมน์ F (Status)
        updated = true;
        break;
      }
    }

    // ถ้าเป็นรายการใหม่ ให้เพิ่มแถวต่อท้าย
    if (!updated) {
      sheet.appendRow([
        caseId,
        now,
        data.department,
        data.detail,
        cleanAmount,
        data.status || "Pending",
        data.email,
        data.email ? "Sent" : "No Email"
      ]);
    }

    // สั่งส่งอีเมลแจ้งเตือน (ถ้ามีอีเมลผู้รับ)
    if (data.email && data.subject && data.message) {
      MailApp.sendEmail({
        to: data.email,
        subject: data.subject,
        htmlBody: data.message
      });
    }

    return ContentService.createTextOutput(JSON.stringify({ status: "success", case_id: caseId }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ status: "error", message: err.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}