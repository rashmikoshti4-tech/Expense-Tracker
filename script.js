/* ========================================
   FinVerse — AI-Powered Personal Finance Tracker
   Vanilla JavaScript — ES6 Modular Architecture
   ======================================== */

// ==========================================
// PART 1: CORE — Data, State, Theme, Navigation
// ==========================================

'use strict';

/* ---------- GLOBAL STATE ---------- */
const APP = {
  currency: '₹',
  theme: 'dark',
  accentColor: 'blue',
  sidebarCollapsed: false,
  currentSection: 'dashboard',
  calendarMonth: new Date().getMonth(),
  calendarYear: new Date().getFullYear(),
  charts: {},
  profile: { name: '', email: '', phone: '', currency: '₹', avatar: '' },
  data: {
    incomes: [],
    expenses: [],
    wallets: [],
    budgets: [],
    goals: []
  }
};

/* ---------- CATEGORY CONFIG ---------- */
const CATEGORIES = {
  Food: '🍔', Shopping: '🛍️', Travel: '✈️', Fuel: '⛽', Bills: '📄',
  Medical: '🏥', Education: '📚', Entertainment: '🎮', Investment: '📈',
  Subscription: '📱', Business: '💼', Others: '📦'
};
const INCOME_SOURCES = ['Salary', 'Business', 'Freelancing', 'Bonus', 'Cashback', 'Investment', 'Gift'];
const PAYMENT_METHODS = ['Cash', 'Card', 'UPI', 'Net Banking', 'Wallet'];
const WALLET_TYPES = { Cash: '💵', 'Bank Account': '🏦', Savings: '💰', 'Credit Card': '💳', UPI: '📱' };
const ACCENT_COLORS = {
  blue: { main: '#00C2FF', glow: 'rgba(0,194,255,0.3)' },
  purple: { main: '#7C3AED', glow: 'rgba(124,58,237,0.3)' },
  green: { main: '#14F195', glow: 'rgba(20,241,149,0.3)' },
  gold: { main: '#FFD166', glow: 'rgba(255,209,102,0.3)' },
  red: { main: '#FF6B6B', glow: 'rgba(255,107,107,0.3)' }
};

/* ---------- LOCAL STORAGE ---------- */
const Storage = {
  save(key, val) { try { localStorage.setItem('fv_' + key, JSON.stringify(val)); } catch(e) { console.warn('Storage full'); } },
  load(key) { try { const d = localStorage.getItem('fv_' + key); return d ? JSON.parse(d) : null; } catch(e) { return null; } },
  remove(key) { localStorage.removeItem('fv_' + key); }
};

/* ---------- INITIALIZATION ---------- */
function initApp() {
  loadData();
  initTheme();
  initSidebar();
  initNavigation();
  initRipple();
  initKeyboardShortcuts();
  initGlobalSearch();
  initCurrencySelector();
  loadProfile();
  refreshAll();
  hideLoader();
}

function loadData() {
  const saved = Storage.load('data');
  if (saved) APP.data = { ...APP.data, ...saved };
  const profile = Storage.load('profile');
  if (profile) APP.profile = { ...APP.profile, ...profile };
  const theme = Storage.load('theme');
  if (theme) APP.theme = theme;
  const accent = Storage.load('accentColor');
  if (accent) APP.accentColor = accent;
  const currency = Storage.load('currency');
  if (currency) { APP.currency = currency; APP.profile.currency = currency; }
}

function saveData() { Storage.save('data', APP.data); }
function saveProfileData() { Storage.save('profile', APP.profile); }

function hideLoader() {
  setTimeout(() => {
    document.getElementById('loading-screen').classList.add('hidden');
  }, 2200);
}

/* ---------- THEME ---------- */
function initTheme() {
  // Auto-detect system theme preference
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  if (!Storage.load('theme')) APP.theme = prefersDark ? 'dark' : 'light';
  applyTheme();
  applyAccentColor();
}

function applyTheme() {
  document.documentElement.setAttribute('data-theme', APP.theme);
  const icon = document.querySelector('.theme-toggle-btn i');
  if (icon) icon.className = APP.theme === 'dark' ? 'fas fa-moon' : 'fas fa-sun';
  const checkbox = document.getElementById('settingDarkMode');
  if (checkbox) checkbox.checked = APP.theme === 'dark';
}

function toggleTheme() {
  APP.theme = APP.theme === 'dark' ? 'light' : 'dark';
  Storage.save('theme', APP.theme);
  applyTheme();
}

function toggleThemeFromSettings() {
  APP.theme = APP.theme === 'dark' ? 'light' : 'dark';
  Storage.save('theme', APP.theme);
  applyTheme();
}

function setAccentColor(color, el) {
  APP.accentColor = color;
  Storage.save('accentColor', color);
  applyAccentColor();
  document.querySelectorAll('.theme-dot').forEach(d => d.classList.remove('active'));
  if (el) el.classList.add('active');
}

function applyAccentColor() {
  const c = ACCENT_COLORS[APP.accentColor] || ACCENT_COLORS.blue;
  document.documentElement.style.setProperty('--accent', c.main);
  document.documentElement.style.setProperty('--accent-glow', c.glow);
}

/* ---------- SIDEBAR ---------- */
function initSidebar() {
  const toggle = document.getElementById('sidebarToggle');
  toggle.addEventListener('click', () => {
    APP.sidebarCollapsed = !APP.sidebarCollapsed;
    document.body.classList.toggle('sidebar-collapsed', APP.sidebarCollapsed);
    // On mobile, toggle open
    if (window.innerWidth <= 768) {
      document.getElementById('sidebar').classList.toggle('mobile-open');
    }
  });
  // Close sidebar on outside click (mobile)
  document.addEventListener('click', (e) => {
    if (window.innerWidth <= 768) {
      const sidebar = document.getElementById('sidebar');
      const toggle = document.getElementById('sidebarToggle');
      if (!sidebar.contains(e.target) && !toggle.contains(e.target)) {
        sidebar.classList.remove('mobile-open');
      }
    }
  });
}

/* ---------- NAVIGATION ---------- */
function initNavigation() {
  document.querySelectorAll('.nav-item').forEach(item => {
    item.addEventListener('click', (e) => {
      e.preventDefault();
      const section = item.dataset.section;
      switchSection(section);
      // Close mobile sidebar
      if (window.innerWidth <= 768) {
        document.getElementById('sidebar').classList.remove('mobile-open');
      }
    });
  });
}

function switchSection(section) {
  APP.currentSection = section;
  // Update nav items
  document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
  const activeNav = document.querySelector(`.nav-item[data-section="${section}"]`);
  if (activeNav) activeNav.classList.add('active');
  // Show section
  document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
  const sec = document.getElementById('sec-' + section);
  if (sec) sec.classList.add('active');
  // Refresh section data
  if (section === 'analytics') setTimeout(renderCharts, 100);
  if (section === 'calendar') renderCalendar();
  if (section === 'dashboard') refreshDashboard();
  if (section === 'budget') renderBudgets();
  if (section === 'goals') renderGoals();
  if (section === 'wallet') renderWallets();
  if (section === 'income') renderIncome();
  if (section === 'expenses') renderExpenses();
}

/* ---------- RIPPLE EFFECT ---------- */
function initRipple() {
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('.ripple');
    if (!btn) return;
    const rect = btn.getBoundingClientRect();
    const ripple = document.createElement('span');
    ripple.className = 'ripple-effect';
    const size = Math.max(rect.width, rect.height);
    ripple.style.width = ripple.style.height = size + 'px';
    ripple.style.left = (e.clientX - rect.left - size / 2) + 'px';
    ripple.style.top = (e.clientY - rect.top - size / 2) + 'px';
    btn.appendChild(ripple);
    setTimeout(() => ripple.remove(), 600);
  });
}

/* ---------- KEYBOARD SHORTCUTS ---------- */
function initKeyboardShortcuts() {
  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey && e.key === 'n') { e.preventDefault(); openModal('expense'); }
    if (e.ctrlKey && e.key === 'd') { e.preventDefault(); switchSection('dashboard'); }
    if (e.ctrlKey && e.key === 'e') { e.preventDefault(); switchSection('expenses'); }
    if (e.ctrlKey && e.key === 'i') { e.preventDefault(); switchSection('income'); }
    if (e.ctrlKey && e.key === 'k') { e.preventDefault(); document.getElementById('globalSearch').focus(); }
    if (e.key === 'Escape') closeModal();
  });
}

