// ==================== COPQ STATUS — INPUT DATA HUB (v3.0 - PATH 3) ====================
// Features: Multi-Provider AI OCR, Excel Batch Import, Manual Entry,
// 2-Hub Routing (Risk Management vs Quality Center), Power Automate Outlook Notify on Export,
// URL Portal Scope (?hub=rm | ?hub=qc), and e-Memo SAP Status Sync.

const HUB_STORAGE_KEY = 'copq_hub_records_v1';
const AI_CONFIG_STORAGE_KEY = 'copq_ai_config_v1';
const NOTIFY_STORAGE_KEY = 'copq_notify_settings_v1';

let copqRecords = [];
let stagedOcrBills = [];
let stagedExcelRows = [];
let ocrSelectedFiles = [];
let abortAiProcessing = false;

let activeHubFilter = 'ALL'; // 'ALL' | 'RM' | 'QC'
let lockedPortalHub = null;  // 'RM' | 'QC' when opened via ?hub=rm or ?hub=qc

const todayStr = new Date().toISOString().slice(0, 10);

// ==================== INITIALIZATION ====================
document.addEventListener('DOMContentLoaded', () => {
  if (window.pdfjsLib) {
    pdfjsLib.GlobalWorkerOptions.workerSrc =
      'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
  }

  const manDateInput = document.getElementById('manDate');
  if (manDateInput && !manDateInput.value) {
    manDateInput.value = todayStr;
  }

  loadAiSettingsToUI();
  loadRecordsFromStorage();
  initPortalScopeFromUrl();
  renderHubTable();

  if (window.lucide) {
    lucide.createIcons();
  }
});

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function loadRecordsFromStorage() {
  try {
    const raw = localStorage.getItem(HUB_STORAGE_KEY);
    copqRecords = raw ? JSON.parse(raw) : [];
    // Ensure legacy records have hubOwner & eMemoStatus
    copqRecords = copqRecords.map((r, i) => ({
      ...r,
      id: r.id || r.docNo || `CASE-${Date.now()}-${i}`,
      hubOwner: r.hubOwner || classifyBillToHub(r),
      eMemoStatus: r.eMemoStatus || 'รออนุมัติ'
    }));
  } catch (e) {
    console.error('Failed to parse stored records:', e);
    copqRecords = [];
  }
}

function persistRecords() {
  localStorage.setItem(HUB_STORAGE_KEY, JSON.stringify(copqRecords));
}

// ==================== TAB NAVIGATION ====================
function switchTab(tabName) {
  ['ocr', 'excel', 'manual'].forEach(t => {
    const panel = document.getElementById(`panel-${t}`);
    const btn = document.getElementById(`tab-${t}`);
    if (panel) panel.classList.toggle('hidden', t !== tabName);
    if (btn) {
      if (t === tabName) {
        btn.classList.add('active', 'bg-[#1B3668]', 'text-white');
        btn.classList.remove('text-slate-600', 'hover:bg-slate-50');
      } else {
        btn.classList.remove('active', 'bg-[#1B3668]', 'text-white');
        btn.classList.add('text-slate-600', 'hover:bg-slate-50');
      }
    }
  });
}

// ==================== PORTAL SCOPE & 2-HUB CLASSIFICATION (RM vs QC) ====================
function initPortalScopeFromUrl() {
  const params = new URLSearchParams(window.location.search);
  const hubParam = (params.get('hub') || '').toUpperCase();
  if (hubParam === 'RM' || hubParam === 'QC') {
    lockedPortalHub = hubParam;
    activeHubFilter = hubParam;

    const banner = document.getElementById('portalScopeBanner');
    const bannerText = document.getElementById('portalScopeText');
    if (banner && bannerText) {
      banner.classList.remove('hidden');
      bannerText.innerHTML = hubParam === 'RM'
        ? 'คุณกำลังเข้าใช้งานในสิทธิ์ <strong>1. Risk Management (RM)</strong> — แสดงและ Export เฉพาะรายการของฝ่ายบริหารความเสี่ยงเพื่อทำ e-Memo SAP'
        : 'คุณกำลังเข้าใช้งานในสิทธิ์ <strong>2. Quality Center (QC)</strong> — แสดงและ Export เฉพาะรายการของศูนย์คุณภาพเพื่อทำ e-Memo SAP';
    }

    if (hubParam === 'RM') {
      document.getElementById('tabHubAll')?.classList.add('hidden');
      document.getElementById('tabHubQC')?.classList.add('hidden');
      document.getElementById('btnExportQC')?.classList.add('hidden');
    } else {
      document.getElementById('tabHubAll')?.classList.add('hidden');
      document.getElementById('tabHubRM')?.classList.add('hidden');
      document.getElementById('btnExportRM')?.classList.add('hidden');
    }
  }
}

// คัดแยกบิลเข้า 2 Hub ตามเกณฑ์ไฟล์ 1.BPK_COPQ_(Project_Trainee).xlsx
function classifyBillToHub(bill) {
  const text = `${bill.costType || ''} ${bill.rootCause || ''} ${bill.desc || ''} ${bill.dept || ''}`.toLowerCase();
  // Quality Center (QC): COGQ, ป้องกัน, ประเมินผล, อบรม, สอบเทียบ, HA/JCI, ระบบคุณภาพ
  if (/cogq|ป้องกัน|ประเมิน|อบรม|สอบเทียบ|audit|jci|ha\b|system|มาตรฐานคุณภาพ/.test(text)) {
    return 'QC';
  }
  // Risk Management (RM): ค่ารักษาเพิ่มเติม, ชดเชยเยียวยา, อุบัติการณ์ทางคลินิก
  return 'RM';
}

function setActiveHubFilter(hub) {
  if (lockedPortalHub && hub !== lockedPortalHub) return;
  activeHubFilter = hub;
  ['ALL', 'RM', 'QC'].forEach(k => {
    const btn = document.getElementById(k === 'ALL' ? 'tabHubAll' : `tabHub${k}`);
    if (!btn) return;
    btn.className = (k === hub)
      ? 'px-3 py-1.5 text-xs font-medium rounded-lg bg-[#1B3668] text-white'
      : 'px-3 py-1.5 text-xs font-medium rounded-lg bg-white border border-slate-300 text-slate-700';
  });
  renderHubTable();
}

