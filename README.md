# COPQ Status — Input Data Hub (Quality Center)

เว็บแอปพลิเคชันสำหรับนำเข้าและจัดการข้อมูลต้นทุนความสูญเสียคุณภาพ (**COPQ / COGQ**) รองรับการใช้งานใน **Antigravity IDE** และรองรับการเชื่อมต่อ **AI หลายค่าย (Multi-Provider AI)**

## ค่าย AI ที่รองรับในระบบ OCR
1. **Local AI Server (LM Studio / Qwen2.5-VL)** — ค่าเริ่มต้นเชื่อมต่อวง LAN (`http://192.168.34.9:1234/v1/chat/completions`, โมเดล `qwen2.5-vl-3b-instruct`) ไม่ต้องใช้ API Key รองรับรูปภาพและแปลง PDF เป็นภาพอัตโนมัติ
2. **Google Gemini** (`AIza...`) — รองรับทั้งไฟล์ PDF และรูปภาพ (`gemini-2.5-flash`)
3. **OpenAI / ChatGPT** (`sk-...`) — รองรับไฟล์รูปภาพ JPG/PNG/WEBP (`gpt-4o-mini`, `gpt-4o`)
4. **Anthropic Claude** (`sk-ant-...`) — รองรับทั้งไฟล์ PDF และรูปภาพ (`claude-3-5-sonnet-latest`)
5. **Alibaba Qwen** (`sk-...`) — รองรับรูปภาพบิล (`qwen4-max`, `qwen3.8-27b`)
6. **zAI / Zhipu GLM** — รองรับรูปภาพบิล (`glm-5.3-flash`, `glm-5.3`)
7. **DeepSeek** (`sk-...`) — รองรับ OpenAI-Compatible Endpoint (`deepseek-chat`, `deepseek-v4.1-flash`)
8. **xAI Grok** (`xai-...`) — รองรับรูปภาพบิล (`grok-4.7`)
9. **OpenRouter** (`sk-or-...`) — รองรับทุกโมเดลในคีย์เดียว (`qwen/qwen4-max`, `x-ai/grok-4.7`, `z-ai/glm-5.3-flash`)
10. **Custom Endpoint** — รองรับ API มาตรฐาน OpenAI-Compatible (ใส่หรือไม่ใส่ API Key ก็ได้)

## การเชื่อมต่อ Local AI (LM Studio) บนเครื่องเพื่อน
- เปิด **LM Studio** → Developer / Local Server
- เปิดใช้งาน **Serve on Local Network** และ **Enable CORS** ที่พอร์ต `1234`
- โหลดโมเดล `qwen2.5-vl-3b-instruct` และเปิดใช้งานหน้าเว็บผ่านไฟล์ในเครื่อง (`index.html`) หรือ `http://localhost` (หลีกเลี่ยงการเปิดผ่าน `https://` เพื่อไม่ให้เบราว์เซอร์บล็อก Mixed Content)
- สำหรับ **ไฟล์ PDF หลายหน้า**: ระบบจะเรนเดอร์และย่อความกว้างภาพไม่เกิน `1000px` (`image/jpeg`, quality `0.85`, `max_tokens: 500`) ส่งอ่านทีละ 1 หน้าแบบเรียงลำดับ (Sequential) และเติมผลลัพธ์ลงตารางทันทีทีละแถวแบบเรียลไทม์ เพื่อป้องกัน RAM/VRAM 4GB เต็ม

## โครงสร้างโฟลเดอร์
```text
COPQ-Status-multi-ai/
├── index.html          # หน้าหลักของระบบ (UI 3 ช่องทางนำเข้าข้อมูล + หน้าต่างเลือกค่าย AI)
├── style.css           # สไตล์เพิ่มเติมและโทนสีมาตรฐานองค์กร (#1B3668, #AE232A, #FFFFFF)
├── app.js              # ระบบ Multi-Provider AI OCR, Excel Batch Import, Manual Entry และ Export
└── README.md           # คู่มือการใช้งาน
```