/* ---------- GLOBAL SEARCH ---------- */
function initGlobalSearch() {
  const input = document.getElementById('globalSearch');
  const results = document.getElementById('searchResults');
  input.addEventListener('input', () => {
    const q = input.value.toLowerCase().trim();
    if (q.length < 2) { results.classList.remove('active'); return; }
    const all = [
      ...APP.data.expenses.map(e => ({ ...e, type: 'expense' })),
      ...APP.data.incomes.map(i => ({ ...i, type: 'income' }))
    ].filter(item => {
      const searchStr = `${item.category || item.source || ''} ${item.note || ''} ${item.amount}`.toLowerCase();
      return searchStr.includes(q);
    }).slice(0, 8);
    if (all.length === 0) {
      results.innerHTML = '<div class="search-result-item"><span>No results found</span></div>';
    } else {
      results.innerHTML = all.map(item => `
        <div class="search-result-item" onclick="switchSection('${item.type === 'income' ? 'income' : 'expenses'}'); document.getElementById('searchResults').classList.remove('active');">
          <i class="fas fa-${item.type === 'income' ? 'arrow-trend-up' : 'arrow-trend-down'}" style="color:${item.type === 'income' ? 'var(--emerald-mint)' : 'var(--danger)'}"></i>
          <span>${item.category || item.source} — ${item.note || 'No note'}</span>
          <span style="margin-left:auto;font-weight:600;color:${item.type === 'income' ? 'var(--emerald-mint)' : 'var(--danger)'}">${APP.currency}${item.amount}</span>
        </div>
      `).join('');
    }
    results.classList.add('active');
  });
  document.addEventListener('click', (e) => {
    if (!e.target.closest('#navSearch')) results.classList.remove('active');
  });
}

/* ---------- CURRENCY SELECTOR ---------- */
function initCurrencySelector() {
  const sel = document.getElementById('currencySelect');
  sel.value = APP.currency;
  sel.addEventListener('change', () => {
    APP.currency = sel.value;
    APP.profile.currency = sel.value;
    Storage.save('currency', APP.currency);
    saveProfileData();
    refreshAll();
    showToast('Currency updated to ' + APP.currency, 'success');
  });
}

/* ---------- UTILITY FUNCTIONS ---------- */
function formatMoney(amount) {
  return APP.currency + Number(amount).toLocaleString('en-IN', { maximumFractionDigits: 2 });
}

function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
}

function today() {
  return new Date().toISOString().split('T')[0];
}

function getMonthStr(date) {
  return new Date(date).toLocaleString('default', { month: 'long', year: 'numeric' });
}

function isCurrentMonth(dateStr) {
  const d = new Date(dateStr);
  const now = new Date();
  return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
}

