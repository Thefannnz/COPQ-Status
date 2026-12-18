// ==================== COPQ STATUS — INPUT DATA HUB (v4.2 Separate Notify/Export & Granular Delete) ====================
const APP_BRANCH_PATH = 'v.4.1.13';
const APP_VERSION_LABEL = 'v.4.1.13 • Case & Cost Relational + Hub Edit';

if (typeof lucide !== 'undefined') {
  lucide.createIcons();
}

if (typeof pdfjsLib !== 'undefined') {
  pdfjsLib.GlobalWorkerOptions.workerSrc =
    'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
}

const versionBadgeEl = document.getElementById('appVersionBadge');
if (versionBadgeEl) {
  versionBadgeEl.textContent = `Branch: ${APP_BRANCH_PATH} • Case & Cost Relational`;
}

// Storage Keys
const CASE_STORAGE_KEY = 'copq_v4_case_logs';
const COST_STORAGE_KEY = 'copq_v4_cost_details';
const CASE_SEQ_STORAGE_KEY = 'copq_v4_last_case_seq';
const CUSTOM_CAT_STORAGE_KEY = 'copq_v4_cost_categories';
const API_CONFIG_STORAGE = 'copq_ai_provider_config_v1';
const NOTIFY_STORAGE_KEY = 'copq_notify_settings_v1';
const DEFAULT_APPS_SCRIPT_WEBHOOK_URL =
  'https://script.google.com/macros/s/AKfycbyfwCCL2eZhncy74ZUvHySyI4qe4fqi4xeJU_5o_yRnhg44h-vREgj7CHl2xCV3annQ/exec';
const SHEET_ACCESS_KEY = 'COPQ2026';

// ==================== DEFAULT 9 COST CATEGORIES ====================
const DEFAULT_COST_CATEGORIES = [
  {
    id: 'cat_1',
    name: '1. Medical Cost',
    defaultImpact: 'Actual Cost',
    subItems: ['ค่ารักษาเพิ่มเติม', 'ค่ายา', 'ค่า Lab', 'Radiology', 'ค่าหัตถการ', 'ค่าผ่าตัดซ้ำ', 'ค่านอนโรงพยาบาลเพิ่ม', 'ค่ารักษา (หัวข้อเดิม)']
  },
  {
    id: 'cat_2',
    name: '2. Discount / Waiver',
    defaultImpact: 'Discount / Revenue Loss',
    subItems: ['ส่วนลดค่ารักษา', 'ส่วนลดค่าห้อง', 'ส่วนลดค่าบริการ', 'ยกเว้นค่าใช้จ่าย']
  },
  {
    id: 'cat_3',
    name: '3. Compensation',
    defaultImpact: 'Actual Cost',
    subItems: ['เงินชดเชยผู้ป่วย', 'เงินชดเชยญาติ', 'เงินชดเชยทรัพย์สิน', 'เงินชดเชยจากข้อพิพาท', 'ชดเชย/ช่วยเหลือ (หัวข้อเดิม)']
  },
  {
    id: 'cat_4',
    name: '4. Financial Assistance',
    defaultImpact: 'Actual Cost',
    subItems: ['เงินช่วยเหลือ', 'Goodwill Payment', 'เงินเยียวยา']
  },
  {
    id: 'cat_5',
    name: '5. Service Recovery',
    defaultImpact: 'Actual Cost',
    subItems: ['กระเช้าของขวัญ', 'ดอกไม้', 'อาหาร', 'Voucher', 'บริการฟรี', 'Room Upgrade']
  },
  {
    id: 'cat_6',
    name: '6. Refund / Financial Adjustment',
    defaultImpact: 'Discount / Revenue Loss',
    subItems: ['คืนเงินเพื่อเยียวยา', 'ปรับลดค่าบริการ', 'ยกเลิกยอดเรียกเก็บ']
  },
  {
    id: 'cat_7',
    name: '7. Other Expenses',
    defaultImpact: 'Actual Cost',
    subItems: ['ค่าเดินทาง', 'ค่าที่พัก', 'ค่าโรงพยาบาลภายนอก', 'ค่ากฎหมาย', 'ค่าเสียหายอื่น ๆ']
  },
  {
    id: 'cat_8',
    name: '8. Hidden / Opportunity Cost',
    defaultImpact: 'Estimated / Opportunity Cost',
    subItems: ['ค่าแรงเพิ่มเติม', 'งานแก้ไขซ้ำ', 'ต้นทุนเสียโอกาสในการใช้เตียงหรือห้องผ่าตัด']
  },
  {
    id: 'cat_9',
    name: '9. อื่น ๆ (เพิ่มเติมภายหลัง)',
    defaultImpact: 'Actual Cost',
    subItems: ['New case', 'Old case', 'Diagnostic error', 'ค่าใช้จ่ายอื่นๆ ระบุในหมายเหตุ']
  }
];

const FINANCIAL_IMPACT_TYPES = [
  { value: 'Actual Cost', label: '1. ต้นทุนจ่ายจริง (Actual Cost)' },
  { value: 'Discount / Revenue Loss', label: '2. ส่วนลด/รายได้ที่ลดลง (Discount/Loss)' },
  { value: 'Estimated / Opportunity Cost', label: '3. ต้นทุนประมาณการ/เสียโอกาส (Estimated)' }
];

const APPROVAL_STATUS_OPTIONS = [
  { value: 'รอจัดทำ', label: 'รอจัดทำ' },
  { value: 'รออนุมัติ', label: 'รออนุมัติ' },
  { value: 'เสร็จสิ้น', label: 'เสร็จสิ้น' },
  { value: 'ไม่สำเร็จ', label: 'ไม่สำเร็จ' }
];

function normalizeApprovalStatus(status) {
  const s = String(status || '').trim();
  if (!s || s === 'รอจัดทำ' || s === '1.รอจัดทำ' || s === '1. รอจัดทำ') return 'รอจัดทำ';
  if (s === 'รออนุมัติ' || s === '2.รออนุมัติ' || s === '2. รออนุมัติ') return 'รออนุมัติ';
  if (s === 'เสร็จสิ้น' || s === '3.เสร็จสิ้น' || s === '3. เสร็จสิ้น' || s === 'อนุมัติแล้ว' || s === 'สำเร็จ') return 'เสร็จสิ้น';
  if (s === 'ไม่สำเร็จ' || s === '4.ไม่สำเร็จ' || s === '4. ไม่สำเร็จ' || s === 'ยกเลิก') return 'ไม่สำเร็จ';
  return 'รอจัดทำ';
}

function isExcludedApprovalStatus(status) {
  return normalizeApprovalStatus(status) === 'ไม่สำเร็จ';
}

function buildApprovalStatusOptionsHtml(currentStatus) {
  const normalized = normalizeApprovalStatus(currentStatus);
  return APPROVAL_STATUS_OPTIONS.map(opt =>
    `<option value="${opt.value}" ${normalized === opt.value ? 'selected' : ''}>${opt.label}</option>`
  ).join('');
}

const PROVIDER_DEFAULTS = {
  local_qwen: {
    label: 'Local AI (LM Studio)',
    defaultModel: 'qwen2.5-vl-3b-instruct',
    endpoint: 'http://192.168.34.9:1234/v1/chat/completions',
    hint: 'แนะนำ: qwen2.5-vl-3b-instruct (ระบบจะแปลงไฟล์ PDF เป็นภาพ JPEG พื้นหลังขาวให้ Local AI อ่านอัตโนมัติ)',
    supportsPdf: false,
    requiresApiKey: false
  },
  gemini: {
    label: 'Google Gemini',
    defaultModel: 'gemini-2.5-flash',
    endpoint: '',
    hint: 'แนะนำ: gemini-2.5-flash (อ่านได้ทั้งไฟล์ PDF และรูปภาพ)',
    supportsPdf: true,
    requiresApiKey: true
  },
  openai: {
    label: 'OpenAI',
    defaultModel: 'gpt-4o-mini',
    endpoint: 'https://api.openai.com/v1/chat/completions',
    hint: 'แนะนำ: gpt-4o-mini หรือ gpt-4o',
    supportsPdf: false,
    requiresApiKey: true
  },
  anthropic: {
    label: 'Anthropic Claude',
    defaultModel: 'claude-3-5-sonnet-latest',
    endpoint: '',
    hint: 'แนะนำ: claude-3-5-sonnet-latest',
    supportsPdf: true,
    requiresApiKey: true
  },
  qwen: {
    label: 'Alibaba Qwen',
    defaultModel: 'qwen-vl-max',
    endpoint: 'https://dashscope-intl.aliyuncs.com/compatible-mode/v1/chat/completions',
    hint: 'รองรับ: qwen-vl-max',
    supportsPdf: false,
    requiresApiKey: true
  },
  zai: {
    label: 'zAI / Zhipu GLM',
    defaultModel: 'glm-4v-plus',
    endpoint: 'https://api.z.ai/api/paas/v4/chat/completions',
    hint: 'แนะนำ: glm-4v-plus',
    supportsPdf: false,
    requiresApiKey: true
  },
  deepseek: {
    label: 'DeepSeek',
    defaultModel: 'deepseek-chat',
    endpoint: 'https://api.deepseek.com/v1/chat/completions',
    hint: 'รุ่น: deepseek-chat',
    supportsPdf: false,
    requiresApiKey: true
  },
  xai: {
    label: 'xAI Grok',
    defaultModel: 'grok-2-vision-1212',
    endpoint: 'https://api.x.ai/v1/chat/completions',
    hint: 'รุ่น: grok-2-vision-1212',
    supportsPdf: false,
    requiresApiKey: true
  },
  openrouter: {
    label: 'OpenRouter',
    defaultModel: 'google/gemini-2.5-flash',
    endpoint: 'https://openrouter.ai/api/v1/chat/completions',
    hint: 'รวมทุกค่ายในคีย์เดียว',
    supportsPdf: false,
    requiresApiKey: true
  },
  custom: {
    label: 'Custom API',
    defaultModel: 'qwen2.5-vl-3b-instruct',
    endpoint: '',
    hint: 'ระบุ Endpoint URL ที่รองรับ OpenAI Chat Completions',
    supportsPdf: false,
    requiresApiKey: false
  }
};

const DEFAULT_LOCAL_AI_CONFIG = {
  provider: 'local_qwen',
  model: PROVIDER_DEFAULTS.local_qwen.defaultModel,
  apiKey: '',
  baseUrl: PROVIDER_DEFAULTS.local_qwen.endpoint
};

const DEPT_OPTIONS = [
  'OPD - ผู้ป่วยนอก',
  'IPD - ผู้ป่วยใน',
  'ER - ฉุกเฉิน',
  'LAB - ห้องปฏิบัติการ',
  'Pharmacy - เภสัชกรรม',
  'OR - ห้องผ่าตัด',
  'Quality Center - ศูนย์คุณภาพ'
];

let activeHubFilter = 'ALL';
let activeHubViewMode = 'CASE';
let hubDateSortOrder = 'DEFAULT';
let hubFilterExactDate = '';
let lockedPortalHub = null;
let expandedCaseIds = new Set();
let selectedHubCaseIds = new Set();

const todayStr = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().split('T')[0];

// ==================== EXTENSIBLE COST CATEGORIES ====================
function loadCostCategories() {
  try {
    const saved = JSON.parse(localStorage.getItem(CUSTOM_CAT_STORAGE_KEY));
    if (Array.isArray(saved) && saved.length > 0) return saved;
  } catch (_) { }
  return JSON.parse(JSON.stringify(DEFAULT_COST_CATEGORIES));
}

let costCategories = loadCostCategories();

function saveCostCategories() {
  localStorage.setItem(CUSTOM_CAT_STORAGE_KEY, JSON.stringify(costCategories));
  populateCategorySelects();
}

function getCategoryObjByName(catName) {
  return costCategories.find(c => c.name === catName) || costCategories[0];
}

function populateCategorySelects() {
  const optionsHtml = costCategories
    .map(c => `<option value="${escapeHtml(c.name)}">${escapeHtml(c.name)}</option>`)
    .join('');

  const ocrCatEl = document.getElementById('ocrDefaultCategory');
  if (ocrCatEl) ocrCatEl.innerHTML = optionsHtml;

  const modalCatEl = document.getElementById('modalCostCategory');
  if (modalCatEl) {
    modalCatEl.innerHTML = optionsHtml;
    onModalCategoryChange();
  }
}

// ==================== PERSISTENT CASE ID SEQUENCE GENERATOR ====================
function extractCaseNumber(caseId) {
  const m = String(caseId || '').trim().match(/(\d+)$/);
  return m ? parseInt(m[1], 10) : 0;
}

function getHighestCaseSequence() {
  const storedSeq = parseInt(localStorage.getItem(CASE_SEQ_STORAGE_KEY) || '0', 10) || 0;
  const currentMax = caseLogs.reduce((max, c) => {
    const n = extractCaseNumber(c.caseId);
    return n > max ? n : max;
  }, 0);
  const highest = Math.max(storedSeq, currentMax);
  if (highest > storedSeq) {
    localStorage.setItem(CASE_SEQ_STORAGE_KEY, String(highest));
  }
  return highest;
}

function recordUsedCaseId(caseId) {
  const num = extractCaseNumber(caseId);
  if (num > 0) {
    const prev = getHighestCaseSequence();
    if (num > prev) {
      localStorage.setItem(CASE_SEQ_STORAGE_KEY, String(num));
    }
  }
}

function generateNextCaseId(offset = 1) {
  const baseSeq = getHighestCaseSequence();
  return `C${String(baseSeq + offset).padStart(3, '0')}`;
}

// ==================== RELATIONAL DATA STORE ====================
function classifyBillToHub(item) {
  const explicit = String(item?.hubOwner || '').toUpperCase().trim();
  if (explicit === 'RM' || explicit === 'QC') return explicit;
  const text = `${item?.systemWork || ''} ${item?.errorType || ''} ${item?.topic || ''} ${item?.detail || ''} ${item?.dept || ''}`.toLowerCase();
  if (/cogq|ป้องกัน|ประเมิน|อบรม|สอบเทียบ|audit|jci|ha\b|quality|มาตรฐานคุณภาพ|preventive/.test(text)) {
    return 'QC';
  }
  return 'RM';
}

function loadRelationalData() {
  let cases = [];
  let costs = [];
  try {
    cases = JSON.parse(localStorage.getItem(CASE_STORAGE_KEY)) || [];
    costs = JSON.parse(localStorage.getItem(COST_STORAGE_KEY)) || [];
  } catch (_) { }
  return { cases, costs };
}

let { cases: caseLogs, costs: costDetails } = loadRelationalData();
let draftCostLines = [];
let ocrSelectedFiles = [];
let stagedOcrBills = [];
let stagedExcelRows = [];
let ocrStopRequested = false;

getHighestCaseSequence();

function generateCostLineId(caseId) {
  const existing = costDetails.filter(x => x.caseId === caseId).length;
  return `COST-${caseId}-${existing + 1}-${Date.now().toString().slice(-4)}`;
}

function saveRelationalAndRender() {
  caseLogs.forEach(c => recordUsedCaseId(c.caseId));
  localStorage.setItem(CASE_STORAGE_KEY, JSON.stringify(caseLogs));
  localStorage.setItem(COST_STORAGE_KEY, JSON.stringify(costDetails));
  renderHubAllViews();
  updateCaseIdPlaceholders();
}

function updateCaseIdPlaceholders() {
  const nextId = generateNextCaseId(1);
  const manCaseEl = document.getElementById('manCaseId');
  if (manCaseEl) {
    manCaseEl.placeholder = `อัตโนมัติ (${nextId})`;
  }
  const ocrCaseEl = document.getElementById('ocrTargetCaseId');
  if (ocrCaseEl) {
    ocrCaseEl.placeholder = `เช่น ${nextId} (ว่างไว้ = สร้างอัตโนมัติ)`;
  }
}

// ==================== INITIALIZATION ====================
const manDateEl = document.getElementById('manDate');
if (manDateEl) manDateEl.value = todayStr;

populateCategorySelects();
initPortalScopeFromUrl();
updateApiBadge();
resetManualCaseForm();
renderHubAllViews();
syncRecordsFromGoogleSheet();

// ==================== GOOGLE SHEETS 2-WAY SYNC ====================
function getActiveGasUrl() {
  const cfg = getNotifyConfig();
  return cfg.webhookUrl || DEFAULT_APPS_SCRIPT_WEBHOOK_URL;
}

async function syncRecordsFromGoogleSheet() {
  const url = `${getActiveGasUrl()}?key=${encodeURIComponent(SHEET_ACCESS_KEY)}&version=v4&t=${Date.now()}`;
  try {
    const res = await fetch(url, { method: 'GET' });
    const json = await res.json();
    if (json.status === 'success' && Array.isArray(json.cases) && Array.isArray(json.costs)) {
      if (json.cases.length > 0 || json.costs.length > 0) {
        caseLogs = json.cases;
        costDetails = json.costs;
        saveRelationalAndRender();
      }
    }
  } catch (err) {
    console.warn('ซิงก์ข้อมูลจาก Google Sheets ไม่สำเร็จ:', err);
  }
}

async function pushSyncActionToSheet(payload) {
  const url = getActiveGasUrl();
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ ...payload, schemaVersion: 'v4' })
    });
    const text = await res.text();
    try {
      return JSON.parse(text);
    } catch (_) {
      return { status: res.ok ? 'success' : 'error' };
    }
  } catch (err) {
    // Fallback mode no-cors if CORS header blocked on redirect
    try {
      await fetch(url, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ ...payload, schemaVersion: 'v4' })
      });
      return { status: 'sent_nocors' };
    } catch (err2) {
      console.error('ส่งข้อมูลไป Apps Script ไม่สำเร็จ:', err2);
      return { status: 'error', message: err2.message };
    }
  }
}

// ==================== TAB & VIEW NAVIGATION ====================
function switchTab(tabName) {
  ['manual', 'ocr', 'excel'].forEach(t => {
    document.getElementById(`panel-${t}`)?.classList.add('hidden');
    const deskBtn = document.getElementById(`tab-${t}`);
    if (deskBtn) {
      deskBtn.classList.remove('active');
      deskBtn.classList.add('text-slate-600');
    }
    const mobBtn = document.getElementById(`mob-tab-${t}`);
    if (mobBtn) {
      mobBtn.className = 'flex flex-col items-center justify-center py-2 text-slate-500';
    }
  });

  document.getElementById(`panel-${tabName}`)?.classList.remove('hidden');
  const activeDesk = document.getElementById(`tab-${tabName}`);
  if (activeDesk) {
    activeDesk.classList.add('active');
    activeDesk.classList.remove('text-slate-600');
  }
  const activeMob = document.getElementById(`mob-tab-${tabName}`);
  if (activeMob) {
    activeMob.className = 'flex flex-col items-center justify-center py-2 text-[#1B3668] font-bold border-t-2 border-[#AE232A]';
  }
}

function setHubViewMode(mode) {
  activeHubViewMode = mode;
  const caseBtn = document.getElementById('viewModeCaseBtn');
  const costBtn = document.getElementById('viewModeCostBtn');
  const caseBox = document.getElementById('hubCaseViewContainer');
  const costBox = document.getElementById('hubCostViewContainer');

  if (mode === 'CASE') {
    caseBtn.className = 'px-3 py-1 text-xs font-semibold rounded-md bg-[#1B3668] text-white transition';
    costBtn.className = 'px-3 py-1 text-xs font-semibold rounded-md text-slate-600 hover:bg-slate-100 transition';
    caseBox.classList.remove('hidden');
    costBox.classList.add('hidden');
  } else {
    costBtn.className = 'px-3 py-1 text-xs font-semibold rounded-md bg-[#1B3668] text-white transition';
    caseBtn.className = 'px-3 py-1 text-xs font-semibold rounded-md text-slate-600 hover:bg-slate-100 transition';
    costBox.classList.remove('hidden');
    caseBox.classList.add('hidden');
  }
}

// ==================== PORTAL SCOPE & HUB ROUTING ====================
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
        ? 'กำลังใช้งานในสิทธิ์ <strong>1. Risk Management (RM)</strong>'
        : 'กำลังใช้งานในสิทธิ์ <strong>2. Quality Center (QC)</strong>';
    }
    updateHubFilterButtons();
  }
}

function updateHubFilterButtons() {
  const current = lockedPortalHub || activeHubFilter;
  ['ALL', 'RM', 'QC'].forEach(k => {
    const btn = document.getElementById(k === 'ALL' ? 'tabHubAll' : `tabHub${k}`);
    if (!btn) return;
    btn.className = (k === current)
      ? 'px-3 py-1.5 text-xs font-medium rounded-lg bg-[#1B3668] text-white transition'
      : 'px-3 py-1.5 text-xs font-medium rounded-lg bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 transition';
  });
}

