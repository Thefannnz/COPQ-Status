// Initialize Icons & Default Data
if (typeof lucide !== 'undefined') {
  lucide.createIcons();
}

const STORAGE_KEY = 'copq_hub_records_v1';
const API_CONFIG_STORAGE = 'copq_ai_provider_config_v1';
const LEGACY_API_KEY_STORAGE = 'gemini_api_key_copq';

const PROVIDER_DEFAULTS = {
  local_qwen: {
    label: 'Local AI (Qwen2.5-VL)',
    defaultModel: 'qwen2.5-vl-3b-instruct',
    endpoint: 'http://192.168.34.9:1234/v1/chat/completions',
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
    endpoint: 'https://api.openai.com/v1/chat/completions',
    hint: 'แนะนำ: gpt-4o-mini หรือ gpt-4o (รองรับไฟล์รูปภาพ JPG/PNG/WEBP และแปลง PDF เป็นรูปอัตโนมัติ)',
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
    endpoint: 'https://dashscope-intl.aliyuncs.com/compatible-mode/v1/chat/completions',
    hint: 'รองรับ: qwen4-max (อ่านรูปภาพบิลได้แม่นยำ) หรือ qwen3.8-27b (ประหยัด)',
    supportsPdf: false,
    supportsVision: true,
    requiresApiKey: true
  },
  zai: {
    label: 'zAI / Zhipu GLM',
    defaultModel: 'glm-5.3-flash',
    endpoint: 'https://api.z.ai/api/paas/v4/chat/completions',
    hint: 'แนะนำ: glm-5.3-flash (รองรับรูปภาพ/Vision) หรือ glm-5.3 (งานข้อความ/โค้ด)',
    supportsPdf: false,
    supportsVision: true,
    requiresApiKey: true
  },
  deepseek: {
    label: 'DeepSeek',
    defaultModel: 'deepseek-chat',
    endpoint: 'https://api.deepseek.com/v1/chat/completions',
    hint: 'รุ่น: deepseek-chat / deepseek-v4.1-flash (หมายเหตุ: หากโมเดลไม่รองรับรูปภาพ แนะนำใช้ Local AI / Gemini / Qwen)',
    supportsPdf: false,
    supportsVision: false,
    requiresApiKey: true
  },
  xai: {
    label: 'xAI Grok',
    defaultModel: 'grok-4.7',
    endpoint: 'https://api.x.ai/v1/chat/completions',
    hint: 'รุ่น: grok-4.7 (รองรับรูปภาพ JPG/PNG/WEBP ความแม่นยำสูง)',
    supportsPdf: false,
    supportsVision: true,
    requiresApiKey: true
  },
  openrouter: {
    label: 'OpenRouter',
    defaultModel: 'qwen/qwen4-max',
    endpoint: 'https://openrouter.ai/api/v1/chat/completions',
    hint: 'รวมทุกค่ายในคีย์เดียว เช่น qwen/qwen4-max, x-ai/grok-4.7, z-ai/glm-5.3-flash, google/gemini-2.5-flash',
    supportsPdf: true,
    supportsVision: true,
    requiresApiKey: true
  },
  custom: {
    label: 'Custom API',
    defaultModel: 'qwen2.5-vl-3b-instruct',
    endpoint: '',
    hint: 'ระบุ Endpoint URL ที่รองรับมาตรฐาน OpenAI Chat Completions (/v1/chat/completions)',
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

let records = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [
  {
    id: 'COPQ-2026-001',
    date: '2026-11-20',
    source: 'AI Bill OCR',
    dept: 'LAB - ห้องปฏิบัติการ',
    costType: 'COPQ - Internal Failure',
    rootCause: 'Rework / ทำซ้ำ',
    desc: 'น้ำยาตรวจวิเคราะห์ชุดใหม่ทดแทนชุดที่เก็บรักษาอุณหภูมิผิดพลาด (INV-8841)',
    amount: 14500.00,
    owner: 'หัวหน้าห้องปฏิบัติการ (คุณวิภา)',
    notified: true
  },
  {
    id: 'COPQ-2026-002',
    date: '2026-11-22',
    source: 'Manual Entry',
    dept: 'OPD - ผู้ป่วยนอก',
    costType: 'COPQ - Internal Failure',
    rootCause: 'Process Delay / ความล่าช้าในกระบวนการ',
    desc: 'ค่าเสียเวลาทำซ้ำการลงทะเบียนและคูปองชดเชยผู้ป่วยรอนานเกินมาตรฐาน',
    amount: 3200.00,
    owner: 'พยาบาลหัวหน้าเวร OPD (คุณสมชาย)',
    notified: true
  }
];

let ocrSelectedFiles = []; // Array of { name, mimeType, base64, previewUrl, file }
let stagedOcrBills = [];   // Array of extracted bill objects
let stagedExcelRows = [];
let ocrStopRequested = false;

const DEPT_OPTIONS = [
  'OPD - ผู้ป่วยนอก',
  'IPD - ผู้ป่วยใน',
  'ER - ฉุกเฉิน',
  'LAB - ห้องปฏิบัติการ',
  'Pharmacy - เภสัชกรรม',
  'OR - ห้องผ่าตัด',
  'Quality Center - ศูนย์คุณภาพ'
];

const COST_TYPE_OPTIONS = [
  'COPQ - Internal Failure',
  'COPQ - External Failure',
  'COGQ - Prevention',
  'COGQ - Appraisal'
];

const ROOT_CAUSE_OPTIONS = [
  'Rework / ทำซ้ำ',
  'Scrap / เวชภัณฑ์ชำรุดหมดอายุ',
  'Equipment Failure / เครื่องมือขัดข้อง',
  'Process Delay / ความล่าช้าในกระบวนการ',
  'Quality Audit / การตรวจสอบคุณภาพ'
];

// Set default dates to today (local timezone)
const todayStr = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().split('T')[0];
document.getElementById('manDate').value = todayStr;

updateApiBadge();
renderHubTable();

// ==================== TAB NAVIGATION ====================
function switchTab(tabName) {
  ['ocr', 'excel', 'manual'].forEach(t => {
    document.getElementById(`panel-${t}`).classList.add('hidden');
    document.getElementById(`tab-${t}`).classList.remove('active');
    document.getElementById(`tab-${t}`).classList.add('text-slate-600');
  });
  document.getElementById(`panel-${tabName}`).classList.remove('hidden');
  document.getElementById(`tab-${tabName}`).classList.add('active');
  document.getElementById(`tab-${tabName}`).classList.remove('text-slate-600');
}

// ==================== MULTI-PROVIDER AI MANAGEMENT ====================
function normalizeChatCompletionsUrl(rawUrl, fallbackUrl = PROVIDER_DEFAULTS.local_qwen.endpoint) {
  let url = (rawUrl || fallbackUrl || '').trim();
  if (!url) return fallbackUrl;
  url = url.replace(/\/+$/, '');
  if (url.endsWith('/chat/completions')) return url;
  if (url.endsWith('/v1')) return `${url}/chat/completions`;
  try {
    const parsed = new URL(url);
    if (!parsed.pathname || parsed.pathname === '/') {
      return `${url}/v1/chat/completions`;
    }
  } catch (_) {}
  return url;
}

function deriveModelsUrl(chatEndpoint) {
  const normalized = normalizeChatCompletionsUrl(chatEndpoint);
  if (normalized.endsWith('/chat/completions')) {
    return normalized.slice(0, -'/chat/completions'.length) + '/models';
  }
  return normalized.replace(/\/+$/, '') + '/models';
}

function getAiConfig() {
  const saved = localStorage.getItem(API_CONFIG_STORAGE);
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      if (parsed && parsed.provider) {
        if (parsed.provider === 'local_qwen' && !parsed.baseUrl) {
          parsed.baseUrl = PROVIDER_DEFAULTS.local_qwen.endpoint;
        }
        return parsed;
      }
    } catch (e) {}
  }
  // Backward compatibility with legacy gemini key
  const legacyKey = localStorage.getItem(LEGACY_API_KEY_STORAGE);
  if (legacyKey) {
    return {
      provider: 'gemini',
      model: PROVIDER_DEFAULTS.gemini.defaultModel,
      apiKey: legacyKey,
      baseUrl: ''
    };
  }
  return { ...DEFAULT_LOCAL_AI_CONFIG };
}

function isAiConfigReady(cfg) {
  const meta = PROVIDER_DEFAULTS[cfg.provider] || {};
  if (meta.requiresApiKey === false) {
    return Boolean((cfg.baseUrl || meta.endpoint || '').trim());
  }
  return Boolean((cfg.apiKey || '').trim());
}

function detectProviderFromPrefix(key) {
  const trimmed = (key || '').trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('AIza')) return 'gemini';
  if (trimmed.startsWith('sk-ant-')) return 'anthropic';
  if (trimmed.startsWith('sk-or-')) return 'openrouter';
  if (trimmed.startsWith('xai-')) return 'xai';
  // Note: OpenAI, Qwen (DashScope), and DeepSeek all use sk- prefix, so don't override if user already chose qwen/deepseek/zai/local_qwen/custom
  const current = document.getElementById('aiProviderSelect')?.value;
  if (trimmed.startsWith('sk-') && !['qwen', 'deepseek', 'zai', 'custom', 'local_qwen'].includes(current)) {
    return 'openai';
  }
  return null;
}

function autoDetectProviderFromKey(key) {
  const detected = detectProviderFromPrefix(key);
  const tagEl = document.getElementById('detectedProviderTag');
  const selectEl = document.getElementById('aiProviderSelect');
  if (detected && selectEl.value !== 'custom') {
    selectEl.value = detected;
    onProviderChange(true);
    tagEl.textContent = `ตรวจพบค่าย: ${PROVIDER_DEFAULTS[detected].label}`;
  } else {
    tagEl.textContent = '';
  }
}