function showToast(message, type = 'info') {
  const container = document.getElementById('toastContainer');
  const icons = { success: 'fa-check-circle', error: 'fa-exclamation-circle', warning: 'fa-exclamation-triangle', info: 'fa-info-circle' };
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<i class="fas ${icons[type]}"></i><span>${message}</span>`;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 3000);
}

function refreshAll() {
  refreshDashboard();
  renderIncome();
  renderExpenses();
  renderWallets();
  renderBudgets();
  renderGoals();
  renderCalendar();
  generateAIInsights();
}

/* ---------- MODAL SYSTEM ---------- */
function openModal(type, editId = null) {
  const overlay = document.getElementById('modalOverlay');
  const title = document.getElementById('modalTitle');
  const body = document.getElementById('modalBody');
  let html = '';

  if (type === 'expense') {
    const item = editId ? APP.data.expenses.find(e => e.id === editId) : null;
    title.textContent = item ? 'Edit Expense' : 'Add Expense';
    html = `
      <div class="form-group"><label>Category</label>
        <select class="form-input" id="mExpCat">${Object.keys(CATEGORIES).map(c => `<option value="${c}" ${item && item.category === c ? 'selected' : ''}>${CATEGORIES[c]} ${c}</option>`).join('')}</select>
      </div>
      <div class="form-group"><label>Amount</label><input type="number" class="form-input" id="mExpAmt" placeholder="0.00" value="${item ? item.amount : ''}"></div>
      <div class="form-group"><label>Date</label><input type="date" class="form-input" id="mExpDate" value="${item ? item.date : today()}"></div>
      <div class="form-group"><label>Note</label><input type="text" class="form-input" id="mExpNote" placeholder="What was this for?" value="${item ? item.note : ''}"></div>
      <div class="form-group"><label>Payment Method</label>
        <select class="form-input" id="mExpPay">${PAYMENT_METHODS.map(p => `<option value="${p}" ${item && item.payment === p ? 'selected' : ''}>${p}</option>`).join('')}</select>
      </div>
      <div class="form-group"><label>Wallet</label>
        <select class="form-input" id="mExpWallet">${APP.data.wallets.map(w => `<option value="${w.id}" ${item && item.walletId === w.id ? 'selected' : ''}>${w.name}</option>`).join('')}</select>
      </div>
      <button class="btn-primary ripple" onclick="saveExpense('${editId || ''}')" style="width:100%;justify-content:center;margin-top:8px;">
        <i class="fas fa-save"></i> ${item ? 'Update' : 'Add'} Expense
      </button>`;
  }

  else if (type === 'income') {
    const item = editId ? APP.data.incomes.find(e => e.id === editId) : null;
    title.textContent = item ? 'Edit Income' : 'Add Income';
    html = `
      <div class="form-group"><label>Source</label>
        <select class="form-input" id="mIncSrc">${INCOME_SOURCES.map(s => `<option value="${s}" ${item && item.source === s ? 'selected' : ''}>${s}</option>`).join('')}</select>
      </div>
      <div class="form-group"><label>Amount</label><input type="number" class="form-input" id="mIncAmt" placeholder="0.00" value="${item ? item.amount : ''}"></div>
      <div class="form-group"><label>Date</label><input type="date" class="form-input" id="mIncDate" value="${item ? item.date : today()}"></div>
      <div class="form-group"><label>Note</label><input type="text" class="form-input" id="mIncNote" placeholder="Income note..." value="${item ? item.note : ''}"></div>
      <div class="form-group"><label>Wallet</label>
        <select class="form-input" id="mIncWallet">${APP.data.wallets.map(w => `<option value="${w.id}" ${item && item.walletId === w.id ? 'selected' : ''}>${w.name}</option>`).join('')}</select>
      </div>
      <button class="btn-primary ripple" onclick="saveIncome('${editId || ''}')" style="width:100%;justify-content:center;margin-top:8px;">
        <i class="fas fa-save"></i> ${item ? 'Update' : 'Add'} Income
      </button>`;
  }

  else if (type === 'wallet') {
    title.textContent = 'Create New Wallet';
    html = `
      <div class="form-group"><label>Wallet Name</label><input type="text" class="form-input" id="mWalName" placeholder="My Wallet"></div>
      <div class="form-group"><label>Type</label>
        <select class="form-input" id="mWalType">${Object.keys(WALLET_TYPES).map(t => `<option value="${t}">${WALLET_TYPES[t]} ${t}</option>`).join('')}</select>
      </div>
      <div class="form-group"><label>Initial Balance</label><input type="number" class="form-input" id="mWalBal" placeholder="0.00" value="0"></div>
      <button class="btn-primary ripple" onclick="saveWallet()" style="width:100%;justify-content:center;margin-top:8px;">
        <i class="fas fa-save"></i> Create Wallet
      </button>`;
  }

  else if (type === 'budget') {
    title.textContent = 'Set Budget';
    html = `
      <div class="form-group"><label>Category</label>
        <select class="form-input" id="mBudCat">${Object.keys(CATEGORIES).map(c => `<option value="${c}">${CATEGORIES[c]} ${c}</option>`).join('')}</select>
      </div>
      <div class="form-group"><label>Monthly Budget Amount</label><input type="number" class="form-input" id="mBudAmt" placeholder="0.00"></div>
      <button class="btn-primary ripple" onclick="saveBudget()" style="width:100%;justify-content:center;margin-top:8px;">
        <i class="fas fa-save"></i> Set Budget
      </button>`;
  }

  else if (type === 'goal') {
    title.textContent = 'Create Financial Goal';
    html = `
      <div class="form-group"><label>Goal Name</label><input type="text" class="form-input" id="mGoalName" placeholder="e.g. Buy Laptop"></div>
      <div class="form-group"><label>Target Amount</label><input type="number" class="form-input" id="mGoalTarget" placeholder="0.00"></div>
      <div class="form-group"><label>Current Saved Amount</label><input type="number" class="form-input" id="mGoalSaved" placeholder="0.00" value="0"></div>
      <div class="form-group"><label>Icon (emoji)</label><input type="text" class="form-input" id="mGoalIcon" placeholder="🎯" value="🎯"></div>
      <button class="btn-primary ripple" onclick="saveGoal()" style="width:100%;justify-content:center;margin-top:8px;">
        <i class="fas fa-save"></i> Create Goal
      </button>`;
  }

  else if (type === 'addFunds') {
    title.textContent = 'Add Funds to Goal';
    const goal = APP.data.goals.find(g => g.id === editId);
    html = `
      <p style="margin-bottom:16px;color:var(--text-secondary)">Goal: <strong>${goal ? goal.name : ''}</strong></p>
      <div class="form-group"><label>Amount to Add</label><input type="number" class="form-input" id="mGoalAddAmt" placeholder="0.00"></div>
      <button class="btn-primary ripple" onclick="addFundsToGoal('${editId}')" style="width:100%;justify-content:center;margin-top:8px;">
        <i class="fas fa-plus"></i> Add Funds
      </button>`;
  }

  body.innerHTML = html;
  overlay.classList.add('active');
}

function closeModal(e) {
  if (e && e.target !== e.currentTarget) return;
  document.getElementById('modalOverlay').classList.remove('active');
}

// ==========================================
// PART 2: INCOME, EXPENSES, WALLETS
// ==========================================

/* ---------- INCOME ---------- */
function saveIncome(editId) {
  const source = document.getElementById('mIncSrc').value;
  const amount = parseFloat(document.getElementById('mIncAmt').value);
  const date = document.getElementById('mIncDate').value;
  const note = document.getElementById('mIncNote').value;
  const walletId = document.getElementById('mIncWallet').value;
  if (!amount || amount <= 0) return showToast('Please enter a valid amount', 'error');
  if (editId) {
    const idx = APP.data.incomes.findIndex(i => i.id === editId);
    if (idx > -1) {
      // Revert old wallet balance
      const old = APP.data.incomes[idx];
      const w = APP.data.wallets.find(w => w.id === old.walletId);
      if (w) w.balance -= old.amount;
      // Update
      APP.data.incomes[idx] = { ...APP.data.incomes[idx], source, amount, date, note, walletId };
      // Apply new wallet balance
      const nw = APP.data.wallets.find(w => w.id === walletId);
      if (nw) nw.balance += amount;
    }
  } else {
    APP.data.incomes.push({ id: generateId(), source, amount, date, note, walletId });
    const w = APP.data.wallets.find(w => w.id === walletId);
    if (w) w.balance += amount;
  }
  saveData();
  closeModal();
  refreshAll();
  showToast(editId ? 'Income updated!' : 'Income added!', 'success');
}

function deleteIncome(id) {
  if (!confirm('Delete this income record?')) return;
  const item = APP.data.incomes.find(i => i.id === id);
  if (item) {
    const w = APP.data.wallets.find(w => w.id === item.walletId);
    if (w) w.balance -= item.amount;
  }
  APP.data.incomes = APP.data.incomes.filter(i => i.id !== id);
  saveData();
  refreshAll();
  showToast('Income deleted', 'warning');
}

function renderIncome() {
  const search = (document.getElementById('incomeSearch')?.value || '').toLowerCase();
  const sourceFilter = document.getElementById('incomeSourceFilter')?.value || '';
  const monthFilter = document.getElementById('incomeMonthFilter')?.value || '';
  let items = [...APP.data.incomes];
  if (search) items = items.filter(i => `${i.source} ${i.note}`.toLowerCase().includes(search));
  if (sourceFilter) items = items.filter(i => i.source === sourceFilter);
  if (monthFilter) items = items.filter(i => i.date.startsWith(monthFilter));
  items.sort((a, b) => new Date(b.date) - new Date(a.date));

  const tbody = document.getElementById('incomeTableBody');
  if (!tbody) return;
  if (items.length === 0) {
    tbody.innerHTML = '<tr><td colspan="7" class="empty-cell"><i class="fas fa-inbox"></i><p>No income records</p></td></tr>';
  } else {
    tbody.innerHTML = items.map(item => `
      <tr>
        <td><span style="font-size:20px">${INCOME_SOURCES.includes(item.source) ? '💰' : '💵'}</span></td>
        <td>${item.source}</td>
        <td>${item.note || '-'}</td>
        <td style="color:var(--emerald-mint);font-weight:600">${formatMoney(item.amount)}</td>
        <td>${new Date(item.date).toLocaleDateString()}</td>
        <td>${APP.data.wallets.find(w => w.id === item.walletId)?.name || '-'}</td>
        <td><div class="action-btns">
          <button class="btn-icon edit" onclick="openModal('income','${item.id}')" title="Edit"><i class="fas fa-edit"></i></button>
          <button class="btn-icon delete" onclick="deleteIncome('${item.id}')" title="Delete"><i class="fas fa-trash"></i></button>
        </div></td>
      </tr>`).join('');
  }

  // Summary
  const total = APP.data.incomes.reduce((s, i) => s + i.amount, 0);
  const monthTotal = APP.data.incomes.filter(i => isCurrentMonth(i.date)).reduce((s, i) => s + i.amount, 0);
  const sourceCounts = {};
  APP.data.incomes.forEach(i => { sourceCounts[i.source] = (sourceCounts[i.source] || 0) + i.amount; });
  const topSource = Object.entries(sourceCounts).sort((a, b) => b[1] - a[1])[0];
  document.getElementById('totalIncomeDisplay').textContent = formatMoney(total);
  document.getElementById('monthIncomeDisplay').textContent = formatMoney(monthTotal);
  document.getElementById('topSourceDisplay').textContent = topSource ? topSource[0] : '-';
}

/* ---------- EXPENSES ---------- */
function saveExpense(editId) {
  const category = document.getElementById('mExpCat').value;
  const amount = parseFloat(document.getElementById('mExpAmt').value);
  const date = document.getElementById('mExpDate').value;
  const note = document.getElementById('mExpNote').value;
  const payment = document.getElementById('mExpPay').value;
  const walletId = document.getElementById('mExpWallet').value;
  if (!amount || amount <= 0) return showToast('Please enter a valid amount', 'error');
  if (editId) {
    const idx = APP.data.expenses.findIndex(e => e.id === editId);
    if (idx > -1) {
      const old = APP.data.expenses[idx];
      const w = APP.data.wallets.find(w => w.id === old.walletId);
      if (w) w.balance += old.amount; // revert
      APP.data.expenses[idx] = { ...APP.data.expenses[idx], category, amount, date, note, payment, walletId };
      const nw = APP.data.wallets.find(w => w.id === walletId);
      if (nw) nw.balance -= amount;
    }
  } else {
    APP.data.expenses.push({ id: generateId(), category, amount, date, note, payment, walletId, favorite: false });
    const w = APP.data.wallets.find(w => w.id === walletId);
    if (w) w.balance -= amount;
  }
  saveData();
  closeModal();
  refreshAll();
  showToast(editId ? 'Expense updated!' : 'Expense added!', 'success');
}

function deleteExpense(id) {
  if (!confirm('Delete this expense?')) return;
  const item = APP.data.expenses.find(e => e.id === id);
  if (item) {
    const w = APP.data.wallets.find(w => w.id === item.walletId);
    if (w) w.balance += item.amount;
  }
  APP.data.expenses = APP.data.expenses.filter(e => e.id !== id);
  saveData();
  refreshAll();
  showToast('Expense deleted', 'warning');
}

function toggleFavorite(id) {
  const item = APP.data.expenses.find(e => e.id === id);
  if (item) { item.favorite = !item.favorite; saveData(); renderExpenses(); }
}

function renderExpenses() {
  const search = (document.getElementById('expenseSearch')?.value || '').toLowerCase();
  const catFilter = document.getElementById('expenseCatFilter')?.value || '';
  const sort = document.getElementById('expenseSort')?.value || 'date-desc';
  const dateFrom = document.getElementById('expenseDateFrom')?.value || '';
  const dateTo = document.getElementById('expenseDateTo')?.value || '';

  let items = [...APP.data.expenses];
  if (search) items = items.filter(e => `${e.category} ${e.note}`.toLowerCase().includes(search));
  if (catFilter) items = items.filter(e => e.category === catFilter);
  if (dateFrom) items = items.filter(e => e.date >= dateFrom);
  if (dateTo) items = items.filter(e => e.date <= dateTo);

  switch (sort) {
    case 'date-asc': items.sort((a, b) => new Date(a.date) - new Date(b.date)); break;
    case 'amount-desc': items.sort((a, b) => b.amount - a.amount); break;
    case 'amount-asc': items.sort((a, b) => a.amount - b.amount); break;
    default: items.sort((a, b) => new Date(b.date) - new Date(a.date));
  }

  const tbody = document.getElementById('expenseTableBody');
  if (!tbody) return;
  if (items.length === 0) {
    tbody.innerHTML = '<tr><td colspan="8" class="empty-cell"><i class="fas fa-inbox"></i><p>No expenses recorded</p></td></tr>';
  } else {
    tbody.innerHTML = items.map(item => `
      <tr>
        <td><span style="font-size:20px">${CATEGORIES[item.category] || '📦'}</span></td>
        <td>${item.category}</td>
        <td>${item.note || '-'}</td>
        <td style="color:var(--danger);font-weight:600">${formatMoney(item.amount)}</td>
        <td>${new Date(item.date).toLocaleDateString()}</td>
        <td>${item.payment || '-'}</td>
        <td><button class="btn-icon fav" onclick="toggleFavorite('${item.id}')" title="Favorite"><i class="fas fa-${item.favorite ? 'star' : 'star'}" style="${item.favorite ? 'color:var(--soft-gold)' : ''}"></i></button></td>
        <td><div class="action-btns">
          <button class="btn-icon edit" onclick="openModal('expense','${item.id}')" title="Edit"><i class="fas fa-edit"></i></button>
          <button class="btn-icon delete" onclick="deleteExpense('${item.id}')" title="Delete"><i class="fas fa-trash"></i></button>
        </div></td>
      </tr>`).join('');
  }

  // Summary
  const total = APP.data.expenses.reduce((s, e) => s + e.amount, 0);
  const monthTotal = APP.data.expenses.filter(e => isCurrentMonth(e.date)).reduce((s, e) => s + e.amount, 0);
  const catCounts = {};
  APP.data.expenses.forEach(e => { catCounts[e.category] = (catCounts[e.category] || 0) + e.amount; });
  const topCat = Object.entries(catCounts).sort((a, b) => b[1] - a[1])[0];
  document.getElementById('totalExpenseDisplay').textContent = formatMoney(total);
  document.getElementById('monthExpenseDisplay').textContent = formatMoney(monthTotal);
  document.getElementById('topCatDisplay').textContent = topCat ? topCat[0] : '-';
}

/* ---------- WALLETS ---------- */
function saveWallet() {
  const name = document.getElementById('mWalName').value.trim();
  const type = document.getElementById('mWalType').value;
  const balance = parseFloat(document.getElementById('mWalBal').value) || 0;
  if (!name) return showToast('Please enter a wallet name', 'error');
  APP.data.wallets.push({ id: generateId(), name, type, balance });
  saveData();
  closeModal();
  refreshAll();
  showToast('Wallet created!', 'success');
}

function deleteWallet(id) {
  if (!confirm('Delete this wallet?')) return;
  APP.data.wallets = APP.data.wallets.filter(w => w.id !== id);
  saveData();
  refreshAll();
  showToast('Wallet deleted', 'warning');
}

function renderWallets() {
  const grid = document.getElementById('walletGrid');
  const transfer = document.getElementById('transferSection');
  if (!grid) return;
  if (APP.data.wallets.length === 0) {
    grid.innerHTML = '<div class="empty-state"><i class="fas fa-wallet"></i><p>No wallets created</p><small>Create your first wallet to get started</small></div>';
    if (transfer) transfer.style.display = 'none';
    return;
  }
  const typeColors = { Cash: 'var(--emerald-mint)', 'Bank Account': 'var(--aurora-blue)', Savings: 'var(--electric-purple)', 'Credit Card': 'var(--danger)', UPI: 'var(--soft-gold)' };
  const typeClasses = { Cash: 'cash', 'Bank Account': 'bank', Savings: 'savings', 'Credit Card': 'credit', UPI: 'upi' };
  grid.innerHTML = APP.data.wallets.map(w => `
    <div class="wallet-card glass-card ${typeClasses[w.type] || 'cash'}">
      <div class="wc-header">
        <div class="wc-icon" style="background:${typeColors[w.type]}22;color:${typeColors[w.type]}">${WALLET_TYPES[w.type] || '💰'}</div>
        <span class="wc-type">${w.type}</span>
      </div>
      <div class="wc-balance">${formatMoney(w.balance)}</div>
      <div class="wc-label">${w.name}</div>
      <div class="wc-actions">
        <button class="btn-icon delete" onclick="deleteWallet('${w.id}')" title="Delete"><i class="fas fa-trash"></i></button>
      </div>
    </div>
  `).join('');

  // Transfer section
  if (transfer && APP.data.wallets.length >= 2) {
    transfer.style.display = 'block';
    const fromSel = document.getElementById('fromWallet');
    const toSel = document.getElementById('toWallet');
    if (fromSel) {
      fromSel.innerHTML = '<option value="">From Wallet</option>' + APP.data.wallets.map(w => `<option value="${w.id}">${w.name}</option>`).join('');
      toSel.innerHTML = '<option value="">To Wallet</option>' + APP.data.wallets.map(w => `<option value="${w.id}">${w.name}</option>`).join('');
    }
  }
}

function transferWallet() {
  const fromId = document.getElementById('fromWallet').value;
  const toId = document.getElementById('toWallet').value;
  const amount = parseFloat(document.getElementById('transferAmount').value);
  if (!fromId || !toId || fromId === toId) return showToast('Select different wallets', 'error');
  if (!amount || amount <= 0) return showToast('Enter a valid amount', 'error');
  const from = APP.data.wallets.find(w => w.id === fromId);
  const to = APP.data.wallets.find(w => w.id === toId);
  if (from.balance < amount) return showToast('Insufficient balance', 'error');
  from.balance -= amount;
  to.balance += amount;
  saveData();
  renderWallets();
  refreshDashboard();
  showToast(`Transferred ${formatMoney(amount)} successfully!`, 'success');
}

// ==========================================
// PART 3: BUDGET, GOALS, CALENDAR, ANALYTICS
// ==========================================

/* ---------- BUDGET ---------- */
function saveBudget() {
  const category = document.getElementById('mBudCat').value;
  const amount = parseFloat(document.getElementById('mBudAmt').value);
  if (!amount || amount <= 0) return showToast('Enter a valid budget amount', 'error');
  const existing = APP.data.budgets.findIndex(b => b.category === category);
  if (existing > -1) {
    APP.data.budgets[existing].amount = amount;
  } else {
    APP.data.budgets.push({ id: generateId(), category, amount });
  }
  saveData();
  closeModal();
  renderBudgets();
  showToast('Budget set for ' + category, 'success');
}

function deleteBudget(id) {
  APP.data.budgets = APP.data.budgets.filter(b => b.id !== id);
  saveData();
  renderBudgets();
  showToast('Budget removed', 'warning');
}

function renderBudgets() {
  const overview = document.querySelector('.budget-overview');
  if (!overview) return;
  const now = new Date();
  document.getElementById('budgetMonthLabel').textContent = now.toLocaleString('default', { month: 'long', year: 'numeric' });

  const totalBudget = APP.data.budgets.reduce((s, b) => s + b.amount, 0);
  const monthExpenses = APP.data.expenses.filter(e => isCurrentMonth(e.date));
  const totalSpent = monthExpenses.reduce((s, e) => s + e.amount, 0);
  const remaining = totalBudget - totalSpent;
  const pct = totalBudget > 0 ? Math.min((totalSpent / totalBudget) * 100, 100) : 0;

  document.getElementById('totalBudgetVal').textContent = formatMoney(totalBudget);
  document.getElementById('totalBudgetSpent').textContent = formatMoney(totalSpent);
  document.getElementById('totalBudgetRemain').textContent = formatMoney(remaining);
  const bar = document.getElementById('budgetOverallBar');
  bar.style.width = pct + '%';
  bar.classList.toggle('over', pct >= 100);

  // Category budgets
  const container = document.getElementById('categoryBudgets');
  if (APP.data.budgets.length === 0) {
    container.innerHTML = '<div class="empty-state" style="grid-column:1/-1"><i class="fas fa-chart-pie"></i><p>No budgets set</p><small>Set category budgets to track spending</small></div>';
    return;
  }
  container.innerHTML = APP.data.budgets.map(b => {
    const spent = monthExpenses.filter(e => e.category === b.category).reduce((s, e) => s + e.amount, 0);
    const pct = Math.min((spent / b.amount) * 100, 100);
    const color = pct >= 100 ? 'var(--danger)' : pct >= 75 ? 'var(--warning)' : 'var(--emerald-mint)';
    return `
      <div class="cat-budget-card glass-card">
        <div class="cat-budget-header">
          <span>${CATEGORIES[b.category] || '📦'} ${b.category}</span>
          <button class="btn-icon delete" onclick="deleteBudget('${b.id}')"><i class="fas fa-times"></i></button>
        </div>
        <div class="cat-budget-bar"><div class="fill" style="width:${pct}%;background:${color}"></div></div>
        <div class="cat-budget-info">
          <span>Spent: ${formatMoney(spent)}</span>
          <span>Budget: ${formatMoney(b.amount)}</span>
        </div>
        ${pct >= 100 ? '<p style="color:var(--danger);font-size:12px;margin-top:8px"><i class="fas fa-exclamation-triangle"></i> Budget exceeded!</p>' : ''}
      </div>`;
  }).join('');
}

/* ---------- GOALS ---------- */
function saveGoal() {
  const name = document.getElementById('mGoalName').value.trim();
  const target = parseFloat(document.getElementById('mGoalTarget').value);
  const saved = parseFloat(document.getElementById('mGoalSaved').value) || 0;
  const icon = document.getElementById('mGoalIcon').value || '🎯';
  if (!name) return showToast('Enter a goal name', 'error');
  if (!target || target <= 0) return showToast('Enter a valid target amount', 'error');
  APP.data.goals.push({ id: generateId(), name, target, saved, icon, date: today() });
  saveData();
  closeModal();
  renderGoals();
  showToast('Goal created!', 'success');
}

function deleteGoal(id) {
  if (!confirm('Delete this goal?')) return;
  APP.data.goals = APP.data.goals.filter(g => g.id !== id);
  saveData();
  renderGoals();
  showToast('Goal deleted', 'warning');
}

function addFundsToGoal(id) {
  const amount = parseFloat(document.getElementById('mGoalAddAmt').value);
  if (!amount || amount <= 0) return showToast('Enter a valid amount', 'error');
  const goal = APP.data.goals.find(g => g.id === id);
  if (goal) {
    goal.saved = Math.min(goal.saved + amount, goal.target);
    saveData();
    closeModal();
    renderGoals();
    showToast(`Added ${formatMoney(amount)} to "${goal.name}"`, 'success');
    if (goal.saved >= goal.target) showToast(`🎉 Congratulations! You reached your goal "${goal.name}"!`, 'success');
  }
}

function renderGoals() {
  const grid = document.getElementById('goalsGrid');
  if (!grid) return;
  if (APP.data.goals.length === 0) {
    grid.innerHTML = '<div class="empty-state"><i class="fas fa-bullseye"></i><p>No goals set</p><small>Create a savings goal to track progress</small></div>';
    return;
  }
  grid.innerHTML = APP.data.goals.map(g => {
    const pct = Math.min((g.saved / g.target) * 100, 100);
    return `
      <div class="goal-card glass-card">
        <div class="goal-header">
          <div class="goal-icon">${g.icon}</div>
          <div class="goal-info">
            <div class="goal-title">${g.name}</div>
            <div class="goal-target">Target: ${formatMoney(g.target)}</div>
          </div>
        </div>
        <div class="goal-progress">
          <div class="goal-bar"><div class="fill" style="width:${pct}%"></div></div>
        </div>
        <div class="goal-stats">
          <span class="saved">${formatMoney(g.saved)} saved</span>
          <span>${pct.toFixed(1)}%</span>
        </div>
        <div class="goal-actions">
          <button class="btn-sm ripple" onclick="openModal('addFunds','${g.id}')"><i class="fas fa-plus"></i> Add Funds</button>
          <button class="btn-sm ripple" style="color:var(--danger)" onclick="deleteGoal('${g.id}')"><i class="fas fa-trash"></i></button>
        </div>
      </div>`;
  }).join('');
}

/* ---------- CALENDAR ---------- */
function renderCalendar() {
  const daysContainer = document.getElementById('calDays');
  if (!daysContainer) return;
  const year = APP.calendarYear;
  const month = APP.calendarMonth;
  document.getElementById('calMonthYear').textContent = new Date(year, month).toLocaleString('default', { month: 'long', year: 'numeric' });

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const todayStr = today();

  let html = '';
  // Previous month days
  const prevDays = new Date(year, month, 0).getDate();
  for (let i = firstDay - 1; i >= 0; i--) {
    html += `<div class="cal-day other-month">${prevDays - i}</div>`;
  }
  // Current month days
  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const isToday = dateStr === todayStr;
    const dayExpenses = APP.data.expenses.filter(e => e.date === dateStr);
    const hasExpense = dayExpenses.length > 0;
    html += `<div class="cal-day${isToday ? ' today' : ''}${hasExpense ? ' has-expense' : ''}" onclick="showCalDay('${dateStr}')">${d}</div>`;
  }
  // Next month days
  const totalCells = firstDay + daysInMonth;
  const remaining = 7 - (totalCells % 7);
  if (remaining < 7) {
    for (let i = 1; i <= remaining; i++) {
      html += `<div class="cal-day other-month">${i}</div>`;
    }
  }
  daysContainer.innerHTML = html;
}

function changeMonth(delta) {
  APP.calendarMonth += delta;
  if (APP.calendarMonth > 11) { APP.calendarMonth = 0; APP.calendarYear++; }
  if (APP.calendarMonth < 0) { APP.calendarMonth = 11; APP.calendarYear--; }
  renderCalendar();
}

function showCalDay(dateStr) {
  const detail = document.getElementById('calDayDetail');
  const dayExpenses = APP.data.expenses.filter(e => e.date === dateStr);
  const dayIncome = APP.data.incomes.filter(i => i.date === dateStr);
  document.getElementById('calDetailTitle').textContent = `Transactions on ${new Date(dateStr).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}`;
  let html = '';
  if (dayExpenses.length === 0 && dayIncome.length === 0) {
    html = '<p style="color:var(--text-muted);padding:16px">No transactions on this day.</p>';
  } else {
    dayIncome.forEach(i => {
      html += `<div class="transaction-item"><div class="tx-icon income"><i class="fas fa-arrow-trend-up"></i></div><div class="tx-info"><div class="tx-title">${i.source}</div><div class="tx-sub">${i.note || ''}</div></div><div class="tx-amount income">+${formatMoney(i.amount)}</div></div>`;
    });
    dayExpenses.forEach(e => {
      html += `<div class="transaction-item"><div class="tx-icon expense"><i class="fas fa-arrow-trend-down"></i></div><div class="tx-info"><div class="tx-title">${e.category}</div><div class="tx-sub">${e.note || ''}</div></div><div class="tx-amount expense">-${formatMoney(e.amount)}</div></div>`;
    });
  }
  document.getElementById('calDetailList').innerHTML = html;
  detail.style.display = 'block';
}

/* ---------- ANALYTICS / CHARTS ---------- */
function renderCharts() {
  if (typeof Chart === 'undefined') return;
  // Destroy existing charts
  Object.values(APP.charts).forEach(c => { if (c) c.destroy(); });
  APP.charts = {};

  const months = getLast6Months();
  const monthLabels = months.map(m => new Date(m + '-01').toLocaleString('default', { month: 'short', year: '2-digit' }));

  // Precompute data
  const incomeByMonth = months.map(m => APP.data.incomes.filter(i => i.date.startsWith(m)).reduce((s, i) => s + i.amount, 0));
  const expenseByMonth = months.map(m => APP.data.expenses.filter(e => e.date.startsWith(m)).reduce((s, e) => s + e.amount, 0));
  const savingsByMonth = months.map((m, idx) => incomeByMonth[idx] - expenseByMonth[idx]);

  // Cumulative savings
  let cumSum = 0;
  const cumulativeSavings = savingsByMonth.map(v => { cumSum += v; return cumSum; });

  // Category data
  const catData = {};
  APP.data.expenses.forEach(e => { catData[e.category] = (catData[e.category] || 0) + e.amount; });
  const catLabels = Object.keys(catData);
  const catValues = Object.values(catData);

  // Income sources data
  const srcData = {};
  APP.data.incomes.forEach(i => { srcData[i.source] = (srcData[i.source] || 0) + i.amount; });
  const srcLabels = Object.keys(srcData);
  const srcValues = Object.values(srcData);

  const pieOpts = () => ({
    responsive: true, maintainAspectRatio: false,
    plugins: { legend: { position: 'bottom', labels: { color: getChartTextColor(), padding: 12, font: { size: 11 } } } }
  });

  // 1. Income vs Expense — Grouped Bar
  APP.charts.incomeVsExpense = new Chart(document.getElementById('chartIncomeVsExpense'), {
    type: 'bar',
    data: {
      labels: monthLabels,
      datasets: [
        { label: 'Income', data: incomeByMonth, backgroundColor: 'rgba(20,241,149,0.7)', borderRadius: 6, borderSkipped: false },
        { label: 'Expenses', data: expenseByMonth, backgroundColor: 'rgba(255,107,107,0.7)', borderRadius: 6, borderSkipped: false }
      ]
    },
    options: chartOptions()
  });

  // 2. Pie Chart — Income Sources
  APP.charts.pie = new Chart(document.getElementById('chartPie'), {
    type: 'pie',
    data: {
      labels: srcLabels.length ? srcLabels : ['No Data'],
      datasets: [{ data: srcValues.length ? srcValues : [1], backgroundColor: srcValues.length ? chartColors(srcLabels.length) : ['#334155'], borderWidth: 0, hoverOffset: 12 }]
    },
    options: pieOpts()
  });

  // 3. Doughnut — Expense Categories
  APP.charts.doughnut = new Chart(document.getElementById('chartDoughnut'), {
    type: 'doughnut',
    data: {
      labels: catLabels.length ? catLabels : ['No Data'],
      datasets: [{ data: catValues.length ? catValues : [1], backgroundColor: catValues.length ? chartColors(catLabels.length) : ['#334155'], borderWidth: 0, hoverOffset: 12 }]
    },
    options: { ...pieOpts(), cutout: '55%' }
  });

  // 4. Bar Chart — Category Spending (vertical)
  APP.charts.bar = new Chart(document.getElementById('chartBar'), {
    type: 'bar',
    data: {
      labels: catLabels.length ? catLabels : ['No Data'],
      datasets: [{ label: 'Spent', data: catValues.length ? catValues : [0], backgroundColor: chartColors(catLabels.length || 1), borderRadius: 8, borderSkipped: false }]
    },
    options: { ...chartOptions(), plugins: { legend: { display: false } } }
  });

  // 5. Line Chart — Monthly Trends (no fill)
  APP.charts.line = new Chart(document.getElementById('chartLine'), {
    type: 'line',
    data: {
      labels: monthLabels,
      datasets: [
        { label: 'Income', data: incomeByMonth, borderColor: '#14F195', backgroundColor: '#14F195', pointRadius: 5, pointHoverRadius: 8, tension: 0.4, fill: false, borderWidth: 3 },
        { label: 'Expenses', data: expenseByMonth, borderColor: '#FF6B6B', backgroundColor: '#FF6B6B', pointRadius: 5, pointHoverRadius: 8, tension: 0.4, fill: false, borderWidth: 3 }
      ]
    },
    options: chartOptions()
  });

  // 6. Area Chart — Savings Growth (filled line)
  APP.charts.area = new Chart(document.getElementById('chartArea'), {
    type: 'line',
    data: {
      labels: monthLabels,
      datasets: [{
        label: 'Monthly Savings', data: savingsByMonth,
        borderColor: '#00C2FF', backgroundColor: 'rgba(0,194,255,0.18)',
        fill: true, tension: 0.45, pointRadius: 5, pointBackgroundColor: '#00C2FF',
        pointHoverRadius: 9, borderWidth: 3
      }]
    },
    options: chartOptions()
  });

  // 7. Monthly Trend — Cumulative Savings (area)
  APP.charts.cumulative = new Chart(document.getElementById('chartCumulative'), {
    type: 'line',
    data: {
      labels: monthLabels,
      datasets: [
        { label: 'Cumulative Income', data: incomeByMonth.reduce((acc, v) => { acc.push((acc.length ? acc[acc.length-1] : 0) + v); return acc; }, []), borderColor: '#14F195', backgroundColor: 'rgba(20,241,149,0.12)', fill: true, tension: 0.4, borderWidth: 2, pointRadius: 4 },
        { label: 'Cumulative Expenses', data: expenseByMonth.reduce((acc, v) => { acc.push((acc.length ? acc[acc.length-1] : 0) + v); return acc; }, []), borderColor: '#FF6B6B', backgroundColor: 'rgba(255,107,107,0.12)', fill: true, tension: 0.4, borderWidth: 2, pointRadius: 4 }
      ]
    },
    options: chartOptions()
  });

  // 8. Category Distribution — Horizontal Bar
  APP.charts.categoryDist = new Chart(document.getElementById('chartCategoryDist'), {
    type: 'bar',
    data: {
      labels: catLabels.length ? catLabels : ['No Data'],
      datasets: [{ label: 'Amount', data: catValues.length ? catValues : [0], backgroundColor: chartColors(catLabels.length || 1), borderRadius: 6, borderSkipped: false }]
    },
    options: { ...chartOptions(), indexAxis: 'y', plugins: { legend: { display: false } } }
  });

  // 9. Savings Growth — Stacked Income vs Expense area
  APP.charts.savingsStacked = new Chart(document.getElementById('chartSavingsStacked'), {
    type: 'bar',
    data: {
      labels: monthLabels,
      datasets: [
        { label: 'Income', data: incomeByMonth, backgroundColor: 'rgba(20,241,149,0.55)', borderRadius: 4, borderSkipped: false },
        { label: 'Expenses', data: expenseByMonth, backgroundColor: 'rgba(255,107,107,0.55)', borderRadius: 4, borderSkipped: false },
        { label: 'Net Savings', data: savingsByMonth, type: 'line', borderColor: '#FFD166', backgroundColor: 'rgba(255,209,102,0.15)', fill: true, tension: 0.4, borderWidth: 2.5, pointRadius: 4, pointBackgroundColor: '#FFD166' }
      ]
    },
    options: chartOptions()
  });
}

function chartOptions() {
  return {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      x: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: getChartTextColor() } },
      y: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: getChartTextColor() } }
    },
    plugins: { legend: { labels: { color: getChartTextColor() } } }
  };
}

function getChartTextColor() { return APP.theme === 'dark' ? '#94A3B8' : '#475569'; }

function chartColors(n) {
  const palette = ['#00C2FF', '#7C3AED', '#14F195', '#FFD166', '#FF6B6B', '#FF6B9D', '#00E5FF', '#FFB347', '#A78BFA', '#34D399', '#FBBF24', '#F87171'];
  return Array.from({ length: n }, (_, i) => palette[i % palette.length]);
}

function getLast6Months() {
  const months = [];
  const now = new Date();
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`);
  }
  return months;
}