function setActiveHubFilter(hub) {
  if (lockedPortalHub && hub !== lockedPortalHub) return;
  activeHubFilter = hub;
  updateHubFilterButtons();
  renderHubAllViews();
}

// ==================== MANUAL FORM (PART 1 + PART 2) ====================
function resetManualCaseForm() {
  const form = document.getElementById('manualForm');
  if (form) form.reset();
  if (document.getElementById('manDate')) document.getElementById('manDate').value = todayStr;
  updateCaseIdPlaceholders();

  draftCostLines = [
    {
      category: costCategories[0].name,
      subItem: costCategories[0].subItems[0] || '',
      impactType: 'Actual Cost',
      costDate: todayStr,
      amount: 0,
      approvalStatus: 'รอจัดทำ',
      note: ''
    }
  ];
  renderDraftCostLines();
}

function addManualCostLine(prefill = null) {
  const defaultCat = costCategories[0];
  draftCostLines.push(prefill || {
    category: defaultCat.name,
    subItem: defaultCat.subItems[0] || '',
    impactType: defaultCat.defaultImpact || 'Actual Cost',
    costDate: document.getElementById('manDate')?.value || todayStr,
    amount: 0,
    approvalStatus: 'รอจัดทำ',
    note: ''
  });
  renderDraftCostLines();
}

function removeManualCostLine(idx) {
  if (draftCostLines.length <= 1) {
    alert('ต้องมีรายการค่าใช้จ่ายอย่างน้อย 1 รายการในเคสครับ');
    return;
  }
  draftCostLines.splice(idx, 1);
  renderDraftCostLines();
}

function updateDraftCostLine(idx, field, value) {
  if (!draftCostLines[idx]) return;
  draftCostLines[idx][field] = value;
  if (field === 'category') {
    const catObj = getCategoryObjByName(value);
    draftCostLines[idx].subItem = catObj?.subItems?.[0] || '';
    if (catObj?.defaultImpact) draftCostLines[idx].impactType = catObj.defaultImpact;
    renderDraftCostLines();
    return;
  }
  updateDraftCostSummary();
}

function renderDraftCostLines() {
  const tbody = document.getElementById('manualCostLinesBody');
  if (!tbody) return;

  tbody.innerHTML = draftCostLines.map((line, idx) => {
    const catOptions = costCategories.map(c =>
      `<option value="${escapeHtml(c.name)}" ${line.category === c.name ? 'selected' : ''}>${escapeHtml(c.name)}</option>`
    ).join('');

    const catObj = getCategoryObjByName(line.category);
    const subListId = `draftSubList_${idx}`;
    const subDatalist = (catObj?.subItems || []).map(s => `<option value="${escapeHtml(s)}"></option>`).join('');

    const impactOptions = FINANCIAL_IMPACT_TYPES.map(imp =>
      `<option value="${imp.value}" ${line.impactType === imp.value ? 'selected' : ''}>${imp.label}</option>`
    ).join('');

    return `
      <tr class="hover:bg-slate-50">
        <td class="px-2 py-2 text-center font-semibold text-slate-500">${idx + 1}</td>
        <td class="px-2 py-2">
          <select onchange="updateDraftCostLine(${idx}, 'category', this.value)"
            class="w-full px-2 py-1.5 text-xs font-medium text-[#1B3668] border border-slate-300 rounded bg-white">
            ${catOptions}
          </select>
        </td>
        <td class="px-2 py-2">
          <input type="text" list="${subListId}" value="${escapeHtml(line.subItem)}"
            onchange="updateDraftCostLine(${idx}, 'subItem', this.value)"
            placeholder="เลือกหรือพิมพ์รายการย่อย"
            class="w-full px-2 py-1.5 text-xs border border-slate-300 rounded bg-white" />
          <datalist id="${subListId}">${subDatalist}</datalist>
        </td>
        <td class="px-2 py-2">
          <select onchange="updateDraftCostLine(${idx}, 'impactType', this.value)"
            class="w-full px-2 py-1.5 text-xs border border-slate-300 rounded bg-white">
            ${impactOptions}
          </select>
        </td>
        <td class="px-2 py-2">
          <input type="date" value="${escapeHtml(line.costDate)}"
            onchange="updateDraftCostLine(${idx}, 'costDate', this.value)"
            class="w-full px-2 py-1.5 text-xs border border-slate-300 rounded bg-white" />
        </td>
        <td class="px-2 py-2">
          <input type="number" step="0.01" value="${parseAmount(line.amount)}"
            oninput="updateDraftCostLine(${idx}, 'amount', parseAmount(this.value))"
            class="w-full px-2 py-1.5 text-xs text-right font-bold text-[#AE232A] border border-slate-300 rounded bg-white" />
        </td>
        <td class="px-2 py-2">
          <select onchange="updateDraftCostLine(${idx}, 'approvalStatus', this.value)"
            class="w-full px-2 py-1.5 text-xs border border-slate-300 rounded bg-white">
            ${buildApprovalStatusOptionsHtml(line.approvalStatus)}
          </select>
        </td>
        <td class="px-2 py-2">
          <input type="text" value="${escapeHtml(line.note)}"
            onchange="updateDraftCostLine(${idx}, 'note', this.value)"
            placeholder="หมายเหตุ..."
            class="w-full px-2 py-1.5 text-xs border border-slate-300 rounded bg-white" />
        </td>
        <td class="px-2 py-2 text-center">
          <button type="button" onclick="removeManualCostLine(${idx})"
            class="text-slate-400 hover:text-[#AE232A] font-bold px-1.5 py-1" title="ลบรายการนี้">✕</button>
        </td>
      </tr>
    `;
  }).join('');

  updateDraftCostSummary();
}

function updateDraftCostSummary() {
  let actual = 0, discount = 0, estimated = 0;
  draftCostLines.forEach(line => {
    if (isExcludedApprovalStatus(line.approvalStatus)) return;
    const amt = parseAmount(line.amount);
    if (line.impactType === 'Discount / Revenue Loss') discount += amt;
    else if (line.impactType === 'Estimated / Opportunity Cost') estimated += amt;
    else actual += amt;
  });

  document.getElementById('draftActualSum').textContent = formatBaht(actual);
  document.getElementById('draftDiscountSum').textContent = formatBaht(discount);
  document.getElementById('draftEstimatedSum').textContent = formatBaht(estimated);
  document.getElementById('draftGrandTotalSum').textContent = formatBaht(actual + discount + estimated);
  document.getElementById('draftLineCount').textContent = draftCostLines.length;
}

function loadSampleCaseV4() {
  const nextSampleId = generateNextCaseId(1);
  document.getElementById('manCaseId').value = nextSampleId;
  document.getElementById('manDate').value = todayStr;
  document.getElementById('manHn').value = '01-26-008492';
  document.getElementById('manEnVn').value = 'E01-26-119204';
  document.getElementById('manPatientName').value = 'นายสมชาย ใจดี (ตัวอย่าง)';
  document.getElementById('manOccNo').value = 'OCC-2026-108';
  document.getElementById('manComNo').value = 'COM-2026-024';
  document.getElementById('manOccLevel').value = 'Level E (อันตรายชั่วคราว)';
  document.getElementById('manComLevel').value = 'Level 2 (ปานกลาง/ประสานฝ่าย)';
  document.getElementById('manHubOwner').value = 'RM';
  document.getElementById('manSystemWork').value = 'Surgery & Anesthesia / ผ่าตัด';
  document.getElementById('manDept').value = 'OR - ห้องผ่าตัด';
  document.getElementById('manTopic').value = 'ต้องทำหัตถการแก้ไขซ้ำหลังผ่าตัด';
  document.getElementById('manErrorType').value = 'Treatment / Procedure error';
  document.getElementById('manOwner').value = 'หัวหน้ากลุ่มงานศัลยกรรม';
  document.getElementById('manDesc').value = 'ผู้ป่วยมีภาวะแทรกซ้อนหลังหัตถการ จำเป็นต้องดูแลรักษาเพิ่มเติมและมอบส่วนลดค่าบริการพร้อมกระเช้าเยี่ยม';
  document.getElementById('manImprovement').value = 'ทบทวน Pre-op Checklist และแนวทางเฝ้าระวังหลังผ่าตัด 24 ชม. แรก';
  document.getElementById('manNote').value = `เคสตัวอย่าง ${nextSampleId} (สถานะเริ่มต้น: รอจัดทำทั้งหมด)`;

  draftCostLines = [
    {
      category: '1. Medical Cost',
      subItem: 'ค่ารักษาเพิ่มเติม',
      impactType: 'Actual Cost',
      costDate: todayStr,
      amount: 13440,
      approvalStatus: 'รอจัดทำ',
      note: 'ต้นทุนเวชภัณฑ์และหัตถการแก้ไขเพิ่มเติม'
    },
    {
      category: '2. Discount / Waiver',
      subItem: 'ส่วนลดค่าบริการ',
      impactType: 'Discount / Revenue Loss',
      costDate: todayStr,
      amount: 3000,
      approvalStatus: 'รอจัดทำ',
      note: 'ส่วนลดค่าห้องและค่าบริการทางการแพทย์'
    },
    {
      category: '5. Service Recovery',
      subItem: 'กระเช้าของขวัญ',
      impactType: 'Actual Cost',
      costDate: todayStr,
      amount: 1000,
      approvalStatus: 'รอจัดทำ',
      note: 'Service Recovery มอบกระเช้าเยี่ยมผู้ป่วย'
    }
  ];
  renderDraftCostLines();
  triggerOutlookToast(`เติมตัวอย่าง ${nextSampleId} (รอจัดทำทั้งหมด) ลงฟอร์มแล้ว — กดปุ่ม "บันทึกเคสและรายการค่าใช้จ่ายเข้าสู่ Hub" ด้านล่างเพื่อบันทึก`);
}

async function saveManualCaseV4(e) {
  e.preventDefault();
  let inputCaseId = (document.getElementById('manCaseId').value || '').trim().toUpperCase();
  if (!inputCaseId) inputCaseId = generateNextCaseId(1);

  const existingCaseIndex = caseLogs.findIndex(c => c.caseId === inputCaseId);
  if (existingCaseIndex !== -1) {
    if (!confirm(`พบ Case ID "${inputCaseId}" อยู่ในระบบแล้ว ต้องการอัปเดตข้อมูลเคสนี้และเพิ่มรายการค่าใช้จ่ายต่อท้ายใน Case ID เดียวกันใช่หรือไม่?`)) {
      return;
    }
  }

  const caseObj = {
    caseId: inputCaseId,
    date: document.getElementById('manDate').value || todayStr,
    hn: document.getElementById('manHn').value.trim(),
    enVn: document.getElementById('manEnVn').value.trim(),
    patientName: document.getElementById('manPatientName').value.trim(),
    occNo: document.getElementById('manOccNo').value.trim(),
    comNo: document.getElementById('manComNo').value.trim(),
    occLevel: document.getElementById('manOccLevel').value,
    comLevel: document.getElementById('manComLevel').value,
    systemWork: document.getElementById('manSystemWork').value,
    dept: document.getElementById('manDept').value,
    topic: document.getElementById('manTopic').value.trim(),
    errorType: document.getElementById('manErrorType').value,
    detail: document.getElementById('manDesc').value.trim(),
    improvement: document.getElementById('manImprovement').value.trim(),
    note: document.getElementById('manNote').value.trim(),
    owner: document.getElementById('manOwner').value.trim(),
    hubOwner: document.getElementById('manHubOwner').value,
    source: 'Manual Case Entry'
  };

  if (existingCaseIndex !== -1) caseLogs[existingCaseIndex] = caseObj;
  else caseLogs.unshift(caseObj);

  recordUsedCaseId(inputCaseId);

  const newCostItems = draftCostLines.map((line, i) => ({
    costId: `COST-${inputCaseId}-${Date.now()}-${i + 1}`,
    caseId: inputCaseId,
    category: line.category,
    subItem: line.subItem || 'ไม่ระบุรายการย่อย',
    impactType: line.impactType || 'Actual Cost',
    costDate: line.costDate || caseObj.date,
    amount: parseAmount(line.amount),
    approvalStatus: normalizeApprovalStatus(line.approvalStatus),
    note: line.note || ''
  }));

  costDetails.push(...newCostItems);
  expandedCaseIds.add(inputCaseId);
  saveRelationalAndRender();
  await pushSyncActionToSheet({ action: 'upsert_case_and_costs', caseLog: caseObj, costItems: newCostItems });

  triggerOutlookToast(`บันทึก ${inputCaseId} (${newCostItems.length} รายการ) ลง Hub และส่งเข้า Google Sheets แล้ว`);
  resetManualCaseForm();
}

// ==================== ADD ADDITIONAL COST ITEM TO EXISTING CASE ====================
function openAddCostModal(caseId) {
  document.getElementById('modalTargetCaseIdInput').value = caseId;
  document.getElementById('modalTargetCaseIdLabel').textContent = caseId;
  document.getElementById('modalCostDate').value = todayStr;
  document.getElementById('modalCostAmount').value = '';
  document.getElementById('modalCostStatus').value = 'รอจัดทำ';
  document.getElementById('modalCostNote').value = '';
  populateCategorySelects();
  document.getElementById('addCostToCaseModal').classList.remove('hidden');
}

function closeAddCostModal() {
  document.getElementById('addCostToCaseModal').classList.add('hidden');
}

function onModalCategoryChange() {
  const catName = document.getElementById('modalCostCategory')?.value;
  const catObj = getCategoryObjByName(catName);
  const subInput = document.getElementById('modalCostSubItem');
  const datalist = document.getElementById('modalSubItemDatalist');
  const impactSelect = document.getElementById('modalCostImpact');

  if (datalist) datalist.innerHTML = (catObj?.subItems || []).map(s => `<option value="${escapeHtml(s)}"></option>`).join('');
  if (subInput) subInput.value = catObj?.subItems?.[0] || '';
  if (impactSelect && catObj?.defaultImpact) impactSelect.value = catObj.defaultImpact;
}

async function submitAddCostToCase(e) {
  e.preventDefault();
  const caseId = document.getElementById('modalTargetCaseIdInput').value;
  const newCost = {
    costId: generateCostLineId(caseId),
    caseId,
    category: document.getElementById('modalCostCategory').value,
    subItem: document.getElementById('modalCostSubItem').value.trim(),
    impactType: document.getElementById('modalCostImpact').value,
    costDate: document.getElementById('modalCostDate').value || todayStr,
    amount: parseAmount(document.getElementById('modalCostAmount').value),
    approvalStatus: document.getElementById('modalCostStatus').value || 'รอจัดทำ',
    note: document.getElementById('modalCostNote').value.trim()
  };

  costDetails.push(newCost);
  expandedCaseIds.add(caseId);
  saveRelationalAndRender();
  await pushSyncActionToSheet({ action: 'insert_cost_items', costItems: [newCost] });
  closeAddCostModal();
  triggerOutlookToast(`เพิ่มรายการค่าใช้จ่ายเข้าสู่ ${caseId} และส่งเข้า Sheet แล้ว`);
}

// ==================== COST CATEGORY MODAL ====================
function openCostCategoryModal() {
  renderCostCategoryManager();
  document.getElementById('costCategoryModal').classList.remove('hidden');
}

function closeCostCategoryModal() {
  document.getElementById('costCategoryModal').classList.add('hidden');
}