function onProviderChange(keepCustomModel = false) {
  const provider = document.getElementById('aiProviderSelect').value;
  const meta = PROVIDER_DEFAULTS[provider] || PROVIDER_DEFAULTS.local_qwen;
  const modelInput = document.getElementById('aiModelInput');
  const baseUrlInput = document.getElementById('aiBaseUrlInput');
  const hintEl = document.getElementById('aiProviderHint');
  const customGroup = document.getElementById('customEndpointGroup');
  const apiKeyLabel = document.getElementById('aiApiKeyLabel');
  const testResultEl = document.getElementById('connectionTestResult');

  hintEl.textContent = meta.hint;
  modelInput.placeholder = `เช่น ${meta.defaultModel}`;
  if (!keepCustomModel || !modelInput.value.trim()) {
    modelInput.value = meta.defaultModel;
  } else {
    // Replace if current value belongs to another provider's default
    const allDefaults = Object.values(PROVIDER_DEFAULTS).map(p => p.defaultModel);
    if (allDefaults.includes(modelInput.value.trim())) {
      modelInput.value = meta.defaultModel;
    }
  }

  if (provider === 'local_qwen' || provider === 'custom') {
    customGroup.classList.remove('hidden');
    if (provider === 'local_qwen' && (!keepCustomModel || !baseUrlInput.value.trim())) {
      baseUrlInput.value = meta.endpoint;
    }
  } else {
    customGroup.classList.add('hidden');
  }

  if (apiKeyLabel) {
    apiKeyLabel.textContent = meta.requiresApiKey === false
      ? '3. API Key (ไม่จำเป็นสำหรับ Local AI)'
      : '3. API Key';
  }

  if (testResultEl) {
    testResultEl.classList.add('hidden');
    testResultEl.innerHTML = '';
  }
}

function openApiModal() {
  const cfg = getAiConfig();
  const provider = cfg.provider || 'local_qwen';
  document.getElementById('aiProviderSelect').value = provider;
  document.getElementById('aiModelInput').value = cfg.model || (PROVIDER_DEFAULTS[provider] || PROVIDER_DEFAULTS.local_qwen).defaultModel;
  document.getElementById('aiBaseUrlInput').value = cfg.baseUrl || (PROVIDER_DEFAULTS[provider]?.endpoint || '');
  document.getElementById('aiApiKeyInput').value = cfg.apiKey || '';
  document.getElementById('detectedProviderTag').textContent = '';
  onProviderChange(true);
  document.getElementById('apiModal').classList.remove('hidden');
}

function closeApiModal() {
  document.getElementById('apiModal').classList.add('hidden');
}

function saveApiKey() {
  const provider = document.getElementById('aiProviderSelect').value;
  const meta = PROVIDER_DEFAULTS[provider] || PROVIDER_DEFAULTS.local_qwen;
  const model = document.getElementById('aiModelInput').value.trim() || meta.defaultModel;
  const rawBaseUrl = document.getElementById('aiBaseUrlInput').value.trim();
  const apiKey = document.getElementById('aiApiKeyInput').value.trim();

  if (meta.requiresApiKey === false) {
    const endpointSource = rawBaseUrl || meta.endpoint;
    if (!endpointSource) {
      alert('กรุณาระบุ Endpoint URL สำหรับเซิร์ฟเวอร์ AI');
      return;
    }
    const baseUrl = normalizeChatCompletionsUrl(endpointSource, meta.endpoint);
    localStorage.setItem(API_CONFIG_STORAGE, JSON.stringify({ provider, model, baseUrl, apiKey }));
  } else if (apiKey) {
    localStorage.setItem(API_CONFIG_STORAGE, JSON.stringify({ provider, model, baseUrl: '', apiKey }));
  } else {
    alert(`กรุณาใส่ API Key สำหรับ ${meta.label} หรือเลือก Local AI Server เพื่อเชื่อมต่อเซิร์ฟเวอร์ในวง LAN`);
    return;
  }

  localStorage.removeItem(LEGACY_API_KEY_STORAGE);
  updateApiBadge();
  closeApiModal();
}

function clearApiSettings() {
  localStorage.removeItem(API_CONFIG_STORAGE);
  localStorage.removeItem(LEGACY_API_KEY_STORAGE);
  document.getElementById('aiProviderSelect').value = DEFAULT_LOCAL_AI_CONFIG.provider;
  document.getElementById('aiModelInput').value = DEFAULT_LOCAL_AI_CONFIG.model;
  document.getElementById('aiBaseUrlInput').value = DEFAULT_LOCAL_AI_CONFIG.baseUrl;
  document.getElementById('aiApiKeyInput').value = '';
  document.getElementById('detectedProviderTag').textContent = '';
  onProviderChange(true);
  updateApiBadge();
  closeApiModal();
}

function updateApiBadge() {
  const cfg = getAiConfig();
  const badge = document.getElementById('apiStatusBadge');
  if (cfg.provider === 'local_qwen' || (cfg.provider === 'custom' && cfg.baseUrl)) {
    let hostLabel = '192.168.34.9:1234';
    try {
      hostLabel = new URL(normalizeChatCompletionsUrl(cfg.baseUrl)).host || hostLabel;
    } catch (_) {}
    const prefix = cfg.provider === 'local_qwen' ? 'Local AI' : 'Custom AI';
    badge.className = 'hidden sm:inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-500/20 text-emerald-200 border border-emerald-400/30';
    badge.innerHTML = `<span class="w-2 h-2 rounded-full bg-emerald-400 mr-1.5"></span> ${prefix} (${escapeHtml(hostLabel)})`;
  } else if (cfg.apiKey) {
    const label = (PROVIDER_DEFAULTS[cfg.provider] || { label: cfg.provider }).label;
    badge.className = 'hidden sm:inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-500/20 text-emerald-200 border border-emerald-400/30';
    badge.innerHTML = `<span class="w-2 h-2 rounded-full bg-emerald-400 mr-1.5"></span> ${escapeHtml(label)} Ready`;
  } else {
    badge.className = 'hidden sm:inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-amber-500/20 text-amber-200 border border-amber-400/30';
    badge.innerHTML = '<span class="w-2 h-2 rounded-full bg-amber-400 mr-1.5"></span> Demo Mode (No API Key)';
  }
}

function buildLocalConnectionErrorMsg(endpoint, err) {
  const isMixedContent = window.location.protocol === 'https:' && /^http:\/\//i.test(endpoint);
  if (isMixedContent) {
    return `เบราว์เซอร์บล็อกการเชื่อมต่อ HTTP (${endpoint}) จากหน้าเว็บ HTTPS (Mixed Content) — กรุณาเปิดไฟล์ index.html จากเครื่องโดยตรง (file:// หรือ http://localhost)`;
  }
  const reason = err?.name === 'AbortError' ? 'หมดเวลาการเชื่อมต่อ (Timeout)' : (err?.message || 'Failed to fetch');
  return `ไม่สามารถเชื่อมต่อ ${endpoint} (${reason}) — กรุณาตรวจสอบ: 1) เพื่อนเปิด LM Studio Server + "Serve on Local Network" + "Enable CORS" แล้ว 2) อยู่เครือข่าย LAN/Wi-Fi เดียวกัน 3) Firewall ไม่ได้บล็อกพอร์ต`;
}

function createLocalConnectionError(endpoint, err) {
  const error = new Error(buildLocalConnectionErrorMsg(endpoint, err));
  error.isNetworkError = true;
  return error;
}

function selectTestedModel(modelId) {
  const input = document.getElementById('aiModelInput');
  if (input) input.value = modelId;
}

async function testAiConnection() {
  const resultEl = document.getElementById('connectionTestResult');
  const btn = document.getElementById('btnTestAiConn');
  const provider = document.getElementById('aiProviderSelect').value;
  const rawUrl = document.getElementById('aiBaseUrlInput').value.trim() || PROVIDER_DEFAULTS[provider]?.endpoint || '';
  const apiKey = document.getElementById('aiApiKeyInput').value.trim();

  if (!rawUrl) {
    resultEl.className = 'text-xs rounded-lg p-2.5 border bg-red-50 border-red-200 text-[#AE232A]';
    resultEl.textContent = 'กรุณาระบุ Endpoint URL ก่อนทดสอบเชื่อมต่อ';
    resultEl.classList.remove('hidden');
    return;
  }

  const chatEndpoint = normalizeChatCompletionsUrl(rawUrl);
  const modelsUrl = deriveModelsUrl(chatEndpoint);
  const headers = {};
  if (apiKey) headers['Authorization'] = `Bearer ${apiKey}`;

  btn.disabled = true;
  btn.textContent = 'กำลังทดสอบ...';
  resultEl.className = 'text-xs rounded-lg p-2.5 border bg-blue-50 border-blue-200 text-[#1B3668]';
  resultEl.textContent = `กำลังติดต่อไปที่ ${modelsUrl} ...`;
  resultEl.classList.remove('hidden');

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 6000);

  try {
    const res = await fetch(modelsUrl, { method: 'GET', headers, signal: controller.signal });
    clearTimeout(timeoutId);
    if (!res.ok) {
      throw new Error(`เซิร์ฟเวอร์ตอบกลับ HTTP ${res.status}`);
    }
    const json = await res.json();
    const models = Array.isArray(json?.data) ? json.data.map(m => m.id).filter(Boolean) : [];
    const currentModel = document.getElementById('aiModelInput').value.trim();

    resultEl.className = 'text-xs rounded-lg p-2.5 border bg-emerald-50 border-emerald-200 text-emerald-800 space-y-1.5';
    if (models.length) {
      const modelChips = models.map(id => {
        const isMatched = id === currentModel;
        const safeId = escapeHtml(id);
        return `<button type="button" onclick="selectTestedModel(this.dataset.model)" data-model="${safeId}"
          class="inline-block px-2 py-0.5 rounded border text-[11px] font-mono ${isMatched ? 'bg-emerald-600 text-white border-emerald-700' : 'bg-white text-emerald-800 border-emerald-300 hover:bg-emerald-100'}">${safeId}</button>`;
      }).join(' ');
      resultEl.innerHTML = `<div class="font-semibold">✓ เชื่อมต่อสำเร็จ! พบ ${models.length} โมเดลบนเซิร์ฟเวอร์:</div><div class="flex flex-wrap gap-1">${modelChips}</div>`;
    } else {
      resultEl.innerHTML = '<div class="font-semibold">✓ เชื่อมต่อเซิร์ฟเวอร์สำเร็จ! (กรุณาตรวจสอบว่าโหลดโมเดลใน LM Studio แล้ว)</div>';
    }
  } catch (err) {
    clearTimeout(timeoutId);
    resultEl.className = 'text-xs rounded-lg p-2.5 border bg-red-50 border-red-200 text-[#AE232A]';
    resultEl.textContent = buildLocalConnectionErrorMsg(modelsUrl, err);
  } finally {
    btn.disabled = false;
    btn.textContent = 'ทดสอบเชื่อมต่อ';
  }
}

