// ==================== COPQ STATUS — INPUT DATA HUB (v.4 Relational Case Log + Cost Detail) ====================
const APP_BRANCH_PATH = 'v.4';
const APP_VERSION_LABEL = 'v.4 • Case & Cost Relational';

if (typeof lucide !== 'undefined') {
  lucide.createIcons();
}

const versionBadgeEl = document.getElementById('appVersionBadge');
if (versionBadgeEl) {
  versionBadgeEl.textContent = `Branch: ${APP_BRANCH_PATH} • Case & Cost Relational`;
}

// Storage Keys (v.4 Relational + Legacy v2 migration)
const CASE_STORAGE_KEY = 'copq_v4_case_logs';
const COST_STORAGE_KEY = 'copq_v4_cost_details';
const CUSTOM_CAT_STORAGE_KEY = 'copq_v4_cost_categories';
const LEGACY_STORAGE_KEY = 'copq_hub_records_v2';
const API_CONFIG_STORAGE = 'copq_ai_provider_config_v1';
const LEGACY_API_KEY_STORAGE = 'gemini_api_key_copq';
const NOTIFY_STORAGE_KEY = 'copq_notify_settings_v1';
const DEFAULT_APPS_SCRIPT_WEBHOOK_URL =
  '[https://script.google.com/macros/s/AKfycbyfwCCL2eZhncy74ZUvHySyI4qe4fqi4xeJU_5o_yRnhg44h-vREgj7CHl2xCV3annQ/exec](https://script.google.com/macros/s/AKfycbyfwCCL2eZhncy74ZUvHySyI4qe4fqi4xeJU_5o_yRnhg44h-vREgj7CHl2xCV3annQ/exec)';
const SHEET_ACCESS_KEY = 'COPQ2026';

// ==================== DEFAULT 9 COST CATEGORIES + LEGACY HEADINGS (SECTION 2.2) ====================
const DEFAULT_COST_CATEGORIES = [
  {
    id: 'cat_1',
    name: '1. Medical Cost',
    defaultImpact: 'Actual Cost',
    subItems: [
      'ค่ารักษาเพิ่มเติม',
      'ค่ายา',
      'ค่า Lab',
      'Radiology',
      'ค่าหัตถการ',
      'ค่าผ่าตัดซ้ำ',
      'ค่านอนโรงพยาบาลเพิ่ม',
      'ค่ารักษา (หัวข้อเดิม)'
    ]
  },
  {
    id: 'cat_2',
    name: '2. Discount / Waiver',
    defaultImpact: 'Discount / Revenue Loss',
    subItems: [
      'ส่วนลดค่ารักษา',
      'ส่วนลดค่าห้อง',
      'ส่วนลดค่าบริการ',
      'ยกเว้นค่าใช้จ่าย'
    ]
  },
  {
    id: 'cat_3',
    name: '3. Compensation',
    defaultImpact: 'Actual Cost',
    subItems: [
      'เงินชดเชยผู้ป่วย',
      'เงินชดเชยญาติ',
      'เงินชดเชยทรัพย์สิน',
      'เงินชดเชยจากข้อพิพาท',
      'ชดเชย/ช่วยเหลือ (หัวข้อเดิม)'
    ]
  },
  {
    id: 'cat_4',
    name: '4. Financial Assistance',
    defaultImpact: 'Actual Cost',
    subItems: [
      'เงินช่วยเหลือ',
      'Goodwill Payment',
      'เงินเยียวยา'
    ]
  },
  {
    id: 'cat_5',
    name: '5. Service Recovery',
    defaultImpact: 'Actual Cost',
    subItems: [
      'กระเช้าของขวัญ',
      'ดอกไม้',
      'อาหาร',
      'Voucher',
      'บริการฟรี',
      'Room Upgrade'
    ]
  },
  {
    id: 'cat_6',
    name: '6. Refund / Financial Adjustment',
    defaultImpact: 'Discount / Revenue Loss',
    subItems: [
      'คืนเงินเพื่อเยียวยา',
      'ปรับลดค่าบริการ',
      'ยกเลิกยอดเรียกเก็บ'
    ]
  },
  {
    id: 'cat_7',
    name: '7. Other Expenses',
    defaultImpact: 'Actual Cost',
    subItems: [
      'ค่าเดินทาง',
      'ค่าที่พัก',
      'ค่าโรงพยาบาลภายนอก',
      'ค่ากฎหมาย',
      'ค่าเสียหายอื่น ๆ'
    ]
  },
  {
    id: 'cat_8',
    name: '8. Hidden / Opportunity Cost',
    defaultImpact: 'Estimated / Opportunity Cost',
    subItems: [
      'ค่าแรงเพิ่มเติม',
      'งานแก้ไขซ้ำ',
      'ต้นทุนเสียโอกาสในการใช้เตียงหรือห้องผ่าตัด'
    ]
  },
  {
    id: 'cat_9',
    name: '9. อื่น ๆ (เพิ่มเติมภายหลัง)',
    defaultImpact: 'Actual Cost',
    subItems: [
      'New case',
      'Old case',
      'Diagnostic error',
      'ค่าใช้จ่ายอื่นๆ ระบุในหมายเหตุ'
    ]
  }
];

const FINANCIAL_IMPACT_TYPES = [
  { value: 'Actual Cost', label: '1. ต้นทุนจ่ายจริง (Actual Cost)' },
  { value: 'Discount / Revenue Loss', label: '2. ส่วนลด/รายได้ที่ลดลง (Discount/Loss)' },
  { value: 'Estimated / Opportunity Cost', label: '3. ต้นทุนประมาณการ/เสียโอกาส (Estimated)' }
];