function renderCostCategoryManager() {
  const box = document.getElementById('costCategoryListBox');
  if (!box) return;
  box.innerHTML = costCategories.map((cat, idx) => `
    <div class="border border-slate-200 rounded-lg p-3 bg-white">
      <div class="flex items-center justify-between">
        <span class="font-bold text-[#1B3668]">${escapeHtml(cat.name)}</span>
        <span class="text-[11px] px-2 py-0.5 rounded bg-slate-100 text-slate-600">ค่าเริ่มต้น: ${escapeHtml(cat.defaultImpact)}</span>
      </div>
      <div class="flex flex-wrap gap-1.5 mt-2">
        ${cat.subItems.map((sub, sIdx) => `
          <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-blue-50 text-[#1B3668] border border-blue-200 text-[11px]">
            ${escapeHtml(sub)}
            <button type="button" onclick="removeSubItemFromCategory(${idx}, ${sIdx})" class="text-slate-400 hover:text-[#AE232A] font-bold">×</button>
          </span>
        `).join('')}
      </div>
    </div>
  `).join('');
}

function addCustomCostCategoryOrSub() {
  const catName = document.getElementById('newCatNameInput').value.trim();
  const subName = document.getElementById('newSubItemInput').value.trim();
  if (!catName) {
    alert('กรุณาระบุชื่อหมวดหลัก');
    return;
  }
  const existing = costCategories.find(c => c.name.toLowerCase() === catName.toLowerCase());
  if (existing) {
    if (subName && !existing.subItems.includes(subName)) existing.subItems.push(subName);
  } else {
    costCategories.push({
      id: `cat_custom_${Date.now()}`,
      name: catName,
      defaultImpact: 'Actual Cost',
      subItems: subName ? [subName] : ['รายการย่อยทั่วไป']
    });
  }
  document.getElementById('newCatNameInput').value = '';
  document.getElementById('newSubItemInput').value = '';
  saveCostCategories();
  renderCostCategoryManager();
  renderDraftCostLines();
}

function removeSubItemFromCategory(catIdx, subIdx) {
  if (!costCategories[catIdx]) return;
  costCategories[catIdx].subItems.splice(subIdx, 1);
  saveCostCategories();
  renderCostCategoryManager();
  renderDraftCostLines();
}

function resetCostCategoriesToDefault() {
  if (!confirm('ต้องการรีเซ็ตหมวดค่าใช้จ่ายกลับเป็น 9 หมวดมาตรฐานใช่หรือไม่?')) return;
  costCategories = JSON.parse(JSON.stringify(DEFAULT_COST_CATEGORIES));
  saveCostCategories();
  renderCostCategoryManager();
  renderDraftCostLines();
}

// ==================== CENTRAL HUB RENDERING & GRANULAR DELETE ====================
function setHubDateSort(order) {
  hubDateSortOrder = order || 'DEFAULT';
  renderHubAllViews();
}

function setHubFilterDate(dateVal) {
  hubFilterExactDate = (dateVal || '').trim();
  const clearBtn = document.getElementById('btnClearHubDate');
  if (clearBtn) {
    if (hubFilterExactDate) clearBtn.classList.remove('hidden');
    else clearBtn.classList.add('hidden');
  }
  renderHubAllViews();
}

function clearHubDateFilter() {
  hubFilterExactDate = '';
  const inp = document.getElementById('hubFilterDateInput');
  if (inp) inp.value = '';
  const clearBtn = document.getElementById('btnClearHubDate');
  if (clearBtn) clearBtn.classList.add('hidden');
  renderHubAllViews();
}

function extractYearMonthKey(dateStr) {
  const s = String(dateStr || '').trim();
  if (!s) return '';
  // รองรับ YYYY-MM-DD หรือ YYYY-MM
  const isoMatch = s.match(/^(\d{4})[-/](\d{1,2})/);
  if (isoMatch) {
    return `${isoMatch[1]}-${isoMatch[2].padStart(2, '0')}`;
  }
  // รองรับ DD/MM/YYYY หรือ DD-MM-YYYY
  const dmyMatch = s.match(/^\d{1,2}[-/](\d{1,2})[-/](\d{4})/);
  if (dmyMatch) {
    return `${dmyMatch[2]}-${dmyMatch[1].padStart(2, '0')}`;
  }
  return s.slice(0, 7);
}

function applyHubDateFilterAndSort(list) {
  let result = [...list];
  if (hubFilterExactDate) {
    result = result.filter(c => String(c.date || '').trim() === hubFilterExactDate);
  }
  if (hubDateSortOrder === 'DATE_DESC') {
    result.sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
  } else if (hubDateSortOrder === 'DATE_ASC') {
    result.sort((a, b) => String(a.date || '').localeCompare(String(b.date || '')));
  } else if (hubDateSortOrder === 'MONTH_DESC') {
    result.sort((a, b) => extractYearMonthKey(b.date).localeCompare(extractYearMonthKey(a.date)));
  } else if (hubDateSortOrder === 'MONTH_ASC') {
    result.sort((a, b) => extractYearMonthKey(a.date).localeCompare(extractYearMonthKey(b.date)));
  }
  return result;
}

function getScopedCases() {
  const currentFilter = lockedPortalHub || activeHubFilter;
  const filtered = caseLogs.filter(c => {
    const hub = classifyBillToHub(c);
    return currentFilter === 'ALL' ? true : hub === currentFilter;
  });
  return applyHubDateFilterAndSort(filtered);
}

function toggleExpandCase(caseId) {
  if (expandedCaseIds.has(caseId)) expandedCaseIds.delete(caseId);
  else expandedCaseIds.add(caseId);
  renderHubAllViews();
}

async function updateCostLineStatus(costId, newStatus) {
  const item = costDetails.find(x => x.costId === costId);
  if (!item) return;
  item.approvalStatus = newStatus;
  saveRelationalAndRender();
  await pushSyncActionToSheet({ action: 'update_cost_status', costId, approvalStatus: newStatus });
  triggerOutlookToast(`อัปเดตสถานะ (${item.caseId}) เป็น "${newStatus}" แล้ว`);
}


// ==================== EDIT CASE & COST LINE IN HUB ====================
function openEditCaseModal(caseId) {
  const c = caseLogs.find(x => x.caseId === caseId);
  if (!c) return;

  document.getElementById('editOriginalCaseId').value = c.caseId;
  document.getElementById('editCaseModalHeaderId').textContent = c.caseId;
  document.getElementById('editCaseIdInput').value = c.caseId;
  document.getElementById('editCaseDate').value = c.date || todayStr;
  document.getElementById('editCaseHubOwner').value = classifyBillToHub(c);
  document.getElementById('editCaseOwner').value = c.owner || '';
  document.getElementById('editCaseHn').value = c.hn || '';
  document.getElementById('editCaseEnVn').value = c.enVn || '';
  document.getElementById('editCasePatientName').value = c.patientName || '';
  document.getElementById('editCaseOccNo').value = c.occNo || '';
  document.getElementById('editCaseComNo').value = c.comNo || '';
  document.getElementById('editCaseOccLevel').value = c.occLevel || '';
  document.getElementById('editCaseComLevel').value = c.comLevel || '';
  document.getElementById('editCaseSystemWork').value = c.systemWork || '';
  document.getElementById('editCaseDept').value = c.dept || '';
  document.getElementById('editCaseTopic').value = c.topic || '';
  document.getElementById('editCaseErrorType').value = c.errorType || '';
  document.getElementById('editCaseDetail').value = c.detail || '';
  document.getElementById('editCaseImprovement').value = c.improvement || '';
  document.getElementById('editCaseNote').value = c.note || '';

  document.getElementById('editCaseInHubModal').classList.remove('hidden');
  if (typeof lucide !== 'undefined') lucide.createIcons();
}

function closeEditCaseModal() {
  document.getElementById('editCaseInHubModal').classList.add('hidden');
}

async function submitEditCaseInHub(e) {
  e.preventDefault();
  const originalCaseId = document.getElementById('editOriginalCaseId').value;
  const newCaseId = (document.getElementById('editCaseIdInput').value || '').trim().toUpperCase();
  if (!newCaseId) {
    alert('กรุณาระบุ Case ID');
    return;
  }

  const caseIdx = caseLogs.findIndex(x => x.caseId === originalCaseId);
  if (caseIdx === -1) return;

  if (newCaseId !== originalCaseId && caseLogs.some(x => x.caseId === newCaseId)) {
    alert(`Case ID "${newCaseId}" มีอยู่ในระบบแล้ว กรุณาใช้รหัสอื่นครับ`);
    return;
  }

  const updatedCase = {
    ...caseLogs[caseIdx],
    caseId: newCaseId,
    date: document.getElementById('editCaseDate').value || todayStr,
    hubOwner: document.getElementById('editCaseHubOwner').value,
    owner: document.getElementById('editCaseOwner').value.trim(),
    hn: document.getElementById('editCaseHn').value.trim(),
    enVn: document.getElementById('editCaseEnVn').value.trim(),
    patientName: document.getElementById('editCasePatientName').value.trim(),
    occNo: document.getElementById('editCaseOccNo').value.trim(),
    comNo: document.getElementById('editCaseComNo').value.trim(),
    occLevel: document.getElementById('editCaseOccLevel').value,
    comLevel: document.getElementById('editCaseComLevel').value,
    systemWork: document.getElementById('editCaseSystemWork').value.trim(),
    dept: document.getElementById('editCaseDept').value.trim(),
    topic: document.getElementById('editCaseTopic').value.trim(),
    errorType: document.getElementById('editCaseErrorType').value.trim(),
    detail: document.getElementById('editCaseDetail').value.trim(),
    improvement: document.getElementById('editCaseImprovement').value.trim(),
    note: document.getElementById('editCaseNote').value.trim()
  };

  caseLogs[caseIdx] = updatedCase;
  recordUsedCaseId(newCaseId);

  const affectedCosts = [];
  if (newCaseId !== originalCaseId) {
    costDetails.forEach(item => {
      if (item.caseId === originalCaseId) {
        item.caseId = newCaseId;
        affectedCosts.push(item);
      }
    });
    if (expandedCaseIds.has(originalCaseId)) {
      expandedCaseIds.delete(originalCaseId);
      expandedCaseIds.add(newCaseId);
    }
    if (selectedHubCaseIds.has(originalCaseId)) {
      selectedHubCaseIds.delete(originalCaseId);
      selectedHubCaseIds.add(newCaseId);
    }
  } else {
    costDetails.forEach(item => {
      if (item.caseId === newCaseId) affectedCosts.push(item);
    });
  }

  saveRelationalAndRender();
  closeEditCaseModal();

  if (newCaseId !== originalCaseId) {
    await pushSyncActionToSheet({ action: 'delete_case', caseId: originalCaseId });
  }
  await pushSyncActionToSheet({
    action: 'upsert_case_and_costs',
    caseLog: updatedCase,
    costItems: affectedCosts
  });

  triggerOutlookToast(`บันทึกการแก้ไขข้อมูลเคส ${newCaseId} ใน Hub เรียบร้อยแล้ว`);
}

function onEditCostModalCategoryChange() {
  const catName = document.getElementById('editCostCategorySelect')?.value;
  const catObj = getCategoryObjByName(catName);
  const datalist = document.getElementById('editCostSubItemDatalist');
  if (datalist) {
    datalist.innerHTML = (catObj?.subItems || []).map(s => `<option value="${escapeHtml(s)}"></option>`).join('');
  }
}

function openEditCostLineModal(costId) {
  const item = costDetails.find(x => x.costId === costId);
  if (!item) return;

  const catSelect = document.getElementById('editCostCategorySelect');
  if (catSelect) {
    catSelect.innerHTML = costCategories
      .map(c => `<option value="${escapeHtml(c.name)}">${escapeHtml(c.name)}</option>`)
      .join('');
    if (!costCategories.some(c => c.name === item.category) && item.category) {
      catSelect.innerHTML += `<option value="${escapeHtml(item.category)}">${escapeHtml(item.category)}</option>`;
    }
    catSelect.value = item.category || costCategories[0].name;
    onEditCostModalCategoryChange();
  }

  document.getElementById('editCostLineIdInput').value = item.costId;
  document.getElementById('editCostModalCaseIdLabel').textContent = item.caseId;
  document.getElementById('editCostCaseIdInput').value = item.caseId;
  document.getElementById('editCostDateInput').value = item.costDate || todayStr;
  document.getElementById('editCostSubItemInput').value = item.subItem || '';
  document.getElementById('editCostImpactSelect').value = item.impactType || 'Actual Cost';
  document.getElementById('editCostAmountInput').value = parseAmount(item.amount);
  document.getElementById('editCostStatusSelect').value = normalizeApprovalStatus(item.approvalStatus);
  document.getElementById('editCostNoteInput').value = item.note || '';

  document.getElementById('editCostLineInHubModal').classList.remove('hidden');
  if (typeof lucide !== 'undefined') lucide.createIcons();
}

function closeEditCostLineModal() {
  document.getElementById('editCostLineInHubModal').classList.add('hidden');
}

async function submitEditCostLineInHub(e) {
  e.preventDefault();
  const costId = document.getElementById('editCostLineIdInput').value;
  const idx = costDetails.findIndex(x => x.costId === costId);
  if (idx === -1) return;

  const targetCaseId = (document.getElementById('editCostCaseIdInput').value || '').trim().toUpperCase();
  if (!targetCaseId) {
    alert('กรุณาระบุ Case ID');
    return;
  }

  if (!caseLogs.some(c => c.caseId === targetCaseId)) {
    alert(`ไม่พบ Case ID "${targetCaseId}" ในระบบ กรุณาสร้างเคสหลักก่อนหรือระบุ Case ID ที่มีอยู่จริง`);
    return;
  }

  const updatedItem = {
    ...costDetails[idx],
    caseId: targetCaseId,
    costDate: document.getElementById('editCostDateInput').value || todayStr,
    category: document.getElementById('editCostCategorySelect').value,
    subItem: document.getElementById('editCostSubItemInput').value.trim() || 'ไม่ระบุรายการย่อย',
    impactType: document.getElementById('editCostImpactSelect').value,
    amount: parseAmount(document.getElementById('editCostAmountInput').value),
    approvalStatus: normalizeApprovalStatus(document.getElementById('editCostStatusSelect').value),
    note: document.getElementById('editCostNoteInput').value.trim()
  };

  costDetails[idx] = updatedItem;
  expandedCaseIds.add(targetCaseId);
  saveRelationalAndRender();
  closeEditCostLineModal();

  const parentCase = caseLogs.find(c => c.caseId === targetCaseId);
  const caseCosts = costDetails.filter(x => x.caseId === targetCaseId);
  if (parentCase) {
    await pushSyncActionToSheet({
      action: 'upsert_case_and_costs',
      caseLog: parentCase,
      costItems: caseCosts
    });
  }

  triggerOutlookToast(`แก้ไขรายการค่าใช้จ่ายในเคส ${targetCaseId} เรียบร้อยแล้ว`);
}

// ลบรายการค่าใช้จ่ายรายตัว (ไม่ลบเคสหลัก)
async function deleteCostLineById(costId) {
  const target = costDetails.find(x => x.costId === costId);
  if (!target) return;
  if (!confirm(`ต้องการลบรายการค่าใช้จ่าย "${target.subItem}" (${formatBaht(target.amount)}) ในเคส ${target.caseId} ใช่หรือไม่?`)) return;

  costDetails = costDetails.filter(x => x.costId !== costId);
  saveRelationalAndRender();
  await pushSyncActionToSheet({ action: 'delete_cost_item', costId });
  triggerOutlookToast(`ลบรายการ "${target.subItem}" ออกจาก ${target.caseId} แล้ว`);
}

// ลบทั้งเคส (รวมรายการค่าใช้จ่ายทั้งหมดของเคสนั้น)
async function deleteCaseById(caseId) {
  const count = costDetails.filter(x => x.caseId === caseId).length;
  if (!confirm(`ต้องการลบเคส "${caseId}" และรายการค่าใช้จ่ายที่ผูกอยู่ทั้งหมด (${count} รายการ) ใช่หรือไม่?`)) return;

  caseLogs = caseLogs.filter(c => c.caseId !== caseId);
  costDetails = costDetails.filter(x => x.caseId !== caseId);
  expandedCaseIds.delete(caseId);
  selectedHubCaseIds.delete(caseId);
  saveRelationalAndRender();
  await pushSyncActionToSheet({ action: 'delete_case', caseId });
  triggerOutlookToast(`ลบเคส ${caseId} เรียบร้อยแล้ว (เคสถัดไปจะรันต่อที่ ${generateNextCaseId(1)})`);
}

async function changeCaseHub(caseId, newHub) {
  const c = caseLogs.find(x => x.caseId === caseId);
  if (!c) return;
  c.hubOwner = newHub;
  saveRelationalAndRender();
  await pushSyncActionToSheet({ action: 'update_case_hub', caseId, hubOwner: newHub });
}

function toggleSelectHubCase(caseId, isChecked) {
  if (isChecked) selectedHubCaseIds.add(caseId);
  else selectedHubCaseIds.delete(caseId);
  renderHubAllViews();
}

function toggleSelectAllHubCases(isChecked) {
  const scopedCases = getScopedCases();
  scopedCases.forEach(c => {
    if (isChecked) selectedHubCaseIds.add(c.caseId);
    else selectedHubCaseIds.delete(c.caseId);
  });
  renderHubAllViews();
}

function clearHubSelection() {
  selectedHubCaseIds.clear();
  renderHubAllViews();
}

function updateHubSelectionUI(scopedCases) {
  const validCaseIds = new Set(caseLogs.map(c => c.caseId));
  for (const cid of Array.from(selectedHubCaseIds)) {
    if (!validCaseIds.has(cid)) selectedHubCaseIds.delete(cid);
  }

  const bar = document.getElementById('hubSelectionBar');
  const countEl = document.getElementById('hubSelectedCount');
  if (bar && countEl) {
    if (selectedHubCaseIds.size > 0) {
      bar.classList.remove('hidden');
      bar.classList.add('inline-flex');
      countEl.textContent = selectedHubCaseIds.size;
    } else {
      bar.classList.add('hidden');
      bar.classList.remove('inline-flex');
      countEl.textContent = '0';
    }
  }

  const allChecked = scopedCases.length > 0 && scopedCases.every(c => selectedHubCaseIds.has(c.caseId));
  const someChecked = scopedCases.some(c => selectedHubCaseIds.has(c.caseId));
  ['hubSelectAllCasesCheckbox', 'hubSelectAllCostsCheckbox'].forEach(id => {
    const cb = document.getElementById(id);
    if (cb) {
      cb.checked = allChecked;
      cb.indeterminate = !allChecked && someChecked;
    }
  });
}

function renderHubAllViews() {
  const scopedCases = getScopedCases();
  updateHubSelectionUI(scopedCases);
  const scopedCaseIds = new Set(scopedCases.map(c => c.caseId));
  const scopedCosts = costDetails.filter(item => scopedCaseIds.has(item.caseId));

  let actualTotal = 0, discountTotal = 0, estimatedTotal = 0;
  scopedCosts.forEach(item => {
    if (isExcludedApprovalStatus(item.approvalStatus)) return;
    const amt = parseAmount(item.amount);
    if (item.impactType === 'Discount / Revenue Loss') discountTotal += amt;
    else if (item.impactType === 'Estimated / Opportunity Cost') estimatedTotal += amt;
    else actualTotal += amt;
  });

  document.getElementById('kpiTotalCases').textContent = scopedCases.length;
  document.getElementById('kpiTotalCostItems').textContent = scopedCosts.length;
  document.getElementById('kpiActualAmount').textContent = formatBaht(actualTotal);
  document.getElementById('kpiDiscountAmount').textContent = formatBaht(discountTotal);
  document.getElementById('kpiEstimatedAmount').textContent = formatBaht(estimatedTotal);
  document.getElementById('kpiGrandTotalAmount').textContent = formatBaht(actualTotal + discountTotal + estimatedTotal);

  renderHubCaseTable(scopedCases);
  renderHubCostTable(scopedCosts, scopedCases);
}

function renderHubCaseTable(scopedCases) {
  const tbody = document.getElementById('hubCaseTableBody');
  if (!tbody) return;

  if (!scopedCases.length) {
    tbody.innerHTML = `<tr><td colspan="11" class="px-4 py-8 text-center text-slate-400">ยังไม่มีข้อมูลเคสในมุมมองนี้ (เคสถัดไปจะรันต่อจากลำดับล่าสุด: ${escapeHtml(generateNextCaseId(1))})</td></tr>`;
    return;
  }

  tbody.innerHTML = scopedCases.map((c, idx) => {
    const hub = classifyBillToHub(c);
    const caseCosts = costDetails.filter(x => x.caseId === c.caseId);
    const isExpanded = expandedCaseIds.has(c.caseId);

    let cActual = 0, cDiscount = 0, cEst = 0;
    caseCosts.forEach(item => {
      if (isExcludedApprovalStatus(item.approvalStatus)) return;
      const amt = parseAmount(item.amount);
      if (item.impactType === 'Discount / Revenue Loss') cDiscount += amt;
      else if (item.impactType === 'Estimated / Opportunity Cost') cEst += amt;
      else cActual += amt;
    });

    const isSelected = selectedHubCaseIds.has(c.caseId);
    const mainRow = `
      <tr class="${isSelected ? 'bg-blue-50/70' : 'hover:bg-slate-50'} transition align-top">
        <td class="px-2 py-2.5 text-center">
          <input type="checkbox" ${isSelected ? 'checked' : ''} onchange="toggleSelectHubCase('${escapeHtml(c.caseId)}', this.checked)"
            class="w-3.5 h-3.5 rounded accent-[#AE232A] cursor-pointer" title="เลือกเคส ${escapeHtml(c.caseId)}" />
        </td>
        <td class="px-2.5 py-2.5 text-center font-semibold text-slate-500">${idx + 1}</td>
        <td class="px-2.5 py-2.5 whitespace-nowrap">
          <div class="font-bold text-[#1B3668] text-sm">${escapeHtml(c.caseId)}</div>
          <select onchange="changeCaseHub('${escapeHtml(c.caseId)}', this.value)"
            class="mt-1 text-[10px] font-semibold border rounded px-1.5 py-0.5 ${hub === 'RM' ? 'text-[#AE232A] border-red-300 bg-red-50' : 'text-emerald-800 border-emerald-300 bg-emerald-50'}">
            <option value="RM" ${hub === 'RM' ? 'selected' : ''}>RM</option>
            <option value="QC" ${hub === 'QC' ? 'selected' : ''}>QC</option>
          </select>
        </td>
        <td class="px-2.5 py-2.5 whitespace-nowrap">${escapeHtml(formatDateDDMMYYYY(c.date))}</td>
        <td class="px-2.5 py-2.5">
          <div class="font-semibold text-slate-800">${escapeHtml(c.patientName || '-')}</div>
          <div class="text-[11px] text-slate-500">HN: ${escapeHtml(c.hn || '-')}</div>
          <div class="text-[11px] text-slate-500">EN/VN: ${escapeHtml(c.enVn || '-')}</div>
        </td>
        <td class="px-2.5 py-2.5">
          <div class="text-[11px]"><span class="font-medium text-slate-600">Occ:</span> ${escapeHtml(c.occNo || '-')}</div>
          <div class="text-[10px] text-[#AE232A]">${escapeHtml(c.occLevel || '')}</div>
          <div class="text-[11px] mt-0.5"><span class="font-medium text-slate-600">Com:</span> ${escapeHtml(c.comNo || '-')}</div>
          <div class="text-[10px] text-amber-700">${escapeHtml(c.comLevel || '')}</div>
        </td>
        <td class="px-2.5 py-2.5">
          <div class="font-semibold text-[#1B3668]">${escapeHtml(c.dept)}</div>
          <div class="text-[11px] text-slate-500">${escapeHtml(c.systemWork || '-')}</div>
        </td>
        <td class="px-2.5 py-2.5 max-w-xs">
          <div class="font-bold text-slate-800">${escapeHtml(c.topic || '-')}</div>
          <span class="inline-block my-0.5 px-1.5 py-0.5 rounded bg-red-50 text-[#AE232A] text-[10px] font-medium">${escapeHtml(c.errorType || '-')}</span>
          <div class="text-[11px] text-slate-600">${escapeHtml(c.detail || '-')}</div>
        </td>
        <td class="px-2.5 py-2.5 max-w-[180px]">
          <div class="text-[11px] text-emerald-800 font-medium">${escapeHtml(c.improvement || '-')}</div>
          ${c.note ? `<div class="text-[10px] text-slate-400 mt-0.5">หมายเหตุ: ${escapeHtml(c.note)}</div>` : ''}
        </td>
        <td class="px-2.5 py-2.5 text-right whitespace-nowrap">
          <div class="font-bold text-sm text-slate-900">${formatBaht(cActual + cDiscount + cEst)}</div>
          <div class="text-[10px] text-[#AE232A]">จ่ายจริง: ${formatBaht(cActual)}</div>
          ${cDiscount > 0 ? `<div class="text-[10px] text-amber-700">ส่วนลด: ${formatBaht(cDiscount)}</div>` : ''}
          ${cEst > 0 ? `<div class="text-[10px] text-[#1B3668]">ประมาณการ: ${formatBaht(cEst)}</div>` : ''}
        </td>
        <td class="px-2.5 py-2.5 text-center whitespace-nowrap space-y-1">
          <button type="button" onclick="toggleExpandCase('${escapeHtml(c.caseId)}')"
            class="w-full px-2.5 py-1 rounded bg-blue-50 hover:bg-blue-100 text-[#1B3668] font-semibold border border-blue-200 text-[11px]">
            ${isExpanded ? '▲ ซ่อน' : '▼ ดู'} (${caseCosts.length} รายการ)
          </button>
          <button type="button" onclick="openEditCaseModal('${escapeHtml(c.caseId)}')"
            class="w-full px-2.5 py-1 rounded bg-amber-50 hover:bg-amber-100 text-amber-800 font-semibold border border-amber-200 text-[11px]">
            ✏️ แก้ไขข้อมูลเคส
          </button>
          <button type="button" onclick="openAddCostModal('${escapeHtml(c.caseId)}')"
            class="w-full px-2.5 py-1 rounded bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-semibold border border-emerald-200 text-[11px]">
            + เพิ่มค่าใช้จ่าย
          </button>
          <button type="button" onclick="deleteCaseById('${escapeHtml(c.caseId)}')"
            class="w-full px-2.5 py-1 rounded bg-red-50 hover:bg-red-100 text-[#AE232A] font-semibold border border-red-200 text-[11px]">
            🗑 ลบเคสนี้
          </button>
        </td>
      </tr>
    `;

    const subRows = isExpanded ? `
      <tr class="bg-slate-50/90">
        <td colspan="11" class="px-4 py-3 border-b border-slate-200">
          <div class="text-[11px] font-bold text-[#1B3668] mb-2">รายการค่าใช้จ่ายภายใต้ Case ID: ${escapeHtml(c.caseId)}</div>
          <div class="overflow-x-auto border border-slate-200 rounded-lg bg-white">
            <table class="min-w-full divide-y divide-slate-200 text-[11px]">
              <thead class="bg-slate-100 text-slate-700">
                <tr>
                  <th class="px-2.5 py-1.5 text-left">Case ID</th>
                  <th class="px-2.5 py-1.5 text-left">หมวดหลัก</th>
                  <th class="px-2.5 py-1.5 text-left">รายการย่อย</th>
                  <th class="px-2.5 py-1.5 text-left">ผลกระทบทางการเงิน</th>
                  <th class="px-2.5 py-1.5 text-left">วันที่เกิดค่าใช้จ่าย</th>
                  <th class="px-2.5 py-1.5 text-right">จำนวนเงิน (บาท)</th>
                  <th class="px-2.5 py-1.5 text-center">สถานะอนุมัติ</th>
                  <th class="px-2.5 py-1.5 text-left">หมายเหตุ</th>
                  <th class="px-2.5 py-1.5 text-center">จัดการ</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                ${caseCosts.map(item => `
                  <tr>
                    <td class="px-2.5 py-1.5 font-semibold text-[#1B3668]">${escapeHtml(item.caseId)}</td>
                    <td class="px-2.5 py-1.5 font-medium">${escapeHtml(item.category)}</td>
                    <td class="px-2.5 py-1.5">${escapeHtml(item.subItem)}</td>
                    <td class="px-2.5 py-1.5"><span class="px-1.5 py-0.5 rounded text-[10px] font-medium ${getImpactBadgeClass(item.impactType)}">${escapeHtml(item.impactType)}</span></td>
                    <td class="px-2.5 py-1.5">${escapeHtml(formatDateDDMMYYYY(item.costDate))}</td>
                    <td class="px-2.5 py-1.5 text-right font-bold text-[#AE232A]">${parseAmount(item.amount).toLocaleString('th-TH', { minimumFractionDigits: 2 })}</td>
                    <td class="px-2.5 py-1.5 text-center">
                      <select onchange="updateCostLineStatus('${escapeHtml(item.costId)}', this.value)"
                        class="text-[11px] font-semibold border rounded px-2 py-0.5 ${getStatusBadgeClass(item.approvalStatus)}">
                        ${buildApprovalStatusOptionsHtml(item.approvalStatus)}
                      </select>
                    </td>
                    <td class="px-2.5 py-1.5 text-slate-500">${escapeHtml(item.note || '-')}</td>
                    <td class="px-2.5 py-1.5 text-center whitespace-nowrap space-x-1">
                      <button type="button" onclick="openEditCostLineModal('${escapeHtml(item.costId)}')"
                        class="px-2 py-0.5 rounded bg-amber-50 hover:bg-amber-100 text-amber-800 font-semibold border border-amber-200 text-[10px]" title="แก้ไขรายการนี้">
                        ✏️ แก้ไข
                      </button>
                      <button type="button" onclick="deleteCostLineById('${escapeHtml(item.costId)}')"
                        class="px-2 py-0.5 rounded bg-red-50 hover:bg-red-100 text-[#AE232A] font-semibold border border-red-200 text-[10px]" title="ลบเฉพาะรายการนี้">
                        ✕ ลบ
                      </button>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </td>
      </tr>
    ` : '';

    return mainRow + subRows;
  }).join('');
}

function renderHubCostTable(scopedCosts, scopedCases) {
  const tbody = document.getElementById('hubCostTableBody');
  if (!tbody) return;

  if (!scopedCosts.length) {
    tbody.innerHTML = `<tr><td colspan="12" class="px-4 py-8 text-center text-slate-400">ยังไม่มีรายการค่าใช้จ่าย</td></tr>`;
    return;
  }

  const caseOrderMap = new Map(scopedCases.map((c, idx) => [c.caseId, idx]));
  const sortedCosts = [...scopedCosts].sort((a, b) => {
    if (hubDateSortOrder === 'DATE_DESC') {
      return String(b.costDate || '').localeCompare(String(a.costDate || ''));
    } else if (hubDateSortOrder === 'DATE_ASC') {
      return String(a.costDate || '').localeCompare(String(b.costDate || ''));
    } else if (hubDateSortOrder === 'MONTH_DESC') {
      return extractYearMonthKey(b.costDate).localeCompare(extractYearMonthKey(a.costDate));
    } else if (hubDateSortOrder === 'MONTH_ASC') {
      return extractYearMonthKey(a.costDate).localeCompare(extractYearMonthKey(b.costDate));
    }
    return (caseOrderMap.get(a.caseId) ?? 9999) - (caseOrderMap.get(b.caseId) ?? 9999);
  });

  const caseMap = new Map(scopedCases.map(c => [c.caseId, c]));
  tbody.innerHTML = sortedCosts.map((item, idx) => {
    const parent = caseMap.get(item.caseId) || {};
    const isSelected = selectedHubCaseIds.has(item.caseId);
    return `
      <tr class="${isSelected ? 'bg-blue-50/70' : 'hover:bg-slate-50'}">
        <td class="px-2 py-2 text-center">
          <input type="checkbox" ${isSelected ? 'checked' : ''} onchange="toggleSelectHubCase('${escapeHtml(item.caseId)}', this.checked)"
            class="w-3.5 h-3.5 rounded accent-[#AE232A] cursor-pointer" title="เลือกเคส ${escapeHtml(item.caseId)}" />
        </td>
        <td class="px-2.5 py-2 text-center font-semibold text-slate-500">${idx + 1}</td>
        <td class="px-2.5 py-2 font-bold text-[#1B3668] whitespace-nowrap">${escapeHtml(item.caseId)}</td>
        <td class="px-2.5 py-2 whitespace-nowrap">${escapeHtml(formatDateDDMMYYYY(item.costDate))}</td>
        <td class="px-2.5 py-2">
          <div class="font-medium text-slate-800">${escapeHtml(parent.patientName || parent.hn || '-')}</div>
          <div class="text-[11px] text-slate-500">${escapeHtml(parent.dept || '-')}</div>
        </td>
        <td class="px-2.5 py-2 font-medium text-[#1B3668]">${escapeHtml(item.category)}</td>
        <td class="px-2.5 py-2">${escapeHtml(item.subItem)}</td>
        <td class="px-2.5 py-2"><span class="px-2 py-0.5 rounded text-[11px] font-medium ${getImpactBadgeClass(item.impactType)}">${escapeHtml(item.impactType)}</span></td>
        <td class="px-2.5 py-2 text-right font-bold text-[#AE232A]">${parseAmount(item.amount).toLocaleString('th-TH', { minimumFractionDigits: 2 })}</td>
        <td class="px-2.5 py-2 text-center">
          <select onchange="updateCostLineStatus('${escapeHtml(item.costId)}', this.value)"
            class="text-xs font-semibold border rounded-lg px-2 py-1 ${getStatusBadgeClass(item.approvalStatus)}">
            ${buildApprovalStatusOptionsHtml(item.approvalStatus)}
          </select>
        </td>
        <td class="px-2.5 py-2 text-slate-600">${escapeHtml(item.note || '-')}</td>
        <td class="px-2.5 py-2 text-center whitespace-nowrap space-x-1">
          <button type="button" onclick="openEditCostLineModal('${escapeHtml(item.costId)}')"
            class="px-2 py-1 rounded bg-amber-50 hover:bg-amber-100 text-amber-800 font-semibold border border-amber-200 text-[11px]" title="แก้ไขรายการนี้">
            ✏️ แก้ไข
          </button>
          <button type="button" onclick="deleteCostLineById('${escapeHtml(item.costId)}')"
            class="px-2 py-1 rounded bg-red-50 hover:bg-red-100 text-[#AE232A] font-semibold border border-red-200 text-[11px]" title="ลบรายการนี้">
            ✕ ลบ
          </button>
        </td>
      </tr>
    `;
  }).join('');
}

function getImpactBadgeClass(impact) {
  if (impact === 'Discount / Revenue Loss') return 'bg-amber-50 text-amber-800 border border-amber-200';
  if (impact === 'Estimated / Opportunity Cost') return 'bg-blue-50 text-[#1B3668] border border-blue-200';
  return 'bg-red-50 text-[#AE232A] border border-red-200';
}

function getStatusBadgeClass(status) {
  const normalized = normalizeApprovalStatus(status);
  if (normalized === 'เสร็จสิ้น') {
    return 'bg-emerald-50 text-emerald-700 border-emerald-300';
  }
  if (normalized === 'ไม่สำเร็จ') {
    return 'bg-red-50 text-[#AE232A] border-red-300';
  }
  if (normalized === 'รออนุมัติ') {
    return 'bg-amber-50 text-amber-700 border-amber-300';
  }
  return 'bg-slate-100 text-slate-700 border-slate-300';
}

function formatBaht(num) {
  const val = Math.round((Number(num) || 0) * 100) / 100;
  return '฿' + val.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

// ==================== SEPARATE NOTIFICATION (RM / QC) & SEPARATE EXPORT ====================
function getNotifyConfig() {
  try {
    const saved = JSON.parse(localStorage.getItem(NOTIFY_STORAGE_KEY) || '{}');
    return {
      rmEmails: (saved.rmEmails || '').trim(),
      qcEmails: (saved.qcEmails || '').trim(),
      webhookUrl: (saved.webhookUrl || '').trim()
    };
  } catch (_) {
    return { rmEmails: '', qcEmails: '', webhookUrl: '' };
  }
}

function resetWebhookToDefault() {
  const input = document.getElementById('powerAutomateWebhookUrl');
  if (input) input.value = DEFAULT_APPS_SCRIPT_WEBHOOK_URL;
}

function openNotifySettingsModal() {
  const saved = getNotifyConfig();
  document.getElementById('rmNotifyEmails').value = saved.rmEmails || '';
  document.getElementById('qcNotifyEmails').value = saved.qcEmails || '';
  document.getElementById('powerAutomateWebhookUrl').value = saved.webhookUrl || DEFAULT_APPS_SCRIPT_WEBHOOK_URL;
  document.getElementById('notifySettingsModal').classList.remove('hidden');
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
  syncRecordsFromGoogleSheet();
  triggerOutlookToast('บันทึกการตั้งค่าอีเมลและ Google Sheets URL เรียบร้อยแล้ว');
}

// 1. ปุ่มส่งแจ้งเตือนแยกโดดๆ (RM หรือ QC)
async function sendHubNotificationOnly(targetHub) {
  const hubFullName = targetHub === 'RM' ? '1. Risk Management (RM)' : '2. Quality Center (QC)';
  const notifyCfg = getNotifyConfig();
  const recipientEmails = targetHub === 'RM' ? notifyCfg.rmEmails : notifyCfg.qcEmails;

  if (!recipientEmails) {
    alert(`ยังไม่ได้ระบุอีเมลผู้รับสำหรับ ${hubFullName}\nกรุณากดปุ่ม "ตั้งค่าแจ้งเตือน & Sync" มุมขวาบนเพื่อกรอกอีเมลก่อนครับ`);
    openNotifySettingsModal();
    return;
  }

  const hasSelection = selectedHubCaseIds.size > 0;
  const hubCases = applyHubDateFilterAndSort(
    caseLogs.filter(c => classifyBillToHub(c) === targetHub && (!hasSelection || selectedHubCaseIds.has(c.caseId)))
  );
  if (!hubCases.length) {
    alert(
      hasSelection
        ? `ไม่พบข้อมูลเคสที่คุณเลือกไว้ในกลุ่ม ${hubFullName} (กรุณาตรวจสอบว่าเคสที่เลือกอยู่ในฝ่าย ${targetHub} หรือล้างการเลือกเพื่อส่งทั้งหมด)`
        : `ยังไม่มีข้อมูลเคสในกลุ่ม ${hubFullName} สำหรับส่งแจ้งเตือน`
    );
    return;
  }

  const hubCaseIds = new Set(hubCases.map(c => c.caseId));
  const hubCosts = costDetails.filter(item => hubCaseIds.has(item.caseId));

  let actual = 0, discount = 0, est = 0, prepareCount = 0, pendingApprovalCount = 0;
  hubCosts.forEach(item => {
    const normStatus = normalizeApprovalStatus(item.approvalStatus);
    if (normStatus === 'ไม่สำเร็จ') return;
    if (normStatus === 'รอจัดทำ') prepareCount++;
    if (normStatus === 'รออนุมัติ') pendingApprovalCount++;
    const amt = parseAmount(item.amount);
    if (item.impactType === 'Discount / Revenue Loss') discount += amt;
    else if (item.impactType === 'Estimated / Opportunity Cost') est += amt;
    else actual += amt;
  });
  const pendingCount = prepareCount + pendingApprovalCount;

  const baseUrl = window.location.href.split('?')[0].split('#')[0];
  const portalLink = `${baseUrl}?hub=${targetHub.toLowerCase()}`;
  const caseRowsHtml = hubCases.slice(0, 15).map(c => `
    <tr>
      <td style="padding:6px 8px;border:1px solid #cbd5e1;"><b>${escapeHtml(c.caseId)}</b></td>
      <td style="padding:6px 8px;border:1px solid #cbd5e1;">${escapeHtml(c.date)}</td>
      <td style="padding:6px 8px;border:1px solid #cbd5e1;">${escapeHtml(c.dept)}</td>
      <td style="padding:6px 8px;border:1px solid #cbd5e1;">${escapeHtml(c.topic || '-')}</td>
    </tr>
  `).join('');

  triggerOutlookToast(`กำลังส่งอีเมลแจ้งเตือน ${hubFullName} ไปที่ ${recipientEmails}...`);

  const result = await pushSyncActionToSheet({
    action: 'send_notification_only',
    targetHub,
    email: recipientEmails,
    subject: `[แจ้งเตือน COPQ] สรุปเคสฝ่าย ${hubFullName} (${hubCases.length} เคส | รอดำเนินการ ${pendingCount} รายการ | จ่ายจริง ${formatBaht(actual)})`,
    message: `
      <div style="font-family: Tahoma, sans-serif; color: #1e293b; line-height: 1.6;">
        <h3 style="color: #1B3668; margin-bottom: 6px;">เรียนผู้รับผิดชอบฝ่าย ${hubFullName}</h3>
        <p>ระบบ <b>COPQ Status Hub</b> ขอแจ้งสรุปรายการเคสและค่าใช้จ่ายที่รอดำเนินการตรวจสอบ/อนุมัติ:</p>
        <ul>
          <li><b>จำนวนเคสทั้งหมด:</b> ${hubCases.length} เคส (${hubCosts.length} รายการค่าใช้จ่าย | รอจัดทำ ${prepareCount} | รออนุมัติ ${pendingApprovalCount} รายการ)</li>
          <li><b>ต้นทุนจ่ายจริง (Actual Cost):</b> ${formatBaht(actual)}</li>
          <li><b>ส่วนลด/รายได้ที่ลดลง (Discount/Loss):</b> ${formatBaht(discount)}</li>
          <li><b>ต้นทุนประมาณการ/เสียโอกาส (Estimated):</b> ${formatBaht(est)}</li>
        </ul>
        <table style="border-collapse:collapse;width:100%;font-size:13px;margin:12px 0;">
          <thead>
            <tr style="background:#1B3668;color:#ffffff;">
              <th style="padding:6px 8px;border:1px solid #1B3668;text-align:left;">Case ID</th>
              <th style="padding:6px 8px;border:1px solid #1B3668;text-align:left;">วันที่</th>
              <th style="padding:6px 8px;border:1px solid #1B3668;text-align:left;">แผนก</th>
              <th style="padding:6px 8px;border:1px solid #1B3668;text-align:left;">หัวข้อ (Topic)</th>
            </tr>
          </thead>
          <tbody>${caseRowsHtml}</tbody>
        </table>
        <p><b>คลิกเข้าตรวจสอบและอนุมัติในระบบ:</b> <a href="${portalLink}">${portalLink}</a></p>
      </div>
    `
  });

  if (result && result.status === 'error') {
    alert(`ส่งแจ้งเตือนไม่สำเร็จ: ${result.message || 'กรุณาตรวจสอบสิทธิ์ MailApp ใน Apps Script'}`);
  } else {
    triggerOutlookToast(`ส่งแจ้งเตือน ${hubFullName} ไปยัง (${recipientEmails}) เรียบร้อยแล้ว`);
  }
}

// 2. กลุ่ม Export แยกเฉพาะ RM หรือ QC (เลือกได้ทั้ง Excel และ CSV — รองรับการส่งออกเฉพาะเคสที่ติ๊กเลือกใน Hub)
function exportHubFile(targetHub, format) {
  const hasSelection = selectedHubCaseIds.size > 0;
  const hubCases = applyHubDateFilterAndSort(
    caseLogs.filter(c => classifyBillToHub(c) === targetHub && (!hasSelection || selectedHubCaseIds.has(c.caseId)))
  );
  if (!hubCases.length) {
    const hubName = targetHub === 'RM' ? '1. Risk Management (RM)' : '2. Quality Center (QC)';
    alert(
      hasSelection
        ? `ไม่พบข้อมูลเคสที่คุณเลือกไว้ในกลุ่ม ${hubName} สำหรับ Export`
        : `ยังไม่มีข้อมูลในกลุ่ม ${hubName} สำหรับ Export`
    );
    return;
  }

  const hubCaseIds = new Set(hubCases.map(c => c.caseId));
  const hubCosts = costDetails.filter(item => hubCaseIds.has(item.caseId));
  const suffix = hasSelection ? '_Selected' : '';

  if (format === 'csv') {
    downloadRelationalCsv(hubCases, hubCosts, `COPQ_${targetHub}${suffix}_${todayStr}.csv`);
  } else {
    downloadRelationalExcel(hubCases, hubCosts, `COPQ_${targetHub}${suffix}_${todayStr}.xlsx`);
  }
}

function exportToExcel() {
  const hasSelection = selectedHubCaseIds.size > 0;
  const scopedCases = getScopedCases().filter(c => !hasSelection || selectedHubCaseIds.has(c.caseId));
  if (!scopedCases.length) {
    alert(hasSelection ? 'ไม่พบข้อมูลเคสที่เลือกไว้ในมุมมองปัจจุบันสำหรับ Export' : 'ยังไม่มีข้อมูลสำหรับ Export');
    return;
  }
  const scopedIds = new Set(scopedCases.map(c => c.caseId));
  const scopedCosts = costDetails.filter(x => scopedIds.has(x.caseId));
  const filePrefix = hasSelection ? 'COPQ_Hub_Selected' : 'COPQ_Hub_All';
  downloadRelationalExcel(scopedCases, scopedCosts, `${filePrefix}_${todayStr}.xlsx`);
}

function exportToCSV() {
  const hasSelection = selectedHubCaseIds.size > 0;
  const scopedCases = getScopedCases().filter(c => !hasSelection || selectedHubCaseIds.has(c.caseId));
  if (!scopedCases.length) {
    alert(hasSelection ? 'ไม่พบข้อมูลเคสที่เลือกไว้ในมุมมองปัจจุบันสำหรับ Export' : 'ยังไม่มีข้อมูลสำหรับ Export');
    return;
  }
  const scopedIds = new Set(scopedCases.map(c => c.caseId));
  const scopedCosts = costDetails.filter(x => scopedIds.has(x.caseId));
  const filePrefix = hasSelection ? 'COPQ_PowerBI_Selected' : 'COPQ_PowerBI_All';
  downloadRelationalCsv(scopedCases, scopedCosts, `${filePrefix}_${todayStr}.csv`);
}

function downloadRelationalExcel(casesList, costsList, fileName) {
  const wsCases = XLSX.utils.json_to_sheet(casesList.map((c, i) => ({
    'No.': i + 1, 'Case_ID': c.caseId, 'Hub': classifyBillToHub(c), 'วันที่': c.date,
    'HN': c.hn, 'EN_VN': c.enVn, 'Patient_Name': c.patientName,
    'Occ_No': c.occNo, 'Com_No': c.comNo, 'Occurrence_Level': c.occLevel, 'Complaint_Level': c.comLevel,
    'ระบบงาน': c.systemWork, 'แผนก': c.dept, 'Topic': c.topic, 'Error': c.errorType,
    'Detail': c.detail, 'Improvement': c.improvement, 'หมายเหตุ': c.note, 'ผู้รับผิดชอบ': c.owner
  })));

  const wsCosts = XLSX.utils.json_to_sheet(costsList.map((item, i) => ({
    'No.': i + 1, 'Case_ID': item.caseId, 'หมวดหลัก': item.category, 'รายการย่อย': item.subItem,
    'ประเภทผลกระทบทางการเงิน': item.impactType, 'วันที่เกิดค่าใช้จ่าย': item.costDate,
    'จำนวนเงิน_บาท': parseAmount(item.amount), 'สถานะการอนุมัติ': item.approvalStatus, 'หมายเหตุ': item.note
  })));

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, wsCases, 'Case_Log');
  XLSX.utils.book_append_sheet(wb, wsCosts, 'Cost_Detail');
  XLSX.writeFile(wb, fileName);
}

function downloadRelationalCsv(casesList, costsList, fileName) {
  const caseMap = new Map(casesList.map(c => [c.caseId, c]));
  const headers = [
    'Case_ID', 'Hub', 'Case_Date', 'HN', 'EN_VN', 'Patient_Name', 'Occ_No', 'Com_No',
    'Occurrence_Level', 'Complaint_Level', 'System_Work', 'Department', 'Topic', 'Error',
    'Cost_Category', 'Cost_SubItem', 'Financial_Impact_Type', 'Cost_Date', 'Amount_THB', 'Approval_Status', 'Note'
  ];
  const csvRows = [headers.join(',')];

  costsList.forEach(item => {
    const c = caseMap.get(item.caseId) || {};
    csvRows.push([
      item.caseId, classifyBillToHub(c), c.date || '',
      `"${String(c.hn || '').replace(/"/g, '""')}"`,
      `"${String(c.enVn || '').replace(/"/g, '""')}"`,
      `"${String(c.patientName || '').replace(/"/g, '""')}"`,
      `"${String(c.occNo || '').replace(/"/g, '""')}"`,
      `"${String(c.comNo || '').replace(/"/g, '""')}"`,
      `"${String(c.occLevel || '').replace(/"/g, '""')}"`,
      `"${String(c.comLevel || '').replace(/"/g, '""')}"`,
      `"${String(c.systemWork || '').replace(/"/g, '""')}"`,
      `"${String(c.dept || '').replace(/"/g, '""')}"`,
      `"${String(c.topic || '').replace(/"/g, '""')}"`,
      `"${String(c.errorType || '').replace(/"/g, '""')}"`,
      `"${String(item.category || '').replace(/"/g, '""')}"`,
      `"${String(item.subItem || '').replace(/"/g, '""')}"`,
      `"${String(item.impactType || '').replace(/"/g, '""')}"`,
      item.costDate || '', parseAmount(item.amount),
      `"${String(item.approvalStatus || '').replace(/"/g, '""')}"`,
      `"${String(item.note || '').replace(/"/g, '""')}"`
    ].join(','));
  });

  const blob = new Blob(['\uFEFF' + csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = fileName;
  link.click();
}

async function clearAllRecords() {
  const lastSeq = getHighestCaseSequence();
  const nextIdAfterClear = `C${String(lastSeq + 1).padStart(3, '0')}`;
  if (confirm(`ต้องการล้างข้อมูลทั้งหมดในหน้า Hub ใช่หรือไม่?\n(ระบบจะจำลำดับ Case ID ล่าสุดไว้ รอบถัดไปจะรันต่อที่ ${nextIdAfterClear} อัตโนมัติ)`)) {
    caseLogs = [];
    costDetails = [];
    selectedHubCaseIds.clear();
    saveRelationalAndRender();
    await pushSyncActionToSheet({ action: 'clear' });
    triggerOutlookToast(`ล้างตารางใน Hub เรียบร้อยแล้ว — เคสถัดไปจะรันต่อที่ ${nextIdAfterClear}`);
  }
}

// ==================== AI BILL OCR ====================
function isSupportedOcrFile(file) {
  if (!file) return false;
  const name = String(file.name || '').toLowerCase();
  const type = String(file.type || '').toLowerCase();
  return type.startsWith('image/') || type === 'application/pdf' || name.endsWith('.pdf') || /\.(jpg|jpeg|png|webp|gif|bmp)$/i.test(name);
}

function renderOcrSelectedFilesUI() {
  const box = document.getElementById('ocrFileListBox');
  const previewBox = document.getElementById('ocrPreviewBox');
  const runBtn = document.getElementById('btnRunAi');
  const clearBtn = document.getElementById('btnClearOcrFiles');
  const statusEl = document.getElementById('ocrExtractStatus');

  if (!ocrSelectedFiles.length) {
    if (box) {
      box.innerHTML = '';
      box.classList.add('hidden');
    }
    if (previewBox) {
      previewBox.innerHTML = '<span class="text-xs text-slate-400">ตัวอย่างไฟล์ที่อัปโหลดจะแสดงที่นี่</span>';
    }
    if (runBtn) runBtn.disabled = true;
    if (clearBtn) clearBtn.disabled = true;
    if (statusEl) statusEl.textContent = '';
    return;
  }

  if (box) {
    box.classList.remove('hidden');
    box.innerHTML = ocrSelectedFiles.map((f, i) => {
      const isPdf = f.type === 'application/pdf' || String(f.name || '').toLowerCase().endsWith('.pdf');
      return `
        <div class="flex items-center justify-between text-xs px-2.5 py-1.5 bg-white border rounded hover:bg-slate-50">
          <span class="truncate pr-2">${i + 1}. ${escapeHtml(f.name)} (${isPdf ? 'PDF' : 'Image'})</span>
          <button type="button" onclick="removeSelectedOcrFile(${i})"
            class="shrink-0 w-5 h-5 flex items-center justify-center rounded text-slate-500 hover:text-white hover:bg-[#AE232A] font-bold transition"
            title="ลบไฟล์นี้">✕</button>
        </div>
      `;
    }).join('');
  }

  const firstFile = ocrSelectedFiles[0];
  if (previewBox && firstFile) {
    if (firstFile.type && firstFile.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = e => {
        previewBox.innerHTML = `<img src="${e.target.result}" class="max-h-48 object-contain rounded" />`;
      };
      reader.readAsDataURL(firstFile);
    } else {
      previewBox.innerHTML = `<div class="p-4 text-center text-xs text-[#1B3668] font-medium">📄 เลือกไฟล์ PDF: ${escapeHtml(firstFile.name)} (พร้อมแปลงเป็นภาพและสกัดข้อมูล)</div>`;
    }
  }

  if (runBtn) runBtn.disabled = false;
  if (clearBtn) clearBtn.disabled = false;
  if (statusEl) statusEl.textContent = `พร้อมวิเคราะห์ ${ocrSelectedFiles.length} ไฟล์`;
}

function addFilesToOcrQueue(fileList) {
  const incoming = Array.from(fileList || []).filter(isSupportedOcrFile);
  if (!incoming.length) return;
  ocrSelectedFiles.push(...incoming);
  renderOcrSelectedFilesUI();
}

function handleOcrFile(event) {
  const files = event?.target?.files;
  addFilesToOcrQueue(files);
  if (event?.target) {
    event.target.value = '';
  }
}

function removeSelectedOcrFile(idx) {
  if (idx < 0 || idx >= ocrSelectedFiles.length) return;
  ocrSelectedFiles.splice(idx, 1);
  if (!ocrSelectedFiles.length) {
    clearAllOcrFiles();
  } else {
    renderOcrSelectedFilesUI();
  }
}

function initOcrDragAndDrop() {
  const dropZone = document.getElementById('ocrDropZone');
  if (!dropZone || dropZone.dataset.dndBound === '1') return;
  dropZone.dataset.dndBound = '1';

  ['dragenter', 'dragover'].forEach(evtName => {
    dropZone.addEventListener(evtName, (e) => {
      e.preventDefault();
      e.stopPropagation();
      dropZone.classList.add('border-[#1B3668]', 'bg-blue-50/70');
      dropZone.classList.remove('border-slate-300', 'bg-slate-50');
    });
  });

  ['dragleave', 'dragend'].forEach(evtName => {
    dropZone.addEventListener(evtName, (e) => {
      e.preventDefault();
      e.stopPropagation();
      dropZone.classList.remove('border-[#1B3668]', 'bg-blue-50/70');
      dropZone.classList.add('border-slate-300', 'bg-slate-50');
    });
  });

  dropZone.addEventListener('drop', (e) => {
    e.preventDefault();
    e.stopPropagation();
    dropZone.classList.remove('border-[#1B3668]', 'bg-blue-50/70');
    dropZone.classList.add('border-slate-300', 'bg-slate-50');

    const dtFiles = e.dataTransfer?.files;
    if (dtFiles && dtFiles.length > 0) {
      addFilesToOcrQueue(dtFiles);
    }
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initOcrDragAndDrop);
} else {
  initOcrDragAndDrop();
}

function clearAllOcrFiles() {
  ocrSelectedFiles = [];
  const fileInput = document.getElementById('ocrFileInput');
  if (fileInput) fileInput.value = '';
  const listBox = document.getElementById('ocrFileListBox');
  if (listBox) {
    listBox.innerHTML = '';
    listBox.classList.add('hidden');
  }
  const previewBox = document.getElementById('ocrPreviewBox');
  if (previewBox) {
    previewBox.innerHTML = '<span class="text-xs text-slate-400">ตัวอย่างไฟล์ที่อัปโหลดจะแสดงที่นี่</span>';
  }
  const runBtn = document.getElementById('btnRunAi');
  if (runBtn) runBtn.disabled = true;
  const clearBtn = document.getElementById('btnClearOcrFiles');
  if (clearBtn) clearBtn.disabled = true;
  const statusEl = document.getElementById('ocrExtractStatus');
  if (statusEl) statusEl.textContent = '';
}

function stopBillProcessing() {
  ocrStopRequested = true;
}

// ย่อขนาดภาพให้ความกว้าง/สูงสูงสุดไม่เกิน 1024px และบันทึกเป็น JPEG คุณภาพ 0.80 เพื่อลด prompt_tokens ให้ LM Studio ประมวลผลไวขึ้น 4-5 เท่า
function resizeImageDataUrl(dataUrl, maxSize = 1280, quality = 0.80) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      let { width, height } = img;
      if (width > maxSize || height > maxSize) {
        if (width >= height) {
          height = Math.round((height * maxSize) / width);
          width = maxSize;
        } else {
          width = Math.round((width * maxSize) / height);
          height = maxSize;
        }
      }
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, width, height);
      ctx.drawImage(img, 0, 0, width, height);
      resolve(canvas.toDataURL('image/jpeg', quality));
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}