// ==================== 1. AI BILL OCR LOGIC (MULTI-BILL BATCH) ====================
const MAX_OCR_FILE_BYTES = 25 * 1024 * 1024;
const EXT_TO_MIME = {
  pdf: 'application/pdf',
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  gif: 'image/gif',
  bmp: 'image/bmp'
};

function resolveOcrMimeType(file) {
  if (file.type && (file.type === 'application/pdf' || file.type.startsWith('image/'))) {
    return file.type;
  }
  const ext = (file.name.split('.').pop() || '').toLowerCase();
  return EXT_TO_MIME[ext] || '';
}

function readFileAsBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target.result;
      resolve({
        dataUrl,
        base64: dataUrl.split(',')[1]
      });
    };
    reader.onerror = () => reject(new Error(`ไม่สามารถอ่านไฟล์ ${file.name} ได้`));
    reader.readAsDataURL(file);
  });
}

async function processSelectedOcrFiles(fileList) {
  const files = Array.from(fileList || []);
  if (!files.length) return;

  const statusEl = document.getElementById('ocrExtractStatus');
  const btnRunAi = document.getElementById('btnRunAi');

  let addedCount = 0;
  for (const file of files) {
    const mimeType = resolveOcrMimeType(file);
    if (!mimeType) {
      statusEl.innerHTML = `<span class="text-[#AE232A] font-medium">ข้ามไฟล์ ${file.name} (รองรับเฉพาะ PDF หรือรูปภาพ)</span>`;
      continue;
    }
    if (file.size > MAX_OCR_FILE_BYTES) {
      statusEl.innerHTML = `<span class="text-[#AE232A] font-medium">ไฟล์ ${file.name} มีขนาดเกิน 25MB</span>`;
      continue;
    }

    try {
      const { dataUrl, base64 } = await readFileAsBase64(file);
      const previewUrl = mimeType === 'application/pdf' ? URL.createObjectURL(file) : dataUrl;
      ocrSelectedFiles.push({
        name: file.name,
        mimeType,
        base64,
        previewUrl,
        file
      });
      addedCount++;
    } catch (err) {
      statusEl.innerHTML = `<span class="text-[#AE232A] font-medium">${err.message}</span>`;
    }
  }

  if (ocrSelectedFiles.length > 0) {
    renderOcrFileQueue();
    previewOcrFileAt(ocrSelectedFiles.length - 1);
    btnRunAi.disabled = false;
    statusEl.textContent = `พร้อมวิเคราะห์ทั้งหมด ${ocrSelectedFiles.length} ไฟล์ (คลิกปุ่มด้านล่างเพื่อแยกบิลทั้งหมด)`;
  }
}

function renderOcrFileQueue() {
  const box = document.getElementById('ocrFileListBox');
  if (!ocrSelectedFiles.length) {
    box.classList.add('hidden');
    box.innerHTML = '';
    return;
  }
  box.classList.remove('hidden');
  box.innerHTML = ocrSelectedFiles.map((f, idx) => `
    <div class="flex items-center justify-between text-xs bg-white px-2.5 py-1.5 rounded border border-slate-200">
      <button type="button" onclick="previewOcrFileAt(${idx})" class="text-left truncate font-medium text-[#1B3668] hover:underline flex-1 pr-2">
        ${idx + 1}. ${escapeHtml(f.name)}
      </button>
      <button type="button" onclick="removeOcrFileAt(${idx})" class="text-slate-400 hover:text-[#AE232A] px-1" title="ลบไฟล์">✕</button>
    </div>
  `).join('');
}

function previewOcrFileAt(idx) {
  const fileObj = ocrSelectedFiles[idx];
  const previewBox = document.getElementById('ocrPreviewBox');
  if (!fileObj) {
    previewBox.innerHTML = '<p class="text-xs text-slate-400">ตัวอย่างเอกสารจะแสดงที่นี่</p>';
    return;
  }
  if (fileObj.mimeType === 'application/pdf') {
    previewBox.innerHTML = `<iframe src="${fileObj.previewUrl}" class="w-full h-[250px] border-0" title="PDF Preview"></iframe>`;
  } else {
    previewBox.innerHTML = `<img src="${fileObj.previewUrl}" alt="Bill Preview" class="max-h-[250px] object-contain" />`;
  }
}

function removeOcrFileAt(idx) {
  const removed = ocrSelectedFiles.splice(idx, 1)[0];
  if (removed && removed.mimeType === 'application/pdf' && removed.previewUrl) {
    URL.revokeObjectURL(removed.previewUrl);
  }
  renderOcrFileQueue();
  if (ocrSelectedFiles.length > 0) {
    previewOcrFileAt(0);
    document.getElementById('ocrExtractStatus').textContent = `พร้อมวิเคราะห์ทั้งหมด ${ocrSelectedFiles.length} ไฟล์`;
  } else {
    previewOcrFileAt(-1);
    document.getElementById('btnRunAi').disabled = true;
    document.getElementById('ocrExtractStatus').textContent = 'รอการนำเข้าข้อมูล';
  }
}

function handleOcrFile(event) {
  processSelectedOcrFiles(event.target.files);
  event.target.value = '';
}

(function initOcrDropzone() {
  const dropzone = document.getElementById('ocrDropzone');
  if (!dropzone) return;

  ['dragenter', 'dragover'].forEach(evtName => {
    dropzone.addEventListener(evtName, (e) => {
      e.preventDefault();
      e.stopPropagation();
      dropzone.classList.add('border-[#1B3668]', 'bg-blue-50/70');
    });
  });

  ['dragleave', 'drop'].forEach(evtName => {
    dropzone.addEventListener(evtName, (e) => {
      e.preventDefault();
      e.stopPropagation();
      dropzone.classList.remove('border-[#1B3668]', 'bg-blue-50/70');
    });
  });

  dropzone.addEventListener('drop', (e) => {
    if (e.dataTransfer && e.dataTransfer.files) {
      processSelectedOcrFiles(e.dataTransfer.files);
    }
  });
})();