function changeRecordHub(recKey, newHub) {
  const idx = copqRecords.findIndex((r, i) => String(r.id || r.docNo || i) === String(recKey));
  if (idx === -1) return;
  copqRecords[idx].hubOwner = newHub;
  persistRecords();
  renderHubTable();
}

// อัปเดตสถานะ e-Memo SAP (1.สำเร็จ / 2.รออนุมัติ / 3.ยกเลิก) ให้ทุกฝ่ายและ Power BI เห็นตรงกัน
function updateEMemoStatus(recKey, newStatus) {
  const idx = copqRecords.findIndex((r, i) => String(r.id || r.docNo || i) === String(recKey));
  if (idx === -1) return;
  copqRecords[idx].eMemoStatus = newStatus;
  copqRecords[idx].updatedAt = new Date().toISOString();
  persistRecords();
  renderHubTable();
}

// ==================== OUTLOOK & POWER AUTOMATE SETTINGS ====================
function openNotifySettingsModal() {
  const saved = JSON.parse(localStorage.getItem(NOTIFY_STORAGE_KEY) || '{}');
  document.getElementById('rmNotifyEmails').value = saved.rmEmails || '';
  document.getElementById('qcNotifyEmails').value = saved.qcEmails || '';
  document.getElementById('powerAutomateWebhookUrl').value = saved.webhookUrl || '';
  document.getElementById('notifySettingsModal').classList.remove('hidden');
  if (window.lucide) lucide.createIcons();
}

function closeNotifySettingsModal() {
  document.getElementById('notifySettingsModal').classList.add('hidden');
}

function saveNotifySettings() {
  const payload = {
    rmEmails: document.getElementById('rmNotifyEmails').value.trim(),
    qcEmails: document.getElementById('qcNotifyEmails').value.trim(),
    webhookUrl: document.getElementById('powerAutomateWebhookUrl').value.trim()
  };
  localStorage.setItem(NOTIFY_STORAGE_KEY, JSON.stringify(payload));
  closeNotifySettingsModal();
  showOutlookToast('บันทึกการตั้งค่าอีเมลผู้ดูแล RM / QC และ Power Automate URL เรียบร้อยแล้ว');
}

function showOutlookToast(msg) {
  const toast = document.getElementById('outlookToast');
  const toastMsg = document.getElementById('outlookToastMsg');
  if (toast && toastMsg) {
    toastMsg.textContent = msg;
    toast.classList.remove('hidden');
    if (window.lucide) lucide.createIcons();
    setTimeout(() => toast.classList.add('hidden'), 6000);
  }
}

