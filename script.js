/* ═══════════════════════════════════════════════════════════════
   THE FIT STORE · INVOICE GENERATOR
   script.js
═══════════════════════════════════════════════════════════════ */
 
/* ─── State ─── */
let items = [];
let itemIdCounter = 0;
 
 
/* ─── Init ─── */
document.addEventListener('DOMContentLoaded', () => {
  setCurrentDate();
  setDefaultInvoiceNumber();
  addItem();           // start with one empty item
  wireFormInputs();
  updatePreview();
});
 
 
/* ─── Date helpers ─── */
function setCurrentDate() {
  const now  = new Date();
  const opts = { day: 'numeric', month: 'long', year: 'numeric' };
  document.getElementById('prev-date').textContent =
    now.toLocaleDateString('en-GB', opts);
}
 
function setDefaultInvoiceNumber() {
  const stored = sessionStorage.getItem('tfs_inv_no');
  if (stored) {
    document.getElementById('invoiceNumber').value = stored;
    return;
  }
  const rand = 'TFS-' + String(Math.floor(Math.random() * 9000) + 1000);
  document.getElementById('invoiceNumber').value = rand;
}
 
 
/* ─── Wire form inputs to live preview ─── */
function wireFormInputs() {
  ['customerName', 'customerPhone', 'invoiceNumber', 'deliveryFee', 'paymentMethod']
    .forEach(id => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('input',  updatePreview);
      el.addEventListener('change', updatePreview);
    });
}
 
 
/* ─── Add Item ─── */
function addItem() {
  const id = ++itemIdCounter;
  items.push({ id, name: '', price: 0, qty: 1 });
 
  const container = document.getElementById('itemsContainer');
  const card = document.createElement('div');
  card.className = 'item-card';
  card.id = `item-card-${id}`;
 
  card.innerHTML = `
    <div class="item-card__header">
      <span class="item-card__num">Item ${id}</span>
      <button class="item-card__remove" onclick="removeItem(${id})">✕ Remove</button>
    </div>
    <div class="field-group">
      <label>Item Name</label>
      <input
        type="text"
        placeholder="e.g. Whey Protein 2kg"
        id="item-name-${id}"
        oninput="syncItem(${id})"
      />
    </div>
    <div class="item-card__row">
      <div class="field-group">
        <label>Unit Price (₦)</label>
        <input
          type="number"
          placeholder="0"
          min="0"
          id="item-price-${id}"
          oninput="syncItem(${id})"
        />
      </div>
      <div class="field-group">
        <label>Quantity</label>
        <input
          type="number"
          placeholder="1"
          min="1"
          value="1"
          id="item-qty-${id}"
          oninput="syncItem(${id})"
        />
      </div>
    </div>
  `;
 
  container.appendChild(card);
  // Focus name field
  setTimeout(() => document.getElementById(`item-name-${id}`)?.focus(), 50);
  updatePreview();
}
 
 
/* ─── Sync single item from DOM ─── */
function syncItem(id) {
  const item = items.find(i => i.id === id);
  if (!item) return;
 
  item.name  = document.getElementById(`item-name-${id}`)?.value.trim() || '';
  item.price = parseFloat(document.getElementById(`item-price-${id}`)?.value) || 0;
  item.qty   = parseInt(document.getElementById(`item-qty-${id}`)?.value)   || 1;
 
  updatePreview();
}
 
 
/* ─── Remove Item ─── */
function removeItem(id) {
  items = items.filter(i => i.id !== id);
  const card = document.getElementById(`item-card-${id}`);
  if (card) {
    card.style.transition = 'all 0.2s ease';
    card.style.opacity    = '0';
    card.style.transform  = 'translateX(-10px)';
    setTimeout(() => card.remove(), 200);
  }
  updatePreview();
}
 
 
/* ─── Format currency ─── */
function fmt(amount) {
  return '₦' + Number(amount).toLocaleString('en-NG', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  });
}
 
 
/* ─── Update Preview ─── */
function updatePreview() {
  // ── Customer info ──
  const name  = document.getElementById('customerName')?.value.trim()  || 'Customer Name';
  const phone = document.getElementById('customerPhone')?.value.trim() || '—';
  const invNo = document.getElementById('invoiceNumber')?.value.trim() || 'TFS-0001';
  const payment = document.getElementById('paymentMethod')?.value || 'Bank Transfer';
 
  document.getElementById('prev-customerName').textContent = name;
  document.getElementById('prev-customerPhone').textContent = phone;
  document.getElementById('prev-invoiceNo').textContent    = invNo;
  document.getElementById('prev-payment').textContent      = payment;
  document.getElementById('prev-paymentBox').textContent   = payment;
 
  // Save invoice number to session
  sessionStorage.setItem('tfs_inv_no', invNo);
 
  // ── Build table rows ──
  const tbody = document.getElementById('prev-tableBody');
  tbody.innerHTML = '';
 
  const validItems = items.filter(i => i.name || i.price || i.qty > 0);
 
  if (validItems.length === 0) {
    const tr = document.createElement('tr');
    tr.className = 'empty-row';
    tr.innerHTML = `<td colspan="5">Add items using the form on the left</td>`;
    tbody.appendChild(tr);
  } else {
    validItems.forEach((item, index) => {
      const amount = item.price * item.qty;
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${index + 1}</td>
        <td class="td-desc">${escapeHtml(item.name || '—')}</td>
        <td class="td-qty">${item.qty}</td>
        <td class="td-price">${fmt(item.price)}</td>
        <td class="td-amount">${fmt(amount)}</td>
      `;
      tbody.appendChild(tr);
    });
  }
 
  // ── Totals ──
  const subtotal = validItems.reduce((sum, i) => sum + (i.price * i.qty), 0);
  const delivery = parseFloat(document.getElementById('deliveryFee')?.value) || 0;
  const total    = subtotal + delivery;
 
  document.getElementById('prev-subtotal').textContent = fmt(subtotal);
  document.getElementById('prev-delivery').textContent  = fmt(delivery);
  document.getElementById('prev-total').textContent     = fmt(total);
}
 
 
/* ─── Print / Download ─── */
function printInvoice() {
  window.print();
}
 
 
/* ─── Utility ─── */
function escapeHtml(str) {
  return String(str)
    .replace(/&/g,  '&amp;')
    .replace(/</g,  '&lt;')
    .replace(/>/g,  '&gt;')
    .replace(/"/g,  '&quot;')
    .replace(/'/g,  '&#039;');
}