function loadSampleMultiBills() {
  document.getElementById('ocrPreviewBox').innerHTML = `
    <div class="p-3.5 bg-white border border-slate-300 rounded shadow-sm text-xs w-full m-3 font-mono text-slate-700 space-y-1.5">
      <div class="font-bold text-sm text-[#1B3668] border-b pb-1">BATCH PDF SAMPLE (3 ใบกำกับภาษีใน 1 ไฟล์)</div>
      <div>• หน้า 1: INV-2026-1125 | LAB - ห้องปฏิบัติการ | 13,375.00 ฿</div>
      <div>• หน้า 2: INV-2026-1128 | Pharmacy - เภสัชกรรม | 8,560.00 ฿</div>
      <div>• หน้า 3: INV-2026-1130 | OR - ห้องผ่าตัด | 24,075.00 ฿</div>
    </div>
  `;

  stagedOcrBills = [
    {
      docNo: 'INV-2026-1125',
      date: todayStr,
      vendor: 'บริษัท สยามเมดิคอล ซัพพลาย จำกัด',
      dept: 'LAB - ห้องปฏิบัติการ',
      costType: 'COPQ - Internal Failure',
      rootCause: 'Scrap / เวชภัณฑ์ชำรุดหมดอายุ',
      desc: 'ชุดตรวจ Rapid Test ทดแทนล็อตชำรุด (50 กล่อง)',
      subtotal: 12500,
      vat: 875,
      total: 13375.00,
      owner: 'หัวหน้าเวร LAB (คุณนภา)'
    },
    {
      docNo: 'INV-2026-1128',
      date: todayStr,
      vendor: 'บริษัท ฟาร์มาแคร์ ดิสทริบิวชั่น จำกัด',
      dept: 'Pharmacy - เภสัชกรรม',
      costType: 'COPQ - Internal Failure',
      rootCause: 'Scrap / เวชภัณฑ์ชำรุดหมดอายุ',
      desc: 'เวชภัณฑ์ยาฉีดทดแทนขวดที่แตกเสียหายระหว่างจัดเตรียม',
      subtotal: 8000,
      vat: 560,
      total: 8560.00,
      owner: 'เภสัชกรหัวหน้าเวร (คุณธนา)'
    },
    {
      docNo: 'INV-2026-1130',
      date: todayStr,
      vendor: 'บริษัท เซอร์จิคอล เทค จำกัด',
      dept: 'OR - ห้องผ่าตัด',
      costType: 'COPQ - Internal Failure',
      rootCause: 'Equipment Failure / เครื่องมือขัดข้อง',
      desc: 'ค่าซ่อมด่วนและอะไหล่ชุดเครื่องจี้ไฟฟ้าห้องผ่าตัด 2',
      subtotal: 22500,
      vat: 1575,
      total: 24075.00,
      owner: 'หัวหน้าพยาบาล OR (คุณสุดา)'
    }
  ];

  renderOcrStagingTable();
  document.getElementById('ocrExtractStatus').innerHTML = '<span class="text-emerald-600 font-medium">✓ โหลดตัวอย่าง 3 บิลแยกตามแผนกสำเร็จ</span>';
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function parseAiJsonPayload(rawText) {
  if (!rawText || !String(rawText).trim()) {
    throw new Error('เซิร์ฟเวอร์ตอบกลับมาเป็นค่าว่าง (ตรวจสอบชื่อ Model ID หรือสถานะการโหลดโมเดล)');
  }
  // ล้างเครื่องหมาย ```json ... ``` เผื่อโมเดลใส่ครอบมา
  const cleaned = String(rawText).replace(/```(?:json)?/gi, '').replace(/```/g, '').trim();

  try {
    return JSON.parse(cleaned);
  } catch (e) {
    const objMatch = cleaned.match(/\{[\s\S]*\}/);
    const arrMatch = cleaned.match(/\[[\s\S]*\]/);
    const candidate = objMatch ? objMatch[0] : (arrMatch ? arrMatch[0] : null);
    if (candidate) {
      try {
        return JSON.parse(candidate);
      } catch (_) {}
    }
  }

  throw new Error(`AI ตอบกลับไม่ใช่ JSON: "${cleaned.slice(0, 150)}"`);
}

function coerceBillsArray(parsed) {
  if (!parsed) return [];
  if (Array.isArray(parsed)) return parsed;
  if (Array.isArray(parsed.bills)) return parsed.bills;
  if (Array.isArray(parsed.invoices)) return parsed.invoices;
  if (Array.isArray(parsed.items)) return parsed.items;
  if (typeof parsed === 'object') return [parsed];
  return [];
}

function normalizeExtractedBills(rawText) {
  return coerceBillsArray(parseAiJsonPayload(rawText));
}

function thaiDigitsToArabic(str) {
  const thaiNums = '๐๑๒๓๔๕๖๗๘๙';
  return String(str ?? '').replace(/[๐-๙]/g, ch => String(thaiNums.indexOf(ch)));
}

function parseAmount(val) {
  if (typeof val === 'number') {
    return Number.isFinite(val) ? val : 0;
  }
  const normalized = thaiDigitsToArabic(val).replace(/,/g, '').trim();
  const match = normalized.match(/-?\d+(?:\.\d+)?/);
  if (!match) return 0;
  const num = parseFloat(match[0]);
  return Number.isFinite(num) ? num : 0;
}

function normalizeYearToGregorian(rawYear) {
  let y = parseInt(rawYear, 10);
  if (Number.isNaN(y)) return null;
  if (y < 100) {
    // 2-digit Thai BE (e.g. 68, 69 -> 2568, 2569) vs AD (e.g. 25, 26 -> 2025, 2026)
    y = y >= 43 ? (2500 + y - 543) : (2000 + y);
  } else if (y >= 2400) {
    // Buddhist Era (พ.ศ.) -> Gregorian (ค.ศ.)
    y -= 543;
  }
  return (y >= 1900 && y <= 2100) ? y : null;
}

function buildIsoDateIfValid(year, month, day) {
  const gy = normalizeYearToGregorian(year);
  const m = parseInt(month, 10);
  const d = parseInt(day, 10);
  if (!gy || m < 1 || m > 12 || d < 1 || d > 31) return null;
  const dt = new Date(Date.UTC(gy, m - 1, d));
  if (dt.getUTCFullYear() !== gy || dt.getUTCMonth() !== m - 1 || dt.getUTCDate() !== d) return null;
  return `${String(gy).padStart(4, '0')}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}

function normalizeBillDate(rawDate) {
  const cleaned = thaiDigitsToArabic(rawDate).trim();
  if (!cleaned) return { isoDate: todayStr, fallbackUsed: true };

  // 1) YYYY-MM-DD or YYYY/MM/DD (optionally followed by time)
  let m = cleaned.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})(?:\b|T|\s)/);
  if (m) {
    const iso = buildIsoDateIfValid(m[1], m[2], m[3]);
    if (iso) return { isoDate: iso, fallbackUsed: false };
  }

  // 2) DD/MM/YYYY or DD-MM-YY or DD.MM.YYYY
  m = cleaned.match(/(\d{1,2})[-/.](\d{1,2})[-/.](\d{2,4})/);
  if (m) {
    const iso = buildIsoDateIfValid(m[3], m[2], m[1]);
    if (iso) return { isoDate: iso, fallbackUsed: false };
  }

  // 3) Thai or English month names: e.g. "30 พ.ย. 2569", "30 พฤศจิกายน 69", "30 Nov 2026"
  const monthMap = {
    'ม.ค.': 1, 'มกราคม': 1, 'jan': 1, 'january': 1,
    'ก.พ.': 2, 'กุมภาพันธ์': 2, 'feb': 2, 'february': 2,
    'มี.ค.': 3, 'มีนาคม': 3, 'mar': 3, 'march': 3,
    'เม.ย.': 4, 'เมษายน': 4, 'apr': 4, 'april': 4,
    'พ.ค.': 5, 'พฤษภาคม': 5, 'may': 5,
    'มิ.ย.': 6, 'มิถุนายน': 6, 'jun': 6, 'june': 6,
    'ก.ค.': 7, 'กรกฎาคม': 7, 'jul': 7, 'july': 7,
    'ส.ค.': 8, 'สิงหาคม': 8, 'aug': 8, 'august': 8,
    'ก.ย.': 9, 'กันยายน': 9, 'sep': 9, 'sept': 9, 'september': 9,
    'ต.ค.': 10, 'ตุลาคม': 10, 'oct': 10, 'october': 10,
    'พ.ย.': 11, 'พฤศจิกายน': 11, 'nov': 11, 'november': 11,
    'ธ.ค.': 12, 'ธันวาคม': 12, 'dec': 12, 'december': 12
  };
  const nameMatch = cleaned.match(/(\d{1,2})\s*([\u0E01-\u0E4Ea-zA-Z.]{2,})\s*(\d{2,4})/);
  if (nameMatch) {
    const token = nameMatch[2].toLowerCase();
    const monthNum = monthMap[token] || monthMap[token.replace(/\.$/, '')];
    if (monthNum) {
      const iso = buildIsoDateIfValid(nameMatch[3], monthNum, nameMatch[1]);
      if (iso) return { isoDate: iso, fallbackUsed: false };
    }
  }

  return { isoDate: todayStr, fallbackUsed: true };
}

function mapDeptSuggestion(rawDept) {
  if (!rawDept) return document.getElementById('ocrDefaultDept').value;
  const upper = String(rawDept).toUpperCase();
  if (upper.includes('LAB') || upper.includes('ปฏิบัติการ')) return 'LAB - ห้องปฏิบัติการ';
  if (upper.includes('PHARM') || upper.includes('เภสัช') || upper.includes('ยา')) return 'Pharmacy - เภสัชกรรม';
  if (upper.includes('OR') || upper.includes('ผ่าตัด')) return 'OR - ห้องผ่าตัด';
  if (upper.includes('ER') || upper.includes('ฉุกเฉิน')) return 'ER - ฉุกเฉิน';
  if (upper.includes('IPD') || upper.includes('ผู้ป่วยใน') || upper.includes('WARD')) return 'IPD - ผู้ป่วยใน';
  if (upper.includes('OPD') || upper.includes('ผู้ป่วยนอก')) return 'OPD - ผู้ป่วยนอก';
  if (upper.includes('QUALITY') || upper.includes('คุณภาพ')) return 'Quality Center - ศูนย์คุณภาพ';
  return document.getElementById('ocrDefaultDept').value;
}

function mapRootCauseSuggestion(rawCause) {
  if (!rawCause) return document.getElementById('ocrDefaultRootCause').value;
  const s = String(rawCause).toLowerCase();
  if (s.includes('scrap') || s.includes('หมดอายุ') || s.includes('ชำรุด') || s.includes('แตก')) return 'Scrap / เวชภัณฑ์ชำรุดหมดอายุ';
  if (s.includes('equip') || s.includes('เครื่องมือ') || s.includes('ซ่อม') || s.includes('ขัดข้อง')) return 'Equipment Failure / เครื่องมือขัดข้อง';
  if (s.includes('delay') || s.includes('ล่าช้า')) return 'Process Delay / ความล่าช้าในกระบวนการ';
  if (s.includes('audit') || s.includes('สอบเทียบ') || s.includes('ตรวจ')) return 'Quality Audit / การตรวจสอบคุณภาพ';
  if (s.includes('rework') || s.includes('ทำซ้ำ')) return 'Rework / ทำซ้ำ';
  return document.getElementById('ocrDefaultRootCause').value;
}

/**
 * ย่อขนาดความกว้างรูปภาพ Base64 ไม่ให้เกิน maxWidth (ค่าเริ่มต้น 1000px) เพื่อป้องกัน RAM/VRAM 4GB เต็ม
 */
function resizeImageBase64(base64Image, maxWidth = 1000, quality = 0.85) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const isJpeg = /^data:image\/jpeg/i.test(base64Image);
      const needsResize = img.width > maxWidth;
      if (!needsResize && isJpeg) {
        resolve(base64Image);
        return;
      }
      const scale = needsResize ? (maxWidth / img.width) : 1;
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(img.width * scale));
      canvas.height = Math.max(1, Math.round(img.height * scale));
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const output = canvas.toDataURL('image/jpeg', quality);
      canvas.width = 0;
      canvas.height = 0;
      resolve(output);
    };
    img.onerror = () => resolve(base64Image);
    img.src = base64Image;
  });
}

function prepareImageDataUrl(fileObj, maxWidth = 1000, quality = 0.85) {
  const originalDataUrl = fileObj.dataUrl || `data:${fileObj.mimeType};base64,${fileObj.base64}`;
  return resizeImageBase64(originalDataUrl, maxWidth, quality);
}

async function loadPdfDocument(pdfSource) {
  if (typeof pdfjsLib === 'undefined') {
    throw new Error('ไม่สามารถโหลดตัวแปลง PDF ได้ (ต้องเชื่อมต่ออินเทอร์เน็ตเพื่อโหลด pdf.js หรือกรุณาอัปโหลดไฟล์รูปภาพ .jpg / .png แทน)');
  }
  if (!pdfjsLib.GlobalWorkerOptions.workerSrc) {
    pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
  }

  let bytes;
  if (pdfSource && typeof pdfSource.arrayBuffer === 'function') {
    bytes = new Uint8Array(await pdfSource.arrayBuffer());
  } else if (pdfSource && pdfSource.file && typeof pdfSource.file.arrayBuffer === 'function') {
    bytes = new Uint8Array(await pdfSource.file.arrayBuffer());
  } else if (pdfSource instanceof ArrayBuffer) {
    bytes = new Uint8Array(pdfSource);
  } else if (ArrayBuffer.isView(pdfSource)) {
    bytes = pdfSource;
  } else {
    const rawBase64 = typeof pdfSource === 'string' ? pdfSource : (pdfSource?.base64 || '');
    const cleanBase64 = rawBase64.includes(',') ? rawBase64.split(',')[1] : rawBase64;
    const binaryStr = atob(cleanBase64);
    bytes = new Uint8Array(binaryStr.length);
    for (let i = 0; i < binaryStr.length; i++) {
      bytes[i] = binaryStr.charCodeAt(i);
    }
  }

  try {
    const loadParams = window.location.protocol === 'file:'
      ? { data: bytes, disableWorker: true }
      : { data: bytes };
    return await pdfjsLib.getDocument(loadParams).promise;
  } catch (workerErr) {
    // Fallback to main-thread PDF parsing when worker is blocked by origin/CORS
    return await pdfjsLib.getDocument({ data: bytes, disableWorker: true }).promise;
  }
}

/**
 * วนอ่านและส่ง PDF ทีละ 1 หน้าแบบเรียงลำดับ (Sequential) เพื่อป้องกัน RAM/VRAM เต็ม
 */
async function iteratePdfPagesAsImages(pdfSource, options = {}, onPage) {
  const scale = options.scale ?? 1.5;
  const maxWidth = options.maxWidth ?? 1000;
  const quality = options.quality ?? 0.85;
  const pdf = await loadPdfDocument(pdfSource);

  try {
    for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
      if (ocrStopRequested) break;
      if (options.onPageRender) options.onPageRender(pageNum, pdf.numPages);

      const page = await pdf.getPage(pageNum);
      const viewport = page.getViewport({ scale });
      const canvas = document.createElement('canvas');
      canvas.width = Math.floor(viewport.width);
      canvas.height = Math.floor(viewport.height);
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      await page.render({ canvasContext: ctx, viewport }).promise;

      const rawBase64 = canvas.toDataURL('image/jpeg', quality);
      canvas.width = 0;
      canvas.height = 0;
      if (typeof page.cleanup === 'function') page.cleanup();

      const resizedBase64 = await resizeImageBase64(rawBase64, maxWidth, quality);
      await onPage({ pageNum, totalPages: pdf.numPages, dataUrl: resizedBase64 });
    }
    return pdf.numPages;
  } finally {
    if (typeof pdf.destroy === 'function') {
      try {
        await pdf.destroy();
      } catch (_) {}
    }
  }
}

/**
 * อ่านไฟล์ PDF หลายหน้าทีละหน้าแบบเรียงลำดับ (Sequential) แล้วยิงเข้า AI พร้อมแสดงผลทีละแถวทันที
 */
async function processMultiPagePdf(pdfFile, options = {}) {
  let succeededPages = 0;
  const failedPages = [];
  const extractedBills = [];

  const totalPages = await iteratePdfPagesAsImages(pdfFile, {
    scale: options.scale ?? 1.5,
    maxWidth: options.maxWidth ?? 1000,
    quality: options.quality ?? 0.85,
    onPageRender: options.onPageRender
  }, async ({ pageNum, totalPages: total, dataUrl }) => {
    if (options.onPageStart) options.onPageStart(pageNum, total);

    try {
      const billData = options.pageExtractor
        ? await options.pageExtractor(dataUrl, pageNum, total)
        : await extractBillData(dataUrl, options);
      console.log(`หน้า ${pageNum} สำเร็จ:`, billData);
      succeededPages++;

      if (options.onPageSuccess) {
        const added = options.onPageSuccess(pageNum, total, billData);
        if (Array.isArray(added)) extractedBills.push(...added);
      } else {
        const added = appendRowToTable(pageNum, billData, options);
        extractedBills.push(...added);
      }
    } catch (err) {
      console.error(`หน้า ${pageNum} อ่านไม่สำเร็จ:`, err);
      failedPages.push({ pageNum, message: err.message || 'Unknown error' });
      if (options.onPageError) options.onPageError(pageNum, total, err);

      // หากเชื่อมต่อเซิร์ฟเวอร์ไม่ได้ตั้งแต่หน้าแรก ให้หยุดทันทีเพื่อไม่ให้ค้างวนลูปทุกหน้า
      if (err.isNetworkError && succeededPages === 0) {
        throw err;
      }
    }
  });

  return {
    totalPages,
    succeededPages,
    failedPages,
    extractedBills,
    stopped: ocrStopRequested
  };
}

/**
 * เรียก Local AI Server (LM Studio / qwen2.5-vl-3b-instruct) เพื่อสกัดข้อมูลบิลจากรูปภาพ Base64
 * @param {string} base64Image - รูปภาพหน้าบิลในรูปแบบ data:image/jpeg;base64,...
 * @param {object} [options] - ตัวเลือกเพิ่มเติม { endpoint, model, apiKey }
 */
async function extractBillData(base64Image, options = {}) {
  const endpoint = normalizeChatCompletionsUrl(
    options.endpoint,
    PROVIDER_DEFAULTS.local_qwen.endpoint
  );
  const model = (options.model || PROVIDER_DEFAULTS.local_qwen.defaultModel).trim();
  const headers = {
    'Content-Type': 'application/json'
  };
  if (options.apiKey && options.apiKey.trim()) {
    headers['Authorization'] = `Bearer ${options.apiKey.trim()}`;
  }

  let response;
  try {
    response = await fetch(endpoint, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        model,
        temperature: 0.1, // ลดค่าความเพี้ยน เพื่อให้ดึงตัวเลขตามภาพตรงที่สุด
        max_tokens: options.maxTokens ?? 500,
        messages: [
          {
            role: 'user',
            content: [
              {
                type: 'text',
                text: `อ่านข้อมูลจากใบเสร็จ/ใบแจ้งหนี้ในภาพนี้ แล้วตอบกลับเป็น JSON เท่านั้น (ไม่ต้องมีคำอธิบายเพิ่ม) ตามโครงสร้างนี้:
{
  "hospital_or_company": "ชื่อโรงพยาบาลหรือบริษัทผู้ออกบิล",
  "invoice_no": "เลขที่เอกสารหรือเลขที่ใบเสร็จ",
  "bill_date": "วันที่ออกบิล",
  "total_amount": 0.00
}`
              },
              {
                type: 'image_url',
                image_url: {
                  url: base64Image // รูปภาพหน้าบิลที่แปลงเป็น data:image/jpeg;base64,...
                }
              }
            ]
          }
        ]
      })
    });
  } catch (networkErr) {
    throw createLocalConnectionError(endpoint, networkErr);
  }

  const rawBody = await response.text();
  let result;
  try {
    result = JSON.parse(rawBody);
  } catch (_) {
    throw new Error(`เซิร์ฟเวอร์ตอบกลับผิดรูปแบบ (HTTP ${response.status}): ${rawBody.slice(0, 150)}`);
  }

  if (!response.ok || result.error) {
    const errMsg = result?.error?.message || result?.error || `HTTP ${response.status}`;
    throw new Error(typeof errMsg === 'string' ? errMsg : JSON.stringify(errMsg));
  }

  const content = result?.choices?.[0]?.message?.content;
  return parseAiJsonPayload(content);
}

async function callGeminiProvider(cfg, prompt, fileObj) {
  const model = cfg.model || PROVIDER_DEFAULTS.gemini.defaultModel;
  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(cfg.apiKey)}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{
        parts: [
          { text: prompt },
          { inline_data: { mime_type: fileObj.mimeType, data: fileObj.base64 } }
        ]
      }],
      generationConfig: { responseMimeType: 'application/json' }
    })
  });
  const data = await response.json();
  if (data.error) throw new Error(data.error.message || 'Gemini API Error');
  return data.candidates?.[0]?.content?.parts?.[0]?.text || '';
}

async function callAnthropicProvider(cfg, prompt, fileObj) {
  const model = cfg.model || PROVIDER_DEFAULTS.anthropic.defaultModel;
  const isPdf = fileObj.mimeType === 'application/pdf';
  const mediaBlock = isPdf
    ? {
        type: 'document',
        source: { type: 'base64', media_type: 'application/pdf', data: fileObj.base64 }
      }
    : {
        type: 'image',
        source: { type: 'base64', media_type: fileObj.mimeType, data: fileObj.base64 }
      };

  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': cfg.apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true'
    },
    body: JSON.stringify({
      model,
      max_tokens: 4096,
      messages: [{
        role: 'user',
        content: [
          mediaBlock,
          { type: 'text', text: prompt }
        ]
      }]
    })
  });
  const data = await response.json();
  if (data.error) throw new Error(data.error.message || 'Anthropic API Error');
  return data.content?.[0]?.text || '';
}

async function callOpenAiCompatibleProvider(cfg, prompt, fileObj) {
  const providerMeta = PROVIDER_DEFAULTS[cfg.provider] || {};
  const isPdf = fileObj.mimeType === 'application/pdf';
  if (isPdf && !providerMeta.supportsPdf) {
    throw new Error(`ค่าย ${providerMeta.label || cfg.provider} ไม่รองรับไฟล์ PDF โดยตรง`);
  }

  let endpoint = providerMeta.endpoint || 'https://api.openai.com/v1/chat/completions';
  const headers = {
    'Content-Type': 'application/json'
  };
  if (cfg.apiKey && cfg.apiKey.trim()) {
    headers['Authorization'] = `Bearer ${cfg.apiKey.trim()}`;
  }

  if (cfg.provider === 'openrouter') {
    headers['HTTP-Referer'] = window.location.origin;
    headers['X-Title'] = 'COPQ Status Input Data Hub';
  } else if (cfg.provider === 'custom' || cfg.provider === 'local_qwen') {
    if (!cfg.baseUrl && !providerMeta.endpoint) {
      throw new Error('กรุณาระบุ Endpoint URL สำหรับ Custom Endpoint');
    }
    endpoint = normalizeChatCompletionsUrl(cfg.baseUrl, providerMeta.endpoint);
  }

  const dataUrl = fileObj.dataUrl || `data:${fileObj.mimeType};base64,${fileObj.base64}`;
  const contentParts = [
    { type: 'text', text: prompt },
    isPdf
      ? { type: 'file', file: { filename: fileObj.name || 'invoices.pdf', file_data: dataUrl } }
      : { type: 'image_url', image_url: { url: dataUrl } }
  ];

  const bodyPayload = {
    model: cfg.model || providerMeta.defaultModel || 'gpt-4o-mini',
    temperature: 0.1,
    messages: [{
      role: 'user',
      content: contentParts
    }]
  };

  if (['openai', 'qwen', 'deepseek'].includes(cfg.provider)) {
    bodyPayload.response_format = { type: 'json_object' };
  }

  let response;
  try {
    response = await fetch(endpoint, {
      method: 'POST',
      headers,
      body: JSON.stringify(bodyPayload)
    });
  } catch (networkErr) {
    if (['custom', 'local_qwen'].includes(cfg.provider)) {
      throw createLocalConnectionError(endpoint, networkErr);
    }
    throw networkErr;
  }

  const rawBody = await response.text();
  let data;
  try {
    data = JSON.parse(rawBody);
  } catch (_) {
    throw new Error(`เซิร์ฟเวอร์ตอบกลับผิดรูปแบบ (HTTP ${response.status}): ${rawBody.slice(0, 150)}`);
  }

  if (!response.ok || data.error) {
    const errMsg = data?.error?.message || data?.error || `HTTP ${response.status}`;
    throw new Error(typeof errMsg === 'string' ? errMsg : JSON.stringify(errMsg));
  }
  return data.choices?.[0]?.message?.content || '';
}

function mapExtractedBillToStaged(b, ctx) {
  const rawDate = b.bill_date || b.date || '';
  const parsedDate = normalizeBillDate(rawDate);
  const docNo = String(b.invoice_no || b.docNo || '').trim() || `DOC-${ctx.fileIndex + 1}-${ctx.billIndex + 1}`;
  const vendor = String(b.hospital_or_company || b.vendor || '').trim() || '-';
  const total = parseAmount(b.total_amount ?? b.total ?? b.amount);
  const subtotal = parseAmount(b.subtotal);
  const vat = parseAmount(b.vat);

  let desc = String(b.description || b.desc || '').trim();
  if (!desc) {
    desc = vendor !== '-' ? `ใบเสร็จ/ใบแจ้งหนี้ (${vendor})` : `ใบเสร็จ/ใบแจ้งหนี้ (${ctx.fileName})`;
  }
  if (rawDate && parsedDate.fallbackUsed) {
    desc += ` [วันที่บนบิล: ${rawDate}]`;
  }

  return {
    docNo,
    date: parsedDate.isoDate,
    vendor,
    dept: b.department ? mapDeptSuggestion(b.department) : ctx.defaultDept,
    costType: ctx.defaultCostType,
    rootCause: b.rootCause ? mapRootCauseSuggestion(b.rootCause) : ctx.defaultRootCause,
    desc,
    subtotal,
    vat,
    total,
    owner: ctx.defaultOwner
  };
}

function buildStagedBillRowHtml(bill, idx) {
  const deptOptionsHtml = DEPT_OPTIONS.map(d =>
    `<option value="${d}" ${bill.dept === d ? 'selected' : ''}>${d}</option>`
  ).join('');

  const costOptionsHtml = COST_TYPE_OPTIONS.map(c =>
    `<option value="${c}" ${bill.costType === c ? 'selected' : ''}>${c}</option>`
  ).join('');

  const causeOptionsHtml = ROOT_CAUSE_OPTIONS.map(rc =>
    `<option value="${rc}" ${bill.rootCause === rc ? 'selected' : ''}>${rc}</option>`
  ).join('');

  return `
    <tr class="hover:bg-slate-50">
      <td class="px-2.5 py-2 text-center font-semibold text-slate-500">${idx + 1}</td>
      <td class="px-2.5 py-2">
        <input type="text" value="${escapeHtml(bill.docNo)}" onchange="updateStagedBill(${idx}, 'docNo', this.value)"
          class="w-full px-2 py-1 text-xs border border-slate-300 rounded bg-white" />
      </td>
      <td class="px-2.5 py-2">
        <input type="date" value="${escapeHtml(bill.date)}" onchange="updateStagedBill(${idx}, 'date', this.value)"
          class="w-full px-2 py-1 text-xs border border-slate-300 rounded bg-white" />
      </td>
      <td class="px-2.5 py-2">
        <input type="text" value="${escapeHtml(bill.vendor)}" onchange="updateStagedBill(${idx}, 'vendor', this.value)"
          class="w-full px-2 py-1 text-xs border border-slate-300 rounded bg-white" />
      </td>
      <td class="px-2.5 py-2">
        <select onchange="updateStagedBill(${idx}, 'dept', this.value)"
          class="w-full px-2 py-1 text-xs font-medium text-[#1B3668] border border-blue-300 rounded bg-blue-50/40">
          ${deptOptionsHtml}
        </select>
      </td>
      <td class="px-2.5 py-2">
        <select onchange="updateStagedBill(${idx}, 'costType', this.value)"
          class="w-full px-2 py-1 text-xs border border-slate-300 rounded bg-white">
          ${costOptionsHtml}
        </select>
      </td>
      <td class="px-2.5 py-2">
        <select onchange="updateStagedBill(${idx}, 'rootCause', this.value)"
          class="w-full px-2 py-1 text-xs border border-slate-300 rounded bg-white">
          ${causeOptionsHtml}
        </select>
      </td>
      <td class="px-2.5 py-2">
        <input type="text" value="${escapeHtml(bill.desc)}" onchange="updateStagedBill(${idx}, 'desc', this.value)"
          class="w-full px-2 py-1 text-xs border border-slate-300 rounded bg-white" />
      </td>
      <td class="px-2.5 py-2">
        <input type="number" step="0.01" value="${bill.total}" onchange="updateStagedBill(${idx}, 'total', parseFloat(this.value) || 0)"
          class="w-full px-2 py-1 text-xs text-right font-bold text-[#AE232A] border border-slate-300 rounded bg-white" />
      </td>
      <td class="px-2.5 py-2">
        <input type="text" value="${escapeHtml(bill.owner)}" onchange="updateStagedBill(${idx}, 'owner', this.value)"
          class="w-full px-2 py-1 text-xs border border-slate-300 rounded bg-white" />
      </td>
      <td class="px-2.5 py-2 text-center">
        <button type="button" onclick="removeStagedBill(${idx})" class="text-slate-400 hover:text-[#AE232A] font-bold" title="ลบรายการนี้">✕</button>
      </td>
    </tr>
  `;
}

function appendStagedBillRow(bill) {
  const section = document.getElementById('ocrStagingSection');
  const tbody = document.getElementById('ocrStagingTableBody');
  const idx = stagedOcrBills.length;
  stagedOcrBills.push(bill);
  if (section) section.classList.remove('hidden');
  if (tbody) {
    tbody.insertAdjacentHTML('beforeend', buildStagedBillRowHtml(bill, idx));
  }
  updateOcrStagingSummary();
}

function getCurrentOcrDefaults() {
  return {
    defaultDept: document.getElementById('ocrDefaultDept')?.value || DEPT_OPTIONS[0],
    defaultCostType: document.getElementById('ocrDefaultCostType')?.value || COST_TYPE_OPTIONS[0],
    defaultRootCause: document.getElementById('ocrDefaultRootCause')?.value || ROOT_CAUSE_OPTIONS[0],
    defaultOwner: document.getElementById('ocrDefaultOwner')?.value.trim() || 'หัวหน้าหน่วยงานที่เกี่ยวข้อง'
  };
}

/**
 * เพิ่มข้อมูลบิลที่อ่านได้จากแต่ละหน้า PDF ลงตารางหน้าเว็บทันทีแบบเรียลไทม์
 */
function appendRowToTable(pageNum, billData, options = {}) {
  const defaults = getCurrentOcrDefaults();
  const baseName = options.fileName || 'PDF';
  const fileName = pageNum ? `${baseName} หน้า ${pageNum}` : baseName;
  const ctxBase = {
    fileIndex: options.fileIndex ?? 0,
    fileName,
    defaultDept: options.defaultDept || defaults.defaultDept,
    defaultCostType: options.defaultCostType || defaults.defaultCostType,
    defaultRootCause: options.defaultRootCause || defaults.defaultRootCause,
    defaultOwner: options.defaultOwner || defaults.defaultOwner
  };
  const bills = coerceBillsArray(billData);
  const addedRows = [];
  bills.forEach((b) => {
    const mapped = mapExtractedBillToStaged(b, {
      ...ctxBase,
      billIndex: stagedOcrBills.length
    });
    appendStagedBillRow(mapped);
    addedRows.push(mapped);
  });
  return addedRows;
}

function stopBillProcessing() {
  ocrStopRequested = true;
  const statusEl = document.getElementById('ocrExtractStatus');
  if (statusEl) {
    statusEl.innerHTML = '<span class="text-amber-700 font-medium">กำลังหยุดหลังอ่านหน้าปัจจุบันเสร็จ...</span>';
  }
}

async function processBillWithAI() {
  const cfg = getAiConfig();
  const statusEl = document.getElementById('ocrExtractStatus');
  const btn = document.getElementById('btnRunAi');
  const btnStop = document.getElementById('btnStopAi');

  if (!isAiConfigReady(cfg)) {
    alert('กรุณาตั้งค่า AI Server หรือ API Key ที่มุมขวาบนก่อน หรือกดปุ่ม "โหลดตัวอย่าง 3 บิล" เพื่อทดสอบครับ');
    openApiModal();
    return;
  }

  if (!ocrSelectedFiles.length) return;

  const providerMeta = PROVIDER_DEFAULTS[cfg.provider] || {};
  const providerLabel = providerMeta.label || cfg.provider;
  const defaults = getCurrentOcrDefaults();

  ocrStopRequested = false;
  btn.disabled = true;
  if (btnStop) btnStop.classList.remove('hidden');

  let extractedCount = 0;
  const failedItems = [];

  const prompt = `You are a hospital Quality Center (COPQ) invoice OCR parser.
This document/file may contain ONE or MULTIPLE invoices/bills (for example, 10-20 invoices combined in a multi-page PDF).
Extract EVERY SINGLE invoice/bill separately. Do NOT merge multiple invoices into one record.
Return ONLY valid JSON (no markdown, no explanation) in this exact format:
{
  "bills": [
    {
      "docNo": "invoice or tax invoice number",
      "date": "YYYY-MM-DD",
      "vendor": "vendor or supplier name",
      "department": "guess hospital department from items: OPD, IPD, ER, LAB, Pharmacy, OR, or Quality Center",
      "rootCause": "guess cause: Rework, Scrap, Equipment Failure, Process Delay, or Quality Audit",
      "description": "concise summary of items in Thai",
      "subtotal": 0,
      "vat": 0,
      "total": 0
    }
  ]
}`;

  try {
    for (let i = 0; i < ocrSelectedFiles.length; i++) {
      if (ocrStopRequested) break;

      const fileObj = ocrSelectedFiles[i];
      const isPdf = fileObj.mimeType === 'application/pdf';
      const ctxBase = {
        fileIndex: i,
        fileName: fileObj.name,
        ...defaults
      };

      if (cfg.provider === 'local_qwen') {
        const localOpts = {
          endpoint: cfg.baseUrl || PROVIDER_DEFAULTS.local_qwen.endpoint,
          model: cfg.model || PROVIDER_DEFAULTS.local_qwen.defaultModel,
          apiKey: cfg.apiKey,
          ...ctxBase
        };

        if (isPdf) {
          statusEl.innerHTML = `<span class="text-blue-600 animate-pulse">กำลังเปิดไฟล์ PDF ${i + 1}/${ocrSelectedFiles.length} (${escapeHtml(fileObj.name)})...</span>`;
          const pdfResult = await processMultiPagePdf(fileObj.file || fileObj, {
            ...localOpts,
            scale: 1.5,
            maxWidth: 1000,
            onPageRender: (p, totalPages) => {
              statusEl.innerHTML = `<span class="text-blue-600 animate-pulse">กำลังเตรียมภาพหน้า ${p}/${totalPages} (${escapeHtml(fileObj.name)})...</span>`;
            },
            onPageStart: (p, totalPages) => {
              statusEl.innerHTML = `<span class="text-blue-600 animate-pulse">กำลังอ่านหน้า ${p}/${totalPages} (${escapeHtml(fileObj.name)}) — ดึงได้แล้ว ${extractedCount} บิล...</span>`;
            },
            onPageSuccess: (p, totalPages, billData) => {
              const added = appendRowToTable(p, billData, ctxBase);
              extractedCount += added.length;
              statusEl.innerHTML = `<span class="text-blue-600">อ่านหน้า ${p}/${totalPages} สำเร็จ (สะสม ${extractedCount} บิลในตารางแล้ว)...</span>`;
              return added;
            },
            onPageError: (p, totalPages, err) => {
              failedItems.push(`${fileObj.name} หน้า ${p} (${err.message})`);
            }
          });
          if (pdfResult.stopped) break;
        } else {
          statusEl.innerHTML = `<span class="text-blue-600 animate-pulse">กำลังวิเคราะห์ไฟล์ ${i + 1}/${ocrSelectedFiles.length} (${escapeHtml(fileObj.name)}) ด้วย ${escapeHtml(providerLabel)}...</span>`;
          const imageDataUrl = await prepareImageDataUrl(fileObj, 1000, 0.85);
          const parsedObj = await extractBillData(imageDataUrl, localOpts);
          const added = appendRowToTable(null, parsedObj, ctxBase);
          extractedCount += added.length;
        }
        continue;
      }

      if (isPdf && !providerMeta.supportsPdf) {
        const pdfResult = await processMultiPagePdf(fileObj.file || fileObj, {
          scale: 1.5,
          maxWidth: 1000,
          pageExtractor: async (dataUrl, p) => {
            const pageFileObj = {
              name: `${fileObj.name}-page-${p}.jpg`,
              mimeType: 'image/jpeg',
              base64: dataUrl.split(',')[1],
              dataUrl
            };
            const rawText = await callOpenAiCompatibleProvider(cfg, prompt, pageFileObj);
            return normalizeExtractedBills(rawText);
          },
          onPageRender: (p, totalPages) => {
            statusEl.innerHTML = `<span class="text-blue-600 animate-pulse">กำลังเตรียมภาพหน้า ${p}/${totalPages} (${escapeHtml(fileObj.name)})...</span>`;
          },
          onPageStart: (p, totalPages) => {
            statusEl.innerHTML = `<span class="text-blue-600 animate-pulse">กำลังอ่านหน้า ${p}/${totalPages} (${escapeHtml(fileObj.name)}) ด้วย ${escapeHtml(providerLabel)} — ดึงได้แล้ว ${extractedCount} บิล...</span>`;
          },
          onPageSuccess: (p, totalPages, billsFromPage) => {
            const added = appendRowToTable(p, billsFromPage, ctxBase);
            extractedCount += added.length;
            return added;
          },
          onPageError: (p, totalPages, err) => {
            failedItems.push(`${fileObj.name} หน้า ${p} (${err.message})`);
          }
        });
        if (pdfResult.stopped) break;
        continue;
      }

      statusEl.innerHTML = `<span class="text-blue-600 animate-pulse">กำลังวิเคราะห์ไฟล์ ${i + 1}/${ocrSelectedFiles.length} (${escapeHtml(fileObj.name)}) ด้วย ${escapeHtml(providerLabel)}...</span>`;

      let rawText = '';
      if (cfg.provider === 'gemini') {
        rawText = await callGeminiProvider(cfg, prompt, fileObj);
      } else if (cfg.provider === 'anthropic') {
        rawText = await callAnthropicProvider(cfg, prompt, fileObj);
      } else {
        const preparedUrl = isPdf ? null : await prepareImageDataUrl(fileObj, 1600, 0.85);
        rawText = await callOpenAiCompatibleProvider(
          cfg,
          prompt,
          preparedUrl ? { ...fileObj, dataUrl: preparedUrl } : fileObj
        );
      }

      const added = appendRowToTable(null, normalizeExtractedBills(rawText), ctxBase);
      extractedCount += added.length;
    }

    if (ocrStopRequested) {
      statusEl.innerHTML = `<span class="text-amber-700 font-medium">⏹ หยุดการทำงานแล้ว (เก็บข้อมูลที่สกัดได้แล้ว ${extractedCount} บิลไว้ในตาราง)</span>`;
    } else if (extractedCount === 0 && failedItems.length > 0) {
      throw new Error(`ไม่สามารถสกัดข้อมูลบิลได้ (${failedItems[0]})`);
    } else if (extractedCount === 0) {
      throw new Error('ไม่พบรายการบิลในเอกสารที่อัปโหลด');
    } else if (failedItems.length > 0) {
      statusEl.innerHTML = `<span class="text-amber-700 font-medium">⚠ สกัดสำเร็จ ${extractedCount} บิล (อ่านไม่สำเร็จ ${failedItems.length} หน้า: ดูรายละเอียดใน Console)</span>`;
    } else {
      statusEl.innerHTML = `<span class="text-emerald-600 font-medium">✓ สกัดข้อมูลสำเร็จทั้งหมด ${extractedCount} บิล จาก ${ocrSelectedFiles.length} ไฟล์</span>`;
    }
  } catch (err) {
    console.error(err);
    statusEl.innerHTML = `<span class="text-[#AE232A]">เกิดข้อผิดพลาด (${escapeHtml(providerLabel)}): ${escapeHtml(err.message)}</span>`;
  } finally {
    btn.disabled = ocrSelectedFiles.length === 0;
    if (btnStop) btnStop.classList.add('hidden');
  }
}

function renderOcrStagingTable() {
  const section = document.getElementById('ocrStagingSection');
  const tbody = document.getElementById('ocrStagingTableBody');

  if (!stagedOcrBills.length) {
    section.classList.add('hidden');
    if (tbody) tbody.innerHTML = '';
    updateOcrStagingSummary();
    return;
  }

  section.classList.remove('hidden');
  tbody.innerHTML = stagedOcrBills.map((bill, idx) => buildStagedBillRowHtml(bill, idx)).join('');
  updateOcrStagingSummary();
}

function updateStagedBill(idx, field, value) {
  if (!stagedOcrBills[idx]) return;
  stagedOcrBills[idx][field] = value;
  updateOcrStagingSummary();
}

function updateOcrStagingSummary() {
  document.getElementById('ocrExtractedCount').textContent = stagedOcrBills.length;
  let totalSum = 0;
  const deptCounts = {};

  stagedOcrBills.forEach(b => {
    totalSum += (parseFloat(b.total) || 0);
    const shortDept = (b.dept || 'อื่นๆ').split(' - ')[0];
    deptCounts[shortDept] = (deptCounts[shortDept] || 0) + 1;
  });

  document.getElementById('ocrBatchTotalAmount').textContent =
    '฿' + totalSum.toLocaleString('th-TH', { minimumFractionDigits: 2 });

  const breakdownText = Object.entries(deptCounts)
    .map(([dept, count]) => `${dept} (${count} บิล)`)
    .join(', ');
  document.getElementById('ocrDeptBreakdown').textContent = breakdownText || '-';
}

function addEmptyOcrRow() {
  appendStagedBillRow({
    docNo: `INV-${todayStr.replace(/-/g, '')}-${stagedOcrBills.length + 1}`,
    date: todayStr,
    vendor: '',
    dept: document.getElementById('ocrDefaultDept').value,
    costType: document.getElementById('ocrDefaultCostType').value,
    rootCause: document.getElementById('ocrDefaultRootCause').value,
    desc: '',
    subtotal: 0,
    vat: 0,
    total: 0,
    owner: document.getElementById('ocrDefaultOwner').value.trim() || 'หัวหน้าหน่วยงานที่เกี่ยวข้อง'
  });
}

function removeStagedBill(idx) {
  stagedOcrBills.splice(idx, 1);
  renderOcrStagingTable();
}

function clearOcrStaging() {
  stagedOcrBills = [];
  renderOcrStagingTable();
  document.getElementById('ocrExtractStatus').textContent = 'ล้างรายการที่สกัดแล้ว';
}

function saveAllOcrRecords() {
  if (!stagedOcrBills.length) return;

  const deptSet = new Set();
  // Insert in reverse so order matches top-to-bottom in Hub
  for (let i = stagedOcrBills.length - 1; i >= 0; i--) {
    const b = stagedOcrBills[i];
    deptSet.add((b.dept || '').split(' - ')[0]);
    records.unshift({
      id: generateCaseId(),
      date: b.date || todayStr,
      source: 'AI Bill OCR',
      dept: b.dept,
      costType: b.costType,
      rootCause: b.rootCause,
      desc: `[${b.docNo}] ${b.vendor} - ${b.desc}`,
      amount: parseFloat(b.total) || 0,
      owner: b.owner || 'หัวหน้าหน่วยงานที่เกี่ยวข้อง',
      notified: true
    });
  }

  const savedCount = stagedOcrBills.length;
  saveAndRender();
  triggerOutlookToast(`บันทึกบิลจาก AI OCR จำนวน ${savedCount} รายการ (แยก ${deptSet.size} แผนก) เข้าสู่ Central Hub เรียบร้อยแล้ว`);

  stagedOcrBills = [];
  renderOcrStagingTable();
  document.getElementById('ocrExtractStatus').innerHTML = `<span class="text-emerald-600 font-medium">✓ บันทึกทั้งหมด ${savedCount} บิลลง Hub เรียบร้อย</span>`;
}

// ==================== 2. EXCEL BATCH IMPORT LOGIC ====================
function downloadExcelTemplate() {
  const templateData = [
    {
      'Date (YYYY-MM-DD)': todayStr,
      'Department': 'IPD - ผู้ป่วยใน',
      'Cost_Type': 'COPQ - Internal Failure',
      'Root_Cause': 'Scrap / เวชภัณฑ์ชำรุดหมดอายุ',
      'Description': 'เวชภัณฑ์ปลอดเชื้อหมดอายุในคลังย่อย Ward 4',
      'Amount_THB': 11500,
      'Owner': 'หัวหน้าหอผู้ป่วย Ward 4'
    },
    {
      'Date (YYYY-MM-DD)': todayStr,
      'Department': 'Pharmacy - เภสัชกรรม',
      'Cost_Type': 'COGQ - Prevention',
      'Root_Cause': 'Quality Audit / การตรวจสอบคุณภาพ',
      'Description': 'ค่าสอบเทียบตู้เย็นเก็บวัคซีนประจำเดือน',
      'Amount_THB': 4500,
      'Owner': 'เภสัชกรคลังยา'
    }
  ];
  const ws = XLSX.utils.json_to_sheet(templateData);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'COPQ_Template');
  XLSX.writeFile(wb, 'COPQ_Input_Template.xlsx');
}

function handleExcelUpload(event) {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = function(e) {
    const data = new Uint8Array(e.target.result);
    const workbook = XLSX.read(data, { type: 'array' });
    const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
    const jsonRows = XLSX.utils.sheet_to_json(firstSheet);

    stagedExcelRows = jsonRows.map(row => ({
      date: row['Date (YYYY-MM-DD)'] || row['Date'] || todayStr,
      dept: row['Department'] || 'Quality Center - ศูนย์คุณภาพ',
      costType: row['Cost_Type'] || 'COPQ - Internal Failure',
      rootCause: row['Root_Cause'] || 'Rework / ทำซ้ำ',
      desc: row['Description'] || '-',
      amount: parseFloat(row['Amount_THB'] || row['Amount'] || 0),
      owner: row['Owner'] || 'Quality Center Team'
    }));

    renderExcelStaging();
  };
  reader.readAsArrayBuffer(file);
}

function renderExcelStaging() {
  const area = document.getElementById('excelStagingArea');
  const tbody = document.getElementById('excelStagingBody');
  area.classList.remove('hidden');

  let highRisk = 0;
  tbody.innerHTML = stagedExcelRows.map(r => {
    const isHigh = r.amount > 10000;
    if (isHigh) highRisk++;
    return `
      <tr class="${isHigh ? 'bg-red-50/70' : ''}">
        <td class="px-3 py-2">${r.date}</td>
        <td class="px-3 py-2">${r.dept}</td>
        <td class="px-3 py-2">${r.costType}</td>
        <td class="px-3 py-2">${r.rootCause}</td>
        <td class="px-3 py-2">${r.desc}</td>
        <td class="px-3 py-2 text-right font-semibold ${isHigh ? 'text-[#AE232A]' : ''}">${r.amount.toLocaleString('th-TH', { minimumFractionDigits: 2 })}</td>
        <td class="px-3 py-2">${r.owner}</td>
        <td class="px-3 py-2 text-center">
          ${isHigh
            ? '<span class="px-2 py-0.5 rounded bg-red-100 text-[#AE232A] font-medium">Alert (>10k)</span>'
            : '<span class="px-2 py-0.5 rounded bg-emerald-100 text-emerald-700">พร้อมนำเข้า</span>'}
        </td>
      </tr>
    `;
  }).join('');

  document.getElementById('excelRowCount').textContent = stagedExcelRows.length;
  document.getElementById('excelHighRiskCount').textContent = highRisk;
}

function commitExcelBatch() {
  if (!stagedExcelRows.length) return;
  stagedExcelRows.forEach(r => {
    records.unshift({
      id: generateCaseId(),
      date: r.date,
      source: 'Excel Batch',
      dept: r.dept,
      costType: r.costType,
      rootCause: r.rootCause,
      desc: r.desc,
      amount: r.amount,
      owner: r.owner,
      notified: true
    });
  });
  saveAndRender();
  triggerOutlookToast(`นำเข้าข้อมูล Excel จำนวน ${stagedExcelRows.length} รายการ และส่งแจ้งเตือนผู้รับผิดชอบแล้ว`);
  stagedExcelRows = [];
  document.getElementById('excelStagingArea').classList.add('hidden');
  document.getElementById('excelFileInput').value = '';
}

// ==================== 3. MANUAL CASE ENTRY LOGIC ====================
function calcManualTotal() {
  const mat = parseFloat(document.getElementById('manMaterialCost').value) || 0;
  const hrs = parseFloat(document.getElementById('manReworkHours').value) || 0;
  const rate = parseFloat(document.getElementById('manHourlyRate').value) || 0;
  document.getElementById('manTotalCost').value = +(mat + (hrs * rate)).toFixed(2);
}

function saveManualRecord(e) {
  e.preventDefault();
  const newRec = {
    id: generateCaseId(),
    date: document.getElementById('manDate').value,
    source: 'Manual Entry',
    dept: document.getElementById('manDept').value,
    costType: document.getElementById('manCostType').value,
    rootCause: document.getElementById('manRootCause').value,
    desc: document.getElementById('manDesc').value,
    amount: parseFloat(document.getElementById('manTotalCost').value) || 0,
    owner: document.getElementById('manOwner').value,
    notified: true
  };
  addRecord(newRec);
  document.getElementById('manualForm').reset();
  document.getElementById('manDate').value = todayStr;
  document.getElementById('manHourlyRate').value = 350;
}

// ==================== CENTRAL HUB & EXPORT ====================
function generateCaseId() {
  const num = String(records.length + 1).padStart(3, '0');
  return `COPQ-2026-${num}`;
}

function addRecord(rec) {
  records.unshift(rec);
  saveAndRender();
  triggerOutlookToast(`บันทึก ${rec.id} สำเร็จ! ส่งอีเมลแจ้งเตือนไปยัง "${rec.owner}" เรียบร้อยแล้ว`);
}

function saveAndRender() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  renderHubTable();
}

function renderHubTable() {
  const tbody = document.getElementById('hubTableBody');
  let copqSum = 0;
  let cogqSum = 0;
  let alertCount = 0;

  tbody.innerHTML = records.map(r => {
    const isCopq = String(r.costType || '').startsWith('COPQ');
    const amount = parseFloat(r.amount) || 0;
    if (isCopq) copqSum += amount;
    else cogqSum += amount;
    if (amount > 10000) alertCount++;

    return `
      <tr class="hover:bg-slate-50 transition">
        <td class="px-3 py-2.5 font-semibold text-[#1B3668] whitespace-nowrap">${escapeHtml(r.id)}</td>
        <td class="px-3 py-2.5 whitespace-nowrap">${escapeHtml(r.date)}</td>
        <td class="px-3 py-2.5 whitespace-nowrap">
          <span class="px-2 py-0.5 rounded-full text-[11px] font-medium bg-slate-100 text-slate-700 border border-slate-200">${escapeHtml(r.source)}</span>
        </td>
        <td class="px-3 py-2.5">${escapeHtml(r.dept)}</td>
        <td class="px-3 py-2.5">
          <span class="px-2 py-0.5 rounded text-[11px] font-medium ${isCopq ? 'bg-red-50 text-[#AE232A]' : 'bg-blue-50 text-[#1B3668]'}">
            ${escapeHtml(r.costType)}
          </span>
        </td>
        <td class="px-3 py-2.5 max-w-xs">
          <div class="font-medium text-slate-800 truncate" title="${escapeHtml(r.desc)}">${escapeHtml(r.desc)}</div>
          <div class="text-[11px] text-slate-500">${escapeHtml(r.rootCause)}</div>
        </td>
        <td class="px-3 py-2.5 text-right font-bold ${amount > 10000 ? 'text-[#AE232A]' : 'text-slate-800'}">
          ${amount.toLocaleString('th-TH', { minimumFractionDigits: 2 })}
        </td>
        <td class="px-3 py-2.5">${escapeHtml(r.owner)}</td>
        <td class="px-3 py-2.5 text-center whitespace-nowrap">
          <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
            ✓ Outlook Sent
          </span>
        </td>
      </tr>
    `;
  }).join('');

  document.getElementById('kpiTotalCases').textContent = records.length;
  document.getElementById('kpiCopqAmount').textContent = '฿' + copqSum.toLocaleString('th-TH', { minimumFractionDigits: 2 });
  document.getElementById('kpiCogqAmount').textContent = '฿' + cogqSum.toLocaleString('th-TH', { minimumFractionDigits: 2 });
  document.getElementById('kpiAlertCases').textContent = alertCount;
}

function triggerOutlookToast(msg) {
  const toast = document.getElementById('outlookToast');
  document.getElementById('outlookToastMsg').textContent = msg;
  toast.classList.remove('hidden');
  setTimeout(() => toast.classList.add('hidden'), 5000);
}

function exportToExcel() {
  const ws = XLSX.utils.json_to_sheet(records);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'COPQ_Data_Hub');
  XLSX.writeFile(wb, `COPQ_Status_Hub_${todayStr}.xlsx`);
}

function exportToCSV() {
  const headers = ['Case_ID', 'Date', 'Input_Source', 'Department', 'Cost_Type', 'Root_Cause', 'Description', 'Amount_THB', 'Owner', 'Outlook_Notified'];
  const csvRows = [headers.join(',')];
  records.forEach(r => {
    const row = [
      r.id,
      r.date,
      `"${r.source}"`,
      `"${r.dept}"`,
      `"${r.costType}"`,
      `"${r.rootCause}"`,
      `"${r.desc.replace(/"/g, '""')}"`,
      r.amount,
      `"${r.owner}"`,
      r.notified
    ];
    csvRows.push(row.join(','));
  });
  const blob = new Blob(['\uFEFF' + csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `COPQ_Status_PowerBI_${todayStr}.csv`;
  link.click();
}

function clearAllRecords() {
  if (confirm('ต้องการล้างข้อมูลในตารางทั้งหมดใช่หรือไม่?')) {
    records = [];
    saveAndRender();
  }
}