// Export เฉพาะ Hub ที่เลือก + ยิงแจ้งเตือนเข้า Outlook ผ่าน Power Automate
async function exportHubAndNotify(targetHub) {
  if (lockedPortalHub && targetHub !== lockedPortalHub) {
    alert('คุณไม่มีสิทธิ์ Export ข้อมูลของอีกฝ่าย');
    return;
  }

  const hubRecords = copqRecords.filter(r => (r.hubOwner || classifyBillToHub(r)) === targetHub);
  if (!hubRecords.length) {
    alert(`ยังไม่มีรายการบิลใน Hub ${targetHub === 'RM' ? 'Risk Management' : 'Quality Center'}`);
    return;
  }

  const hubFullName = targetHub === 'RM' ? 'Risk Management' : 'Quality Center';
  const exportRows = hubRecords.map((r, i) => ({
    'ลำดับ': i + 1,
    'ฝ่ายรับผิดชอบ_Hub': hubFullName,
    'เลขที่เอกสาร': r.docNo || r.id || `CASE-${i + 1}`,
    'วันที่': r.date,
    'แผนก': r.dept,
    'ผู้ขาย_คู่ค้า': r.vendor || '-',
    'ประเภทค่าใช้จ่าย': r.costType,
    'สาเหตุ_RootCause': r.rootCause,
    'รายละเอียด': r.desc,
    'ยอดสุทธิ_บาท': Number(r.total || 0),
    'สถานะ_eMemo_SAP': r.eMemoStatus || 'รออนุมัติ',
    'ผู้รับผิดชอบ': r.owner
  }));

  const ws = XLSX.utils.json_to_sheet(exportRows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, `COPQ_${targetHub}`);
  const fileName = `COPQ_${targetHub}_eMemo_${new Date().toISOString().slice(0, 10)}.xlsx`;
  XLSX.writeFile(wb, fileName);

  const notifyCfg = JSON.parse(localStorage.getItem(NOTIFY_STORAGE_KEY) || '{}');
  const recipientEmails = targetHub === 'RM' ? notifyCfg.rmEmails : notifyCfg.qcEmails;
  const baseUrl = window.location.origin + window.location.pathname;
  const portalLink = `${baseUrl}?hub=${targetHub.toLowerCase()}`;
  const totalAmount = hubRecords.reduce((sum, r) => sum + Number(r.total || 0), 0);

  if (!notifyCfg.webhookUrl || !recipientEmails) {
    alert(
      `Export ไฟล์ ${fileName} เรียบร้อยแล้ว\n` +
      `(หากต้องการส่งแจ้งเตือนเข้า Outlook อัตโนมัติ กรุณากดปุ่ม "ตั้งค่าแจ้งเตือน Outlook" ด้านบนเพื่อกรอกอีเมลผู้รับและ Power Automate URL)`
    );
    return;
  }

  const payload = {
    hubCode: targetHub,
    hubName: targetHub === 'RM' ? 'Risk Management (ฝ่ายบริหารความเสี่ยง)' : 'Quality Center (ศูนย์คุณภาพ)',
    toEmails: recipientEmails,
    totalCases: hubRecords.length,
    totalAmount: totalAmount,
    portalLink: portalLink,
    exportedFileName: fileName,
    summaryItems: hubRecords
      .slice(0, 20)
      .map(
        r =>
          `- [${r.docNo || r.id}] ${r.dept} | ${r.vendor || r.rootCause} : ${Number(
            r.total
          ).toLocaleString()} บาท (สถานะ e-Memo SAP: ${r.eMemoStatus || 'รออนุมัติ'})`
      )
      .join('\n')
  };

  try {
    const res = await fetch(notifyCfg.webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    showOutlookToast(`Export ${fileName} และส่งแจ้งเตือนไปยัง Outlook (${recipientEmails}) เรียบร้อยแล้ว`);
  } catch (err) {
    alert(`Export ไฟล์ ${fileName} สำเร็จ แต่ส่งแจ้งเตือน Power Automate ไม่สำเร็จ: ${err.message}`);
  }
}

// ==================== AI SETTINGS MODAL ====================
const PROVIDER_DEFAULTS = {
  local_qwen: {
    model: 'qwen2.5-vl-3b-instruct',
    baseUrl: 'http://192.168.34.9:1234/v1/chat/completions',
    hint: 'แนะนำ: qwen2.5-vl-3b-instruct (เชื่อม Local AI ในวง LAN ไม่ต้องใช้ API Key)'
  },
  gemini: {
    model: 'gemini-2.5-flash',
    baseUrl: 'https://generativelanguage.googleapis.com/v1beta',
    hint: 'รองรับ PDF หลายหน้าและรูปภาพโดยตรง (ใช้ Google AI Studio API Key)'
  },
  openai: {
    model: 'gpt-4o-mini',
    baseUrl: 'https://api.openai.com/v1/chat/completions',
    hint: 'รองรับรูปภาพบิลความละเอียดสูง'
  },
  anthropic: {
    model: 'claude-3-5-sonnet-latest',
    baseUrl: 'https://api.anthropic.com/v1/messages',
    hint: 'รองรับ PDF และรูปภาพ'
  },
  qwen: {
    model: 'qwen-vl-max',
    baseUrl: 'https://dashscope-intl.aliyuncs.com/compatible-mode/v1/chat/completions',
    hint: 'Alibaba Cloud DashScope Vision Model'
  },
  zai: {
    model: 'glm-4v-plus',
    baseUrl: 'https://open.bigmodel.cn/api/paas/v4/chat/completions',
    hint: 'Zhipu AI GLM Vision'
  },
  deepseek: {
    model: 'deepseek-chat',
    baseUrl: 'https://api.deepseek.com/v1/chat/completions',
    hint: 'DeepSeek OpenAI-Compatible Endpoint'
  },
  xai: {
    model: 'grok-2-vision-1212',
    baseUrl: 'https://api.x.ai/v1/chat/completions',
    hint: 'xAI Grok Vision'
  },
  openrouter: {
    model: 'google/gemini-2.5-flash',
    baseUrl: 'https://openrouter.ai/api/v1/chat/completions',
    hint: 'รวมทุกโมเดลในคีย์เดียวผ่าน OpenRouter'
  },
  custom: {
    model: 'qwen2.5-vl-3b-instruct',
    baseUrl: 'http://localhost:11434/v1/chat/completions',
    hint: 'กำหนด Endpoint เอง (เช่น Ollama หรือ LM Studio)'
  }
};

function getAiConfig() {
  const saved = JSON.parse(localStorage.getItem(AI_CONFIG_STORAGE_KEY) || '{}');
  return {
    provider: saved.provider || 'local_qwen',
    model: saved.model || PROVIDER_DEFAULTS.local_qwen.model,
    baseUrl: saved.baseUrl || PROVIDER_DEFAULTS.local_qwen.baseUrl,
    apiKey: saved.apiKey || ''
  };
}

function loadAiSettingsToUI() {
  const cfg = getAiConfig();
  const sel = document.getElementById('aiProviderSelect');
  if (sel) sel.value = cfg.provider;
  if (document.getElementById('aiModelInput')) document.getElementById('aiModelInput').value = cfg.model;
  if (document.getElementById('aiBaseUrlInput')) document.getElementById('aiBaseUrlInput').value = cfg.baseUrl;
  if (document.getElementById('aiApiKeyInput')) document.getElementById('aiApiKeyInput').value = cfg.apiKey;
  updateApiBadge(cfg);
}

function updateApiBadge(cfg) {
  const badge = document.getElementById('apiStatusBadge');
  if (!badge) return;
  if (cfg.provider === 'local_qwen' || cfg.provider === 'custom') {
    const shortHost = cfg.baseUrl.replace(/^https?:\/\//, '').split('/')[0];
    badge.innerHTML = `<span class="w-2 h-2 rounded-full bg-emerald-400 mr-1.5"></span> Local AI (${escapeHtml(shortHost)})`;
  } else {
    badge.innerHTML = `<span class="w-2 h-2 rounded-full bg-sky-400 mr-1.5"></span> ${escapeHtml(cfg.provider.toUpperCase())} (${escapeHtml(cfg.model)})`;
  }
}

function openApiModal() {
  loadAiSettingsToUI();
  document.getElementById('apiModal')?.classList.remove('hidden');
  if (window.lucide) lucide.createIcons();
}

function closeApiModal() {
  document.getElementById('apiModal')?.classList.add('hidden');
}

function onProviderChange() {
  const provider = document.getElementById('aiProviderSelect').value;
  const preset = PROVIDER_DEFAULTS[provider] || PROVIDER_DEFAULTS.local_qwen;
  document.getElementById('aiModelInput').value = preset.model;
  document.getElementById('aiBaseUrlInput').value = preset.baseUrl;
  const hintEl = document.getElementById('aiProviderHint');
  if (hintEl) hintEl.textContent = preset.hint;
}

function autoDetectProviderFromKey(key) {
  const tag = document.getElementById('detectedProviderTag');
  if (!tag) return;
  if (key.startsWith('AIza')) tag.textContent = 'ตรวจพบ Google Gemini Key';
  else if (key.startsWith('sk-or-')) tag.textContent = 'ตรวจพบ OpenRouter Key';
  else if (key.startsWith('sk-ant-')) tag.textContent = 'ตรวจพบ Anthropic Key';
  else if (key.startsWith('sk-')) tag.textContent = 'ตรวจพบ OpenAI / DeepSeek Key';
  else tag.textContent = '';
}

function saveApiKey() {
  const cfg = {
    provider: document.getElementById('aiProviderSelect').value,
    model: document.getElementById('aiModelInput').value.trim(),
    baseUrl: document.getElementById('aiBaseUrlInput').value.trim(),
    apiKey: document.getElementById('aiApiKeyInput').value.trim()
  };
  localStorage.setItem(AI_CONFIG_STORAGE_KEY, JSON.stringify(cfg));
  updateApiBadge(cfg);
  closeApiModal();
}

function clearApiSettings() {
  localStorage.removeItem(AI_CONFIG_STORAGE_KEY);
  loadAiSettingsToUI();
}

async function testAiConnection() {
  const resBox = document.getElementById('connectionTestResult');
  const baseUrl = document.getElementById('aiBaseUrlInput').value.trim();
  if (!resBox) return;
  resBox.classList.remove('hidden');
  resBox.className = 'text-xs rounded-lg p-2.5 border bg-slate-50 border-slate-300 text-slate-700';
  resBox.textContent = 'กำลังทดสอบการเชื่อมต่อ...';

  try {
    const modelsUrl = baseUrl.replace(/\/chat\/completions$/, '/models');
    const resp = await fetch(modelsUrl, { method: 'GET' });
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    resBox.className = 'text-xs rounded-lg p-2.5 border bg-emerald-50 border-emerald-300 text-emerald-800';
    resBox.textContent = '✓ เชื่อมต่อ AI Server สำเร็จ พร้อมใช้งาน!';
  } catch (err) {
    resBox.className = 'text-xs rounded-lg p-2.5 border bg-red-50 border-red-300 text-[#AE232A]';
    resBox.textContent = `✕ เชื่อมต่อไม่สำเร็จ: ${err.message} (ตรวจสอบเครือข่ายหรือ CORS)`;
  }
}

// ==================== PANEL 1: AI BILL OCR & STAGING ====================
function handleOcrFile(event) {
  const files = Array.from(event.target.files || []);
  if (!files.length) return;

  ocrSelectedFiles = [];
  const listBox = document.getElementById('ocrFileListBox');
  const previewBox = document.getElementById('ocrPreviewBox');
  listBox.innerHTML = '';
  listBox.classList.remove('hidden');

  files.forEach((file, idx) => {
    const reader = new FileReader();
    reader.onload = () => {
      const base64 = reader.result.split(',')[1];
      ocrSelectedFiles.push({
        name: file.name,
        mimeType: file.type || (file.name.endsWith('.pdf') ? 'application/pdf' : 'image/png'),
        dataUrl: reader.result,
        base64
      });

      const itemDiv = document.createElement('div');
      itemDiv.className = 'flex items-center justify-between text-xs bg-white px-2.5 py-1.5 rounded border border-slate-200';
      itemDiv.innerHTML = `<span class="truncate font-medium text-slate-700">${idx + 1}. ${escapeHtml(file.name)}</span><span class="text-slate-400 shrink-0">${(file.size / 1024).toFixed(0)} KB</span>`;
      listBox.appendChild(itemDiv);

      if (idx === 0) {
        if (file.type.startsWith('image/')) {
          previewBox.innerHTML = `<img src="${reader.result}" class="max-h-[230px] object-contain" alt="Preview" />`;
        } else {
          previewBox.innerHTML = `<div class="text-center p-4"><p class="text-xs font-semibold text-[#1B3668]">ไฟล์ PDF: ${escapeHtml(file.name)}</p><p class="text-[11px] text-slate-500 mt-1">พร้อมส่งวิเคราะห์และแยกบิลด้วย AI</p></div>`;
        }
      }

      document.getElementById('btnRunAi').disabled = false;
    };
    reader.readAsDataURL(file);
  });
}

function loadSampleMultiBills() {
  const sampleBills = [
    {
      docNo: 'INV-RM-2026-001',
      date: todayStr,
      vendor: 'บริษัท เมดิคอล ซัพพลาย จำกัด',
      dept: 'OR - ห้องผ่าตัด',
      costType: 'COPQ - Internal Failure',
      rootCause: 'Rework / ทำซ้ำ',
      desc: 'ค่ารักษาพยาบาลเพิ่มเติมและเวชภัณฑ์ผ่าตัดซ้ำกรณีภาวะแทรกซ้อนหลังผ่าตัด',
      total: 18500,
      owner: 'หัวหน้ากลุ่มงานศัลยกรรม',
      hubOwner: 'RM'
    },
    {
      docNo: 'INV-QC-2026-002',
      date: todayStr,
      vendor: 'สถาบันรับรองคุณภาพสถานพยาบาล (HA)',
      dept: 'Quality Center - ศูนย์คุณภาพ',
      costType: 'COGQ - Appraisal',
      rootCause: 'Quality Audit / การตรวจสอบคุณภาพ',
      desc: 'ค่าธรรมเนียมตรวจประเมินและอบรมมาตรฐานคุณภาพ HA / JCI ประจำปี',
      total: 12000,
      owner: 'ผู้จัดการศูนย์คุณภาพ (QC)',
      hubOwner: 'QC'
    },
    {
      docNo: 'INV-RM-2026-003',
      date: todayStr,
      vendor: 'ฝ่ายบริหารความเสี่ยงและลูกค้าสัมพันธ์',
      dept: 'ER - ฉุกเฉิน',
      costType: 'COPQ - External Failure',
      rootCause: 'Process Delay / ความล่าช้าในกระบวนการ',
      desc: 'ค่าชดเชยเยียวยาผู้ป่วยกรณีวินิจฉัยล่าช้าที่ห้องฉุกเฉิน',
      total: 9500,
      owner: 'หัวหน้าฝ่าย Risk Management',
      hubOwner: 'RM'
    }
  ];

  stagedOcrBills = stagedOcrBills.concat(sampleBills);
  renderOcrStagingTable();
  document.getElementById('ocrExtractStatus').innerHTML =
    '<span class="text-emerald-700 font-medium">✓ โหลดตัวอย่าง 3 บิล (แยก RM 2 บิล / QC 1 บิล) สำเร็จ</span>';
}

function stopBillProcessing() {
  abortAiProcessing = true;
}

async function processBillWithAI() {
  if (!ocrSelectedFiles.length) return;
  const cfg = getAiConfig();
  const statusEl = document.getElementById('ocrExtractStatus');
  const btnRun = document.getElementById('btnRunAi');
  const btnStop = document.getElementById('btnStopAi');

  abortAiProcessing = false;
  btnRun.disabled = true;
  btnStop?.classList.remove('hidden');
  statusEl.innerHTML = '<span class="text-[#1B3668] animate-pulse">กำลังให้ AI อ่านบิลและคัดแยกเข้า 2 Hub (RM / QC)...</span>';

  const defaultDept = document.getElementById('ocrDefaultDept').value;
  const defaultCostType = document.getElementById('ocrDefaultCostType').value;
  const defaultRootCause = document.getElementById('ocrDefaultRootCause').value;
  const defaultOwner = document.getElementById('ocrDefaultOwner').value.trim() || 'หัวหน้าหน่วยงานที่เกี่ยวข้อง';

  const systemPrompt = `คุณเป็นผู้เชี่ยวชาญด้านบัญชีและคุณภาพโรงพยาบาล (BDMS) จงสกัดรายการบิล/ใบเสร็จจากเอกสารที่แนบมาเป็น JSON Array เท่านั้น
แต่ละออบเจกต์ใน Array ต้องมีคีย์:
- "docNo": เลขที่บิล/ใบกำกับภาษี
- "date": วันที่รูปแบบ YYYY-MM-DD (แปลง พ.ศ. เป็น ค.ศ.)
- "vendor": ชื่อผู้ขาย/บริษัท
- "dept": แผนกที่เกี่ยวข้อง (เลือกจาก: OPD - ผู้ป่วยนอก, IPD - ผู้ป่วยใน, ER - ฉุกเฉิน, LAB - ห้องปฏิบัติการ, Pharmacy - เภสัชกรรม, OR - ห้องผ่าตัด, Quality Center - ศูนย์คุณภาพ)
- "costType": ประเภทต้นทุน (เลือกจาก: COPQ - Internal Failure, COPQ - External Failure, COGQ - Prevention, COGQ - Appraisal)
- "rootCause": หมวดสาเหตุ
- "desc": รายละเอียดรายการย่อ
- "total": ยอดเงินสุทธิเป็นตัวเลข (number)
- "hubOwner": ระบุ "QC" หากเป็นค่าใช้จ่ายด้านคุณภาพเชิงป้องกัน/ประเมินผล/อบรม/HA/JCI/สอบเทียบ หรือระบุ "RM" หากเป็นค่ารักษาเพิ่มเติม/ชดเชยเยียวยา/ความเสี่ยงทางคลินิก`;

  try {
    for (const fileObj of ocrSelectedFiles) {
      if (abortAiProcessing) break;

      const imagesToProcess = [];
      if (fileObj.mimeType === 'application/pdf' && window.pdfjsLib) {
        const binary = atob(fileObj.base64);
        const bytes = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
        const pdfDoc = await pdfjsLib.getDocument({ data: bytes }).promise;

        for (let p = 1; p <= pdfDoc.numPages; p++) {
          if (abortAiProcessing) break;
          statusEl.innerHTML = `<span class="text-[#1B3668]">กำลังอ่านไฟล์ ${escapeHtml(fileObj.name)} หน้า ${p}/${pdfDoc.numPages}...</span>`;
          const page = await pdfDoc.getPage(p);
          const viewport = page.getViewport({ scale: 1.5 });
          const canvas = document.createElement('canvas');
          canvas.width = viewport.width;
          canvas.height = viewport.height;
          await page.render({ canvasContext: canvas.getContext('2d'), viewport }).promise;
          imagesToProcess.push({
            dataUrl: canvas.toDataURL('image/jpeg', 0.85),
            label: `${fileObj.name}-P${p}`
          });
        }
      } else {
        imagesToProcess.push({ dataUrl: fileObj.dataUrl, label: fileObj.name });
      }

      for (const imgItem of imagesToProcess) {
        if (abortAiProcessing) break;
        const headers = { 'Content-Type': 'application/json' };
        if (cfg.apiKey) headers['Authorization'] = `Bearer ${cfg.apiKey}`;

        const response = await fetch(cfg.baseUrl, {
          method: 'POST',
          headers,
          body: JSON.stringify({
            model: cfg.model,
            temperature: 0.1,
            messages: [
              { role: 'system', content: systemPrompt },
              {
                role: 'user',
                content: [
                  { type: 'text', text: 'สกัดข้อมูลบิลทั้งหมดในภาพนี้เป็น JSON Array' },
                  { type: 'image_url', image_url: { url: imgItem.dataUrl } }
                ]
              }
            ]
          })
        });

        if (!response.ok) throw new Error(`AI API Error HTTP ${response.status}`);
        const data = await response.json();
        const rawText = data.choices?.[0]?.message?.content || '[]';
        const jsonMatch = rawText.match(/\[[\s\S]*\]/);
        const parsedList = jsonMatch ? JSON.parse(jsonMatch[0]) : [];

        parsedList.forEach((b, i) => {
          const billObj = {
            docNo: b.docNo || `${imgItem.label}-${i + 1}`,
            date: b.date || todayStr,
            vendor: b.vendor || 'ไม่ระบุผู้ขาย',
            dept: b.dept || defaultDept,
            costType: b.costType || defaultCostType,
            rootCause: b.rootCause || defaultRootCause,
            desc: b.desc || 'รายการจากบิล OCR',
            total: Number(b.total) || 0,
            owner: defaultOwner
          };
          billObj.hubOwner = (b.hubOwner === 'RM' || b.hubOwner === 'QC') ? b.hubOwner : classifyBillToHub(billObj);
          stagedOcrBills.push(billObj);
        });

        renderOcrStagingTable();
      }
    }

    statusEl.innerHTML = `<span class="text-emerald-700 font-medium">✓ สกัดและคัดแยกเข้า 2 Hub สำเร็จ (${stagedOcrBills.length} บิล) — ตรวจสอบก่อนกดบันทึก</span>`;
  } catch (err) {
    console.error(err);
    statusEl.innerHTML = `<span class="text-[#AE232A]">เกิดข้อผิดพลาดในการเรียก AI: ${escapeHtml(err.message)}</span>`;
  } finally {
    btnRun.disabled = false;
    btnStop?.classList.add('hidden');
  }
}

function renderOcrStagingTable() {
  const section = document.getElementById('ocrStagingSection');
  const tbody = document.getElementById('ocrStagingTableBody');
  if (!section || !tbody) return;

  if (!stagedOcrBills.length) {
    section.classList.add('hidden');
    return;
  }

  section.classList.remove('hidden');
  document.getElementById('ocrExtractedCount').textContent = stagedOcrBills.length;

  const totalSum = stagedOcrBills.reduce((s, b) => s + Number(b.total || 0), 0);
  document.getElementById('ocrBatchTotalAmount').textContent = `฿${totalSum.toLocaleString('th-TH', { minimumFractionDigits: 2 })}`;

  const rmCount = stagedOcrBills.filter(b => (b.hubOwner || classifyBillToHub(b)) === 'RM').length;
  const qcCount = stagedOcrBills.length - rmCount;
  document.getElementById('ocrDeptBreakdown').textContent = `Risk Management: ${rmCount} บิล | Quality Center: ${qcCount} บิล`;

  tbody.innerHTML = stagedOcrBills
    .map((b, i) => {
      const hub = b.hubOwner || classifyBillToHub(b);
      return `
      <tr class="hover:bg-slate-50">
        <td class="px-2.5 py-2 text-center text-slate-500">${i + 1}</td>
        <td class="px-2.5 py-2"><input type="text" value="${escapeHtml(b.docNo)}" onchange="stagedOcrBills[${i}].docNo=this.value" class="w-full border border-slate-200 rounded px-2 py-1" /></td>
        <td class="px-2.5 py-2"><input type="date" value="${escapeHtml(b.date)}" onchange="stagedOcrBills[${i}].date=this.value" class="w-full border border-slate-200 rounded px-2 py-1" /></td>
        <td class="px-2.5 py-2"><input type="text" value="${escapeHtml(b.vendor)}" onchange="stagedOcrBills[${i}].vendor=this.value" class="w-full border border-slate-200 rounded px-2 py-1" /></td>
        <td class="px-2.5 py-2">
          <select onchange="stagedOcrBills[${i}].hubOwner=this.value; renderOcrStagingTable();" class="w-full border border-slate-300 rounded px-1.5 py-1 font-semibold mb-1 ${hub === 'RM' ? 'text-[#AE232A] bg-red-50' : 'text-emerald-800 bg-emerald-50'}">
            <option value="RM" ${hub === 'RM' ? 'selected' : ''}>1. Risk Management (RM)</option>
            <option value="QC" ${hub === 'QC' ? 'selected' : ''}>2. Quality Center (QC)</option>
          </select>
          <input type="text" value="${escapeHtml(b.dept)}" onchange="stagedOcrBills[${i}].dept=this.value" class="w-full border border-slate-200 rounded px-2 py-1 text-[11px]" />
        </td>
        <td class="px-2.5 py-2"><input type="text" value="${escapeHtml(b.costType)}" onchange="stagedOcrBills[${i}].costType=this.value" class="w-full border border-slate-200 rounded px-2 py-1" /></td>
        <td class="px-2.5 py-2"><input type="text" value="${escapeHtml(b.rootCause)}" onchange="stagedOcrBills[${i}].rootCause=this.value" class="w-full border border-slate-200 rounded px-2 py-1" /></td>
        <td class="px-2.5 py-2"><input type="text" value="${escapeHtml(b.desc)}" onchange="stagedOcrBills[${i}].desc=this.value" class="w-full border border-slate-200 rounded px-2 py-1" /></td>
        <td class="px-2.5 py-2 text-right"><input type="number" step="0.01" value="${Number(b.total || 0)}" onchange="stagedOcrBills[${i}].total=parseFloat(this.value)||0; renderOcrStagingTable();" class="w-24 text-right border border-slate-200 rounded px-2 py-1 font-semibold" /></td>
        <td class="px-2.5 py-2"><input type="text" value="${escapeHtml(b.owner)}" onchange="stagedOcrBills[${i}].owner=this.value" class="w-full border border-slate-200 rounded px-2 py-1" /></td>
        <td class="px-2.5 py-2 text-center"><button type="button" onclick="stagedOcrBills.splice(${i},1); renderOcrStagingTable();" class="text-slate-400 hover:text-[#AE232A]">✕</button></td>
      </tr>`;
    })
    .join('');
}

function addEmptyOcrRow() {
  stagedOcrBills.push({
    docNo: `BILL-${stagedOcrBills.length + 1}`,
    date: todayStr,
    vendor: '',
    dept: document.getElementById('ocrDefaultDept').value,
    costType: document.getElementById('ocrDefaultCostType').value,
    rootCause: document.getElementById('ocrDefaultRootCause').value,
    desc: '',
    total: 0,
    owner: document.getElementById('ocrDefaultOwner').value,
    hubOwner: 'RM'
  });
  renderOcrStagingTable();
}

function clearOcrStaging() {
  stagedOcrBills = [];
  renderOcrStagingTable();
}

// บันทึกบิลทั้งหมดลง 2 Hub (ยังไม่ส่งแจ้งเตือนตอนบันทึก — ไปแจ้งเตือนตอนกด Export แยกฝ่าย)
function saveAllOcrRecords() {
  if (!stagedOcrBills.length) return;

  const newEntries = stagedOcrBills.map((b, i) => ({
    id: `CASE-${Date.now()}-${i}`,
    docNo: b.docNo,
    date: b.date,
    source: 'AI Bill OCR',
    vendor: b.vendor,
    dept: b.dept,
    costType: b.costType,
    rootCause: b.rootCause,
    desc: b.desc,
    total: Number(b.total || 0),
    owner: b.owner,
    hubOwner: b.hubOwner || classifyBillToHub(b),
    eMemoStatus: 'รออนุมัติ',
    createdAt: new Date().toISOString()
  }));

  copqRecords = newEntries.concat(copqRecords);
  persistRecords();
  stagedOcrBills = [];
  renderOcrStagingTable();
  renderHubTable();

  const rmAdded = newEntries.filter(x => x.hubOwner === 'RM').length;
  const qcAdded = newEntries.length - rmAdded;
  alert(
    `บันทึกข้อมูล ${newEntries.length} บิลลง Central Hub เรียบร้อยแล้ว!\n` +
    `- Risk Management (RM): ${rmAdded} รายการ\n` +
    `- Quality Center (QC): ${qcAdded} รายการ\n\n` +
    `สามารถเลือกกดปุ่ม Export Hub RM หรือ Export Hub QC ด้านล่างเพื่อส่งแจ้งเตือนเข้า Outlook ได้เลยครับ`
  );
}

// ==================== PANEL 2: EXCEL / CSV BATCH IMPORT ====================
function downloadExcelTemplate() {
  const sample = [
    {
      'วันที่': todayStr,
      'หน่วยงาน': 'OR - ห้องผ่าตัด',
      'ประเภทต้นทุน': 'COPQ - Internal Failure',
      'สาเหตุ': 'Rework / ทำซ้ำ',
      'รายละเอียด': 'ค่าเวชภัณฑ์เพิ่มเติมจากการผ่าตัดซ้ำ',
      'จำนวนเงิน': 15000,
      'ผู้รับผิดชอบ': 'หัวหน้าห้องผ่าตัด',
      'ฝ่าย_Hub': 'RM'
    },
    {
      'วันที่': todayStr,
      'หน่วยงาน': 'Quality Center - ศูนย์คุณภาพ',
      'ประเภทต้นทุน': 'COGQ - Prevention',
      'สาเหตุ': 'Quality Audit / การตรวจสอบคุณภาพ',
      'รายละเอียด': 'อบรมเชิงปฏิบัติการมาตรฐาน HA / JCI',
      'จำนวนเงิน': 8500,
      'ผู้รับผิดชอบ': 'หัวหน้าศูนย์คุณภาพ',
      'ฝ่าย_Hub': 'QC'
    }
  ];
  const ws = XLSX.utils.json_to_sheet(sample);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'COPQ_Template');
  XLSX.writeFile(wb, 'COPQ_Input_Template.xlsx');
}

function handleExcelUpload(event) {
  const file = event.target.files?.[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = e => {
    const wb = XLSX.read(e.target.result, { type: 'array' });
    const ws = wb.Sheets[wb.SheetNames[0]];
    const rows = XLSX.utils.sheet_to_json(ws);

    stagedExcelRows = rows.map((row, idx) => {
      const obj = {
        docNo: row['เลขที่เอกสาร'] || row['Case ID'] || `XLS-${idx + 1}`,
        date: row['วันที่'] || todayStr,
        dept: row['หน่วยงาน'] || row['Department'] || 'Quality Center - ศูนย์คุณภาพ',
        costType: row['ประเภทต้นทุน'] || row['Cost Type'] || 'COPQ - Internal Failure',
        rootCause: row['สาเหตุ'] || row['Root Cause'] || 'Rework / ทำซ้ำ',
        desc: row['รายละเอียด'] || row['Description'] || '-',
        total: Number(row['จำนวนเงิน'] || row['Amount'] || 0),
        owner: row['ผู้รับผิดชอบ'] || row['Owner'] || 'หัวหน้าหน่วยงาน'
      };
      const rawHub = String(row['ฝ่าย_Hub'] || row['Hub'] || '').toUpperCase();
      obj.hubOwner = (rawHub === 'RM' || rawHub === 'QC') ? rawHub : classifyBillToHub(obj);
      return obj;
    });

    const area = document.getElementById('excelStagingArea');
    const tbody = document.getElementById('excelStagingBody');
    area.classList.remove('hidden');
    document.getElementById('excelRowCount').textContent = stagedExcelRows.length;
    document.getElementById('excelHighRiskCount').textContent = stagedExcelRows.filter(r => r.total > 10000).length;

    tbody.innerHTML = stagedExcelRows
      .map(
        r => `
        <tr class="${r.total > 10000 ? 'bg-red-50/50' : ''}">
          <td class="px-3 py-2">${escapeHtml(r.date)}</td>
          <td class="px-3 py-2">${escapeHtml(r.dept)}</td>
          <td class="px-3 py-2">${escapeHtml(r.costType)}</td>
          <td class="px-3 py-2">${escapeHtml(r.rootCause)}</td>
          <td class="px-3 py-2">${escapeHtml(r.desc)}</td>
          <td class="px-3 py-2 text-right font-semibold">฿${r.total.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</td>
          <td class="px-3 py-2">${escapeHtml(r.owner)}</td>
          <td class="px-3 py-2 text-center font-semibold ${r.hubOwner === 'RM' ? 'text-[#AE232A]' : 'text-emerald-700'}">${r.hubOwner}</td>
        </tr>`
      )
      .join('');
  };
  reader.readAsArrayBuffer(file);
}

function commitExcelBatch() {
  if (!stagedExcelRows.length) return;
  const entries = stagedExcelRows.map((r, i) => ({
    id: `XLS-${Date.now()}-${i}`,
    docNo: r.docNo,
    date: r.date,
    source: 'Excel Batch',
    dept: r.dept,
    costType: r.costType,
    rootCause: r.rootCause,
    desc: r.desc,
    total: r.total,
    owner: r.owner,
    hubOwner: r.hubOwner,
    eMemoStatus: 'รออนุมัติ',
    createdAt: new Date().toISOString()
  }));

  copqRecords = entries.concat(copqRecords);
  persistRecords();
  stagedExcelRows = [];
  document.getElementById('excelStagingArea').classList.add('hidden');
  renderHubTable();
  alert(`นำเข้าข้อมูล ${entries.length} รายการลง 2 Hub เรียบร้อยแล้ว`);
}

// ==================== PANEL 3: MANUAL CASE ENTRY ====================
function calcManualTotal() {
  const mat = parseFloat(document.getElementById('manMaterialCost').value) || 0;
  const hrs = parseFloat(document.getElementById('manReworkHours').value) || 0;
  const rate = parseFloat(document.getElementById('manHourlyRate').value) || 0;
  document.getElementById('manTotalCost').value = (mat + hrs * rate).toFixed(2);
}

function saveManualRecord(event) {
  event.preventDefault();
  const entry = {
    id: `MAN-${Date.now()}`,
    docNo: `MAN-${new Date().toISOString().slice(2, 10).replace(/-/g, '')}-${copqRecords.length + 1}`,
    date: document.getElementById('manDate').value,
    source: 'Manual Entry',
    dept: document.getElementById('manDept').value,
    costType: document.getElementById('manCostType').value,
    rootCause: document.getElementById('manRootCause').value,
    desc: document.getElementById('manDesc').value.trim(),
    total: parseFloat(document.getElementById('manTotalCost').value) || 0,
    owner: document.getElementById('manOwner').value.trim(),
    eMemoStatus: 'รออนุมัติ',
    createdAt: new Date().toISOString()
  };
  entry.hubOwner = classifyBillToHub(entry);

  copqRecords.unshift(entry);
  persistRecords();
  renderHubTable();
  document.getElementById('manualForm').reset();
  document.getElementById('manDate').value = todayStr;
  alert(`บันทึกรายการเข้า Hub ${entry.hubOwner === 'RM' ? 'Risk Management' : 'Quality Center'} เรียบร้อยแล้ว`);
}

// ==================== CENTRAL DATA HUB TABLE & GENERAL EXPORT ====================
function renderHubTable() {
  const tbody = document.getElementById('hubTableBody');
  if (!tbody) return;

  const targetFilter = lockedPortalHub || activeHubFilter;
  const filteredRecords = copqRecords.filter(r => {
    const hub = r.hubOwner || classifyBillToHub(r);
    return targetFilter === 'ALL' ? true : hub === targetFilter;
  });

  let totalCases = filteredRecords.length;
  let copqSum = 0;
  let cogqSum = 0;
  let alertCases = 0;

  filteredRecords.forEach(r => {
    const amt = Number(r.total || 0);
    if ((r.costType || '').toUpperCase().includes('COGQ')) {
      cogqSum += amt;
    } else {
      copqSum += amt;
    }
    if (amt > 10000) alertCases++;
  });

  if (document.getElementById('kpiTotalCases')) document.getElementById('kpiTotalCases').textContent = totalCases;
  if (document.getElementById('kpiCopqAmount'))
    document.getElementById('kpiCopqAmount').textContent = `฿${copqSum.toLocaleString('th-TH', { minimumFractionDigits: 2 })}`;
  if (document.getElementById('kpiCogqAmount'))
    document.getElementById('kpiCogqAmount').textContent = `฿${cogqSum.toLocaleString('th-TH', { minimumFractionDigits: 2 })}`;
  if (document.getElementById('kpiAlertCases')) document.getElementById('kpiAlertCases').textContent = alertCases;

  if (!filteredRecords.length) {
    tbody.innerHTML = `
      <tr>
        <td colspan="9" class="px-4 py-8 text-center text-slate-400">
          ยังไม่มีรายการข้อมูลในส่วนนี้
        </td>
      </tr>`;
    return;
  }

  tbody.innerHTML = filteredRecords
    .map((r, idx) => {
      const hub = r.hubOwner || classifyBillToHub(r);
      const status = r.eMemoStatus || 'รออนุมัติ';
      const statusColor =
        status === 'สำเร็จ'
          ? 'bg-emerald-50 text-emerald-700 border-emerald-300'
          : status === 'ยกเลิก'
            ? 'bg-slate-100 text-slate-500 border-slate-300'
            : 'bg-amber-50 text-amber-700 border-amber-300';

      const recKey = r.id || r.docNo || idx;

      return `
      <tr class="hover:bg-slate-50 transition">
        <td class="px-3 py-2.5 font-mono font-medium text-[#1B3668]">${escapeHtml(r.docNo || r.id || `CASE-${idx + 1}`)}</td>
        <td class="px-3 py-2.5 text-slate-600">${escapeHtml(r.date || '-')}</td>
        <td class="px-3 py-2.5">
          <select onchange="changeRecordHub('${escapeHtml(recKey)}', this.value)"
            ${lockedPortalHub ? 'disabled' : ''}
            class="text-[11px] font-semibold border border-slate-200 rounded px-1.5 py-1 ${hub === 'RM' ? 'text-[#AE232A] bg-red-50/70' : 'text-emerald-800 bg-emerald-50/70'}">
            <option value="RM" ${hub === 'RM' ? 'selected' : ''}>1. Risk Management</option>
            <option value="QC" ${hub === 'QC' ? 'selected' : ''}>2. Quality Center</option>
          </select>
        </td>
        <td class="px-3 py-2.5 font-medium text-slate-700">${escapeHtml(r.dept || '-')}</td>
        <td class="px-3 py-2.5 text-slate-600">${escapeHtml(r.costType || '-')}</td>
        <td class="px-3 py-2.5 text-slate-600 max-w-xs truncate" title="${escapeHtml(r.desc || '')}">
          <div class="font-medium text-slate-800">${escapeHtml(r.vendor || r.rootCause || '-')}</div>
          <div class="text-[11px] text-slate-500 truncate">${escapeHtml(r.desc || '')}</div>
        </td>
        <td class="px-3 py-2.5 text-right font-semibold text-slate-800">฿${Number(r.total || 0).toLocaleString('th-TH', { minimumFractionDigits: 2 })}</td>
        <td class="px-3 py-2.5 text-slate-600">${escapeHtml(r.owner || '-')}</td>
        <td class="px-3 py-2.5 text-center">
          <select onchange="updateEMemoStatus('${escapeHtml(recKey)}', this.value)"
            class="text-xs font-semibold rounded-lg border px-2 py-1 focus:outline-none ${statusColor}">
            <option value="สำเร็จ" ${status === 'สำเร็จ' ? 'selected' : ''}>1. สำเร็จ</option>
            <option value="รออนุมัติ" ${status === 'รออนุมัติ' ? 'selected' : ''}>2. รออนุมัติ</option>
            <option value="ยกเลิก" ${status === 'ยกเลิก' ? 'selected' : ''}>3. ยกเลิก</option>
          </select>
        </td>
      </tr>`;
    })
    .join('');
}

function getScopedRecordsForExport() {
  const targetFilter = lockedPortalHub || activeHubFilter;
  return copqRecords.filter(r => {
    const hub = r.hubOwner || classifyBillToHub(r);
    return targetFilter === 'ALL' ? true : hub === targetFilter;
  });
}

function buildExportDataRows(records) {
  return records.map((r, i) => {
    const hub = r.hubOwner || classifyBillToHub(r);
    return {
      'ลำดับ': i + 1,
      'Case_ID': r.docNo || r.id || `CASE-${i + 1}`,
      'ฝ่ายรับผิดชอบ_Hub': hub === 'RM' ? 'Risk Management' : 'Quality Center',
      'วันที่': r.date,
      'หน่วยงาน': r.dept,
      'ผู้ขาย_คู่ค้า': r.vendor || '-',
      'ประเภทต้นทุน': r.costType,
      'สาเหตุ_RootCause': r.rootCause,
      'รายละเอียด': r.desc,
      'ยอดเงิน_บาท': Number(r.total || 0),
      'ผู้รับผิดชอบ': r.owner,
      'สถานะ_eMemo_SAP': r.eMemoStatus || 'รออนุมัติ'
    };
  });
}

function exportToExcel() {
  const rows = buildExportDataRows(getScopedRecordsForExport());
  if (!rows.length) return alert('ไม่มีข้อมูลสำหรับ Export');
  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'COPQ_Hub_Data');
  XLSX.writeFile(wb, `COPQ_Data_Hub_${todayStr}.xlsx`);
}

function exportToCSV() {
  const rows = buildExportDataRows(getScopedRecordsForExport());
  if (!rows.length) return alert('ไม่มีข้อมูลสำหรับ Export');
  const ws = XLSX.utils.json_to_sheet(rows);
  const csv = XLSX.utils.sheet_to_csv(ws);
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `COPQ_PowerBI_${todayStr}.csv`;
  link.click();
}

function clearAllRecords() {
  if (!confirm('ยืนยันการล้างข้อมูลทั้งหมดใน Central Hub?')) return;
  copqRecords = [];
  persistRecords();
  renderHubTable();
}