// ==========================================
// PART 4: DASHBOARD, AI, REPORTS, PROFILE, SETTINGS, EXPORT
// ==========================================

/* ---------- DASHBOARD ---------- */
function refreshDashboard() {
  const totalIncome = APP.data.incomes.reduce((s, i) => s + i.amount, 0);
  const totalExpense = APP.data.expenses.reduce((s, e) => s + e.amount, 0);
  const totalBalance = APP.data.wallets.reduce((s, w) => s + w.balance, 0);
  const savings = totalIncome - totalExpense;
  const monthIncome = APP.data.incomes.filter(i => isCurrentMonth(i.date)).reduce((s, i) => s + i.amount, 0);
  const monthExpense = APP.data.expenses.filter(e => isCurrentMonth(e.date)).reduce((s, e) => s + e.amount, 0);

  const now = new Date();
  const dayOfMonth = now.getDate();
  const dailyAvg = dayOfMonth > 0 ? monthExpense / dayOfMonth : 0;
  const weekStart = new Date(now); weekStart.setDate(now.getDate() - now.getDay());
  const weeklySpending = APP.data.expenses.filter(e => new Date(e.date) >= weekStart).reduce((s, e) => s + e.amount, 0);

  const totalBudget = APP.data.budgets.reduce((s, b) => s + b.amount, 0);
  const savingsRate = totalIncome > 0 ? ((savings / totalIncome) * 100).toFixed(1) : 0;
  const healthScore = calculateHealthScore();

  // Update counters
  updateCounter('balance', formatMoney(totalBalance));
  updateCounter('income', formatMoney(totalIncome));
  updateCounter('expenses', formatMoney(totalExpense));
  updateCounter('savings', formatMoney(savings));
  updateCounter('budget', formatMoney(totalBudget));
  updateCounter('daily', formatMoney(dailyAvg));
  updateCounter('weekly', formatMoney(weeklySpending));
  updateCounter('monthly', formatMoney(monthExpense));

  document.getElementById('healthScore').textContent = healthScore + '/100';
  document.getElementById('savingsRate').textContent = savingsRate + '%';

  // Progress rings
  const budgetPct = totalBudget > 0 ? Math.min((monthExpense / totalBudget) * 100, 100) : 0;
  document.getElementById('budgetRingPath').setAttribute('stroke-dasharray', `${budgetPct}, 100`);
  document.getElementById('healthRingPath').setAttribute('stroke-dasharray', `${healthScore}, 100`);

  // Recent transactions
  renderRecentTransactions();
}