const PROVIDER_DEFAULTS = {
  local_qwen: {
    label: 'Local AI (Qwen2.5-VL)',
    defaultModel: 'qwen2.5-vl-3b-instruct',
    endpoint: '[http://192.168.34.9:1234/v1/chat/completions](http://192.168.34.9:1234/v1/chat/completions)',
    hint: 'แนะนำ: qwen2.5-vl-3b-instruct (เชื่อม Local AI ในวง LAN ที่ 192.168.34.9:1234 ไม่ต้องใช้ API Key)',
    supportsPdf: false,
    supportsVision: true,
    requiresApiKey: false
  },
  gemini: {
    label: 'Google Gemini',
    defaultModel: 'gemini-2.5-flash',
    endpoint: '',
    hint: 'แนะนำ: gemini-2.5-flash (อ่านได้ทั้งไฟล์ PDF และรูปภาพ)',
    supportsPdf: true,
    supportsVision: true,
    requiresApiKey: true
  },
  openai: {
    label: 'OpenAI',
    defaultModel: 'gpt-4o-mini',
    endpoint: '[https://api.openai.com/v1/chat/completions](https://api.openai.com/v1/chat/completions)',
    hint: 'แนะนำ: gpt-4o-mini หรือ gpt-4o (รองรับรูปภาพและแปลง PDF อัตโนมัติ)',
    supportsPdf: false,
    supportsVision: true,
    requiresApiKey: true
  },
  anthropic: {
    label: 'Anthropic Claude',
    defaultModel: 'claude-3-5-sonnet-latest',
    endpoint: '',
    hint: 'แนะนำ: claude-3-5-sonnet-latest (รองรับทั้ง PDF และรูปภาพ)',
    supportsPdf: true,
    supportsVision: true,
    requiresApiKey: true
  },
  qwen: {
    label: 'Alibaba Qwen',
    defaultModel: 'qwen4-max',
    endpoint: '[https://dashscope-intl.aliyuncs.com/compatible-mode/v1/chat/completions](https://dashscope-intl.aliyuncs.com/compatible-mode/v1/chat/completions)',
    hint: 'รองรับ: qwen4-max หรือ qwen3.8-27b',
    supportsPdf: false,
    supportsVision: true,
    requiresApiKey: true
  },
  zai: {
    label: 'zAI / Zhipu GLM',
    defaultModel: 'glm-5.3-flash',
    endpoint: '[https://api.z.ai/api/paas/v4/chat/completions](https://api.z.ai/api/paas/v4/chat/completions)',
    hint: 'แนะนำ: glm-5.3-flash หรือ glm-5.3',
    supportsPdf: false,
    supportsVision: true,
    requiresApiKey: true
  },
  deepseek: {
    label: 'DeepSeek',
    defaultModel: 'deepseek-chat',
    endpoint: '[https://api.deepseek.com/v1/chat/completions](https://api.deepseek.com/v1/chat/completions)',
    hint: 'รุ่น: deepseek-chat / deepseek-v4.1-flash',
    supportsPdf: false,
    supportsVision: false,
    requiresApiKey: true
  },
  xai: {
    label: 'xAI Grok',
    defaultModel: 'grok-4.7',
    endpoint: '[https://api.x.ai/v1/chat/completions](https://api.x.ai/v1/chat/completions)',
    hint: 'รุ่น: grok-4.7',
    supportsPdf: false,
    supportsVision: true,
    requiresApiKey: true
  },
  openrouter: {
    label: 'OpenRouter',
    defaultModel: 'qwen/qwen4-max',
    endpoint: '[https://openrouter.ai/api/v1/chat/completions](https://openrouter.ai/api/v1/chat/completions)',
    hint: 'รวมทุกค่ายในคีย์เดียว',
    supportsPdf: true,
    supportsVision: true,
    requiresApiKey: true
  },
  custom: {
    label: 'Custom API',
    defaultModel: 'qwen2.5-vl-3b-instruct',
    endpoint: '',
    hint: 'ระบุ Endpoint URL ที่รองรับ OpenAI Chat Completions',
    supportsPdf: false,
    supportsVision: true,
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

let activeHubFilter = 'ALL'; // 'ALL' | 'RM' | 'QC'
let activeHubViewMode = 'CASE'; // 'CASE' | 'COST'
let lockedPortalHub = null;
let expandedCaseIds = new Set();

const todayStr = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().split('T')[0];

// ==================== EXTENSIBLE COST CATEGORIES STATE ====================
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

// ==================== RELATIONAL DATA STORE (CASE LOG + COST DETAIL) ====================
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

  // Migrate legacy v2/v3 records automatically if v.4 is empty
  if (cases.length === 0 && costs.length === 0) {
    try {
      const legacy = JSON.parse(localStorage.getItem(LEGACY_STORAGE_KEY)) || [];
      if (Array.isArray(legacy) && legacy.length > 0) {
        legacy.forEach((r, idx) => {
          const cid = r.id || `C${String(idx + 1).padStart(3, '0')}`;
          cases.push({
            caseId: cid,
            date: r.date || todayStr,
            hn: r.hn || '',
            enVn: r.enVn || '',
            patientName: r.patientName || '',
            occNo: r.occNo || '',
            comNo: r.comNo || '',
            occLevel: r.occLevel || '',
            comLevel: r.comLevel || '',
            systemWork: r.systemWork || 'Clinical Care / ระบบดูแลรักษา',
            dept: r.dept || 'OPD - ผู้ป่วยนอก',
            topic: r.topic || r.rootCause || 'เหตุการณ์ต้นทุนคุณภาพ',
            errorType: r.errorType || r.rootCause || 'Diagnostic error',
            detail: r.detail || r.desc || '-',
            improvement: r.improvement || '',
            note: r.note || '',
            owner: r.owner || 'หัวหน้าหน่วยงานที่เกี่ยวข้อง',
            hubOwner: classifyBillToHub(r),
            source: r.source || 'Migrated'
          });
          costs.push({
            costId: `COST-${cid}-1`,
            caseId: cid,
            category: r.category || '1. Medical Cost',
            subItem: r.subItem || 'ค่ารักษาเพิ่มเติม',
            impactType: r.impactType || 'Actual Cost',
            costDate: r.date || todayStr,
            amount: parseAmount(r.amount ?? r.total),
            approvalStatus: r.eMemoStatus || 'รออนุมัติ',
            note: r.desc || ''
          });
        });
        localStorage.setItem(CASE_STORAGE_KEY, JSON.stringify(cases));
        localStorage.setItem(COST_STORAGE_KEY, JSON.stringify(costs));
      }
    } catch (_) { }
  }

  return { cases, costs };
}

let { cases: caseLogs, costs: costDetails } = loadRelationalData();
let draftCostLines = [];
let ocrSelectedFiles = [];
let stagedOcrBills = [];
let stagedExcelRows = [];
let ocrStopRequested = false;

function generateNextCaseId(offset = 1) {
  const maxNum = caseLogs.reduce((max, c) => {
    const m = String(c.caseId || '').match(/(\d+)$/);
    const n = m ? parseInt(m[1], 10) : 0;
    return n > max ? n : max;
  }, caseLogs.length);
  return `C${String(maxNum + offset).padStart(3, '0')}`;
}

function generateCostLineId(caseId) {
  const existing = costDetails.filter(x => x.caseId === caseId).length;
  return `COST-${caseId}-${existing + 1}-${Date.now().toString().slice(-4)}`;
}

function saveRelationalAndRender() {
  localStorage.setItem(CASE_STORAGE_KEY, JSON.stringify(caseLogs));
  localStorage.setItem(COST_STORAGE_KEY, JSON.stringify(costDetails));
  renderHubAllViews();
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
  const url = `${getActiveGasUrl()}?key=${encodeURIComponent(SHEET_ACCESS_KEY)}&version=v4`;
  try {
    const res = await fetch(url, { method: 'GET' });
    const json = await res.json();
    if (json.status === 'success') {
      if (Array.isArray(json.cases) && Array.isArray(json.costs)) {
        caseLogs = json.cases;
        costDetails = json.costs;
        saveRelationalAndRender();
      } else if (Array.isArray(json.data) && json.data.length > 0 && caseLogs.length === 0) {
        // Backward compatibility if sheet returns flat rows
        json.data.forEach((r, idx) => {
          const cid = r.caseId || r.id || `C${String(idx + 1).padStart(3, '0')}`;
          if (!caseLogs.some(c => c.caseId === cid)) {
            caseLogs.push({
              caseId: cid,
              date: r.date || todayStr,
              hn: r.hn || '',
              enVn: r.enVn || '',
              patientName: r.patientName || '',
              occNo: r.occNo || '',
              comNo: r.comNo || '',
              occLevel: r.occLevel || '',
              comLevel: r.comLevel || '',
              systemWork: r.systemWork || 'Clinical Care / ระบบดูแลรักษา',
              dept: r.dept || 'OPD - ผู้ป่วยนอก',
              topic: r.topic || r.rootCause || '-',
              errorType: r.errorType || 'Diagnostic error',
              detail: r.detail || r.desc || '-',
              improvement: r.improvement || '',
              note: r.note || '',
              owner: r.owner || 'หัวหน้าหน่วยงานที่เกี่ยวข้อง',
              hubOwner: classifyBillToHub(r),
              source: r.source || 'Cloud'
            });
          }
          costDetails.push({
            costId: r.costId || generateCostLineId(cid),
            caseId: cid,
            category: r.category || '1. Medical Cost',
            subItem: r.subItem || 'ค่ารักษาเพิ่มเติม',
            impactType: r.impactType || 'Actual Cost',
            costDate: r.costDate || r.date || todayStr,
            amount: parseAmount(r.amount),
            approvalStatus: r.approvalStatus || r.eMemoStatus || 'รออนุมัติ',
            note: r.costNote || r.desc || ''
          });
        });
        saveRelationalAndRender();
      }
    }
  } catch (err) {
    console.warn('ซิงก์ข้อมูลจาก Google Sheets ไม่สำเร็จ (ใช้ข้อมูลแคชในเครื่อง):', err);
  }
}

async function pushSyncActionToSheet(payload) {
  try {
    await sendAppsScriptWebhook(getActiveGasUrl(), { ...payload, schemaVersion: 'v4' });
  } catch (err) {
    console.error('บันทึกขึ้น Google Sheets ไม่สำเร็จ:', err);
  }
}

// ==================== TAB & VIEW NAVIGATION (DESKTOP + MOBILE) ====================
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
        ? 'กำลังใช้งานในสิทธิ์ <strong>1. Risk Management (RM)</strong> — แสดงและ Export เฉพาะเคสของฝ่ายบริหารความเสี่ยง'
        : 'กำลังใช้งานในสิทธิ์ <strong>2. Quality Center (QC)</strong> — แสดงและ Export เฉพาะเคสของศูนย์คุณภาพ';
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

// ==================== PART 1 + PART 2 MANUAL FORM (MULTI-COST LINES) ====================
function resetManualCaseForm() {
  const form = document.getElementById('manualForm');
  if (form) form.reset();
  if (document.getElementById('manDate')) document.getElementById('manDate').value = todayStr;
  if (document.getElementById('manCaseId')) {
    document.getElementById('manCaseId').placeholder = `อัตโนมัติ (${generateNextCaseId(1)})`;
  }
  draftCostLines = [
    {
      category: costCategories[0].name,
      subItem: costCategories[0].subItems[0] || '',
      impactType: 'Actual Cost',
      costDate: todayStr,
      amount: 0,
      approvalStatus: 'รออนุมัติ',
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
    approvalStatus: 'รออนุมัติ',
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
    if (catObj?.defaultImpact) {
      draftCostLines[idx].impactType = catObj.defaultImpact;
    }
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
            <option value="รออนุมัติ" ${line.approvalStatus === 'รออนุมัติ' ? 'selected' : ''}>รออนุมัติ</option>
            <option value="อนุมัติแล้ว" ${line.approvalStatus === 'อนุมัติแล้ว' ? 'selected' : ''}>อนุมัติแล้ว</option>
            <option value="ยกเลิก" ${line.approvalStatus === 'ยกเลิก' ? 'selected' : ''}>ยกเลิก</option>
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
  let actual = 0;
  let discount = 0;
  let estimated = 0;

  draftCostLines.forEach(line => {
    if (line.approvalStatus === 'ยกเลิก') return;
    const amt = parseAmount(line.amount);
    if (line.impactType === 'Discount / Revenue Loss') discount += amt;
    else if (line.impactType === 'Estimated / Opportunity Cost') estimated += amt;
    else actual += amt;
  });

  const grand = actual + discount + estimated;
  document.getElementById('draftActualSum').textContent = formatBaht(actual);
  document.getElementById('draftDiscountSum').textContent = formatBaht(discount);
  document.getElementById('draftEstimatedSum').textContent = formatBaht(estimated);
  document.getElementById('draftGrandTotalSum').textContent = formatBaht(grand);
  document.getElementById('draftLineCount').textContent = draftCostLines.length;
}

function loadSampleCaseV4() {
  document.getElementById('manCaseId').value = 'C001';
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
  document.getElementById('manNote').value = 'เคสตัวอย่างตามโครงสร้าง C001 (1 Case ID มี 3 รายการค่าใช้จ่าย)';

  draftCostLines = [
    {
      category: '1. Medical Cost',
      subItem: 'ค่ารักษาเพิ่มเติม',
      impactType: 'Actual Cost',
      costDate: todayStr,
      amount: 13440,
      approvalStatus: 'อนุมัติแล้ว',
      note: 'ต้นทุนเวชภัณฑ์และหัตถการแก้ไขเพิ่มเติม'
    },
    {
      category: '2. Discount / Waiver',
      subItem: 'ส่วนลดค่าบริการ',
      impactType: 'Discount / Revenue Loss',
      costDate: todayStr,
      amount: 3000,
      approvalStatus: 'อนุมัติแล้ว',
      note: 'ส่วนลดค่าห้องและค่าบริการทางการแพทย์'
    },
    {
      category: '5. Service Recovery',
      subItem: 'กระเช้าของขวัญ',
      impactType: 'Actual Cost',
      costDate: todayStr,
      amount: 1000,
      approvalStatus: 'อนุมัติแล้ว',
      note: 'Service Recovery มอบกระเช้าเยี่ยมผู้ป่วย'
    }
  ];
  renderDraftCostLines();
  triggerOutlookToast('โหลดตัวอย่างเคส C001 (1 เคส + 3 รายการค่าใช้จ่าย) เรียบร้อยแล้ว');
}

function saveManualCaseV4(e) {
  e.preventDefault();
  let inputCaseId = (document.getElementById('manCaseId').value || '').trim().toUpperCase();
  if (!inputCaseId) {
    inputCaseId = generateNextCaseId(1);
  }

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

  if (existingCaseIndex !== -1) {
    caseLogs[existingCaseIndex] = caseObj;
  } else {
    caseLogs.unshift(caseObj);
  }

  const newCostItems = draftCostLines.map((line, i) => ({
    costId: `COST-${inputCaseId}-${Date.now()}-${i + 1}`,
    caseId: inputCaseId,
    category: line.category,
    subItem: line.subItem || 'ไม่ระบุรายการย่อย',
    impactType: line.impactType || 'Actual Cost',
    costDate: line.costDate || caseObj.date,
    amount: parseAmount(line.amount),
    approvalStatus: line.approvalStatus || 'รออนุมัติ',
    note: line.note || ''
  }));

  costDetails.push(...newCostItems);
  expandedCaseIds.add(inputCaseId);
  saveRelationalAndRender();
  pushSyncActionToSheet({ action: 'upsert_case_and_costs', caseLog: caseObj, costItems: newCostItems });

  triggerOutlookToast(`บันทึก ${inputCaseId} พร้อมรายการค่าใช้จ่าย ${newCostItems.length} รายการเรียบร้อยแล้ว`);
  resetManualCaseForm();
}

// ==================== ADD ADDITIONAL COST ITEM TO EXISTING CASE MODAL ====================
function openAddCostModal(caseId) {
  document.getElementById('modalTargetCaseIdInput').value = caseId;
  document.getElementById('modalTargetCaseIdLabel').textContent = caseId;
  document.getElementById('modalCostDate').value = todayStr;
  document.getElementById('modalCostAmount').value = '';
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

  if (datalist) {
    datalist.innerHTML = (catObj?.subItems || []).map(s => `<option value="${escapeHtml(s)}"></option>`).join('');
  }
  if (subInput) {
    subInput.value = catObj?.subItems?.[0] || '';
  }
  if (impactSelect && catObj?.defaultImpact) {
    impactSelect.value = catObj.defaultImpact;
  }
}

function submitAddCostToCase(e) {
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
    approvalStatus: document.getElementById('modalCostStatus').value,
    note: document.getElementById('modalCostNote').value.trim()
  };

  costDetails.push(newCost);
  expandedCaseIds.add(caseId);
  saveRelationalAndRender();
  pushSyncActionToSheet({ action: 'insert_cost_items', costItems: [newCost] });
  closeAddCostModal();
  triggerOutlookToast(`เพิ่มรายการค่าใช้จ่ายเข้าสู่ ${caseId} เรียบร้อยแล้ว`);
}

// ==================== EXTENSIBLE COST CATEGORY MODAL ====================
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
    alert('กรุณาระบุชื่อหมวดหลัก (สามารถพิมพ์ชื่อหมวดที่มีอยู่เพื่อเพิ่มรายการย่อย หรือพิมพ์ชื่อหมวดใหม่ได้เลย)');
    return;
  }

  const existing = costCategories.find(c => c.name.toLowerCase() === catName.toLowerCase());
  if (existing) {
    if (subName && !existing.subItems.includes(subName)) {
      existing.subItems.push(subName);
    }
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
  triggerOutlookToast(`อัปเดตหมวดค่าใช้จ่าย "${catName}" เรียบร้อยแล้ว`);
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

// ==================== CENTRAL HUB RENDERING (PART 1 CASE LOG + PART 2 COST DETAIL) ====================
function getScopedCases() {
  const currentFilter = lockedPortalHub || activeHubFilter;
  return caseLogs.filter(c => {
    const hub = classifyBillToHub(c);
    return currentFilter === 'ALL' ? true : hub === currentFilter;
  });
}

function toggleExpandCase(caseId) {
  if (expandedCaseIds.has(caseId)) expandedCaseIds.delete(caseId);
  else expandedCaseIds.add(caseId);
  renderHubAllViews();
}

function updateCostLineStatus(costId, newStatus) {
  const item = costDetails.find(x => x.costId === costId);
  if (!item) return;
  item.approvalStatus = newStatus;
  saveRelationalAndRender();
  pushSyncActionToSheet({ action: 'update_cost_status', costId, approvalStatus: newStatus });
  triggerOutlookToast(`อัปเดตสถานะรายการค่าใช้จ่าย (${item.caseId}) เป็น "${newStatus}" แล้ว`);
}

function deleteCostLineById(costId) {
  if (!confirm('ต้องการลบรายการค่าใช้จ่ายบรรทัดนี้ใช่หรือไม่?')) return;
  costDetails = costDetails.filter(x => x.costId !== costId);
  saveRelationalAndRender();
  pushSyncActionToSheet({ action: 'delete_cost_item', costId });
}

function changeCaseHub(caseId, newHub) {
  const c = caseLogs.find(x => x.caseId === caseId);
  if (!c) return;
  c.hubOwner = newHub;
  saveRelationalAndRender();
  pushSyncActionToSheet({ action: 'update_case_hub', caseId, hubOwner: newHub });
}

function renderHubAllViews() {
  const scopedCases = getScopedCases();
  const scopedCaseIds = new Set(scopedCases.map(c => c.caseId));
  const scopedCosts = costDetails.filter(item => scopedCaseIds.has(item.caseId));

  // Calculate non-duplicated Case Count & 3 Financial Impact Totals
  let actualTotal = 0;
  let discountTotal = 0;
  let estimatedTotal = 0;

  scopedCosts.forEach(item => {
    if (item.approvalStatus === 'ยกเลิก') return;
    const amt = parseAmount(item.amount);
    if (item.impactType === 'Discount / Revenue Loss') discountTotal += amt;
    else if (item.impactType === 'Estimated / Opportunity Cost') estimatedTotal += amt;
    else actualTotal += amt;
  });

  const grandTotal = actualTotal + discountTotal + estimatedTotal;

  document.getElementById('kpiTotalCases').textContent = scopedCases.length;
  document.getElementById('kpiTotalCostItems').textContent = scopedCosts.length;
  document.getElementById('kpiActualAmount').textContent = formatBaht(actualTotal);
  document.getElementById('kpiDiscountAmount').textContent = formatBaht(discountTotal);
  document.getElementById('kpiEstimatedAmount').textContent = formatBaht(estimatedTotal);
  document.getElementById('kpiGrandTotalAmount').textContent = formatBaht(grandTotal);

  renderHubCaseTable(scopedCases);
  renderHubCostTable(scopedCosts, scopedCases);
}

function renderHubCaseTable(scopedCases) {
  const tbody = document.getElementById('hubCaseTableBody');
  if (!tbody) return;

  if (!scopedCases.length) {
    tbody.innerHTML = `
      <tr>
        <td colspan="10" class="px-4 py-8 text-center text-slate-400">
          ยังไม่มีข้อมูลเคสในมุมมองนี้ (กรอกข้อมูลด้านบน หรือกด "โหลดตัวอย่างเคส C001" เพื่อทดสอบ)
        </td>
      </tr>
    `;
    return;
  }

  tbody.innerHTML = scopedCases.map((c, idx) => {
    const hub = classifyBillToHub(c);
    const caseCosts = costDetails.filter(x => x.caseId === c.caseId);
    const isExpanded = expandedCaseIds.has(c.caseId);

    let cActual = 0, cDiscount = 0, cEst = 0;
    caseCosts.forEach(item => {
      if (item.approvalStatus === 'ยกเลิก') return;
      const amt = parseAmount(item.amount);
      if (item.impactType === 'Discount / Revenue Loss') cDiscount += amt;
      else if (item.impactType === 'Estimated / Opportunity Cost') cEst += amt;
      else cActual += amt;
    });
    const cSum = cActual + cDiscount + cEst;

    const mainRow = `
      <tr class="hover:bg-slate-50 transition align-top">
        <td class="px-2.5 py-2.5 text-center font-semibold text-slate-500">${idx + 1}</td>
        <td class="px-2.5 py-2.5 whitespace-nowrap">
          <div class="font-bold text-[#1B3668] text-sm">${escapeHtml(c.caseId)}</div>
          <select onchange="changeCaseHub('${escapeHtml(c.caseId)}', this.value)"
            ${lockedPortalHub ? 'disabled' : ''}
            class="mt-1 text-[10px] font-semibold border rounded px-1.5 py-0.5 ${hub === 'RM' ? 'text-[#AE232A] border-red-300 bg-red-50' : 'text-emerald-800 border-emerald-300 bg-emerald-50'}">
            <option value="RM" ${hub === 'RM' ? 'selected' : ''}>RM</option>
            <option value="QC" ${hub === 'QC' ? 'selected' : ''}>QC</option>
          </select>
        </td>
        <td class="px-2.5 py-2.5 whitespace-nowrap">${escapeHtml(c.date)}</td>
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
          <div class="text-[10px] text-slate-400 mt-0.5">Owner: ${escapeHtml(c.owner || '-')}</div>
        </td>
        <td class="px-2.5 py-2.5 max-w-xs">
          <div class="font-bold text-slate-800">${escapeHtml(c.topic || '-')}</div>
          <span class="inline-block my-0.5 px-1.5 py-0.5 rounded bg-red-50 text-[#AE232A] text-[10px] font-medium">${escapeHtml(c.errorType || '-')}</span>
          <div class="text-[11px] text-slate-600 line-clamp-2" title="${escapeHtml(c.detail)}">${escapeHtml(c.detail || '-')}</div>
        </td>
        <td class="px-2.5 py-2.5 max-w-[180px]">
          <div class="text-[11px] text-emerald-800 font-medium">${escapeHtml(c.improvement || '-')}</div>
          ${c.note ? `<div class="text-[10px] text-slate-400 mt-0.5">หมายเหตุ: ${escapeHtml(c.note)}</div>` : ''}
        </td>
        <td class="px-2.5 py-2.5 text-right whitespace-nowrap">
          <div class="font-bold text-sm text-slate-900">${formatBaht(cSum)}</div>
          <div class="text-[10px] text-[#AE232A]">จ่ายจริง: ${formatBaht(cActual)}</div>
          ${cDiscount > 0 ? `<div class="text-[10px] text-amber-700">ส่วนลด: ${formatBaht(cDiscount)}</div>` : ''}
          ${cEst > 0 ? `<div class="text-[10px] text-[#1B3668]">ประมาณการ: ${formatBaht(cEst)}</div>` : ''}
        </td>
        <td class="px-2.5 py-2.5 text-center whitespace-nowrap space-y-1">
          <button type="button" onclick="toggleExpandCase('${escapeHtml(c.caseId)}')"
            class="w-full px-2.5 py-1 rounded bg-blue-50 hover:bg-blue-100 text-[#1B3668] font-semibold border border-blue-200 text-[11px] transition">
            ${isExpanded ? '▲ ซ่อน' : '▼ ดู'} (${caseCosts.length} รายการ)
          </button>
          <button type="button" onclick="openAddCostModal('${escapeHtml(c.caseId)}')"
            class="w-full px-2.5 py-1 rounded bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-semibold border border-emerald-200 text-[11px] transition">
            + เพิ่มค่าใช้จ่าย
          </button>
        </td>
      </tr>
    `;

    const subRows = isExpanded ? `
      <tr class="bg-slate-50/90">
        <td colspan="10" class="px-4 py-3 border-b border-slate-200">
          <div class="text-[11px] font-bold text-[#1B3668] mb-2">
            รายการค่าใช้จ่ายภายใต้ Case ID: ${escapeHtml(c.caseId)} (ส่วนที่ 2: Cost Detail)
          </div>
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
                  <th class="px-2.5 py-1.5 text-center">สถานะการอนุมัติ</th>
                  <th class="px-2.5 py-1.5 text-left">หมายเหตุ</th>
                  <th class="px-2.5 py-1.5 text-center">ลบ</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                ${caseCosts.map(item => `
                  <tr>
                    <td class="px-2.5 py-1.5 font-semibold text-[#1B3668]">${escapeHtml(item.caseId)}</td>
                    <td class="px-2.5 py-1.5 font-medium">${escapeHtml(item.category)}</td>
                    <td class="px-2.5 py-1.5">${escapeHtml(item.subItem)}</td>
                    <td class="px-2.5 py-1.5">
                      <span class="px-1.5 py-0.5 rounded text-[10px] font-medium ${getImpactBadgeClass(item.impactType)}">${escapeHtml(item.impactType)}</span>
                    </td>
                    <td class="px-2.5 py-1.5">${escapeHtml(item.costDate)}</td>
                    <td class="px-2.5 py-1.5 text-right font-bold text-[#AE232A]">${parseAmount(item.amount).toLocaleString('th-TH', { minimumFractionDigits: 2 })}</td>
                    <td class="px-2.5 py-1.5 text-center">
                      <select onchange="updateCostLineStatus('${escapeHtml(item.costId)}', this.value)"
                        class="text-[11px] font-semibold border rounded px-2 py-0.5 ${getStatusBadgeClass(item.approvalStatus)}">
                        <option value="รออนุมัติ" ${item.approvalStatus === 'รออนุมัติ' ? 'selected' : ''}>รออนุมัติ</option>
                        <option value="อนุมัติแล้ว" ${item.approvalStatus === 'อนุมัติแล้ว' ? 'selected' : ''}>อนุมัติแล้ว</option>
                        <option value="ยกเลิก" ${item.approvalStatus === 'ยกเลิก' ? 'selected' : ''}>ยกเลิก</option>
                      </select>
                    </td>
                    <td class="px-2.5 py-1.5 text-slate-500">${escapeHtml(item.note || '-')}</td>
                    <td class="px-2.5 py-1.5 text-center">
                      <button type="button" onclick="deleteCostLineById('${escapeHtml(item.costId)}')" class="text-slate-400 hover:text-[#AE232A] font-bold">✕</button>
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
    tbody.innerHTML = `<tr><td colspan="10" class="px-4 py-8 text-center text-slate-400">ยังไม่มีรายการค่าใช้จ่าย</td></tr>`;
    return;
  }

  const caseMap = new Map(scopedCases.map(c => [c.caseId, c]));

  tbody.innerHTML = scopedCosts.map((item, idx) => {
    const parent = caseMap.get(item.caseId) || {};
    return `
      <tr class="hover:bg-slate-50">
        <td class="px-2.5 py-2 text-center font-semibold text-slate-500">${idx + 1}</td>
        <td class="px-2.5 py-2 font-bold text-[#1B3668] whitespace-nowrap">${escapeHtml(item.caseId)}</td>
        <td class="px-2.5 py-2 whitespace-nowrap">${escapeHtml(item.costDate)}</td>
        <td class="px-2.5 py-2">
          <div class="font-medium text-slate-800">${escapeHtml(parent.patientName || parent.hn || '-')}</div>
          <div class="text-[11px] text-slate-500">${escapeHtml(parent.dept || '-')}</div>
        </td>
        <td class="px-2.5 py-2 font-medium text-[#1B3668]">${escapeHtml(item.category)}</td>
        <td class="px-2.5 py-2">${escapeHtml(item.subItem)}</td>
        <td class="px-2.5 py-2">
          <span class="px-2 py-0.5 rounded text-[11px] font-medium ${getImpactBadgeClass(item.impactType)}">${escapeHtml(item.impactType)}</span>
        </td>
        <td class="px-2.5 py-2 text-right font-bold text-[#AE232A]">${parseAmount(item.amount).toLocaleString('th-TH', { minimumFractionDigits: 2 })}</td>
        <td class="px-2.5 py-2 text-center">
          <select onchange="updateCostLineStatus('${escapeHtml(item.costId)}', this.value)"
            class="text-xs font-semibold border rounded-lg px-2 py-1 ${getStatusBadgeClass(item.approvalStatus)}">
            <option value="รออนุมัติ" ${item.approvalStatus === 'รออนุมัติ' ? 'selected' : ''}>รออนุมัติ</option>
            <option value="อนุมัติแล้ว" ${item.approvalStatus === 'อนุมัติแล้ว' ? 'selected' : ''}>อนุมัติแล้ว</option>
            <option value="ยกเลิก" ${item.approvalStatus === 'ยกเลิก' ? 'selected' : ''}>ยกเลิก</option>
          </select>
        </td>
        <td class="px-2.5 py-2 text-slate-600">${escapeHtml(item.note || '-')}</td>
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
  if (status === 'อนุมัติแล้ว' || status === 'สำเร็จ') return 'bg-emerald-50 text-emerald-700 border-emerald-300';
  if (status === 'ยกเลิก') return 'bg-slate-100 text-slate-500 border-slate-300';
  return 'bg-amber-50 text-amber-700 border-amber-300';
}

function formatBaht(num) {
  const val = Math.round((Number(num) || 0) * 100) / 100;
  return '฿' + val.toLocaleString('th-TH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

// ==================== OUTLOOK & APPS SCRIPT NOTIFY + EXPORT ====================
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
  document.getElementById('powerAutomateWebhookUrl').value = saved.webhookUrl || '';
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
  triggerOutlookToast('บันทึกการตั้งค่าอีเมลและ Webhook เรียบร้อยแล้ว');
}

async function sendAppsScriptWebhook(url, payload) {
  await fetch(url, {
    method: 'POST',
    mode: 'no-cors',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify(payload)
  });
}

async function exportHubAndNotify(targetHub) {
  if (lockedPortalHub && targetHub !== lockedPortalHub) {
    alert('คุณไม่มีสิทธิ์ Export ข้อมูลของอีกฝ่าย');
    return;
  }

  const hubCases = caseLogs.filter(c => classifyBillToHub(c) === targetHub);
  if (!hubCases.length) {
    alert(`ยังไม่มีเคสใน Hub ${targetHub === 'RM' ? '1. Risk Management' : '2. Quality Center'}`);
    return;
  }

  const hubCaseIds = new Set(hubCases.map(c => c.caseId));
  const hubCosts = costDetails.filter(item => hubCaseIds.has(item.caseId));

  const hubFullName = targetHub === 'RM' ? 'Risk Management' : 'Quality Center';
  const wsCases = XLSX.utils.json_to_sheet(hubCases.map((c, i) => ({
    'No.': i + 1,
    'Case_ID': c.caseId,
    'วันที่': c.date,
    'HN': c.hn,
    'EN_VN': c.enVn,
    'Patient_Name': c.patientName,
    'Occ_No': c.occNo,
    'Com_No': c.comNo,
    'Occurrence_Level': c.occLevel,
    'Complaint_Level': c.comLevel,
    'ระบบงาน': c.systemWork,
    'แผนก': c.dept,
    'Topic': c.topic,
    'Error': c.errorType,
    'Detail': c.detail,
    'Improvement': c.improvement,
    'หมายเหตุ': c.note,
    'ผู้รับผิดชอบ': c.owner
  })));

  const wsCosts = XLSX.utils.json_to_sheet(hubCosts.map((item, i) => ({
    'No.': i + 1,
    'Case_ID': item.caseId,
    'หมวดหลัก': item.category,
    'รายการย่อย': item.subItem,
    'ประเภทผลกระทบทางการเงิน': item.impactType,
    'วันที่เกิดค่าใช้จ่าย': item.costDate,
    'จำนวนเงิน_บาท': parseAmount(item.amount),
    'สถานะการอนุมัติ': item.approvalStatus,
    'หมายเหตุ': item.note
  })));

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, wsCases, '1_Case_Log');
  XLSX.utils.book_append_sheet(wb, wsCosts, '2_Cost_Detail');
  const fileName = `COPQ_${targetHub}_v4_${todayStr}.xlsx`;
  XLSX.writeFile(wb, fileName);

  const notifyCfg = getNotifyConfig();
  const recipientEmails = targetHub === 'RM' ? notifyCfg.rmEmails : notifyCfg.qcEmails;
  const webhookUrl = notifyCfg.webhookUrl || DEFAULT_APPS_SCRIPT_WEBHOOK_URL;

  if (!recipientEmails) {
    alert(`Export ไฟล์ ${fileName} (2 Sheets: Case Log + Cost Detail) เรียบร้อยแล้ว`);
    return;
  }

  let actual = 0, discount = 0, est = 0;
  hubCosts.forEach(item => {
    if (item.approvalStatus === 'ยกเลิก') return;
    const amt = parseAmount(item.amount);
    if (item.impactType === 'Discount / Revenue Loss') discount += amt;
    else if (item.impactType === 'Estimated / Opportunity Cost') est += amt;
    else actual += amt;
  });

  const baseUrl = window.location.href.split('?')[0].split('#')[0];
  const portalLink = `${baseUrl}?hub=${targetHub.toLowerCase()}`;

  const payload = {
    email: recipientEmails,
    subject: `[แจ้งเตือน COPQ v.4] สรุปเคสและค่าใช้จ่าย - ${hubFullName} (${hubCases.length} เคส | จ่ายจริง ${formatBaht(actual)})`,
    message: `
      <div style="font-family: Tahoma, sans-serif; color: #1e293b; line-height: 1.6;">
        <h3 style="color: #1B3668;">เรียนผู้ดูแลฝ่าย ${hubFullName}</h3>
        <p>สรุปข้อมูลจากระบบ <b>COPQ Status Hub (v.4)</b>:</p>
        <ul>
          <li><b>จำนวนเคสทั้งหมด:</b> ${hubCases.length} เคส (${hubCosts.length} รายการค่าใช้จ่าย)</li>
          <li><b>ต้นทุนจ่ายจริง (Actual Cost):</b> ${formatBaht(actual)}</li>
          <li><b>ส่วนลด/รายได้ที่ลดลง (Discount/Loss):</b> ${formatBaht(discount)}</li>
          <li><b>ต้นทุนประมาณการ/เสียโอกาส (Estimated):</b> ${formatBaht(est)}</li>
        </ul>
        <p><b>ลิงก์เข้าตรวจสอบในระบบ:</b> <a href="${portalLink}">${portalLink}</a></p>
      </div>
    `
  };

  try {
    await sendAppsScriptWebhook(webhookUrl, payload);
    triggerOutlookToast(`Export ${fileName} และส่งแจ้งเตือนไปยัง (${recipientEmails}) เรียบร้อยแล้ว`);
  } catch (err) {
    alert(`Export สำเร็จ แต่ส่งแจ้งเตือนไม่สำเร็จ: ${err.message}`);
  }
}

function exportToExcel() {
  const scopedCases = getScopedCases();
  const scopedIds = new Set(scopedCases.map(c => c.caseId));
  const scopedCosts = costDetails.filter(x => scopedIds.has(x.caseId));

  const wsCases = XLSX.utils.json_to_sheet(scopedCases.map((c, i) => ({
    'No.': i + 1,
    'Case_ID': c.caseId,
    'Hub': classifyBillToHub(c),
    'วันที่': c.date,
    'HN': c.hn,
    'EN_VN': c.enVn,
    'Patient_Name': c.patientName,
    'Occ_No': c.occNo,
    'Com_No': c.comNo,
    'Occurrence_Level': c.occLevel,
    'Complaint_Level': c.comLevel,
    'ระบบงาน': c.systemWork,
    'แผนก': c.dept,
    'Topic': c.topic,
    'Error': c.errorType,
    'Detail': c.detail,
    'Improvement': c.improvement,
    'หมายเหตุ': c.note,
    'ผู้รับผิดชอบ': c.owner
  })));

  const wsCosts = XLSX.utils.json_to_sheet(scopedCosts.map((item, i) => ({
    'No.': i + 1,
    'Case_ID': item.caseId,
    'หมวดหลัก': item.category,
    'รายการย่อย': item.subItem,
    'ประเภทผลกระทบทางการเงิน': item.impactType,
    'วันที่เกิดค่าใช้จ่าย': item.costDate,
    'จำนวนเงิน_บาท': parseAmount(item.amount),
    'สถานะการอนุมัติ': item.approvalStatus,
    'หมายเหตุ': item.note
  })));

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, wsCases, '1_Case_Log');
  XLSX.utils.book_append_sheet(wb, wsCosts, '2_Cost_Detail');
  XLSX.writeFile(wb, `COPQ_Hub_Relational_v4_${todayStr}.xlsx`);
}

function exportToCSV() {
  const scopedCases = getScopedCases();
  const caseMap = new Map(scopedCases.map(c => [c.caseId, c]));
  const scopedCosts = costDetails.filter(x => caseMap.has(x.caseId));

  const headers = [
    'Case_ID', 'Hub', 'Case_Date', 'HN', 'EN_VN', 'Patient_Name', 'Occ_No', 'Com_No',
    'Occurrence_Level', 'Complaint_Level', 'System_Work', 'Department', 'Topic', 'Error',
    'Cost_Category', 'Cost_SubItem', 'Financial_Impact_Type', 'Cost_Date', 'Amount_THB', 'Approval_Status', 'Note'
  ];
  const csvRows = [headers.join(',')];

  scopedCosts.forEach(item => {
    const c = caseMap.get(item.caseId) || {};
    const row = [
      item.caseId,
      classifyBillToHub(c),
      c.date || '',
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
      item.costDate || '',
      parseAmount(item.amount),
      `"${String(item.approvalStatus || '').replace(/"/g, '""')}"`,
      `"${String(item.note || '').replace(/"/g, '""')}"`
    ];
    csvRows.push(row.join(','));
  });

  const blob = new Blob(['\uFEFF' + csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `COPQ_PowerBI_v4_${todayStr}.csv`;
  link.click();
}

function clearAllRecords() {
  if (confirm('ต้องการล้างข้อมูล Case Log และ Cost Detail ทั้งหมดใช่หรือไม่?')) {
    caseLogs = [];
    costDetails = [];
    saveRelationalAndRender();
    pushSyncActionToSheet({ action: 'clear' });
  }
}

// ==================== AI OCR LOGIC (MAPPED TO V.4 RELATIONAL SCHEMA) ====================
function loadSampleMultiBills() {
  document.getElementById('ocrPreviewBox').innerHTML = `
    <div class="p-3.5 bg-white border border-slate-300 rounded shadow-sm text-xs w-full m-3 font-mono text-slate-700 space-y-1.5">
      <div class="font-bold text-sm text-[#1B3668] border-b pb-1">BATCH OCR SAMPLE (ผูกเข้า Case ID C001)</div>
      <div>• บิล 1: ค่ารักษาเพิ่มเติม (1. Medical Cost | Actual Cost) = 13,440.00 ฿</div>
      <div>• บิล 2: ส่วนลดค่าบริการ (2. Discount / Waiver | Discount/Loss) = 3,000.00 ฿</div>
      <div>• บิล 3: กระเช้าของขวัญ (5. Service Recovery | Actual Cost) = 1,000.00 ฿</div>
    </div>
  `;

  const targetCid = document.getElementById('ocrTargetCaseId')?.value.trim() || 'C001';
  stagedOcrBills = [
    {
      caseId: targetCid,
      date: todayStr,
      hn: '01-26-008492',
      hubOwner: 'RM',
      dept: 'OR - ห้องผ่าตัด',
      category: '1. Medical Cost',
      subItem: 'ค่ารักษาเพิ่มเติม',
      impactType: 'Actual Cost',
      desc: '[INV-RM-001] ค่ารักษาเพิ่มเติมหลังผ่าตัด',
      total: 13440,
      owner: 'หัวหน้ากลุ่มงานศัลยกรรม'
    },
    {
      caseId: targetCid,
      date: todayStr,
      hn: '01-26-008492',
      hubOwner: 'RM',
      dept: 'OR - ห้องผ่าตัด',
      category: '2. Discount / Waiver',
      subItem: 'ส่วนลดค่าบริการ',
      impactType: 'Discount / Revenue Loss',
      desc: '[DISC-002] ส่วนลดค่าบริการทางการแพทย์',
      total: 3000,
      owner: 'หัวหน้ากลุ่มงานศัลยกรรม'
    },
    {
      caseId: targetCid,
      date: todayStr,
      hn: '01-26-008492',
      hubOwner: 'RM',
      dept: 'OR - ห้องผ่าตัด',
      category: '5. Service Recovery',
      subItem: 'กระเช้าของขวัญ',
      impactType: 'Actual Cost',
      desc: '[SR-003] กระเช้าเยี่ยมผู้ป่วย',
      total: 1000,
      owner: 'หัวหน้ากลุ่มงานศัลยกรรม'
    }
  ];

  renderOcrStagingTable();
  document.getElementById('ocrExtractStatus').innerHTML = '<span class="text-emerald-600 font-medium">✓ โหลดตัวอย่าง 3 รายการภายใต้ Case ID ' + escapeHtml(targetCid) + ' สำเร็จ</span>';
}

function renderOcrStagingTable() {
  const section = document.getElementById('ocrStagingSection');
  const tbody = document.getElementById('ocrStagingTableBody');
  if (!stagedOcrBills.length) {
    section?.classList.add('hidden');
    if (tbody) tbody.innerHTML = '';
    return;
  }

  section.classList.remove('hidden');
  tbody.innerHTML = stagedOcrBills.map((b, idx) => {
    const catOpts = costCategories.map(c => `<option value="${escapeHtml(c.name)}" ${b.category === c.name ? 'selected' : ''}>${escapeHtml(c.name)}</option>`).join('');
    const impOpts = FINANCIAL_IMPACT_TYPES.map(i => `<option value="${i.value}" ${b.impactType === i.value ? 'selected' : ''}>${i.label}</option>`).join('');
    const deptOpts = DEPT_OPTIONS.map(d => `<option value="${d}" ${b.dept === d ? 'selected' : ''}>${d}</option>`).join('');

    return `
      <tr class="hover:bg-slate-50">
        <td class="px-2 py-2 text-center">${idx + 1}</td>
        <td class="px-2 py-2"><input type="text" value="${escapeHtml(b.caseId)}" onchange="stagedOcrBills[${idx}].caseId=this.value" class="w-full px-2 py-1 border rounded font-bold text-[#1B3668]" /></td>
        <td class="px-2 py-2"><input type="date" value="${escapeHtml(b.date)}" onchange="stagedOcrBills[${idx}].date=this.value" class="w-full px-2 py-1 border rounded" /></td>
        <td class="px-2 py-2"><input type="text" value="${escapeHtml(b.hn || '')}" onchange="stagedOcrBills[${idx}].hn=this.value" class="w-full px-2 py-1 border rounded" /></td>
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
        <td class="px-2 py-2 text-center"><button type="button" onclick="stagedOcrBills.splice(${idx},1); renderOcrStagingTable();" class="text-slate-400 hover:text-[#AE232A]">✕</button></td>
      </tr>
    `;
  }).join('');

  updateOcrStagingSummary();
}

function updateOcrStagingSummary() {
  document.getElementById('ocrExtractedCount').textContent = stagedOcrBills.length;
  const totalSum = stagedOcrBills.reduce((s, b) => s + parseAmount(b.total), 0);
  document.getElementById('ocrBatchTotalAmount').textContent = formatBaht(totalSum);
  const uniqueCases = new Set(stagedOcrBills.map(b => b.caseId)).size;
  document.getElementById('ocrDeptBreakdown').textContent = `จำนวนเคสไม่ซ้ำ: ${uniqueCases} Case ID | จำนวนรายการค่าใช้จ่าย: ${stagedOcrBills.length} รายการ`;
}

function addEmptyOcrRow() {
  const defaultCat = document.getElementById('ocrDefaultCategory')?.value || costCategories[0].name;
  const catObj = getCategoryObjByName(defaultCat);
  stagedOcrBills.push({
    caseId: document.getElementById('ocrTargetCaseId')?.value.trim() || generateNextCaseId(stagedOcrBills.length + 1),
    date: todayStr,
    hn: '',
    hubOwner: 'RM',
    dept: document.getElementById('ocrDefaultDept')?.value || DEPT_OPTIONS[0],
    category: defaultCat,
    subItem: catObj?.subItems?.[0] || '',
    impactType: document.getElementById('ocrDefaultImpactType')?.value || 'Actual Cost',
    desc: '',
    total: 0,
    owner: document.getElementById('ocrDefaultOwner')?.value || 'หัวหน้าหน่วยงานที่เกี่ยวข้อง'
  });
  renderOcrStagingTable();
}

function clearOcrStaging() {
  stagedOcrBills = [];
  renderOcrStagingTable();
}

function saveAllOcrRecords() {
  if (!stagedOcrBills.length) return;
  let autoOffset = 1;
  const newlyCreatedCases = [];
  const newlyCreatedCosts = [];

  stagedOcrBills.forEach((b, idx) => {
    const cid = (b.caseId || '').trim().toUpperCase() || generateNextCaseId(autoOffset++);
    if (!caseLogs.some(c => c.caseId === cid)) {
      const newCase = {
        caseId: cid,
        date: b.date || todayStr,
        hn: b.hn || '',
        enVn: '',
        patientName: '',
        occNo: '',
        comNo: '',
        occLevel: '',
        comLevel: '',
        systemWork: 'Clinical Care / ระบบดูแลรักษา',
        dept: b.dept || DEPT_OPTIONS[0],
        topic: b.subItem || 'รายการจาก AI OCR',
        errorType: 'Diagnostic error',
        detail: b.desc || '-',
        improvement: '',
        note: 'นำเข้าผ่าน AI Bill OCR',
        owner: b.owner || 'หัวหน้าหน่วยงานที่เกี่ยวข้อง',
        hubOwner: classifyBillToHub(b),
        source: 'AI Bill OCR'
      };
      caseLogs.unshift(newCase);
      newlyCreatedCases.push(newCase);
    }

    const newCost = {
      costId: `COST-${cid}-${Date.now()}-${idx + 1}`,
      caseId: cid,
      category: b.category || '1. Medical Cost',
      subItem: b.subItem || 'ค่ารักษาเพิ่มเติม',
      impactType: b.impactType || 'Actual Cost',
      costDate: b.date || todayStr,
      amount: parseAmount(b.total),
      approvalStatus: 'รออนุมัติ',
      note: b.desc || ''
    };
    costDetails.push(newCost);
    newlyCreatedCosts.push(newCost);
  });

  saveRelationalAndRender();
  pushSyncActionToSheet({ action: 'batch_upsert_v4', cases: newlyCreatedCases, costItems: newlyCreatedCosts });
  triggerOutlookToast(`บันทึกข้อมูล OCR จำนวน ${stagedOcrBills.length} รายการเข้าสู่ Case & Cost Hub และ Google Sheets เรียบร้อยแล้ว`);
  stagedOcrBills = [];
  renderOcrStagingTable();
}

// ==================== EXCEL TEMPLATE & IMPORT (V.4 RELATIONAL) ====================
function downloadExcelTemplate() {
  const templateData = [
    {
      'Case_ID': 'C001',
      'Date': todayStr,
      'HN': '01-26-008492',
      'EN_VN': 'E01-26-119204',
      'Patient_Name': 'นายสมชาย ใจดี',
      'Occ_No': 'OCC-2026-108',
      'Com_No': 'COM-2026-024',
      'Occurrence_Level': 'Level E (อันตรายชั่วคราว)',
      'Complaint_Level': 'Level 2 (ปานกลาง)',
      'System_Work': 'Surgery & Anesthesia / ผ่าตัด',
      'Department': 'OR - ห้องผ่าตัด',
      'Topic': 'ทำหัตถการแก้ไขซ้ำ',
      'Error': 'Treatment / Procedure error',
      'Detail': 'ภาวะแทรกซ้อนหลังผ่าตัด',
      'Improvement': 'ทบทวน Pre-op Checklist',
      'Cost_Category': '1. Medical Cost',
      'Cost_SubItem': 'ค่ารักษาเพิ่มเติม',
      'Financial_Impact': 'Actual Cost',
      'Amount_THB': 13440,
      'Approval_Status': 'อนุมัติแล้ว',
      'Note': 'ต้นทุนจ่ายจริง'
    },
    {
      'Case_ID': 'C001',
      'Date': todayStr,
      'HN': '01-26-008492',
      'EN_VN': 'E01-26-119204',
      'Patient_Name': 'นายสมชาย ใจดี',
      'Occ_No': 'OCC-2026-108',
      'Com_No': 'COM-2026-024',
      'Occurrence_Level': 'Level E (อันตรายชั่วคราว)',
      'Complaint_Level': 'Level 2 (ปานกลาง)',
      'System_Work': 'Surgery & Anesthesia / ผ่าตัด',
      'Department': 'OR - ห้องผ่าตัด',
      'Topic': 'ทำหัตถการแก้ไขซ้ำ',
      'Error': 'Treatment / Procedure error',
      'Detail': 'ภาวะแทรกซ้อนหลังผ่าตัด',
      'Improvement': 'ทบทวน Pre-op Checklist',
      'Cost_Category': '2. Discount / Waiver',
      'Cost_SubItem': 'ส่วนลดค่าบริการ',
      'Financial_Impact': 'Discount / Revenue Loss',
      'Amount_THB': 3000,
      'Approval_Status': 'อนุมัติแล้ว',
      'Note': 'ส่วนลดค่าบริการ'
    }
  ];
  const ws = XLSX.utils.json_to_sheet(templateData);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'COPQ_v4_Template');
  XLSX.writeFile(wb, 'COPQ_Input_Template_v4.xlsx');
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

    stagedExcelRows = jsonRows.map((row, idx) => ({
      caseId: String(row['Case_ID'] || row['Case ID'] || `C${String(idx + 1).padStart(3, '0')}`).trim().toUpperCase(),
      date: row['Date'] || row['วันที่'] || todayStr,
      hn: row['HN'] || '',
      enVn: row['EN_VN'] || row['EN/VN'] || '',
      patientName: row['Patient_Name'] || row['Patient Name'] || '',
      occNo: row['Occ_No'] || row['Occ No.'] || '',
      comNo: row['Com_No'] || row['Com No.'] || '',
      occLevel: row['Occurrence_Level'] || '',
      comLevel: row['Complaint_Level'] || '',
      systemWork: row['System_Work'] || row['ระบบงาน'] || 'Clinical Care / ระบบดูแลรักษา',
      dept: row['Department'] || row['แผนก'] || 'OPD - ผู้ป่วยนอก',
      topic: row['Topic'] || 'รายการนำเข้า Excel',
      errorType: row['Error'] || 'Diagnostic error',
      detail: row['Detail'] || '-',
      improvement: row['Improvement'] || '',
      category: row['Cost_Category'] || '1. Medical Cost',
      subItem: row['Cost_SubItem'] || 'ค่ารักษาเพิ่มเติม',
      impactType: row['Financial_Impact'] || 'Actual Cost',
      amount: parseAmount(row['Amount_THB'] ?? row['จำนวนเงิน'] ?? 0),
      approvalStatus: row['Approval_Status'] || 'รออนุมัติ',
      note: row['Note'] || row['หมายเหตุ'] || ''
    }));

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

function commitExcelBatch() {
  if (!stagedExcelRows.length) return;
  const newlyCreatedCases = [];
  const newlyCreatedCosts = [];

  stagedExcelRows.forEach((r, idx) => {
    if (!caseLogs.some(c => c.caseId === r.caseId)) {
      const newCase = {
        caseId: r.caseId,
        date: r.date,
        hn: r.hn,
        enVn: r.enVn,
        patientName: r.patientName,
        occNo: r.occNo,
        comNo: r.comNo,
        occLevel: r.occLevel,
        comLevel: r.comLevel,
        systemWork: r.systemWork,
        dept: r.dept,
        topic: r.topic,
        errorType: r.errorType,
        detail: r.detail,
        improvement: r.improvement,
        note: r.note,
        owner: 'หัวหน้าหน่วยงานที่เกี่ยวข้อง',
        hubOwner: classifyBillToHub(r),
        source: 'Excel Batch'
      };
      caseLogs.unshift(newCase);
      newlyCreatedCases.push(newCase);
    }
    const newCost = {
      costId: `COST-${r.caseId}-${Date.now()}-${idx + 1}`,
      caseId: r.caseId,
      category: r.category,
      subItem: r.subItem,
      impactType: r.impactType,
      costDate: r.date,
      amount: r.amount,
      approvalStatus: r.approvalStatus,
      note: r.note
    };
    costDetails.push(newCost);
    newlyCreatedCosts.push(newCost);
  });

  saveRelationalAndRender();
  pushSyncActionToSheet({ action: 'batch_upsert_v4', cases: newlyCreatedCases, costItems: newlyCreatedCosts });
  triggerOutlookToast(`นำเข้าข้อมูล Excel จำนวน ${stagedExcelRows.length} รายการเข้าสู่ Google Sheets เรียบร้อยแล้ว`);
  stagedExcelRows = [];
  document.getElementById('excelStagingArea').classList.add('hidden');
}

// ==================== OCR & AI HELPER FUNCTIONS ====================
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
  setTimeout(() => toast.classList.add('hidden'), 5000);
}

// AI Provider Modal Helpers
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
  if (cfg.provider === 'local_qwen') {
    badge.innerHTML = `<span class="w-2 h-2 rounded-full bg-emerald-400 mr-1.5"></span> Local AI Ready`;
  } else {
    const label = (PROVIDER_DEFAULTS[cfg.provider] || { label: cfg.provider }).label;
    badge.innerHTML = `<span class="w-2 h-2 rounded-full bg-emerald-400 mr-1.5"></span> ${escapeHtml(label)}`;
  }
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
}