async function convertPdfToPagesPayload(file, maxPages = Infinity) {
  if (typeof pdfjsLib === 'undefined') {
    throw new Error('ไม่พบไลบรารี pdf.js กรุณารีเฟรชหน้าเว็บ (Ctrl + Shift + R)');
  }
  const arrayBuffer = await file.arrayBuffer();
  const loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(arrayBuffer) });
  const pdf = await loadingTask.promise;
  const numPages = Math.min(pdf.numPages, maxPages);
  const pages = [];

  for (let p = 1; p <= numPages; p++) {
    const page = await pdf.getPage(p);
    const baseViewport = page.getViewport({ scale: 1.0 });
    const maxDim = Math.max(baseViewport.width, baseViewport.height);
    const scale = maxDim > 0 ? Math.min(2.0, 1280 / maxDim) : 1.0;
    const viewport = page.getViewport({ scale });

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    canvas.width = Math.round(viewport.width);
    canvas.height = Math.round(viewport.height);

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    await page.render({ canvasContext: ctx, viewport }).promise;
    const jpegDataUrl = canvas.toDataURL('image/jpeg', 0.80);

    let extractedText = '';
    try {
      const textContent = await page.getTextContent();
      extractedText = textContent.items.map(it => it.str).join(' ').trim();
    } catch (_) { }

    pages.push({ imageDataUrl: jpegDataUrl, extractedText });
  }
  return pages;
}

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = async e => {
      const resized = await resizeImageDataUrl(e.target.result, 1280, 0.80);
      resolve(resized);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

let stagedOcrDocs = [];

const THAI_MONTHS_MAP = {
  'มกราคม': '01', 'ม.ค.': '01', 'ม.ค': '01', 'มค': '01', 'jan': '01', 'january': '01',
  'กุมภาพันธ์': '02', 'ก.พ.': '02', 'ก.พ': '02', 'กพ': '02', 'feb': '02', 'february': '02',
  'มีนาคม': '03', 'มี.ค.': '03', 'มี.ค': '03', 'มีค': '03', 'mar': '03', 'march': '03',
  'เมษายน': '04', 'เม.ย.': '04', 'เม.ย': '04', 'เมย': '04', 'apr': '04', 'april': '04',
  'พฤษภาคม': '05', 'พ.ค.': '05', 'พ.ค': '05', 'พค': '05', 'may': '05',
  'มิถุนายน': '06', 'มิ.ย.': '06', 'มิ.ย': '06', 'มิย': '06', 'jun': '06', 'june': '06',
  'กรกฎาคม': '07', 'ก.ค.': '07', 'ก.ค': '07', 'กค': '07', 'jul': '07', 'july': '07',
  'สิงหาคม': '08', 'ส.ค.': '08', 'ส.ค': '08', 'สค': '08', 'aug': '08', 'august': '08',
  'กันยายน': '09', 'ก.ย.': '09', 'ก.ย': '09', 'กย': '09', 'sep': '09', 'sept': '09', 'september': '09',
  'ตุลาคม': '10', 'ต.ค.': '10', 'ต.ค': '10', 'ตค': '10', 'oct': '10', 'october': '10',
  'พฤศจิกายน': '11', 'พ.ย.': '11', 'พ.ย': '11', 'พย': '11', 'nov': '11', 'november': '11',
  'ธันวาคม': '12', 'ธ.ค.': '12', 'ธ.ค': '12', 'ธค': '12', 'dec': '12', 'december': '12'
};

function normalizeYearToCE(yStr) {
  let y = parseInt(String(yStr || '').replace(/\D/g, ''), 10);
  if (!y) return 0;
  if (y < 100) {
    // 2-digit year: e.g. 68/69 BE -> 2568/2569 -> 2025/2026; 25/26 CE -> 2025/2026
    y = y >= 50 ? 2500 + y : 2000 + y;
  }
  if (y >= 2400) y -= 543;
  return y;
}

function normalizeBillDate(rawDateStr, hintText = '') {
  const thaiNums = '๐๑๒๓๔๕๖๗๘๙';
  const cleanDigits = (s) => String(s || '').replace(/[๐-๙]/g, ch => String(thaiNums.indexOf(ch))).trim();

  const tryParseSingleDate = (str) => {
    const s = cleanDigits(str);
    if (!s) return '';

    // 1. YYYY-MM-DD or YYYY/MM/DD (supports 2569-12-14 -> 2026-12-14)
    let m = s.match(/\b(2[0-9]{3})[\/\-.]([0-9]{1,2})[\/\-.]([0-9]{1,2})\b/);
    if (m) {
      const y = normalizeYearToCE(m[1]);
      const mo = parseInt(m[2], 10);
      const d = parseInt(m[3], 10);
      if (y >= 2000 && y <= 2100 && mo >= 1 && mo <= 12 && d >= 1 && d <= 31) {
        return `${y}-${String(mo).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      }
    }

    // 2. DD/MM/YYYY or DD-MM-YYYY or DD.MM.YYYY (e.g., 14/12/2569 or 14/12/2026)
    m = s.match(/\b([0-9]{1,2})[\/\-.]([0-9]{1,2})[\/\-.]([0-9]{2,4})\b/);
    if (m) {
      const d = parseInt(m[1], 10);
      const mo = parseInt(m[2], 10);
      const y = normalizeYearToCE(m[3]);
      if (y >= 2000 && y <= 2100 && mo >= 1 && mo <= 12 && d >= 1 && d <= 31) {
        return `${y}-${String(mo).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      }
    }

    // 3. Thai / English month name: e.g. 14 ธันวาคม 2569, 14 ธ.ค. 69, 14 Dec 2026
    m = s.match(/\b([0-9]{1,2})\s*([ก-๙a-zA-Z.]+)\s*([0-9]{2,4})\b/);
    if (m) {
      const d = parseInt(m[1], 10);
      const monKey = m[2].toLowerCase().replace(/\s+/g, '');
      const moStr = THAI_MONTHS_MAP[monKey] || THAI_MONTHS_MAP[monKey.replace(/\.$/, '')];
      const y = normalizeYearToCE(m[3]);
      if (moStr && y >= 2000 && y <= 2100 && d >= 1 && d <= 31) {
        return `${y}-${moStr}-${String(d).padStart(2, '0')}`;
      }
    }

    return '';
  };

  // ลองแปลงจากค่าวันที่ที่ AI อ่านได้ก่อน
  const fromAi = tryParseSingleDate(rawDateStr);
  if (fromAi) return fromAi;

  // หาก AI ไม่ส่งหรือรูปแบบเพี้ยน ให้ค้นหาจากข้อความจริงในบิล (ให้ความสำคัญกับคำระบุวันที่บิล/export/วันที่ออกเอกสาร)
  const h = cleanDigits(hintText);
  if (h) {
    const labeledMatch = h.match(/(?:วันที่ออก|วันที่เอกสาร|วันที่พิมพ์|วันที่บิล|วันที่|Date|Export\s*Date|Doc(?:ument)?\s*Date|Posting\s*Date)\s*[:.\-]?\s*([0-9]{1,4}[\/\-.\s][0-9ก-๙a-zA-Z.]+[\/\-.\s][0-9]{2,4})/i);
    if (labeledMatch) {
      const fromLabeled = tryParseSingleDate(labeledMatch[1]);
      if (fromLabeled) return fromLabeled;
    }

    // ค้นหาวันที่รูปแบบ DD/MM/YYYY หรือ YYYY-MM-DD หรือ 14 ธ.ค. 2569 ตัวแรกที่พบในหัวเอกสาร
    const genericMatches = h.match(/(?:\b[0-9]{1,2}[\/\-.][0-9]{1,2}[\/\-.][0-9]{2,4}\b|\b2[0-9]{3}[\/\-.][0-9]{1,2}[\/\-.][0-9]{1,2}\b|\b[0-9]{1,2}\s*(?:ม\.ค\.?|ก\.พ\.?|มี\.ค\.?|เม\.ย\.?|พ\.ค\.?|มิ\.ย\.?|ก\.ค\.?|ส\.ค\.?|ก\.ย\.?|ต\.ค\.?|พ\.ย\.?|ธ\.ค\.?|มกราคม|กุมภาพันธ์|มีนาคม|เมษายน|พฤษภาคม|มิถุนายน|กรกฎาคม|สิงหาคม|กันยายน|ตุลาคม|พฤศจิกายน|ธันวาคม|Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s*[0-9]{2,4}\b)/gi);
    if (genericMatches) {
      for (const cand of genericMatches) {
        const parsedCand = tryParseSingleDate(cand);
        if (parsedCand) return parsedCand;
      }
    }
  }

  return '';
}

function formatDateDDMMYYYY(dateStr) {
  const s = String(dateStr || '').trim();
  const m = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (m) return `${m[3]}/${m[2]}/${m[1]}`;
  return s;
}

function parseInputDateToISO(val) {
  const s = String(val || '').trim();
  if (!s) return '';
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  const m = s.match(/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{2,4})$/);
  if (m) {
    const d = parseInt(m[1], 10);
    const mo = parseInt(m[2], 10);
    const y = normalizeYearToCE(m[3]);
    if (y >= 2000 && y <= 2100 && mo >= 1 && mo <= 12 && d >= 1 && d <= 31) {
      return `${y}-${String(mo).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    }
  }
  return normalizeBillDate(s) || s;
}

function mapExtractedDepartment(rawDept, hintText = '') {
  const combined = `${rawDept || ''} ${hintText || ''}`.trim();
  const lower = combined.toLowerCase();
  const cleanRaw = String(rawDept || '').trim();

  if (!cleanRaw && !hintText) {
    return document.getElementById('ocrDefaultDept')?.value || DEPT_OPTIONS[0];
  }

  // จับคู่เข้าตัวเลือกมาตรฐานของระบบ ถ้าตรงกับบริบทโรงพยาบาล
  if (/\bopd\b|ผู้ป่วยนอก|outpatient|คลินิก/i.test(lower)) return 'OPD - ผู้ป่วยนอก';
  if (/\bipd\b|ผู้ป่วยใน|inpatient|หอผู้ป่วย|ward|วอร์ด/i.test(lower)) return 'IPD - ผู้ป่วยใน';
  if (/\ber\b|ฉุกเฉิน|emergency|อุบัติเหตุ/i.test(lower)) return 'ER - ฉุกเฉิน';
  if (/\blab\b|ห้องปฏิบัติการ|พยาธิ|โลหิตวิทยา|ตรวจเลือด|laboratory/i.test(lower)) return 'LAB - ห้องปฏิบัติการ';
  if (/\bpharmacy\b|เภสัช|ห้องยา|จ่ายยา/i.test(lower)) return 'Pharmacy - เภสัชกรรม';
  if (/\bor\b|ห้องผ่าตัด|ศัลยกรรม|operating|วิสัญญี/i.test(lower)) return 'OR - ห้องผ่าตัด';
  if (/quality\s*center|ศูนย์คุณภาพ|\bqc\b|\bha\b|\bjci\b/i.test(lower)) return 'Quality Center - ศูนย์คุณภาพ';

  // ถ้าในบิลระบุชื่อแผนก/หน่วยงานเฉพาะอื่น (เช่น รังสีวิทยา, การเงิน, กายภาพบำบัด) ให้เก็บชื่อที่อ่านได้จากบิลตรงๆ
  if (cleanRaw && cleanRaw !== '-' && cleanRaw.toLowerCase() !== 'unknown') {
    return cleanRaw;
  }

  const deptFromHint = String(hintText || '').match(/(?:แผนก|หน่วยงาน|ฝ่าย|กลุ่มงาน|Ward|Department|Dept)\s*[:.\-]?\s*([ก-๙a-zA-Z0-9\s\/\-()]{2,45})/i);
  if (deptFromHint && deptFromHint[1]) {
    return deptFromHint[1].trim();
  }

  return document.getElementById('ocrDefaultDept')?.value || DEPT_OPTIONS[0];
}

function parseThaiBahtWords(text) {
  const clean = String(text || '').replace(/[\s*\-()]/g, '');
  const m = clean.match(/([ศูนย์หนึ่งเอ็ดสองยี่สามสี่ห้าหกเจ็ดแปดเก้าสิบร้อยพันหมื่นแสนล้าน]+บาท(?:[ศูนย์หนึ่งเอ็ดสองยี่สามสี่ห้าหกเจ็ดแปดเก้าสิบ]+สตางค์|ถ้วน)?)/);
  if (!m) return 0;
  const digitMap = { 'ศูนย์': 0, 'หนึ่ง': 1, 'เอ็ด': 1, 'สอง': 2, 'ยี่': 2, 'สาม': 3, 'สี่': 4, 'ห้า': 5, 'หก': 6, 'เจ็ด': 7, 'แปด': 8, 'เก้า': 9 };
  const unitMap = { 'สิบ': 10, 'ร้อย': 100, 'พัน': 1000, 'หมื่น': 10000, 'แสน': 100000 };

  const parseSegment = (seg) => {
    let total = 0;
    let currentDigit = 0;
    let hasDigit = false;
    const tokens = seg.match(/(ศูนย์|หนึ่ง|เอ็ด|สอง|ยี่|สาม|สี่|ห้า|หก|เจ็ด|แปด|เก้า|สิบ|ร้อย|พัน|หมื่น|แสน)/g) || [];
    for (const tk of tokens) {
      if (tk in digitMap) {
        currentDigit = digitMap[tk];
        hasDigit = true;
      } else if (tk in unitMap) {
        const mult = unitMap[tk];
        total += (hasDigit ? currentDigit : 1) * mult;
        currentDigit = 0;
        hasDigit = false;
      }
    }
    if (hasDigit) total += currentDigit;
    return total;
  };

  const parts = m[1].split('บาท');
  const bahtPart = parts[0] || '';
  const satangPart = (parts[1] || '').replace('ถ้วน', '').replace('สตางค์', '');

  let bahtVal = 0;
  const millionSplit = bahtPart.split('ล้าน');
  if (millionSplit.length > 1) {
    for (let i = 0; i < millionSplit.length - 1; i++) {
      bahtVal = (bahtVal + parseSegment(millionSplit[i])) * 1000000;
    }
    bahtVal += parseSegment(millionSplit[millionSplit.length - 1]);
  } else {
    bahtVal = parseSegment(bahtPart);
  }
  const satangVal = satangPart ? parseSegment(satangPart) / 100 : 0;
  return Math.round((bahtVal + satangVal) * 100) / 100;
}

function extractFinalTotalFromHintText(hintText) {
  const txt = String(hintText || '');
  if (!txt) return 0;

  // 1. ตรวจจับแถว "จำนวนเงิน / Total Amount in letters" คู่กับ "รวมทั้งหมด / Total" (ตามรูปแบบฟอร์มโรงพยาบาล)
  const blockMatch = txt.match(/จำนวนเงิน[\s\S]{0,160}?รวมทั้งหมด(?:\s*Total)?([^\n]{0,140})/i);
  if (blockMatch) {
    const nums = (blockMatch[1].match(/[0-9]{1,3}(?:,[0-9]{3})*(?:\.[0-9]{2})|[0-9]+\.[0-9]{2}/g) || [])
      .map(parseAmount)
      .filter(v => v > 0);
    if (nums.length > 0) {
      // ในแถวรวมทั้งหมด มี 3 ช่อง (ยอดรวม | ส่วนลด/0.00 | ยอดสุทธิขวาสุด) -> ตัวเลขสุดท้ายในแถวนี้คือยอดสุทธิ
      return nums[nums.length - 1];
    }
  }

  // 2. ตรวจจับคำว่า "รวมทั้งหมด" หรือ "รวมทั้งหมด Total" แล้วดึงตัวเลขที่อยู่ติดกันในแถวนั้น (ไม่ใช่บรรทัดล่างสุดอย่าง Self-Pay)
  const totalRowRegex = /(?:รวมทั้งหมด(?:\s*Total)?|รวมเงินทั้งสิ้น|จำนวนเงินสุทธิ|ยอดเงินสุทธิ|ยอดรวมสุทธิ|Grand\s*Total|Net\s*Total)([^\n]{0,120})/gi;
  let m;
  let foundRowVal = 0;
  while ((m = totalRowRegex.exec(txt)) !== null) {
    const nums = (m[1].match(/[0-9]{1,3}(?:,[0-9]{3})*(?:\.[0-9]{2})|[0-9]+\.[0-9]{2}/g) || [])
      .map(parseAmount)
      .filter(v => v > 0);
    if (nums.length > 0) {
      foundRowVal = nums[nums.length - 1];
    }
  }
  if (foundRowVal > 0) return foundRowVal;

  // 3. แปลงยอดเงินตัวอักษรภาษาไทยใต้ "Total Amount in letters" (เช่น **สามแสนหนึ่งหมื่นเจ็ดพันแปดร้อยสามบาทถ้วน**) มาเป็นตัวเลขยืนยัน
  const thaiWordVal = parseThaiBahtWords(txt);
  if (thaiWordVal > 0) return thaiWordVal;

  return 0;
}

function extractHnFromHintText(hintText) {
  const txt = String(hintText || '');
  if (!txt) return '';
  const m = txt.match(/\bHN\s*[:.\-]?\s*([0-9]{1,4}-[0-9]{2}-[0-9]{4,8}|[0-9]{6,12})\b/i);
  return m ? m[1].trim() : '';
}

function safeParseAiJson(rawText, hintText = '') {
  const cleaned = String(rawText || '').replace(/```(?:json)?/gi, '').replace(/```/g, '').trim();
  const match = cleaned.match(/\{[\s\S]*\}/);
  const fallbackHintTotal = extractFinalTotalFromHintText(hintText);
  const fallbackHn = extractHnFromHintText(hintText);
  const fallbackDate = normalizeBillDate('', hintText) || todayStr;

  if (!match) {
    return {
      doc_type: fallbackHintTotal > 0 ? 'bill' : 'document',
      hn: fallbackHn,
      ememo_no: '',
      sap_ref: '',
      bill_date: fallbackDate,
      department: mapExtractedDepartment('', hintText),
      line_items: [],
      description: cleaned.slice(0, 150) || 'เอกสารทั่วไป (ไม่ใช่บิลค่าใช้จ่าย)',
      important_info: cleaned.slice(0, 220),
      total_amount: fallbackHintTotal
    };
  }

  let jsonStr = match[0]
    .replace(/,\s*([}\]])/g, '$1')
    .replace(/([{,]\s*)([a-zA-Z0-9_]+)\s*:/g, '$1"$2":')
    .replace(/:\s*'([^']*)'/g, ': "$1"');

  try {
    const obj = JSON.parse(jsonStr);
    const rawType = String(obj.doc_type || '').toLowerCase().trim();
    const aiTotal = parseAmount(obj.net_total ?? obj.grand_total ?? obj.total_amount);
    const hasExplicitTotalRow = /(?:จำนวนเงิน[\s\S]{0,140}?รวมทั้งหมด|Total\s*Amount\s*in\s*letters|รวมทั้งหมด\s*Total)/i.test(hintText || '');
    const finalAmt = (hasExplicitTotalRow && fallbackHintTotal > 0) ? fallbackHintTotal : (aiTotal > 0 ? aiTotal : fallbackHintTotal);
    const isBill = rawType === 'bill' || (rawType !== 'document' && finalAmt > 0);
    const itemsList = Array.isArray(obj.line_items)
      ? obj.line_items.map(x => String(x || '').trim()).filter(Boolean)
      : [];

    const extractedDate = normalizeBillDate(obj.bill_date || obj.export_date || obj.date, hintText) || fallbackDate;
    const extractedDept = mapExtractedDepartment(obj.department || obj.dept, hintText);

    return {
      doc_type: isBill ? 'bill' : 'document',
      hn: String(obj.hn || fallbackHn || '').trim(),
      ememo_no: String(obj.ememo_no || obj.invoice_no || '').trim(),
      sap_ref: String(obj.sap_ref || '').trim(),
      bill_date: extractedDate,
      department: extractedDept,
      line_items: itemsList,
      description: obj.description || itemsList.join(', ') || '',
      important_info: obj.important_info || obj.summary || obj.description || '',
      total_amount: isBill ? finalAmt : 0
    };
  } catch (_) {
    const pickStr = (key) => {
      const m = cleaned.match(new RegExp(`["']?${key}["']?\s*:\s*["']([^"'\n}]*)["']`, 'i'));
      return m ? m[1].trim() : '';
    };
    const amtMatch = cleaned.match(/["']?(?:net_total|grand_total|total_amount)["']?\s*:\s*["']?([0-9,.]+)["']?/i);
    const aiTotal = amtMatch ? parseAmount(amtMatch[1]) : 0;
    const finalAmt = aiTotal > 0 ? aiTotal : fallbackHintTotal;
    const rawType = pickStr('doc_type').toLowerCase();
    const isBill = rawType === 'bill' || (rawType !== 'document' && finalAmt > 0);
    const rawDate = pickStr('bill_date') || pickStr('export_date') || pickStr('date');
    const rawDept = pickStr('department') || pickStr('dept');

    return {
      doc_type: isBill ? 'bill' : 'document',
      hn: pickStr('hn') || fallbackHn,
      ememo_no: pickStr('ememo_no') || pickStr('invoice_no'),
      sap_ref: pickStr('sap_ref'),
      bill_date: normalizeBillDate(rawDate, hintText) || fallbackDate,
      department: mapExtractedDepartment(rawDept, hintText),
      line_items: [],
      description: pickStr('description') || 'รายการจากเอกสาร',
      important_info: pickStr('important_info') || pickStr('description') || '',
      total_amount: isBill ? finalAmt : 0
    };
  }
}

async function callVisionAiOnImage(cfg, imageDataUrl, hintText = '') {
  const promptText =
    'อ่านเอกสารนี้แล้วตอบเป็น JSON บรรทัดเดียวเท่านั้น ห้ามมีข้อความอื่น:\n' +
    '{"doc_type":"bill หรือ document","hn":"","ememo_no":"","sap_ref":"","bill_date":"YYYY-MM-DD","department":"","line_items":["รายการที่ 1","รายการที่ 2"],"description":"สรุปรายการค่าใช้จ่าย","important_info":"สรุปสาระสำคัญของ e-Memo / SAP e-Memo","net_total":0}\n' +
    'กฎบังคับที่ต้องทำตามอย่างเคร่งครัด:\n' +
    '1) แยกประเภท doc_type: ถ้าเป็นบิล/ใบแจ้งหนี้/ใบเสร็จ/e-Memo ขออนุมัติค่าใช้จ่ายที่มีตารางยอดเงิน ให้ตั้งเป็น "bill" ถ้าเป็นเอกสารประกอบทั่วไปที่ไม่มีรายการเงินให้ตั้งเป็น "document" และ net_total = 0\n' +
    '2) ช่อง bill_date (สำคัญมาก): ให้อ่าน "วันที่ วัน เดือน ปี ที่ระบุอยู่ในบิลจริง" หรือวันที่เอกสาร/วันที่ Export ออกจากระบบบิล (เช่น วันที่ออกใบแจ้งหนี้, วันที่พิมพ์, Date, Export Date) หากในบิลเป็นปี พ.ศ. (เช่น 2569) ให้แปลงเป็นปี ค.ศ. รูปแบบ YYYY-MM-DD (เช่น 2026-12-14) ห้ามเดาเป็นวันที่ปัจจุบันเอง\n' +
    '3) ช่อง department: สกัดชื่อแผนก / หน่วยงาน / ฝ่าย / หอผู้ป่วย (เช่น OPD, IPD, ER, LAB, Pharmacy, OR, รังสีวิทยา) ที่ปรากฏในหัวบิลหรือเอกสารออกมาตรงๆ\n' +
    '4) ช่อง net_total (สำคัญมาก — ห้ามอ่านผิดบรรทัด): ให้มองหาแถบแถวที่มีคำว่า "จำนวนเงิน / Total Amount in letters" ด้านซ้าย และคำว่า "รวมทั้งหมด / Total" ตรงกลาง แล้วอ่านตัวเลขเงินในแถว "รวมทั้งหมด Total" นั้น (หากมี 3 ช่อง เช่น 317,803.00 | 0.00 | 317,803.00 ให้เอาตัวเลขช่องขวาสุดของแถวรวมทั้งหมด และตรวจสอบให้ตรงกับยอดตัวอักษรภาษาไทยใต้ Total Amount in letters เช่น **...บาทถ้วน**) ห้ามไปเอาตัวเลขจากบรรทัดล่างสุดอย่าง Self-Pay หรือบรรทัดท้ายกระดาษมาใส่เด็ดขาด\n' +
    '5) ช่อง line_items และ description: ลิสต์รายการค่าใช้จ่ายที่ปรากฏในเอกสารเป็นรายละเอียด\n' +
    '6) ช่อง hn, ememo_no, sap_ref และความเป็นส่วนตัว (สำคัญมาก): ให้ดึงรหัส HN ของผู้ป่วย (เพื่อใช้ตรวจสอบความถูกต้องกับบิล), เลขที่อ้างอิงเอกสาร e-Memo (ememo_no) และเลขที่ SAP e-Memo (sap_ref) เท่านั้น แต่ห้ามดึงชื่อ-นามสกุลผู้ป่วย/ลูกค้า, เลขบัตรประชาชน, เบอร์โทร หรือที่อยู่มาใส่เด็ดขาด' +
    (hintText ? `\nข้อความในเอกสาร:\n${hintText.slice(0, 1500)}` : '');

  if (cfg.provider === 'gemini') {
    if (!cfg.apiKey) throw new Error('กรุณาใส่ Gemini API Key ในเมนูตั้งค่า AI');
    const base64Data = imageDataUrl.split(',')[1];
    const mimeType = imageDataUrl.split(';')[0].split(':')[1] || 'image/jpeg';
    const model = cfg.model || 'gemini-2.5-flash';
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(cfg.apiKey)}`;
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{
          parts: [
            { text: promptText },
            { inline_data: { mime_type: mimeType, data: base64Data } }
          ]
        }]
      })
    });
    const json = await res.json();
    if (!res.ok) throw new Error(json?.error?.message || `Gemini HTTP ${res.status}`);
    return json?.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
  }

  const endpoint = cfg.baseUrl || PROVIDER_DEFAULTS[cfg.provider]?.endpoint || PROVIDER_DEFAULTS.local_qwen.endpoint;
  const headers = { 'Content-Type': 'application/json' };
  if (cfg.apiKey) headers['Authorization'] = `Bearer ${cfg.apiKey}`;

  const res = await fetch(endpoint, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      model: cfg.model || PROVIDER_DEFAULTS[cfg.provider]?.defaultModel || 'qwen2.5-vl-3b-instruct',
      temperature: 0.0,
      max_tokens: 450,
      messages: [{
        role: 'user',
        content: [
          { type: 'text', text: promptText },
          { type: 'image_url', image_url: { url: imageDataUrl } }
        ]
      }]
    })
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json?.error?.message || `AI Server HTTP ${res.status}`);
  return json?.choices?.[0]?.message?.content || '{}';
}

function buildMemoReferenceTag(ememoNo, sapRef, fallbackLabel) {
  const parts = [];
  if (ememoNo) parts.push(`e-Memo: ${ememoNo}`);
  if (sapRef) parts.push(`SAP: ${sapRef}`);
  return parts.length ? parts.join(' | ') : fallbackLabel;
}


// ==================== DUPLICATE BILL DETECTION & CONSOLIDATION ====================
function buildBillDedupeKey(b) {
  const norm = (v) => String(v || '').trim().toUpperCase().replace(/\s+/g, '');
  const hn = norm(b.hn);
  const ememo = norm(b.ememoNo);
  const sap = norm(b.sapRef);
  const amt = parseAmount(b.total).toFixed(2);
  const date = norm(b.date);

  if (ememo && sap) return `EMEMO_SAP:${ememo}|${sap}|${amt}`;
  if (ememo) return `EMEMO:${ememo}|${hn}|${amt}`;
  if (sap) return `SAP:${sap}|${hn}|${amt}`;
  if (hn && parseAmount(b.total) > 0) return `HN_AMT:${hn}|${date}|${amt}`;

  const descFingerprint = String(b.desc || '')
    .replace(/\[[^\]]*\]/g, '')
    .replace(/\(หน้า\s*\d+\)/g, '')
    .replace(/\s+/g, '')
    .toLowerCase()
    .slice(0, 60);
  if (descFingerprint && parseAmount(b.total) > 0) {
    return `DESC_AMT:${date}|${amt}|${descFingerprint}`;
  }
  return '';
}

function consolidateDuplicateOcrBills(billsList) {
  const merged = [];
  const keyToIndex = new Map();
  let mergedCount = 0;

  for (const item of billsList) {
    const key = buildBillDedupeKey(item);
    if (key && keyToIndex.has(key)) {
      const targetIdx = keyToIndex.get(key);
      const target = merged[targetIdx];
      mergedCount++;

      if (!target.hn && item.hn) target.hn = item.hn;
      if (!target.ememoNo && item.ememoNo) target.ememoNo = item.ememoNo;
      if (!target.sapRef && item.sapRef) target.sapRef = item.sapRef;

      const existingSources = target._mergedPages || [target._pageTag || 'หน้า 1'];
      const newPageTag = item._pageTag || 'อีกหน้า';
      if (!existingSources.includes(newPageTag)) {
        existingSources.push(newPageTag);
      }
      target._mergedPages = existingSources;

      const cleanTargetDesc = String(target.desc || '').replace(/\s*\[รวบจากบิลซ้ำ:[^\]]*\]$/, '').trim();
      target.desc = `${cleanTargetDesc} [รวบจากบิลซ้ำ: ${existingSources.join(', ')}]`;
    } else {
      const clone = {
        ...item,
        _mergedPages: [item._pageTag || 'หน้า 1']
      };
      if (key) keyToIndex.set(key, merged.length);
      merged.push(clone);
    }
  }

  return { consolidated: merged, mergedCount };
}

function runManualDedupeOnStaging() {
  const before = stagedOcrBills.length;
  const { consolidated, mergedCount } = consolidateDuplicateOcrBills(stagedOcrBills);
  stagedOcrBills = consolidated;
  renderOcrStagingTable();
  if (mergedCount > 0) {
    triggerOutlookToast(`รวบบิลที่ซ้ำกันเรียบร้อยแล้ว (${before} → ${stagedOcrBills.length} รายการ, ตัดซ้ำออก ${mergedCount} รายการ)`);
  } else {
    triggerOutlookToast('ตรวจสอบแล้ว ไม่พบบิลที่ซ้ำกันเพิ่มเติมครับ');
  }
}

async function processBillWithAI() {
  const cfg = getAiConfig();
  const statusEl = document.getElementById('ocrExtractStatus');
  const stopBtn = document.getElementById('btnStopAi');
  if (!ocrSelectedFiles.length) return;

  ocrStopRequested = false;
  stopBtn?.classList.remove('hidden');

  const manualTargetCid = (document.getElementById('ocrTargetCaseId')?.value || '').trim().toUpperCase();
  const defaultCat = document.getElementById('ocrDefaultCategory')?.value || costCategories[0].name;
  const catObj = getCategoryObjByName(defaultCat);
  const providerLabel = PROVIDER_DEFAULTS[cfg.provider]?.label || cfg.provider;

  try {
    for (let i = 0; i < ocrSelectedFiles.length; i++) {
      if (ocrStopRequested) break;
      const f = ocrSelectedFiles[i];
      const isPdf = f.type === 'application/pdf' || f.name.toLowerCase().endsWith('.pdf');
      const baseCaseId = manualTargetCid || generateNextCaseId(stagedOcrBills.length + 1);

      statusEl.innerHTML = `<span class="text-blue-600 animate-pulse">กำลังย่อภาพและอ่านไฟล์ที่ ${i + 1}/${ocrSelectedFiles.length} (${escapeHtml(f.name)}) ด้วย ${escapeHtml(providerLabel)}...</span>`;

      const pagesPayload = isPdf
        ? await convertPdfToPagesPayload(f, Infinity)
        : [{ imageDataUrl: await fileToDataUrl(f), extractedText: '' }];

      for (let pIdx = 0; pIdx < pagesPayload.length; pIdx++) {
        if (ocrStopRequested) break;
        if (pagesPayload.length > 1) {
          statusEl.innerHTML = `<span class="text-blue-600 animate-pulse">กำลังสกัดยอดสุทธิ e-Memo ไฟล์ที่ ${i + 1}/${ocrSelectedFiles.length} (${escapeHtml(f.name)}) — หน้าที่ ${pIdx + 1}/${pagesPayload.length}...</span>`;
        }
        const { imageDataUrl, extractedText } = pagesPayload[pIdx];
        const rawText = await callVisionAiOnImage(cfg, imageDataUrl, extractedText);
        const parsed = safeParseAiJson(rawText, extractedText);

        const pageLabel = pagesPayload.length > 1 ? `หน้า ${pIdx + 1}` : 'หน้าเดียว';
        const pageSuffix = pagesPayload.length > 1 ? ` (หน้า ${pIdx + 1})` : '';
        const isDocumentOnly = parsed.doc_type === 'document' && parseAmount(parsed.total_amount) <= 0;
        const memoRef = buildMemoReferenceTag(parsed.ememo_no, parsed.sap_ref, `${f.name}${pageSuffix}`);

        const lineItemsDetail = (parsed.line_items && parsed.line_items.length)
          ? `รายการ: ${parsed.line_items.map((it, n) => `${n + 1}) ${it}`).join(' ; ')}`
          : (parsed.description || '');

        if (isDocumentOnly) {
          stagedOcrDocs.push({
            caseId: baseCaseId,
            fileName: f.name,
            pageLabel,
            date: parsed.bill_date || todayStr,
            department: parsed.department || '',
            hn: parsed.hn || '',
            ememoNo: parsed.ememo_no || '',
            sapRef: parsed.sap_ref || '',
            docTitle: `${memoRef} — ${parsed.description || 'เอกสารประกอบ (ไม่ใช่บิล)'}`.trim(),
            importantInfo: parsed.important_info || parsed.description || 'ไม่มีข้อมูลค่าใช้จ่ายในหน้านี้',
            includeAsCaseNote: true
          });
        } else {
          stagedOcrBills.push({
            caseId: baseCaseId,
            date: parsed.bill_date || todayStr,
            hn: parsed.hn || '',
            ememoNo: parsed.ememo_no || '',
            sapRef: parsed.sap_ref || '',
            hubOwner: 'RM',
            dept: parsed.department || document.getElementById('ocrDefaultDept')?.value || DEPT_OPTIONS[0],
            category: defaultCat,
            subItem: catObj?.subItems?.[0] || 'ค่ารักษาเพิ่มเติม',
            impactType: document.getElementById('ocrDefaultImpactType')?.value || 'Actual Cost',
            desc: `[${memoRef}${pageSuffix}] ${lineItemsDetail}`.trim(),
            total: parseAmount(parsed.total_amount),
            owner: document.getElementById('ocrDefaultOwner')?.value || 'หัวหน้าหน่วยงานที่เกี่ยวข้อง',
            _pageTag: `${f.name} (${pageLabel})`
          });
        }
      }

      // สกัดเสร็จ 1 ไฟล์ (เช่น PDF 1 ไฟล์) ให้รวบบิลซ้ำและโชว์ขึ้นตารางที่พักข้อมูล (Staging) ทันทีโดยไม่ต้องรอไฟล์ที่เหลือเสร็จ
      const stepDedupe = consolidateDuplicateOcrBills(stagedOcrBills);
      stagedOcrBills = stepDedupe.consolidated;
      renderOcrStagingTable();
      if (i === 0) {
        document.getElementById('ocrStagingSection')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
      statusEl.innerHTML = `<span class="text-emerald-700 font-medium">✓ สกัดเสร็จไฟล์ที่ ${i + 1}/${ocrSelectedFiles.length} (${escapeHtml(f.name)}) — โชว์ในตารางที่พักแล้ว (${stagedOcrBills.length} บิล | ${stagedOcrDocs.length} เอกสาร)</span>`;
    }

    const dedupeRes = consolidateDuplicateOcrBills(stagedOcrBills);
    stagedOcrBills = dedupeRes.consolidated;
    const dedupeNote = dedupeRes.mergedCount > 0
      ? ` • รวบบิลซ้ำอัตโนมัติ ${dedupeRes.mergedCount} รายการ`
      : '';

    renderOcrStagingTable();
    statusEl.innerHTML = `<span class="text-emerald-600 font-medium">✓ สกัดยอดสุทธิครบทุกไฟล์แล้ว: บิลค่าใช้จ่าย ${stagedOcrBills.length} รายการ${dedupeNote} | เอกสารประกอบ ${stagedOcrDocs.length} รายการ</span>`;
  } catch (err) {
    statusEl.innerHTML = `<span class="text-[#AE232A] font-medium">เกิดข้อผิดพลาด: ${escapeHtml(err.message)}</span>`;
  } finally {
    stopBtn?.classList.add('hidden');
  }
}

function loadSampleMultiBills() {
  const targetCid = document.getElementById('ocrTargetCaseId')?.value.trim().toUpperCase() || generateNextCaseId(1);
  document.getElementById('ocrPreviewBox').innerHTML = `
    <div class="p-3.5 bg-white border border-slate-300 rounded shadow-sm text-xs w-full m-3 font-mono text-slate-700 space-y-1.5">
      <div class="font-bold text-sm text-[#1B3668] border-b pb-1">BATCH e-MEMO OCR SAMPLE (HN + ข้อมูล e-Memo & ยอดสุทธิ — Case ${escapeHtml(targetCid)})</div>
      <div class="text-emerald-700">• [HN: 01-26-008492 | e-Memo: EM-2026-0814 | SAP: SAP-49001284] ยอดรวมทั้งหมดสุทธิ = 13,440.00 ฿</div>
      <div class="text-emerald-700">• [HN: 01-26-008492 | e-Memo: EM-2026-0815 | SAP: SAP-49001285] ยอดรวมทั้งหมดสุทธิ = 3,000.00 ฿</div>
      <div class="text-amber-700">• [เอกสารประกอบ: EM-2026-0816] บันทึกอนุมัติแนวทางแก้ไข (ไม่มียอดเงิน -> เก็บเป็น Comment)</div>
    </div>
  `;

  stagedOcrBills = [
    {
      caseId: targetCid,
      date: todayStr,
      hn: '01-26-008492',
      ememoNo: 'EM-2026-0814',
      sapRef: 'SAP-49001284',
      hubOwner: 'RM',
      dept: 'OR - ห้องผ่าตัด',
      category: '1. Medical Cost',
      subItem: 'ค่ารักษาเพิ่มเติม',
      impactType: 'Actual Cost',
      desc: '[e-Memo: EM-2026-0814 | SAP: SAP-49001284] รายการ: 1) ค่าเวชภัณฑ์ห้องผ่าตัดเพิ่มเติม ; 2) ค่าตรวจทางห้องปฏิบัติการซ้ำ',
      total: 13440,
      owner: 'หัวหน้ากลุ่มงานศัลยกรรม'
    },
    {
      caseId: targetCid,
      date: todayStr,
      hn: '01-26-008492',
      ememoNo: 'EM-2026-0815',
      sapRef: 'SAP-49001285',
      hubOwner: 'RM',
      dept: 'OR - ห้องผ่าตัด',
      category: '2. Discount / Waiver',
      subItem: 'ส่วนลดค่าบริการ',
      impactType: 'Discount / Revenue Loss',
      desc: '[e-Memo: EM-2026-0815 | SAP: SAP-49001285] รายการ: 1) ส่วนลดค่าบริการทางการแพทย์ตามอนุมัติ e-Memo',
      total: 3000,
      owner: 'หัวหน้ากลุ่มงานศัลยกรรม'
    }
  ];

  stagedOcrDocs = [
    {
      caseId: targetCid,
      fileName: 'ememo_bundle.pdf',
      pageLabel: 'หน้า 3',
      date: todayStr,
      hn: '01-26-008492',
      ememoNo: 'EM-2026-0816',
      sapRef: 'SAP-49001286',
      docTitle: 'บันทึกข้อความประกอบการพิจารณา (e-Memo)',
      importantInfo: 'ผู้อำนวยการอนุมัติหลักการชดเชยและทบทวนขั้นตอนปฏิบัติงาน (ไม่มีตารางยอดเงินในหน้านี้)',
      includeAsCaseNote: true
    }
  ];

  renderOcrStagingTable();
  document.getElementById('ocrExtractStatus').innerHTML = `<span class="text-emerald-600 font-medium">✓ โหลดตัวอย่าง HN + e-Memo & SAP e-Memo สำเร็จ (Case ID ${escapeHtml(targetCid)})</span>`;
}

function promoteDocToBill(docIdx) {
  const doc = stagedOcrDocs[docIdx];
  if (!doc) return;
  const defaultCat = document.getElementById('ocrDefaultCategory')?.value || costCategories[0].name;
  const catObj = getCategoryObjByName(defaultCat);
  const memoRef = buildMemoReferenceTag(doc.ememoNo, doc.sapRef, `${doc.fileName} (${doc.pageLabel})`);
  stagedOcrBills.push({
    caseId: doc.caseId,
    date: doc.date || todayStr,
    hn: doc.hn || '',
    ememoNo: doc.ememoNo || '',
    sapRef: doc.sapRef || '',
    hubOwner: 'RM',
    dept: doc.department || document.getElementById('ocrDefaultDept')?.value || DEPT_OPTIONS[0],
    category: defaultCat,
    subItem: catObj?.subItems?.[0] || 'ค่ารักษาเพิ่มเติม',
    impactType: document.getElementById('ocrDefaultImpactType')?.value || 'Actual Cost',
    desc: `[${memoRef}] ${doc.docTitle}: ${doc.importantInfo}`.trim(),
    total: 0,
    owner: document.getElementById('ocrDefaultOwner')?.value || 'หัวหน้าหน่วยงานที่เกี่ยวข้อง'
  });
  stagedOcrDocs.splice(docIdx, 1);
  renderOcrStagingTable();
}

function demoteBillToDoc(billIdx) {
  const b = stagedOcrBills[billIdx];
  if (!b) return;
  stagedOcrDocs.push({
    caseId: b.caseId,
    fileName: 'ย้ายจากตารางบิล',
    pageLabel: '-',
    date: b.date || todayStr,
    hn: b.hn || '',
    ememoNo: b.ememoNo || '',
    sapRef: b.sapRef || '',
    docTitle: b.subItem || 'เอกสารประกอบ e-Memo',
    importantInfo: b.desc || '',
    includeAsCaseNote: true
  });
  stagedOcrBills.splice(billIdx, 1);
  renderOcrStagingTable();
}

function renderOcrStagingTable() {
  const section = document.getElementById('ocrStagingSection');
  const tbody = document.getElementById('ocrStagingTableBody');
  const docBox = document.getElementById('ocrNonBillDocsSection');
  const docTbody = document.getElementById('ocrNonBillDocsTableBody');

  if (!stagedOcrBills.length && !stagedOcrDocs.length) {
    section?.classList.add('hidden');
    if (tbody) tbody.innerHTML = '';
    if (docTbody) docTbody.innerHTML = '';
    return;
  }

  section.classList.remove('hidden');

  if (!stagedOcrBills.length) {
    tbody.innerHTML = `<tr><td colspan="15" class="px-4 py-4 text-center text-slate-400">ไม่พบหน้าที่เป็นบิลค่าใช้จ่าย (รายการทั้งหมดถูกคัดแยกไปอยู่ในส่วนเอกสารประกอบด้านล่างแล้ว)</td></tr>`;
  } else {
    tbody.innerHTML = stagedOcrBills.map((b, idx) => {
      const catOpts = costCategories.map(c => `<option value="${escapeHtml(c.name)}" ${b.category === c.name ? 'selected' : ''}>${escapeHtml(c.name)}</option>`).join('');
      const impOpts = FINANCIAL_IMPACT_TYPES.map(i => `<option value="${i.value}" ${b.impactType === i.value ? 'selected' : ''}>${i.label}</option>`).join('');
      const allDeptChoices = (b.dept && !DEPT_OPTIONS.includes(b.dept)) ? [b.dept, ...DEPT_OPTIONS] : DEPT_OPTIONS;
      const deptOpts = allDeptChoices.map(d => `<option value="${escapeHtml(d)}" ${b.dept === d ? 'selected' : ''}>${escapeHtml(d)}</option>`).join('');

      return `
        <tr class="hover:bg-slate-50">
          <td class="px-2 py-2 text-center">${idx + 1}</td>
          <td class="px-2 py-2"><input type="text" value="${escapeHtml(b.caseId)}" onchange="stagedOcrBills[${idx}].caseId=this.value" class="w-full px-2 py-1 border rounded font-bold text-[#1B3668]" /></td>
          <td class="px-2 py-2"><input type="text" value="${escapeHtml(formatDateDDMMYYYY(b.date))}" placeholder="DD/MM/YYYY" onchange="stagedOcrBills[${idx}].date=parseInputDateToISO(this.value); this.value=formatDateDDMMYYYY(stagedOcrBills[${idx}].date);" class="w-full px-2 py-1 border rounded text-center font-medium" /></td>
          <td class="px-2 py-2"><input type="text" value="${escapeHtml(b.hn || '')}" onchange="stagedOcrBills[${idx}].hn=this.value" placeholder="HN" class="w-full px-2 py-1 border rounded font-semibold text-slate-700" /></td>
          <td class="px-2 py-2"><input type="text" value="${escapeHtml(b.ememoNo || '')}" onchange="stagedOcrBills[${idx}].ememoNo=this.value" placeholder="เลขที่ e-Memo" class="w-full px-2 py-1 border rounded font-medium text-[#1B3668]" /></td>
          <td class="px-2 py-2"><input type="text" value="${escapeHtml(b.sapRef || '')}" onchange="stagedOcrBills[${idx}].sapRef=this.value" placeholder="SAP e-Memo" class="w-full px-2 py-1 border rounded font-medium text-emerald-800" /></td>
          <td class="px-2 py-2">
            <select onchange="stagedOcrBills[${idx}].hubOwner=this.value" class="w-full px-2 py-1 border rounded font-semibold">
              <option value="RM" ${b.hubOwner === 'RM' ? 'selected' : ''}>RM</option>
              <option value="QC" ${b.hubOwner === 'QC' ? 'selected' : ''}>QC</option>
            </select>
          </td>
          <td class="px-2 py-2"><select onchange="stagedOcrBills[${idx}].dept=this.value" class="w-full px-2 py-1 border rounded">${deptOpts}</select></td>
          <td class="px-2 py-2"><select onchange="stagedOcrBills[${idx}].category=this.value" class="w-full px-2 py-1 border rounded">${catOpts}</select></td>
          <td class="px-2 py-2"><input type="text" value="${escapeHtml(b.subItem)}" onchange="stagedOcrBills[${idx}].subItem=this.value" class="w-full px-2 py-1 border rounded" /></td>
          <td class="px-2 py-2"><select onchange="stagedOcrBills[${idx}].impactType=this.value" class="w-full px-2 py-1 border rounded">${impOpts}</select></td>
          <td class="px-2 py-2"><input type="text" value="${escapeHtml(b.desc)}" onchange="stagedOcrBills[${idx}].desc=this.value" class="w-full px-2 py-1 border rounded" /></td>
          <td class="px-2 py-2"><input type="number" step="0.01" value="${parseAmount(b.total)}" oninput="stagedOcrBills[${idx}].total=parseAmount(this.value); updateOcrStagingSummary();" class="w-full px-2 py-1 border rounded text-right font-bold text-[#AE232A]" /></td>
          <td class="px-2 py-2 text-center whitespace-nowrap">
            <button type="button" onclick="demoteBillToDoc(${idx})" class="px-1.5 py-0.5 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-300 rounded text-[10px]" title="ย้ายไปเป็นเอกสารประกอบ (ไม่ใช่บิล)">ไม่ใช่บิล</button>
          </td>
          <td class="px-2 py-2 text-center"><button type="button" onclick="stagedOcrBills.splice(${idx},1); renderOcrStagingTable();" class="text-slate-400 hover:text-[#AE232A]">✕</button></td>
        </tr>
      `;
    }).join('');
  }

  // Render Non-Bill Documents Section
  if (docBox && docTbody) {
    if (!stagedOcrDocs.length) {
      docBox.classList.add('hidden');
      docTbody.innerHTML = '';
    } else {
      docBox.classList.remove('hidden');
      const docCountEl = document.getElementById('ocrNonBillCount');
      if (docCountEl) docCountEl.textContent = stagedOcrDocs.length;

      docTbody.innerHTML = stagedOcrDocs.map((d, idx) => `
        <tr class="hover:bg-amber-50/40 align-top">
          <td class="px-2 py-2 text-center">
            <input type="checkbox" ${d.includeAsCaseNote ? 'checked' : ''} onchange="stagedOcrDocs[${idx}].includeAsCaseNote=this.checked"
              class="w-3.5 h-3.5 accent-amber-600 cursor-pointer" title="แนบสรุปข้อมูลสำคัญนี้เข้าช่องหมายเหตุของ Case Log" />
          </td>
          <td class="px-2 py-2">
            <input type="text" value="${escapeHtml(d.caseId)}" onchange="stagedOcrDocs[${idx}].caseId=this.value"
              class="w-full px-2 py-1 border rounded font-bold text-[#1B3668]" />
          </td>
          <td class="px-2 py-2 whitespace-nowrap text-slate-600">
            <div class="font-medium text-slate-800">${escapeHtml(d.fileName)}</div>
            <span class="inline-block px-1.5 py-0.5 bg-amber-100 text-amber-800 rounded text-[10px] font-semibold">${escapeHtml(d.pageLabel)}</span>
            ${d.hn ? `<div class="text-[10px] text-slate-700 font-semibold mt-0.5">HN: ${escapeHtml(d.hn)}</div>` : ''}
            ${d.ememoNo || d.sapRef ? `<div class="text-[10px] text-[#1B3668] font-semibold mt-0.5">${escapeHtml(buildMemoReferenceTag(d.ememoNo, d.sapRef, ''))}</div>` : ''}
          </td>
          <td class="px-2 py-2">
            <input type="text" value="${escapeHtml(d.docTitle)}" onchange="stagedOcrDocs[${idx}].docTitle=this.value"
              class="w-full px-2 py-1 border rounded font-medium text-slate-800" />
          </td>
          <td class="px-2 py-2">
            <textarea rows="2" onchange="stagedOcrDocs[${idx}].importantInfo=this.value"
              class="w-full px-2 py-1 border rounded text-slate-700">${escapeHtml(d.importantInfo)}</textarea>
          </td>
          <td class="px-2 py-2 text-center whitespace-nowrap">
            <button type="button" onclick="promoteDocToBill(${idx})"
              class="px-2 py-1 bg-blue-50 hover:bg-blue-100 text-[#1B3668] border border-blue-200 rounded text-[10px] font-semibold">
              + ย้ายเป็นบิล
            </button>
          </td>
          <td class="px-2 py-2 text-center">
            <button type="button" onclick="stagedOcrDocs.splice(${idx},1); renderOcrStagingTable();"
              class="text-slate-400 hover:text-[#AE232A] font-bold">✕</button>
          </td>
        </tr>
      `).join('');
    }
  }

  updateOcrStagingSummary();
}

function updateOcrStagingSummary() {
  document.getElementById('ocrExtractedCount').textContent = stagedOcrBills.length;
  const totalSum = stagedOcrBills.reduce((s, b) => s + parseAmount(b.total), 0);
  document.getElementById('ocrBatchTotalAmount').textContent = formatBaht(totalSum);
  const allCaseIds = new Set([
    ...stagedOcrBills.map(b => b.caseId),
    ...stagedOcrDocs.filter(d => d.includeAsCaseNote).map(d => d.caseId)
  ]);
  document.getElementById('ocrDeptBreakdown').textContent =
    `บิลค่าใช้จ่าย: ${stagedOcrBills.length} รายการ | เอกสารประกอบ (ไม่ใช่บิล): ${stagedOcrDocs.length} รายการ | เคสที่เกี่ยวข้อง: ${allCaseIds.size} Case ID`;
}

function addEmptyOcrRow() {
  const defaultCat = document.getElementById('ocrDefaultCategory')?.value || costCategories[0].name;
  const catObj = getCategoryObjByName(defaultCat);
  stagedOcrBills.push({
    caseId: document.getElementById('ocrTargetCaseId')?.value.trim().toUpperCase() || generateNextCaseId(stagedOcrBills.length + 1),
    date: todayStr, hn: '', ememoNo: '', sapRef: '', hubOwner: 'RM',
    dept: document.getElementById('ocrDefaultDept')?.value || DEPT_OPTIONS[0],
    category: defaultCat, subItem: catObj?.subItems?.[0] || '',
    impactType: document.getElementById('ocrDefaultImpactType')?.value || 'Actual Cost',
    desc: '', total: 0,
    owner: document.getElementById('ocrDefaultOwner')?.value || 'หัวหน้าหน่วยงานที่เกี่ยวข้อง'
  });
  renderOcrStagingTable();
}

function clearOcrStaging() {
  stagedOcrBills = [];
  stagedOcrDocs = [];
  renderOcrStagingTable();
}

async function saveAllOcrRecords() {
  const selectedDocs = stagedOcrDocs.filter(d => d.includeAsCaseNote);
  if (!stagedOcrBills.length && !selectedDocs.length) {
    alert('ไม่มีรายการบิลหรือเอกสารประกอบสำหรับบันทึกครับ');
    return;
  }

  let autoOffset = 1;
  const touchedCasesMap = new Map();
  const newlyCreatedCosts = [];

  // 1. บันทึกรายการที่เป็นบิลเข้า Case Log และ Cost Detail (เก็บ HN ไว้รีเช็ก แต่ไม่เก็บชื่อ-นามสกุลลูกค้า)
  stagedOcrBills.forEach((b, idx) => {
    const cid = (b.caseId || '').trim().toUpperCase() || generateNextCaseId(autoOffset++);
    recordUsedCaseId(cid);
    const memoRef = buildMemoReferenceTag(b.ememoNo, b.sapRef, '');
    let targetCase = caseLogs.find(c => c.caseId === cid);
    if (!targetCase) {
      targetCase = {
        caseId: cid, date: b.date || todayStr, hn: b.hn || '', enVn: '',
        patientName: '', occNo: b.ememoNo || '', comNo: b.sapRef || '', occLevel: '', comLevel: '',
        systemWork: 'Clinical Care / ระบบดูแลรักษา', dept: b.dept || DEPT_OPTIONS[0],
        topic: b.subItem || 'รายการจาก AI e-Memo OCR', errorType: 'Diagnostic error',
        detail: b.desc || '-', improvement: '',
        note: memoRef ? `นำเข้าผ่าน AI OCR (${memoRef})` : 'นำเข้าผ่าน AI e-Memo OCR',
        owner: b.owner || 'หัวหน้าหน่วยงานที่เกี่ยวข้อง', hubOwner: classifyBillToHub(b), source: 'AI e-Memo OCR'
      };
      caseLogs.unshift(targetCase);
    } else {
      if (!targetCase.hn && b.hn) targetCase.hn = b.hn;
      if (!targetCase.occNo && b.ememoNo) targetCase.occNo = b.ememoNo;
      if (!targetCase.comNo && b.sapRef) targetCase.comNo = b.sapRef;
      if (memoRef && !(targetCase.note || '').includes(memoRef)) {
        targetCase.note = targetCase.note ? `${targetCase.note} | ${memoRef}` : memoRef;
      }
    }
    touchedCasesMap.set(cid, targetCase);

    const newCost = {
      costId: `COST-${cid}-${Date.now()}-${idx + 1}`, caseId: cid,
      category: b.category || '1. Medical Cost', subItem: b.subItem || 'ค่ารักษาเพิ่มเติม',
      impactType: b.impactType || 'Actual Cost', costDate: b.date || todayStr,
      amount: parseAmount(b.total), approvalStatus: 'รอจัดทำ', note: b.desc || ''
    };
    costDetails.push(newCost);
    newlyCreatedCosts.push(newCost);
  });

  // 2. แนบสรุปข้อมูลสำคัญจากเอกสารประกอบ (ไม่ใช่บิล) เข้าช่องหมายเหตุ (note) ของ Case Log โดยไม่สร้างรายการเงิน
  selectedDocs.forEach(d => {
    const cid = (d.caseId || '').trim().toUpperCase() || generateNextCaseId(autoOffset++);
    recordUsedCaseId(cid);
    const memoRef = buildMemoReferenceTag(d.ememoNo, d.sapRef, '');
    const docComment = `[เอกสารประกอบ ${d.pageLabel}${memoRef ? ` (${memoRef})` : ''}: ${d.docTitle}] ${d.importantInfo}`.trim();

    let targetCase = caseLogs.find(c => c.caseId === cid);
    if (!targetCase) {
      targetCase = {
        caseId: cid, date: d.date || todayStr, hn: d.hn || '', enVn: '',
        patientName: '', occNo: d.ememoNo || '', comNo: d.sapRef || '', occLevel: '', comLevel: '',
        systemWork: 'Clinical Care / ระบบดูแลรักษา',
        dept: document.getElementById('ocrDefaultDept')?.value || DEPT_OPTIONS[0],
        topic: d.docTitle || 'เอกสารประกอบ e-Memo', errorType: 'Diagnostic error',
        detail: d.importantInfo || '-', improvement: '',
        note: docComment,
        owner: document.getElementById('ocrDefaultOwner')?.value || 'หัวหน้าหน่วยงานที่เกี่ยวข้อง',
        hubOwner: 'RM', source: 'AI e-Memo Document'
      };
      caseLogs.unshift(targetCase);
    } else {
      if (!targetCase.hn && d.hn) targetCase.hn = d.hn;
      if (!targetCase.occNo && d.ememoNo) targetCase.occNo = d.ememoNo;
      if (!targetCase.comNo && d.sapRef) targetCase.comNo = d.sapRef;
      targetCase.note = targetCase.note ? `${targetCase.note} | ${docComment}` : docComment;
    }
    touchedCasesMap.set(cid, targetCase);
  });

  saveRelationalAndRender();
  await pushSyncActionToSheet({
    action: 'batch_upsert_v4',
    cases: Array.from(touchedCasesMap.values()),
    costItems: newlyCreatedCosts
  });

  triggerOutlookToast(
    `บันทึกสำเร็จ: บิลค่าใช้จ่าย ${newlyCreatedCosts.length} รายการ และแนบหมายเหตุ e-Memo ${selectedDocs.length} รายการเข้าสู่ Hub แล้ว`
  );
  stagedOcrBills = [];
  stagedOcrDocs = [];
  renderOcrStagingTable();
}

// ==================== EXCEL TEMPLATE & IMPORT ====================
function downloadExcelTemplate() {
  const sampleCid = generateNextCaseId(1);
  const templateData = [
    { Case_ID: sampleCid, Date: todayStr, HN: '01-26-008492', EN_VN: 'E01-26-119204', Patient_Name: 'นายสมชาย ใจดี', Occ_No: 'OCC-2026-108', Com_No: 'COM-2026-024', Occurrence_Level: 'Level E (อันตรายชั่วคราว)', Complaint_Level: 'Level 2 (ปานกลาง)', System_Work: 'Surgery & Anesthesia / ผ่าตัด', Department: 'OR - ห้องผ่าตัด', Topic: 'ทำหัตถการแก้ไขซ้ำ', Error: 'Treatment / Procedure error', Detail: 'ภาวะแทรกซ้อนหลังผ่าตัด', Improvement: 'ทบทวน Pre-op Checklist', Cost_Category: '1. Medical Cost', Cost_SubItem: 'ค่ารักษาเพิ่มเติม', Financial_Impact: 'Actual Cost', Amount_THB: 13440, Approval_Status: 'รอจัดทำ', Note: 'ต้นทุนจ่ายจริง' },
    { Case_ID: sampleCid, Date: todayStr, HN: '01-26-008492', EN_VN: 'E01-26-119204', Patient_Name: 'นายสมชาย ใจดี', Occ_No: 'OCC-2026-108', Com_No: 'COM-2026-024', Occurrence_Level: 'Level E (อันตรายชั่วคราว)', Complaint_Level: 'Level 2 (ปานกลาง)', System_Work: 'Surgery & Anesthesia / ผ่าตัด', Department: 'OR - ห้องผ่าตัด', Topic: 'ทำหัตถการแก้ไขซ้ำ', Error: 'Treatment / Procedure error', Detail: 'ภาวะแทรกซ้อนหลังผ่าตัด', Improvement: 'ทบทวน Pre-op Checklist', Cost_Category: '2. Discount / Waiver', Cost_SubItem: 'ส่วนลดค่าบริการ', Financial_Impact: 'Discount / Revenue Loss', Amount_THB: 3000, Approval_Status: 'รอจัดทำ', Note: 'ส่วนลดค่าบริการ' }
  ];
  const ws = XLSX.utils.json_to_sheet(templateData);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'COPQ_v4_Template');
  XLSX.writeFile(wb, 'COPQ_Input_Template_v4.2.xlsx');
}

function handleExcelUpload(event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = function (e) {
    const data = new Uint8Array(e.target.result);
    const workbook = XLSX.read(data, { type: 'array' });
    const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
    const jsonRows = XLSX.utils.sheet_to_json(firstSheet);

    let autoOffset = 1;
    const assignedMap = new Map();

    stagedExcelRows = jsonRows.map(row => {
      const rawCid = String(row['Case_ID'] || row['Case ID'] || '').trim().toUpperCase();
      let finalCid = rawCid;
      if (!finalCid) {
        finalCid = generateNextCaseId(autoOffset++);
      } else if (assignedMap.has(rawCid)) {
        finalCid = assignedMap.get(rawCid);
      } else {
        assignedMap.set(rawCid, rawCid);
      }

      return {
        caseId: finalCid,
        date: row['Date'] || row['วันที่'] || todayStr,
        hn: row['HN'] || '', enVn: row['EN_VN'] || row['EN/VN'] || '',
        patientName: row['Patient_Name'] || row['Patient Name'] || '',
        occNo: row['Occ_No'] || row['Occ No.'] || '', comNo: row['Com_No'] || row['Com No.'] || '',
        occLevel: row['Occurrence_Level'] || '', comLevel: row['Complaint_Level'] || '',
        systemWork: row['System_Work'] || row['ระบบงาน'] || 'Clinical Care / ระบบดูแลรักษา',
        dept: row['Department'] || row['แผนก'] || 'OPD - ผู้ป่วยนอก',
        topic: row['Topic'] || 'รายการนำเข้า Excel', errorType: row['Error'] || 'Diagnostic error',
        detail: row['Detail'] || '-', improvement: row['Improvement'] || '',
        category: row['Cost_Category'] || '1. Medical Cost', subItem: row['Cost_SubItem'] || 'ค่ารักษาเพิ่มเติม',
        impactType: row['Financial_Impact'] || 'Actual Cost',
        amount: parseAmount(row['Amount_THB'] ?? row['จำนวนเงิน'] ?? 0),
        approvalStatus: (row['Approval_Status'] || row['สถานะการอนุมัติ'])
          ? normalizeApprovalStatus(row['Approval_Status'] || row['สถานะการอนุมัติ'])
          : 'รอจัดทำ',
        note: row['Note'] || row['หมายเหตุ'] || ''
      };
    });

    const area = document.getElementById('excelStagingArea');
    const tbody = document.getElementById('excelStagingBody');
    area.classList.remove('hidden');
    let highRisk = 0;
    tbody.innerHTML = stagedExcelRows.map(r => {
      if (r.amount > 10000) highRisk++;
      return `
        <tr>
          <td class="px-3 py-2 font-bold text-[#1B3668]">${escapeHtml(r.caseId)}</td>
          <td class="px-3 py-2">${escapeHtml(r.date)}</td>
          <td class="px-3 py-2">${escapeHtml(r.patientName || r.hn || '-')}</td>
          <td class="px-3 py-2">${escapeHtml(r.dept)}</td>
          <td class="px-3 py-2">${escapeHtml(r.category)}</td>
          <td class="px-3 py-2">${escapeHtml(r.subItem)}</td>
          <td class="px-3 py-2">${escapeHtml(r.impactType)}</td>
          <td class="px-3 py-2 text-right font-bold text-[#AE232A]">${r.amount.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</td>
        </tr>
      `;
    }).join('');
    document.getElementById('excelRowCount').textContent = stagedExcelRows.length;
    document.getElementById('excelHighRiskCount').textContent = highRisk;
  };
  reader.readAsArrayBuffer(file);
}

async function commitExcelBatch() {
  if (!stagedExcelRows.length) return;
  const newlyCreatedCases = [];
  const newlyCreatedCosts = [];

  stagedExcelRows.forEach((r, idx) => {
    recordUsedCaseId(r.caseId);
    if (!caseLogs.some(c => c.caseId === r.caseId)) {
      const newCase = {
        caseId: r.caseId, date: r.date, hn: r.hn, enVn: r.enVn, patientName: r.patientName,
        occNo: r.occNo, comNo: r.comNo, occLevel: r.occLevel, comLevel: r.comLevel,
        systemWork: r.systemWork, dept: r.dept, topic: r.topic, errorType: r.errorType,
        detail: r.detail, improvement: r.improvement, note: r.note,
        owner: 'หัวหน้าหน่วยงานที่เกี่ยวข้อง', hubOwner: classifyBillToHub(r), source: 'Excel Batch'
      };
      caseLogs.unshift(newCase);
      newlyCreatedCases.push(newCase);
    }
    const newCost = {
      costId: `COST-${r.caseId}-${Date.now()}-${idx + 1}`, caseId: r.caseId,
      category: r.category, subItem: r.subItem, impactType: r.impactType,
      costDate: r.date, amount: r.amount, approvalStatus: normalizeApprovalStatus(r.approvalStatus), note: r.note
    };
    costDetails.push(newCost);
    newlyCreatedCosts.push(newCost);
  });

  saveRelationalAndRender();
  await pushSyncActionToSheet({ action: 'batch_upsert_v4', cases: newlyCreatedCases, costItems: newlyCreatedCosts });
  triggerOutlookToast(`นำเข้าข้อมูล Excel จำนวน ${stagedExcelRows.length} รายการ (สถานะ: รอจัดทำทั้งหมด) เข้าสู่ Google Sheets เรียบร้อยแล้ว`);
  stagedExcelRows = [];
  document.getElementById('excelStagingArea').classList.add('hidden');
}

// ==================== COMMON HELPERS & AI SETTINGS MODAL ====================
function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function parseAmount(val) {
  if (typeof val === 'number') return Number.isFinite(val) ? val : 0;
  const thaiNums = '๐๑๒๓๔๕๖๗๘๙';
  const normalized = String(val ?? '').replace(/[๐-๙]/g, ch => String(thaiNums.indexOf(ch))).replace(/,\s*/g, '').trim();
  const match = normalized.match(/-?\d+(?:\.\d+)?/);
  if (!match) return 0;
  const num = parseFloat(match[0]);
  return Number.isFinite(num) ? num : 0;
}

function triggerOutlookToast(msg) {
  const toast = document.getElementById('outlookToast');
  document.getElementById('outlookToastMsg').textContent = msg;
  toast.classList.remove('hidden');
  setTimeout(() => toast.classList.add('hidden'), 6000);
}

function getAiConfig() {
  try {
    const saved = JSON.parse(localStorage.getItem(API_CONFIG_STORAGE) || 'null');
    if (saved && saved.provider) return saved;
  } catch (_) { }
  return { ...DEFAULT_LOCAL_AI_CONFIG };
}

function updateApiBadge() {
  const cfg = getAiConfig();
  const badge = document.getElementById('apiStatusBadge');
  if (!badge) return;
  const label = (PROVIDER_DEFAULTS[cfg.provider] || { label: cfg.provider }).label;
  badge.innerHTML = `<span class="w-2 h-2 rounded-full bg-emerald-400 mr-1.5"></span> ${escapeHtml(label)}`;
}

function onProviderChange() {
  const provider = document.getElementById('aiProviderSelect').value;
  const meta = PROVIDER_DEFAULTS[provider] || PROVIDER_DEFAULTS.local_qwen;
  document.getElementById('aiModelInput').value = meta.defaultModel;
  document.getElementById('aiProviderHint').textContent = meta.hint;
  const customGroup = document.getElementById('customEndpointGroup');
  if (provider === 'local_qwen' || provider === 'custom') {
    customGroup.classList.remove('hidden');
    if (provider === 'local_qwen') document.getElementById('aiBaseUrlInput').value = meta.endpoint;
  } else {
    customGroup.classList.add('hidden');
  }
}

function openApiModal() {
  const cfg = getAiConfig();
  document.getElementById('aiProviderSelect').value = cfg.provider || 'local_qwen';
  onProviderChange();
  document.getElementById('aiModelInput').value = cfg.model || '';
  document.getElementById('aiBaseUrlInput').value = cfg.baseUrl || '';
  document.getElementById('aiApiKeyInput').value = cfg.apiKey || '';
  document.getElementById('apiModal').classList.remove('hidden');
}

function closeApiModal() {
  document.getElementById('apiModal').classList.add('hidden');
}

function saveApiKey() {
  const provider = document.getElementById('aiProviderSelect').value;
  const model = document.getElementById('aiModelInput').value.trim();
  const baseUrl = document.getElementById('aiBaseUrlInput').value.trim();
  const apiKey = document.getElementById('aiApiKeyInput').value.trim();
  localStorage.setItem(API_CONFIG_STORAGE, JSON.stringify({ provider, model, baseUrl, apiKey }));
  updateApiBadge();
  closeApiModal();
  triggerOutlookToast(`บันทึกการตั้งค่า AI (${PROVIDER_DEFAULTS[provider]?.label || provider}) เรียบร้อยแล้ว`);
}

function clearApiSettings() {
  localStorage.removeItem(API_CONFIG_STORAGE);
  updateApiBadge();
  closeApiModal();
}

function autoDetectProviderFromKey(key) {
  const trimmed = (key || '').trim();
  const tagEl = document.getElementById('detectedProviderTag');
  if (trimmed.startsWith('AIza')) {
    tagEl.textContent = 'ตรวจพบ: Google Gemini';
    document.getElementById('aiProviderSelect').value = 'gemini';
    onProviderChange();
  } else if (trimmed.startsWith('sk-ant-')) {
    tagEl.textContent = 'ตรวจพบ: Anthropic Claude';
    document.getElementById('aiProviderSelect').value = 'anthropic';
    onProviderChange();
  } else if (trimmed.startsWith('sk-')) {
    tagEl.textContent = 'ตรวจพบ: OpenAI';
    document.getElementById('aiProviderSelect').value = 'openai';
    onProviderChange();
  } else {
    tagEl.textContent = '';
  }
}

async function testAiConnection() {
  const resultEl = document.getElementById('connectionTestResult');
  const rawUrl = document.getElementById('aiBaseUrlInput').value.trim() || PROVIDER_DEFAULTS.local_qwen.endpoint;
  resultEl.classList.remove('hidden');
  resultEl.textContent = `กำลังทดสอบเชื่อมต่อ ${rawUrl} ...`;
  try {
    const modelsUrl = rawUrl.replace(/\/chat\/completions\/?$/, '/models');
    const res = await fetch(modelsUrl);
    resultEl.textContent = res.ok ? '✓ เชื่อมต่อ Local AI สำเร็จ!' : `HTTP ${res.status}`;
  } catch (err) {
    resultEl.textContent = `เชื่อมต่อไม่สำเร็จ: ${err.message}`;
  }
}