function updateCounter(target, value) {
  const el = document.querySelector(`.counter[data-target="${target}"]`);
  if (el) el.textContent = value;
}

function calculateHealthScore() {
  let score = 50;
  const totalIncome = APP.data.incomes.reduce((s, i) => s + i.amount, 0);
  const totalExpense = APP.data.expenses.reduce((s, e) => s + e.amount, 0);
  if (totalIncome === 0 && totalExpense === 0) return 0;
  // Savings rate
  const savingsRate = totalIncome > 0 ? ((totalIncome - totalExpense) / totalIncome) : 0;
  score += Math.min(savingsRate * 30, 30);
  // Budget adherence
  const monthExpense = APP.data.expenses.filter(e => isCurrentMonth(e.date)).reduce((s, e) => s + e.amount, 0);
  const totalBudget = APP.data.budgets.reduce((s, b) => s + b.amount, 0);
  if (totalBudget > 0) {
    const ratio = monthExpense / totalBudget;
    if (ratio <= 0.75) score += 10;
    else if (ratio <= 1) score += 5;
    else score -= 10;
  }
  // Has goals
  if (APP.data.goals.length > 0) score += 5;
  // Diversified income
  const sources = new Set(APP.data.incomes.map(i => i.source));
  if (sources.size >= 2) score += 5;
  return Math.max(0, Math.min(100, Math.round(score)));
}