function clearApiSettings() {
  localStorage.removeItem(API_CONFIG_STORAGE);
  updateApiBadge();
  closeApiModal();
}

function autoDetectProviderFromKey(key) {
  const trimmed = (key || '').trim();
  const tagEl = document.getElementById('detectedProviderTag');
  if (trimmed.startsWith('AIza')) tagEl.textContent = 'ตรวจพบ: Google Gemini';
  else if (trimmed.startsWith('sk-ant-')) tagEl.textContent = 'ตรวจพบ: Anthropic Claude';
  else if (trimmed.startsWith('sk-')) tagEl.textContent = 'ตรวจพบ: OpenAI';
  else tagEl.textContent = '';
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

function handleOcrFile(event) {
  const files = Array.from(event.target.files || []);
  if (!files.length) return;
  ocrSelectedFiles.push(...files);
  const box = document.getElementById('ocrFileListBox');
  box.classList.remove('hidden');
  box.innerHTML = ocrSelectedFiles.map((f, i) => `<div class="text-xs px-2 py-1 bg-white border rounded">${i + 1}. ${escapeHtml(f.name)}</div>`).join('');
  document.getElementById('btnRunAi').disabled = false;
  document.getElementById('ocrExtractStatus').textContent = `พร้อมวิเคราะห์ ${ocrSelectedFiles.length} ไฟล์`;
}

function stopBillProcessing() {
  ocrStopRequested = true;
}

async function processBillWithAI() {
  const cfg = getAiConfig();
  const statusEl = document.getElementById('ocrExtractStatus');
  if (!ocrSelectedFiles.length) return;

  statusEl.innerHTML = '<span class="text-blue-600 animate-pulse">กำลังวิเคราะห์เอกสารด้วย AI OCR...</span>';
  const targetCid = document.getElementById('ocrTargetCaseId')?.value.trim() || generateNextCaseId(1);
  const defaultCat = document.getElementById('ocrDefaultCategory')?.value || costCategories[0].name;
  const catObj = getCategoryObjByName(defaultCat);

  try {
    for (let i = 0; i < ocrSelectedFiles.length; i++) {
      const f = ocrSelectedFiles[i];
      const reader = new FileReader();
      const dataUrl = await new Promise((res, rej) => {
        reader.onload = e => res(e.target.result);
        reader.onerror = rej;
        reader.readAsDataURL(f);
      });

      const endpoint = cfg.baseUrl || PROVIDER_DEFAULTS.local_qwen.endpoint;
      const headers = { 'Content-Type': 'application/json' };
      if (cfg.apiKey) headers['Authorization'] = `Bearer ${cfg.apiKey}`;

      const res = await fetch(endpoint, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          model: cfg.model || PROVIDER_DEFAULTS.local_qwen.defaultModel,
          temperature: 0.1,
          messages: [{
            role: 'user',
            content: [
              { type: 'text', text: 'อ่านบิลนี้แล้วตอบเป็น JSON เท่านั้น: {"invoice_no":"","bill_date":"YYYY-MM-DD","hn":"","description":"","total_amount":0}' },
              { type: 'image_url', image_url: { url: dataUrl } }
            ]
          }]
        })
      });
      const json = await res.json();
      const content = json?.choices?.[0]?.message?.content || '{}';
      const cleaned = content.replace(/```(?:json)?/gi, '').replace(/```/g, '').trim();
      const parsed = JSON.parse(cleaned.match(/\{[\s\S]*\}/)?.[0] || '{}');

      stagedOcrBills.push({
        caseId: targetCid,
        date: parsed.bill_date || todayStr,
        hn: parsed.hn || '',
        hubOwner: 'RM',
        dept: document.getElementById('ocrDefaultDept')?.value || DEPT_OPTIONS[0],
        category: defaultCat,
        subItem: catObj?.subItems?.[0] || 'ค่ารักษาเพิ่มเติม',
        impactType: document.getElementById('ocrDefaultImpactType')?.value || 'Actual Cost',
        desc: `[${parsed.invoice_no || f.name}] ${parsed.description || ''}`,
        total: parseAmount(parsed.total_amount),
        owner: document.getElementById('ocrDefaultOwner')?.value || 'หัวหน้าหน่วยงานที่เกี่ยวข้อง'
      });
    }
    renderOcrStagingTable();
    statusEl.innerHTML = `<span class="text-emerald-600 font-medium">✓ สกัดสำเร็จ ${stagedOcrBills.length} รายการ</span>`;
  } catch (err) {
    statusEl.innerHTML = `<span class="text-[#AE232A]">เกิดข้อผิดพลาด: ${escapeHtml(err.message)} (สามารถกด "โหลดตัวอย่าง 3 บิล" เพื่อทดสอบได้)</span>`;
  }
}