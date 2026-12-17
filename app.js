const STORAGE_KEY = 'invoice_hub_items_v1';

// ข้อมูลเริ่มต้นตัวอย่าง (หากยังไม่มีใน localStorage)
const defaultHubItems = [
  {
    id: 'doc-101',
    date: '2026-12-16',
    ememo: 'EM-2026-0891',
    hn: 'HN-650124',
    netTotal: 2450.00,
    selected: false,
    notified: false,
    items: [
      { name: 'ค่าตรวจวิเคราะห์ทางห้องปฏิบัติการ', qty: 1, price: 1850.00 },
      { name: 'ค่าบริการทางการแพทย์', qty: 1, price: 600.00 }
    ]
  },
  {
    id: 'doc-102',
    date: '2026-12-17',
    ememo: 'EM-2026-0895',
    hn: 'HN-650988',
    netTotal: 1200.00,
    selected: true,
    notified: true,
    items: [
      { name: 'เวชภัณฑ์และอุปกรณ์ทางการแพทย์', qty: 2, price: 600.00 }
    ]
  }
];

let hubItems = loadHubData();

function loadHubData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (err) {
    console.error('Failed to load hub data:', err);
  }
  return [...defaultHubItems];
}

function saveHubData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(hubItems));
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderHub() {
  const tbody = document.getElementById('hub-tbody');
  const sortOrder = document.getElementById('sort-order')?.value || 'desc';

  const sorted = [...hubItems].sort((a, b) => {
    const da = a.date || '';
    const db = b.date || '';
    return sortOrder === 'asc' ? da.localeCompare(db) : db.localeCompare(da);
  });

  if (sorted.length === 0) {
    tbody.innerHTML = '<tr><td colspan="7" class="muted" style="text-align:center; padding: 24px;">ยังไม่มีข้อมูลเอกสารใน Hub</td></tr>';
    return;
  }

  tbody.innerHTML = sorted.map(item => {
    const lineHtml = Array.isArray(item.items) && item.items.length > 0
      ? `<ul class="item-list">${item.items.map(li =>
          `<li>${escapeHtml(li.name)} (${li.qty} x ${Number(li.price).toLocaleString('th-TH', { minimumFractionDigits: 2 })})</li>`
        ).join('')}</ul>`
      : '<span class="muted">- ไม่มีรายการย่อย -</span>';

    return `
      <tr>
        <td>
          <input type="checkbox" ${item.selected ? 'checked' : ''} onchange="toggleItemSelect('${escapeHtml(item.id)}', this.checked)" />
        </td>
        <td>${escapeHtml(item.date)}</td>
        <td><span class="badge">${escapeHtml(item.ememo)}</span></td>
        <td>${escapeHtml(item.hn || '-')}</td>
        <td>${lineHtml}</td>
        <td class="text-right"><strong>${Number(item.netTotal || 0).toLocaleString('th-TH', { minimumFractionDigits: 2 })}</strong></td>
        <td>
          <button type="button" class="btn" onclick="openEditHubModal('${escapeHtml(item.id)}')">แก้ไข</button>
          <button type="button" class="btn btn-danger" onclick="deleteHubItem('${escapeHtml(item.id)}')">ลบ</button>
        </td>
      </tr>
    `;
  }).join('');
}

function toggleItemSelect(itemId, checked) {
  const item = hubItems.find(x => String(x.id) === String(itemId));
  if (!item) return;
  item.selected = checked;
  saveHubData();
}

function toggleSelectAll(checked) {
  hubItems.forEach(item => { item.selected = checked; });
  saveHubData();
  renderHub();
}

function deleteHubItem(itemId) {
  if (!confirm('ต้องการลบรายการนี้ออกจาก Hub ใช่หรือไม่?')) return;
  hubItems = hubItems.filter(x => String(x.id) !== String(itemId));
  saveHubData();
  renderHub();
}

// ==========================================
// ฟังก์ชันแก้ไขข้อมูลใน Hub (Edit Modal)
// ==========================================

function openEditHubModal(itemId) {
  const item = hubItems.find(x => String(x.id) === String(itemId));
  if (!item) return;

  document.getElementById('edit-hub-id').value = item.id;
  document.getElementById('edit-hub-ememo').value = item.ememo || '';
  document.getElementById('edit-hub-hn').value = item.hn || '';
  document.getElementById('edit-hub-date').value = item.date || '';
  document.getElementById('edit-hub-total').value = Number(item.netTotal || 0).toFixed(2);

  const container = document.getElementById('edit-hub-items-container');
  container.innerHTML = '';
  const items = Array.isArray(item.items) ? item.items : [];
  items.forEach(line => addEditLineItemRow(line));

  document.getElementById('edit-hub-modal').classList.add('open');
}

function closeEditHubModal() {
  document.getElementById('edit-hub-modal').classList.remove('open');
}

function addEditLineItemRow(line = { name: '', qty: 1, price: 0 }) {
  const container = document.getElementById('edit-hub-items-container');
  const row = document.createElement('div');
  row.className = 'line-item-row';

  row.innerHTML = `
    <input type="text" class="item-name" placeholder="ชื่อรายการสินค้า/บริการ" value="${escapeHtml(line.name || '')}" />
    <input type="number" step="1" min="0" class="item-qty" placeholder="จำนวน" value="${line.qty ?? 1}" oninput="recalcEditTotal()" />
    <input type="number" step="0.01" class="item-price" placeholder="ราคาต่อหน่วย" value="${line.price ?? 0}" oninput="recalcEditTotal()" />
    <button type="button" class="btn btn-danger" style="padding: 6px;" onclick="this.parentElement.remove(); recalcEditTotal();">✕</button>
  `;
  container.appendChild(row);
}

function recalcEditTotal() {
  const rows = document.querySelectorAll('#edit-hub-items-container .line-item-row');
  if (rows.length === 0) return;

  let sum = 0;
  rows.forEach(row => {
    const qty = parseFloat(row.querySelector('.item-qty').value) || 0;
    const price = parseFloat(row.querySelector('.item-price').value) || 0;
    sum += qty * price;
  });
  document.getElementById('edit-hub-total').value = sum.toFixed(2);
}

function saveHubEdit(event) {
  event.preventDefault();
  const itemId = document.getElementById('edit-hub-id').value;
  const index = hubItems.findIndex(x => String(x.id) === String(itemId));
  if (index === -1) return;

  const rows = document.querySelectorAll('#edit-hub-items-container .line-item-row');
  const updatedItems = Array.from(rows)
    .map(row => ({
      name: row.querySelector('.item-name').value.trim(),
      qty: parseFloat(row.querySelector('.item-qty').value) || 0,
      price: parseFloat(row.querySelector('.item-price').value) || 0
    }))
    .filter(line => line.name !== '');

  hubItems[index] = {
    ...hubItems[index],
    ememo: document.getElementById('edit-hub-ememo').value.trim(),
    hn: document.getElementById('edit-hub-hn').value.trim(),
    date: document.getElementById('edit-hub-date').value,
    netTotal: parseFloat(document.getElementById('edit-hub-total').value) || 0,
    items: updatedItems
  };

  saveHubData();
  renderHub();
  closeEditHubModal();
}

function exportSelected() {
  const selected = hubItems.filter(x => x.selected);
  if (selected.length === 0) {
    alert('กรุณาเลือกรายการที่ต้องการ Export อย่างน้อย 1 รายการ');
    return;
  }
  const blob = new Blob([JSON.stringify(selected, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `hub-export-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

document.addEventListener('DOMContentLoaded', renderHub);