function renderRecentTransactions() {
  const container = document.getElementById('recentTransactions');
  if (!container) return;
  const all = [
    ...APP.data.expenses.map(e => ({ ...e, type: 'expense', title: e.category })),
    ...APP.data.incomes.map(i => ({ ...i, type: 'income', title: i.source }))
  ].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 8);

  if (all.length === 0) {
    container.innerHTML = '<div class="empty-state"><i class="fas fa-receipt"></i><p>No transactions yet</p><small>Start by adding income or expenses</small></div>';
    return;
  }
  container.innerHTML = all.map(item => `
    <div class="transaction-item">
      <div class="tx-icon ${item.type}">
        <i class="fas fa-${item.type === 'income' ? 'arrow-trend-up' : 'arrow-trend-down'}"></i>
      </div>
      <div class="tx-info">
        <div class="tx-title">${item.title}</div>
        <div class="tx-sub">${item.note || item.date}</div>
      </div>
      <div class="tx-amount ${item.type}">${item.type === 'income' ? '+' : '-'}${formatMoney(item.amount)}</div>
    </div>
  `).join('');
}

/* ---------- AI INSIGHTS ---------- */
function generateAIInsights() {
  const container = document.getElementById('aiInsightContent');
  if (!container) return;
  const insights = [];
  const totalIncome = APP.data.incomes.reduce((s, i) => s + i.amount, 0);
  const totalExpense = APP.data.expenses.reduce((s, e) => s + e.amount, 0);
  const monthExpenses = APP.data.expenses.filter(e => isCurrentMonth(e.date));
  const monthIncome = APP.data.incomes.filter(i => isCurrentMonth(i.date)).reduce((s, i) => s + i.amount, 0);

  if (APP.data.expenses.length === 0 && APP.data.incomes.length === 0) {
    container.innerHTML = '<div class="ai-suggestion"><i class="fas fa-lightbulb"></i><span>Add some transactions to get personalized AI insights!</span></div>';
    return;
  }

  // Category analysis
  const catSpending = {};
  monthExpenses.forEach(e => { catSpending[e.category] = (catSpending[e.category] || 0) + e.amount; });
  const topCat = Object.entries(catSpending).sort((a, b) => b[1] - a[1])[0];
  if (topCat) {
    const pct = ((topCat[1] / (monthExpenses.reduce((s, e) => s + e.amount, 0) || 1)) * 100).toFixed(0);
    insights.push({ type: 'warning', icon: 'fa-chart-bar', text: `You spent ${pct}% of your monthly expenses on ${topCat[0]}.` });
  }

  // Budget alerts
  APP.data.budgets.forEach(b => {
    const spent = monthExpenses.filter(e => e.category === b.category).reduce((s, e) => s + e.amount, 0);
    if (spent > b.amount) {
      insights.push({ type: 'danger', icon: 'fa-exclamation-triangle', text: `Budget exceeded for ${b.category}! Spent ${formatMoney(spent)} of ${formatMoney(b.amount)}.` });
    } else if (spent > b.amount * 0.75) {
      insights.push({ type: 'warning', icon: 'fa-exclamation-circle', text: `${b.category} budget is ${((spent / b.amount) * 100).toFixed(0)}% used. Be careful!` });
    }
  });

  // Savings insight
  const savings = monthIncome - monthExpenses.reduce((s, e) => s + e.amount, 0);
  if (monthIncome > 0) {
    const rate = ((savings / monthIncome) * 100).toFixed(0);
    if (savings > 0) {
      insights.push({ type: 'success', icon: 'fa-piggy-bank', text: `Great! You're saving ${rate}% of your income this month.` });
    } else {
      insights.push({ type: 'danger', icon: 'fa-times-circle', text: `Your expenses exceed your income this month by ${formatMoney(Math.abs(savings))}.` });
    }
  }

  // Goals insight
  const activeGoals = APP.data.goals.filter(g => g.saved < g.target);
  if (activeGoals.length > 0) {
    insights.push({ type: 'info', icon: 'fa-bullseye', text: `You have ${activeGoals.length} active financial goal${activeGoals.length > 1 ? 's' : ''}. Keep saving!` });
  }

  // Spending trend
  const last6 = getLast6Months();
  if (last6.length >= 2) {
    const thisMonth = APP.data.expenses.filter(e => e.date.startsWith(last6[last6.length - 1])).reduce((s, e) => s + e.amount, 0);
    const lastMonth = APP.data.expenses.filter(e => e.date.startsWith(last6[last6.length - 2])).reduce((s, e) => s + e.amount, 0);
    if (lastMonth > 0) {
      const change = ((thisMonth - lastMonth) / lastMonth * 100).toFixed(0);
      if (change > 0) {
        insights.push({ type: 'warning', icon: 'fa-arrow-up', text: `Spending increased by ${change}% compared to last month.` });
      } else if (change < 0) {
        insights.push({ type: 'success', icon: 'fa-arrow-down', text: `Spending decreased by ${Math.abs(change)}% compared to last month. Great job!` });
      }
    }
  }

  if (insights.length === 0) {
    insights.push({ type: 'info', icon: 'fa-check-circle', text: 'Your finances look healthy. Keep tracking your expenses!' });
  }

  container.innerHTML = insights.map(i => `
    <div class="ai-suggestion ${i.type}">
      <i class="fas ${i.icon}"></i><span>${i.text}</span>
    </div>
  `).join('');

  // Update notification badge
  const dangerCount = insights.filter(i => i.type === 'danger').length;
  document.getElementById('notifBadge').textContent = dangerCount;
  document.getElementById('notifBadge').style.display = dangerCount > 0 ? 'flex' : 'none';
}

/* ---------- REPORTS ---------- */
function generateReport() {
  const type = document.getElementById('reportType').value;
  const dateVal = document.getElementById('reportDate').value || today();
  const d = new Date(dateVal);
  let filtered = [];
  let title = '';

  switch (type) {
    case 'daily':
      filtered = {
        incomes: APP.data.incomes.filter(i => i.date === dateVal),
        expenses: APP.data.expenses.filter(e => e.date === dateVal)
      };
      title = `Daily Report — ${d.toLocaleDateString()}`;
      break;
    case 'weekly':
      const weekStart = new Date(d); weekStart.setDate(d.getDate() - d.getDay());
      const weekEnd = new Date(weekStart); weekEnd.setDate(weekStart.getDate() + 6);
      filtered = {
        incomes: APP.data.incomes.filter(i => new Date(i.date) >= weekStart && new Date(i.date) <= weekEnd),
        expenses: APP.data.expenses.filter(e => new Date(e.date) >= weekStart && new Date(e.date) <= weekEnd)
      };
      title = `Weekly Report — ${weekStart.toLocaleDateString()} to ${weekEnd.toLocaleDateString()}`;
      break;
    case 'monthly':
      const monthStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      filtered = {
        incomes: APP.data.incomes.filter(i => i.date.startsWith(monthStr)),
        expenses: APP.data.expenses.filter(e => e.date.startsWith(monthStr))
      };
      title = `Monthly Report — ${d.toLocaleString('default', { month: 'long', year: 'numeric' })}`;
      break;
    case 'yearly':
      const yearStr = String(d.getFullYear());
      filtered = {
        incomes: APP.data.incomes.filter(i => i.date.startsWith(yearStr)),
        expenses: APP.data.expenses.filter(e => e.date.startsWith(yearStr))
      };
      title = `Yearly Report — ${d.getFullYear()}`;
      break;
  }

  const totalInc = filtered.incomes.reduce((s, i) => s + i.amount, 0);
  const totalExp = filtered.expenses.reduce((s, e) => s + e.amount, 0);

  document.getElementById('reportTitle').textContent = title;
  document.getElementById('reportOutput').style.display = 'block';

  // Category breakdown
  const catBreakdown = {};
  filtered.expenses.forEach(e => { catBreakdown[e.category] = (catBreakdown[e.category] || 0) + e.amount; });

  document.getElementById('reportContent').innerHTML = `
    <div class="report-summary">
      <div class="report-stat"><span class="rs-label">Total Income</span><span class="rs-value" style="color:var(--emerald-mint)">${formatMoney(totalInc)}</span></div>
      <div class="report-stat"><span class="rs-label">Total Expenses</span><span class="rs-value" style="color:var(--danger)">${formatMoney(totalExp)}</span></div>
      <div class="report-stat"><span class="rs-label">Net Savings</span><span class="rs-value" style="color:${totalInc - totalExp >= 0 ? 'var(--emerald-mint)' : 'var(--danger)'}">${formatMoney(totalInc - totalExp)}</span></div>
      <div class="report-stat"><span class="rs-label">Transactions</span><span class="rs-value">${filtered.incomes.length + filtered.expenses.length}</span></div>
    </div>
    <h4 style="margin-bottom:12px;font-family:var(--font-display)">Category Breakdown</h4>
    ${Object.keys(catBreakdown).length > 0 ? `
    <table class="data-table">
      <thead><tr><th>Category</th><th>Amount</th><th>% of Total</th></tr></thead>
      <tbody>${Object.entries(catBreakdown).sort((a, b) => b[1] - a[1]).map(([cat, amt]) => `
        <tr><td>${CATEGORIES[cat] || '📦'} ${cat}</td><td>${formatMoney(amt)}</td><td>${((amt / totalExp) * 100).toFixed(1)}%</td></tr>
      `).join('')}</tbody>
    </table>` : '<p style="color:var(--text-muted)">No expense data for this period.</p>'}
  `;

  // Store for export
  APP.lastReport = { title, totalInc, totalExp, filtered, catBreakdown };
}

/* ---------- EXPORTS ---------- */
function exportCSV() {
  if (!APP.lastReport) return showToast('Generate a report first', 'warning');
  const rows = [['Type', 'Category/Source', 'Amount', 'Date', 'Note']];
  APP.lastReport.filtered.incomes.forEach(i => rows.push(['Income', i.source, i.amount, i.date, i.note || '']));
  APP.lastReport.filtered.expenses.forEach(e => rows.push(['Expense', e.category, e.amount, e.date, e.note || '']));
  const csv = rows.map(r => r.map(c => `"${c}"`).join(',')).join('\n');
  downloadFile(csv, 'finverse-report.csv', 'text/csv');
  showToast('CSV exported!', 'success');
}

function exportJSON() {
  const data = JSON.stringify(APP.data, null, 2);
  downloadFile(data, 'finverse-data.json', 'application/json');
  showToast('JSON exported!', 'success');
}

function exportPDF() {
  // Simple printable HTML report
  if (!APP.lastReport) return showToast('Generate a report first', 'warning');
  const r = APP.lastReport;
  const printWin = window.open('', '_blank');
  printWin.document.write(`
    <html><head><title>${r.title}</title>
    <style>body{font-family:Arial,sans-serif;padding:40px;color:#333}h1{color:#7C3AED}table{width:100%;border-collapse:collapse;margin-top:20px}th,td{border:1px solid #ddd;padding:10px;text-align:left}th{background:#f5f5f5}.summary{display:flex;gap:20px;margin:20px 0}.stat{padding:16px;background:#f9f9f9;border-radius:8px;flex:1;text-align:center}</style>
    </head><body>
    <h1>${r.title}</h1>
    <div class="summary">
      <div class="stat"><h3>Income</h3><p style="color:green;font-size:20px">${formatMoney(r.totalInc)}</p></div>
      <div class="stat"><h3>Expenses</h3><p style="color:red;font-size:20px">${formatMoney(r.totalExp)}</p></div>
      <div class="stat"><h3>Savings</h3><p style="color:blue;font-size:20px">${formatMoney(r.totalInc - r.totalExp)}</p></div>
    </div>
    <table><thead><tr><th>Category</th><th>Amount</th><th>%</th></tr></thead>
    <tbody>${Object.entries(r.catBreakdown).sort((a, b) => b[1] - a[1]).map(([cat, amt]) => `<tr><td>${cat}</td><td>${formatMoney(amt)}</td><td>${((amt / r.totalExp) * 100).toFixed(1)}%</td></tr>`).join('')}</tbody></table>
    <p style="margin-top:30px;color:#999;font-size:12px">Generated by FinVerse — AI-Powered Finance Tracker</p>
    </body></html>
  `);
  printWin.document.close();
  setTimeout(() => printWin.print(), 500);
  showToast('PDF report opened!', 'success');
}

function downloadFile(content, filename, type) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
}

/* ---------- BACKUP / RESTORE ---------- */
function backupData() {
  const data = { data: APP.data, profile: APP.profile, currency: APP.currency, theme: APP.theme };
  downloadFile(JSON.stringify(data, null, 2), 'finverse-backup.json', 'application/json');
  showToast('Backup downloaded!', 'success');
}

function restoreData(event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const data = JSON.parse(e.target.result);
      if (data.data) APP.data = { ...APP.data, ...data.data };
      if (data.profile) APP.profile = { ...APP.profile, ...data.profile };
      if (data.currency) APP.currency = data.currency;
      saveData();
      saveProfileData();
      refreshAll();
      showToast('Data restored successfully!', 'success');
    } catch (err) {
      showToast('Invalid backup file', 'error');
    }
  };
  reader.readAsText(file);
  event.target.value = '';
}

function clearAllData() {
  if (!confirm('Are you sure you want to delete ALL data? This cannot be undone!')) return;
  if (!confirm('This will permanently delete all your finances, wallets, goals, and settings. Continue?')) return;
  APP.data = { incomes: [], expenses: [], wallets: [], budgets: [], goals: [] };
  APP.profile = { name: '', email: '', phone: '', currency: '₹', avatar: '' };
  ['data', 'profile', 'theme', 'accentColor', 'currency'].forEach(k => Storage.remove(k));
  refreshAll();
  loadProfile();
  showToast('All data cleared', 'warning');
}

/* ---------- PROFILE ---------- */
function loadProfile() {
  const nameEl = document.getElementById('profileName');
  const emailEl = document.getElementById('profileEmail');
  const phoneEl = document.getElementById('profilePhone');
  const currEl = document.getElementById('profileCurrency');
  if (nameEl) nameEl.value = APP.profile.name || '';
  if (emailEl) emailEl.value = APP.profile.email || '';
  if (phoneEl) phoneEl.value = APP.profile.phone || '';
  if (currEl) currEl.value = APP.profile.currency || '₹';
  // Avatar
  updateAvatarDisplay();
}

function saveProfile() {
  APP.profile.name = document.getElementById('profileName').value;
  APP.profile.email = document.getElementById('profileEmail').value;
  APP.profile.phone = document.getElementById('profilePhone').value;
  APP.profile.currency = document.getElementById('profileCurrency').value;
  APP.currency = APP.profile.currency;
  Storage.save('currency', APP.currency);
  saveProfileData();
  document.getElementById('currencySelect').value = APP.currency;
  refreshAll();
  showToast('Profile saved!', 'success');
}

function uploadAvatar(event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (e) => {
    APP.profile.avatar = e.target.result;
    saveProfileData();
    updateAvatarDisplay();
    showToast('Avatar updated!', 'success');
  };
  reader.readAsDataURL(file);
}

function generateAvatar() {
  // Generate a colorful SVG avatar
  const colors = ['#00C2FF', '#7C3AED', '#14F195', '#FFD166', '#FF6B6B'];
  const c1 = colors[Math.floor(Math.random() * colors.length)];
  const c2 = colors[Math.floor(Math.random() * colors.length)];
  const initial = (APP.profile.name || 'U').charAt(0).toUpperCase();
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${c1}"/><stop offset="100%" stop-color="${c2}"/></linearGradient></defs><rect width="100" height="100" rx="50" fill="url(#g)"/><text x="50" y="55" text-anchor="middle" dominant-baseline="middle" fill="white" font-size="40" font-family="Poppins">${initial}</text></svg>`;
  APP.profile.avatar = 'data:image/svg+xml;base64,' + btoa(svg);
  saveProfileData();
  updateAvatarDisplay();
  showToast('Avatar generated!', 'success');
}

function updateAvatarDisplay() {
  const navAvatar = document.getElementById('navAvatar');
  const profileAvatar = document.getElementById('profileAvatar');
  if (APP.profile.avatar) {
    if (navAvatar) navAvatar.innerHTML = `<img src="${APP.profile.avatar}" alt="avatar">`;
    if (profileAvatar) profileAvatar.innerHTML = `<img src="${APP.profile.avatar}" alt="avatar">`;
  } else {
    const initial = (APP.profile.name || 'U').charAt(0).toUpperCase();
    if (navAvatar) navAvatar.innerHTML = `<i class="fas fa-user"></i>`;
    if (profileAvatar) profileAvatar.innerHTML = `<i class="fas fa-user"></i>`;
  }
}

/* ---------- CONTACT FORM ---------- */
function submitContact(e) {
  e.preventDefault();
  showToast('Message sent! Thank you for your feedback.', 'success');
  e.target.reset();
}

/* ---------- THEME TOGGLE BUTTON ---------- */
document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('themeToggle').addEventListener('click', toggleTheme);
});

/* ---------- REPORT DATE DEFAULT ---------- */
document.addEventListener('DOMContentLoaded', () => {
  const rd = document.getElementById('reportDate');
  if (rd) rd.value = today();
});

/* ---------- INIT ---------- */
document.addEventListener('DOMContentLoaded', initApp);
