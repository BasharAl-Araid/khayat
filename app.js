'use strict';
/* ============ تطبيق الخياط ============ */

const APP_VERSION = 3;

// ---------- الإعدادات الثابتة ----------
const MF = [ // القياسات
  ['length', 'الطول'], ['shoulder', 'الكتف'], ['sleeve', 'الردن'], ['sleeveWidth', 'عرض الردن'],
  ['neck', 'الرقبة'], ['chest', 'الصدر'], ['netChest', 'صافي الصدر'], ['netBack', 'صافي الظهر'],
  ['belly', 'البطن'], ['hips', 'الحوض'], ['kneeWidth', 'عرض الركبة'], ['hem', 'الذيال'],
  ['bazmaLength', 'طول البزمة'], ['bazmaWidth', 'عرض البزمة'],
];
const MODEL = [ // خيارات الموديل
  ['collar', 'الياخة', ['نص ياخة', 'نص ياخة وسط', 'نص ياخة عالية', 'ياخة كاملة قطرية', 'ياخة كاملة عادية']],
  ['sleeveType', 'نوع الردن', ['عادي', 'كبك', 'أزرار']],
  ['chestPocket', 'جيب الصدر', ['مسطرة', 'رسمي', 'بدون']],
  ['sidePocket', 'الجيوب الجانبية', ['عادي', 'معلّك', 'بدون']],
  ['closure', 'الزيك', ['مسطرة دكم', 'سحابة', 'بارز رسمي لاصق', 'بارز رسمي عادي', 'زيك مخفي رسمي']],
];
const STATUSES = [['received', 'مستلم'], ['sewing', 'قيد الخياطة'], ['ready', 'جاهز'], ['delivered', 'مُسلَّم']];
const ST = Object.fromEntries(STATUSES);
const TABLES = ['Customers', 'Measures', 'Orders', 'Payments'];

const I = {
  back: '<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>',
  chev: '<svg class="chev" viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6"/></svg>',
  plus: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
  gear: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
  sync: '<svg viewBox="0 0 24 24"><path d="M21 12a9 9 0 0 1-15.5 6.2M3 12A9 9 0 0 1 18.5 5.8"/><path d="M18.5 2v4h-4M5.5 22v-4h4"/></svg>',
  edit: '<svg viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></svg>',
  wa: '<svg viewBox="0 0 24 24"><path d="M20 11.6a8.2 8.2 0 0 1-12 7.2L4 20l1.3-3.8A8.2 8.2 0 1 1 20 11.6z"/><path d="M9 8.5c0 3.5 2.5 6.5 6.5 6.8l1-1.6-2-1-1 .9a4.5 4.5 0 0 1-2.4-2.4l.9-1-1-2z"/></svg>',
  phone: '<svg viewBox="0 0 24 24"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>',
  print: '<svg viewBox="0 0 24 24"><path d="M6 9V3h12v6M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><path d="M6 14h12v7H6z"/></svg>',
  cash: '<svg viewBox="0 0 24 24"><rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/></svg>',
  ruler: '<svg viewBox="0 0 24 24"><path d="M3 17 17 3l4 4L7 21z"/><path d="M7 13l2 2M10 10l2 2M13 7l2 2"/></svg>',
  search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>',
  trash: '<svg viewBox="0 0 24 24"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>',
};

// ---------- التخزين المحلي ----------
const store = {
  get(k, d) { try { const v = localStorage.getItem('kh_' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('kh_' + k, JSON.stringify(v)); } catch { /* تجاهل */ } },
};
const emptyDb = () => ({ Customers: [], Measures: [], Orders: [], Payments: [] });

const S = {
  db: normalizeDb(store.get('db', null)),
  queue: store.get('queue', []),
  cfg: Object.assign({ url: '', pin: '', shop: '' }, store.get('cfg', {})),
  lastSync: store.get('lastSync', null),
  syncState: 'idle', syncError: '',
  tab: 'home', view: null, stack: [],
  q: '', orderFilter: 'active', sheetCtx: null,
};

function normalizeDb(db) {
  const out = emptyDb();
  if (db) TABLES.forEach(t => { if (Array.isArray(db[t])) out[t] = db[t]; });
  return out;
}

// ---------- أدوات ----------
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const pad = n => String(n).padStart(2, '0');
const isoDate = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const today = () => isoDate(new Date());
const addDays = n => { const d = new Date(); d.setDate(d.getDate() + n); return isoDate(d); };
const normDigits = s => String(s ?? '')
  .replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d))
  .replace(/[۰-۹]/g, d => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d));
const num = v => { const n = Number(normDigits(v).replace(/[,٬\s]/g, '').replace('٫', '.')); return isFinite(n) ? n : 0; };
const measureVal = v => { const s = normDigits(v).replace('٫', '.').replace(',', '.').trim(); return s === '' || isNaN(Number(s)) ? '' : Number(s); };
const money = n => Number(n || 0).toLocaleString('en-US') + ' د.ع';
const initial = name => (String(name || '؟').trim()[0] || '؟');
function fmtDate(d) {
  if (!d) return '';
  const [y, m, dd] = String(d).slice(0, 10).split('-');
  if (!dd) return String(d);
  return `${+dd}/${+m}` + (y !== String(new Date().getFullYear()) ? `/${y}` : '');
}
const up = (sheet, row) => ({ op: 'upsert', sheet, row });
const rm = (sheet, id) => ({ op: 'remove', sheet, id });

// ---------- قراءة البيانات ----------
const cust = id => S.db.Customers.find(c => c.id === id);
const orderById = id => S.db.Orders.find(o => o.id === id);
const measureById = id => S.db.Measures.find(m => m.id === id);
const custMeasures = cid => S.db.Measures.filter(m => m.customerId === cid)
  .sort((a, b) => String(b.date).localeCompare(String(a.date)) || String(b.id).localeCompare(String(a.id)));
const latestMeasure = cid => custMeasures(cid)[0];
const custOrders = cid => S.db.Orders.filter(o => o.customerId === cid).sort(byRecent);
const orderPayments = oid => S.db.Payments.filter(p => p.orderId === oid).sort((a, b) => String(b.date).localeCompare(String(a.date)));
const orderPaid = oid => orderPayments(oid).reduce((s, p) => s + num(p.amount), 0);
const orderBal = o => num(o.total) - orderPaid(o.id);
const custTotal = cid => custOrders(cid).reduce((s, o) => s + num(o.total), 0);
const custPaid = cid => S.db.Payments.filter(p => p.customerId === cid).reduce((s, p) => s + num(p.amount), 0);
const custBal = cid => custTotal(cid) - custPaid(cid);
const isLate = o => o.status !== 'delivered' && o.due && o.due < today();
function byRecent(a, b) { return String(b.received).localeCompare(String(a.received)) || String(b.id).localeCompare(String(a.id)); }
function byDue(a, b) { return (a.due || '9999').localeCompare(b.due || '9999'); }
const matches = (c, q) => !q || String(c.name).includes(q) || normDigits(c.phone).includes(normDigits(q));

// ---------- المزامنة ----------
async function api(body, cfg = S.cfg) {
  if (!cfg.url) throw new Error('ما مضبوط رابط السكربت');
  const r = await fetch(cfg.url, { method: 'POST', body: JSON.stringify({ pin: cfg.pin, ...body }) });
  let j;
  try { j = await r.json(); } catch { throw new Error('الرابط ما يرجّع رد صحيح'); }
  if (!j.ok) throw new Error(j.error || 'خطأ غير معروف');
  return j.result;
}

let syncing = null, syncAgain = false;
function sync() {
  if (!S.cfg.url) return Promise.resolve();
  if (syncing) { syncAgain = true; return syncing; }
  S.syncState = 'busy'; paintSync();
  syncing = (async () => {
    try {
      while (S.queue.length) {
        const ops = S.queue.slice(0, 40);
        await api({ action: 'batch', ops });
        S.queue.splice(0, ops.length);
        store.set('queue', S.queue);
      }
      const all = await api({ action: 'all' });
      if (!S.queue.length) { S.db = normalizeDb(all); store.set('db', S.db); }
      S.lastSync = Date.now(); store.set('lastSync', S.lastSync);
      S.syncState = 'idle'; S.syncError = '';
    } catch (e) {
      S.syncState = 'error'; S.syncError = e.message || String(e);
    }
  })().finally(() => {
    syncing = null;
    render();
    if (syncAgain) { syncAgain = false; sync(); }
  });
  return syncing;
}

function applyOp(op) {
  const t = S.db[op.sheet];
  if (op.op === 'upsert') {
    const i = t.findIndex(r => r.id === op.row.id);
    if (i >= 0) t[i] = op.row; else t.push(op.row);
  } else {
    S.db[op.sheet] = t.filter(r => r.id !== op.id);
  }
}

function mutate(ops) {
  ops.forEach(applyOp);
  S.queue.push(...ops);
  store.set('db', S.db); store.set('queue', S.queue);
  render();
  sync();
}

// ---------- التنقل ----------
function go(v) { S.stack.push(S.view); S.view = v; render(); window.scrollTo(0, 0); }
function back() { S.view = S.stack.pop() || null; render(); }
function setTab(t) { S.tab = t; S.view = null; S.stack = []; S.q = ''; render(); window.scrollTo(0, 0); }

function render() {
  let v = S.view || { name: S.tab };
  if ((v.name === 'customer' && !cust(v.id)) || (v.name === 'order' && !orderById(v.id))) {
    S.view = S.stack.pop() || null;
    v = S.view || { name: S.tab };
  }
  $('#app').innerHTML = VIEWS[v.name](v);
  document.querySelectorAll('#tabbar button').forEach(b => b.classList.toggle('on', b.dataset.tab === S.tab));
}

function paintSync() {
  const b = $('#syncBtn'); if (b) b.classList.toggle('spin', S.syncState === 'busy');
  const n = $('#syncNote'); if (n) n.outerHTML = syncNote();
}

// ---------- أجزاء الواجهة ----------
function rootTop(title, extra = '') {
  return `<header class="top"><h1>${esc(title)}</h1>${extra}
    <button class="icon-btn${S.syncState === 'busy' ? ' spin' : ''}" id="syncBtn" data-act="sync" aria-label="مزامنة">${I.sync}</button></header>
    ${syncNote()}`;
}
function subTop(title, action = '') {
  return `<header class="top"><button class="icon-btn" data-act="back" aria-label="رجوع">${I.back}</button>
    <h2>${esc(title)}</h2>${action || '<span class="spacer"></span>'}</header>`;
}
function syncNote() {
  let dot = '', txt = '';
  const pending = S.queue.length ? ` · ${S.queue.length} تغيير ينتظر` : '';
  if (!S.cfg.url) { dot = 'warn'; txt = 'غير متصل بالشيت — اضبط الإعدادات'; }
  else if (S.syncState === 'busy') { dot = 'warn'; txt = 'جاري المزامنة…'; }
  else if (S.syncState === 'error') { dot = 'err'; txt = 'ما صارت مزامنة: ' + S.syncError + pending; }
  else if (S.lastSync) {
    const d = new Date(S.lastSync);
    txt = `آخر مزامنة ${pad(d.getHours())}:${pad(d.getMinutes())}` + pending;
  } else { dot = 'warn'; txt = 'ما صارت مزامنة بعد'; }
  return `<div class="sync-note" id="syncNote"><span class="dot ${dot}"></span>${esc(txt)}</div>`;
}
function searchBox(ph) {
  return `<div class="search">${I.search}<input id="q" type="search" placeholder="${ph}" value="${esc(S.q)}" autocomplete="off"></div>`;
}
function custRow(c, showBal = true) {
  const bal = custBal(c.id);
  return `<button class="row" data-act="open" data-v="customer" data-id="${esc(c.id)}">
    <div class="avatar">${esc(initial(c.name))}</div>
    <div class="main"><div class="title">${esc(c.name)}</div><div class="sub">${esc(c.phone || 'بدون رقم')}</div></div>
    ${showBal && bal > 0 ? `<span class="badge b-debt">${money(bal)}</span>` : ''}${I.chev}</button>`;
}
function orderRow(o, withName = true) {
  const c = cust(o.customerId) || { name: '—' };
  const bal = orderBal(o);
  const badge = isLate(o) ? '<span class="badge b-late">متأخر</span>' : `<span class="badge b-${esc(o.status)}">${ST[o.status] || ''}</span>`;
  const title = withName ? esc(c.name) : `${num(o.qty) || 1} دشداشة · ${fmtDate(o.received)}`;
  const sub = withName ? `${num(o.qty) || 1} دشداشة · ${o.due ? 'التسليم ' + fmtDate(o.due) : 'بدون موعد'}` : (o.due ? 'التسليم ' + fmtDate(o.due) : 'بدون موعد');
  return `<button class="row" data-act="open" data-v="order" data-id="${esc(o.id)}">
    ${withName ? `<div class="avatar">${esc(initial(c.name))}</div>` : ''}
    <div class="main"><div class="title">${title}</div><div class="sub">${sub}</div></div>
    <div class="end">${badge}${bal > 0 ? `<span class="small pos">${money(bal)}</span>` : ''}</div></button>`;
}
function measureGrid(m) {
  if (!m) return '<div class="muted small">ما مسجلة قياسات</div>';
  return `<div class="mgrid">${MF.map(([k, t]) => `<div class="mcell"><span>${t}</span><b>${m[k] === '' || m[k] == null ? '—' : esc(m[k])}</b></div>`).join('')}</div>
    ${m.notes ? `<div class="note small mt">${esc(m.notes)}</div>` : ''}`;
}
const list = rows => rows.length ? `<div class="card list">${rows.join('')}</div>` : '';

// ---------- الواتساب ----------
function waPhone(p) {
  let d = normDigits(p).replace(/\D/g, '');
  if (d.startsWith('00')) d = d.slice(2);
  else if (d.startsWith('0')) d = '964' + d.slice(1);
  else if (d.length === 10 && d.startsWith('7')) d = '964' + d;
  return d;
}
const waLink = (phone, text) => `https://wa.me/${waPhone(phone)}?text=${encodeURIComponent(text)}`;
const shopLine = () => S.cfg.shop ? `\n${S.cfg.shop}` : '';
function msgReady(c, o) {
  const bal = orderBal(o);
  return `السلام عليكم ${c.name} 🌷\n${(num(o.qty) || 1) > 1 ? 'دشاديشك جاهزة' : 'دشداشتك جاهزة'} للاستلام.\n` +
    (bal > 0 ? `المبلغ المتبقي: ${money(bal)}` : 'الحساب مدفوع بالكامل ✅') + `\nشكراً لك.` + shopLine();
}
function msgCustomer(c) {
  const bal = custBal(c.id);
  return bal > 0
    ? `السلام عليكم ${c.name}\nنذكّرك بالمبلغ المتبقي: ${money(bal)}.\nشكراً لك.` + shopLine()
    : `السلام عليكم ${c.name}` + shopLine();
}

// ---------- الشاشات ----------
const LISTS = {
  customers() {
    const rows = S.db.Customers.filter(c => matches(c, S.q.trim())).sort((a, b) => String(a.name).localeCompare(String(b.name), 'ar'));
    return rows.length ? list(rows.map(c => custRow(c))) : `<div class="empty">${S.q ? 'ما لگيت زبون بهذا الاسم' : 'ما كو زبائن بعد'}</div>`;
  },
  orders() {
    const q = S.q.trim(), f = S.orderFilter;
    let rows = S.db.Orders.filter(o => {
      if (f === 'active' && o.status === 'delivered') return false;
      if (f === 'late' && !isLate(o)) return false;
      if (STATUSES.some(s => s[0] === f) && o.status !== f) return false;
      return !q || matches(cust(o.customerId) || {}, q);
    });
    rows = f === 'delivered' || f === 'all' ? rows.sort(byRecent) : rows.sort(byDue);
    return rows.length ? list(rows.map(o => orderRow(o))) : '<div class="empty">ما كو طلبات</div>';
  },
};

const VIEWS = {
  home() {
    const active = S.db.Orders.filter(o => o.status !== 'delivered');
    const ready = active.filter(o => o.status === 'ready').length;
    const debt = S.db.Customers.reduce((s, c) => s + Math.max(0, custBal(c.id)), 0);
    const upcoming = active.slice().sort(byDue).slice(0, 10);
    return rootTop(S.cfg.shop || 'الخياط', `<button class="icon-btn" data-act="settings" aria-label="الإعدادات">${I.gear}</button>`) +
      (!S.cfg.url ? `<div class="card"><h3>أهلاً 👋</h3><p style="margin:0 0 12px">حتى تنحفظ البيانات بـ Google Sheets، حط رابط السكربت والرمز السري.</p>
        <button class="btn primary" data-act="settings">${I.gear} الإعدادات</button></div>` : '') +
      `<div class="stats">
        <div class="stat card" data-act="tab" data-t="orders"><b>${active.length}</b><span>طلبات جارية</span></div>
        <div class="stat card"><b style="color:var(--green)">${ready}</b><span>جاهزة</span></div>
        <div class="stat card money"><b class="${debt > 0 ? 'pos' : ''}">${money(debt)}</b><span>ديون</span></div>
      </div>
      <div class="quick">
        <button class="btn" data-act="newCustomer">${I.plus} زبون جديد</button>
        <button class="btn primary" data-act="newOrder">${I.plus} طلب جديد</button>
      </div>
      <div class="card-head"><h3 style="margin-inline-start:4px">الطلبات الجارية</h3>${active.length > 10 ? '<button class="link" data-act="tab" data-t="orders">الكل</button>' : ''}</div>
      ${upcoming.length ? list(upcoming.map(o => orderRow(o))) : '<div class="card empty">ما كو طلبات جارية</div>'}`;
  },

  customers() {
    return rootTop('الزبائن', `<button class="icon-btn" data-act="newCustomer" aria-label="زبون جديد">${I.plus}</button>`) +
      searchBox('بحث بالاسم أو الرقم') + `<div id="results">${LISTS.customers()}</div>`;
  },

  orders() {
    const chips = [['active', 'الجارية'], ['late', 'متأخرة'], ...STATUSES, ['all', 'الكل']];
    return rootTop('الطلبات', `<button class="icon-btn" data-act="newOrder" aria-label="طلب جديد">${I.plus}</button>`) +
      searchBox('بحث باسم الزبون') +
      `<div class="chips">${chips.map(([k, t]) => `<button class="chip${S.orderFilter === k ? ' on' : ''}" data-act="filter" data-k="${k}">${t}</button>`).join('')}</div>
      <div id="results">${LISTS.orders()}</div>`;
  },

  debts() {
    const debtors = S.db.Customers.map(c => [c, custBal(c.id)]).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]);
    const total = debtors.reduce((s, x) => s + x[1], 0);
    const month = today().slice(0, 7);
    const collected = S.db.Payments.filter(p => String(p.date).startsWith(month)).reduce((s, p) => s + num(p.amount), 0);
    const recent = S.db.Payments.slice().sort((a, b) => String(b.date).localeCompare(String(a.date)) || String(b.id).localeCompare(String(a.id))).slice(0, 15);
    return rootTop('الحسابات') +
      `<div class="stats" style="grid-template-columns:1fr 1fr">
        <div class="stat card money"><b class="pos">${money(total)}</b><span>مجموع الديون</span></div>
        <div class="stat card money"><b class="zero">${money(collected)}</b><span>المقبوض هذا الشهر</span></div>
      </div>
      <h3 class="group-title">الزبائن اللي عليهم باقي (${debtors.length})</h3>
      ${debtors.length ? list(debtors.map(([c]) => custRow(c))) : '<div class="card empty">ما أحد عليه دين 👌</div>'}
      <h3 class="group-title">آخر الدفعات</h3>
      ${recent.length ? list(recent.map(p => {
        const c = cust(p.customerId) || { name: '—' };
        return `<button class="row" data-act="open" data-v="order" data-id="${esc(p.orderId)}">
          <div class="main"><div class="title">${esc(c.name)}</div><div class="sub">${fmtDate(p.date)}${p.note ? ' · ' + esc(p.note) : ''}</div></div>
          <b class="zero">${money(p.amount)}</b></button>`;
      })) : '<div class="card empty">ما كو دفعات</div>'}`;
  },

  customer(v) {
    const c = cust(v.id);
    const ms = custMeasures(c.id), m = ms[0];
    const orders = custOrders(c.id);
    const total = custTotal(c.id), paid = custPaid(c.id), bal = total - paid;
    return subTop(c.name, `<button class="icon-btn" data-act="editCustomer" aria-label="تعديل">${I.edit}</button>`) +
      `<div class="card">
        <dl class="kv">
          <dt>الهاتف</dt><dd dir="ltr" style="text-align:right">${esc(c.phone || '—')}</dd>
          ${c.address ? `<dt>العنوان</dt><dd>${esc(c.address)}</dd>` : ''}
          <dt>من</dt><dd>${fmtDate(c.created) || '—'}</dd>
        </dl>
        ${c.notes ? `<div class="note mt">${esc(c.notes)}</div>` : ''}
        ${c.phone ? `<div class="btns mt" style="margin-bottom:0">
          <a class="btn sm" style="width:100%" href="tel:${esc(normDigits(c.phone).replace(/[^\d+]/g, ''))}">${I.phone} اتصال</a>
          <a class="btn sm green" style="width:100%" href="${esc(waLink(c.phone, msgCustomer(c)))}" target="_blank" rel="noopener">${I.wa} واتساب</a></div>` : ''}
      </div>
      <div class="card"><h3>الحساب</h3><div class="money-grid">
        <div><span>الكلي</span><b>${money(total)}</b></div>
        <div><span>المدفوع</span><b class="zero">${money(paid)}</b></div>
        <div><span>الباقي</span><b class="${bal > 0 ? 'pos' : 'zero'}">${money(bal)}</b></div></div></div>
      <div class="card"><div class="card-head"><h3>القياسات ${m ? `<span class="small">(${fmtDate(m.date)})</span>` : ''}</h3>
        <button class="link" data-act="newMeasure">${m ? 'قياس جديد' : 'إضافة'}</button></div>
        ${measureGrid(m)}
        ${ms.length > 1 ? `<button class="link mt" data-act="toggleHist">${v.hist ? 'إخفاء' : 'عرض'} القياسات القديمة (${ms.length - 1})</button>
          ${v.hist ? ms.slice(1).map(x => `<div class="mt"><div class="small muted" style="margin-bottom:6px">${fmtDate(x.date)}</div>${measureGrid(x)}</div>`).join('') : ''}` : ''}
      </div>
      <button class="btn primary" data-act="newOrder" data-cid="${esc(c.id)}" style="margin-bottom:14px">${I.plus} طلب جديد لـ ${esc(c.name)}</button>
      ${orders.length ? `<h3 class="group-title">الطلبات (${orders.length})</h3>` + list(orders.map(o => orderRow(o, false))) : ''}
      <button class="btn danger" data-act="deleteCustomer">${I.trash} حذف الزبون</button>`;
  },

  order(v) {
    const o = orderById(v.id), c = cust(o.customerId) || { name: '—', phone: '' };
    const m = (o.measureId && measureById(o.measureId)) || latestMeasure(o.customerId);
    const pays = orderPayments(o.id), paid = orderPaid(o.id), bal = num(o.total) - paid;
    const si = STATUSES.findIndex(s => s[0] === o.status);
    return subTop(c.name, `<button class="icon-btn" data-act="editOrder" aria-label="تعديل">${I.edit}</button>`) +
      `<div class="card"><div class="card-head"><h3>الحالة</h3>
        ${isLate(o) ? '<span class="badge b-late">متأخر</span>' : ''}</div>
        <div class="steps">${STATUSES.map(([k, t], i) => `<button class="step${i === si ? ' cur' : i < si ? ' done' : ''}" data-act="status" data-k="${k}">${t}</button>`).join('')}</div>
        <dl class="kv mt"><dt>الاستلام</dt><dd>${fmtDate(o.received) || '—'}</dd><dt>التسليم</dt><dd>${fmtDate(o.due) || '—'}</dd>
          <dt>رقم الطلب</dt><dd>#${esc(String(o.id).slice(-4).toUpperCase())}</dd></dl>
      </div>
      <div class="card"><div class="card-head"><h3>الحساب</h3><button class="link" data-act="newPayment">+ دفعة</button></div>
        <div class="money-grid">
          <div><span>السعر</span><b>${money(o.total)}</b></div>
          <div><span>المدفوع</span><b class="zero">${money(paid)}</b></div>
          <div><span>الباقي</span><b class="${bal > 0 ? 'pos' : 'zero'}">${money(bal)}</b></div></div>
        ${pays.length ? `<div class="mt">${pays.map(p => `<div class="row" style="padding:10px 0">
          <div class="main"><div class="title">${money(p.amount)}</div><div class="sub">${fmtDate(p.date)}${p.note ? ' · ' + esc(p.note) : ''}</div></div>
          <button class="link" style="color:var(--red)" data-act="deletePayment" data-id="${esc(p.id)}" aria-label="حذف الدفعة">${'حذف'}</button></div>`).join('')}</div>` : ''}
      </div>
      <div class="card"><h3>الموديل</h3><dl class="kv">
        <dt>العدد</dt><dd>${num(o.qty) || 1} دشداشة</dd>
        ${MODEL.map(([k, t]) => o[k] ? `<dt>${t}</dt><dd>${esc(o[k])}</dd>` : '').join('')}
        ${o.fabric ? `<dt>القماش</dt><dd>${esc(o.fabric)}</dd>` : ''}
        ${o.color ? `<dt>اللون</dt><dd>${esc(o.color)}</dd>` : ''}
      </dl>${o.notes ? `<div class="note mt">${esc(o.notes)}</div>` : ''}</div>
      <div class="card"><h3>القياسات ${m ? `<span class="small">(${fmtDate(m.date)})</span>` : ''}</h3>${measureGrid(m)}</div>
      <div class="btns">
        ${c.phone ? `<a class="btn green" href="${esc(waLink(c.phone, o.status === 'ready' ? msgReady(c, o) : msgCustomer(c)))}" target="_blank" rel="noopener">${I.wa} واتساب</a>` : '<span></span>'}
        <button class="btn" data-act="print">${I.print} بطاقة للمعمل</button>
      </div>
      <button class="btn" data-act="open" data-v="customer" data-id="${esc(c.id)}" style="margin-bottom:14px">ملف الزبون</button>
      <button class="btn danger" data-act="deleteOrder">${I.trash} حذف الطلب</button>`;
  },
};

// ---------- الورقة المنبثقة ----------
function openSheet(title, body, { form = '', submit = 'حفظ', ctx = {} } = {}) {
  S.sheetCtx = ctx;
  const head = `<div class="sheet-head"><button type="button" class="link" data-act="closeSheet">إلغاء</button><h2>${esc(title)}</h2>
    ${form ? `<button type="submit" class="link"><b>${submit}</b></button>` : '<span style="min-width:60px"></span>'}</div>`;
  $('#sheet').innerHTML = form ? `<form data-form="${form}" novalidate autocomplete="off">${head}${body}</form>` : head + body;
  $('#sheetWrap').hidden = false;
  $('#sheet').scrollTop = 0;
  document.body.style.overflow = 'hidden';
}
function closeSheet() {
  $('#sheetWrap').hidden = true; $('#sheet').innerHTML = ''; S.sheetCtx = null;
  document.body.style.overflow = '';
  if (S.reloadPending) location.reload();
}
const field = (name, label, value = '', attrs = '') =>
  `<div class="field"><label for="f_${name}">${label}</label><input id="f_${name}" name="${name}" value="${esc(value)}" ${attrs}></div>`;
const area = (name, label, value = '') =>
  `<div class="field"><label for="f_${name}">${label}</label><textarea id="f_${name}" name="${name}" rows="2">${esc(value)}</textarea></div>`;
const measureFields = (m = {}) =>
  `<div class="mfields">${MF.map(([k, t]) => `<label><span>${t}</span><input name="m_${k}" inputmode="decimal" value="${esc(m[k] ?? '')}"></label>`).join('')}</div>`;
function readMeasures(f, cid) {
  const m = { id: uid(), customerId: cid, date: today(), notes: (f.m_notes || '').trim() };
  let any = false;
  MF.forEach(([k]) => { m[k] = measureVal(f['m_' + k]); if (m[k] !== '') any = true; });
  return any ? m : null;
}

function customerForm(c) {
  openSheet(c ? 'تعديل الزبون' : 'زبون جديد',
    `<div class="group">${field('name', 'الاسم', c?.name, 'required')}
      ${field('phone', 'الهاتف', c?.phone, 'type="tel" inputmode="tel" dir="ltr" style="text-align:right" placeholder="07xx xxx xxxx"')}
      ${field('address', 'العنوان', c?.address)}${area('notes', 'ملاحظات', c?.notes)}</div>
      ${c ? '' : `<h3 class="group-title">القياسات (اختياري)</h3>${measureFields()}
        <div class="group">${area('m_notes', 'ملاحظات القياس')}</div>`}`,
    { form: 'customer', ctx: { id: c?.id } });
  if (!c) setTimeout(() => $('#f_name')?.focus(), 300);
}

function measureForm(cid) {
  const last = latestMeasure(cid);
  openSheet('قياس جديد', `<p class="small muted" style="margin:0 6px 10px">${last ? 'معبّى من آخر قياس، عدّل اللي تغيّر.' : ''}</p>
    ${measureFields(last)}<div class="group">${area('m_notes', 'ملاحظات', last?.notes)}</div>`,
    { form: 'measure', ctx: { customerId: cid } });
}

function orderForm(cid, o) {
  const c = cust(cid);
  const m = (o && o.measureId && measureById(o.measureId)) || latestMeasure(cid);
  const seg = ([k, t, opts]) => {
    const cur = o ? o[k] : opts[0];
    return `<div class="opt"><span>${t}</span><div class="seg">${opts.map((x, i) =>
      `<input type="radio" name="${k}" id="r_${k}${i}" value="${esc(x)}"${cur === x ? ' checked' : ''}><label for="r_${k}${i}">${esc(x)}</label>`).join('')}</div></div>`;
  };
  openSheet(o ? 'تعديل الطلب' : `طلب جديد — ${c.name}`,
    `<div class="group">${field('qty', 'العدد', o ? o.qty : 1, 'inputmode="numeric"')}
      ${field('fabric', 'القماش', o?.fabric, 'placeholder="نوع القماش"')}${field('color', 'اللون', o?.color)}</div>
    <h3 class="group-title">الموديل</h3>${MODEL.map(seg).join('')}
    <h3 class="group-title">القياسات ${m ? '' : '(ما مسجلة سابقاً)'}</h3>${measureFields(m)}
    <h3 class="group-title">الحساب والمواعيد</h3>
    <div class="group">${field('total', 'السعر الكلي', o ? o.total : '', 'inputmode="numeric" placeholder="بالدينار"')}
      ${o ? '' : field('deposit', 'العربون', '', 'inputmode="numeric" placeholder="0"')}
      ${field('received', 'الاستلام', o ? o.received : today(), 'type="date"')}
      ${field('due', 'التسليم', o ? o.due : addDays(7), 'type="date"')}
      ${area('notes', 'ملاحظات', o?.notes)}</div>`,
    { form: 'order', ctx: { customerId: cid, id: o?.id } });
}

function paymentForm(o) {
  const bal = orderBal(o);
  openSheet('دفعة جديدة', `<div class="group">
      ${field('amount', 'المبلغ', bal > 0 ? bal : '', 'inputmode="numeric"')}
      ${field('date', 'التاريخ', today(), 'type="date"')}
      ${field('note', 'ملاحظة', '')}</div>
      <p class="small muted center">الباقي على الطلب: ${money(bal)}</p>`,
    { form: 'payment', ctx: { orderId: o.id } });
}

function pickCustomer() {
  openSheet('اختار الزبون', `<div class="search">${I.search}<input id="pq" type="search" placeholder="بحث بالاسم أو الرقم" autocomplete="off"></div>
    <button class="btn" data-act="newCustomer" style="margin-bottom:14px">${I.plus} زبون جديد</button>
    <div id="pickList">${pickList('')}</div>`);
}
function pickList(q) {
  const rows = S.db.Customers.filter(c => matches(c, q.trim())).sort((a, b) => String(a.name).localeCompare(String(b.name), 'ar')).slice(0, 60);
  return rows.length ? `<div class="card list">${rows.map(c => `<button class="row" data-act="pick" data-id="${esc(c.id)}">
    <div class="avatar">${esc(initial(c.name))}</div><div class="main"><div class="title">${esc(c.name)}</div>
    <div class="sub">${esc(c.phone || '')}</div></div>${I.chev}</button>`).join('')}</div>` : '<div class="empty">ما لگيت</div>';
}

function settingsForm() {
  openSheet('الإعدادات', `<div class="group">
      ${field('shop', 'اسم المحل', S.cfg.shop, 'placeholder="يطلع بالرسائل والبطاقة"')}
      ${field('url', 'رابط السكربت', S.cfg.url, 'dir="ltr" placeholder="https://script.google.com/macros/s/…/exec" autocapitalize="off" autocorrect="off" spellcheck="false"')}
      ${field('pin', 'الرمز السري', S.cfg.pin, 'type="password" autocapitalize="off"')}</div>
    <button type="button" class="btn" data-act="testConn" style="margin-bottom:10px">فحص الاتصال</button>
    <div class="card small"><dl class="kv">
      <dt>الزبائن</dt><dd>${S.db.Customers.length}</dd><dt>الطلبات</dt><dd>${S.db.Orders.length}</dd>
      <dt>تغييرات تنتظر</dt><dd>${S.queue.length}</dd></dl></div>
    <button type="button" class="btn" data-act="updateApp" style="margin-bottom:10px">${I.sync} تحديث التطبيق</button>
    <button type="button" class="btn danger" data-act="resetLocal">مسح النسخة المحلية وإعادة التحميل</button>
    <p class="small muted center">البيانات الأصلية محفوظة بـ Google Sheets · الإصدار ${APP_VERSION}</p>`,
    { form: 'settings' });
}

function printOrder(o) {
  const c = cust(o.customerId) || { name: '—', phone: '' };
  const m = (o.measureId && measureById(o.measureId)) || latestMeasure(o.customerId) || {};
  $('#print').innerHTML = `<h1>${esc(S.cfg.shop || 'بطاقة خياطة')}</h1>
    <p>الزبون: <b>${esc(c.name)}</b> — ${esc(c.phone || '')}</p>
    <p>طلب #${esc(String(o.id).slice(-4).toUpperCase())} · الاستلام ${fmtDate(o.received)} · التسليم <b>${fmtDate(o.due) || '—'}</b> · العدد <b>${num(o.qty) || 1}</b></p>
    ${[MF.slice(0, 7), MF.slice(7)].map(part => `<table><tr>${part.map(([, t]) => `<th>${t}</th>`).join('')}</tr>
      <tr>${part.map(([k]) => `<td>${esc(m[k] ?? '')}</td>`).join('')}</tr></table>`).join('')}
    <table><tr>${MODEL.map(([, t]) => `<th>${t}</th>`).join('')}<th>القماش</th><th>اللون</th></tr>
      <tr>${MODEL.map(([k]) => `<td>${esc(o[k] || '')}</td>`).join('')}<td>${esc(o.fabric || '')}</td><td>${esc(o.color || '')}</td></tr></table>
    ${m.notes ? `<p>ملاحظات القياس: ${esc(m.notes)}</p>` : ''}${o.notes ? `<p>ملاحظات: ${esc(o.notes)}</p>` : ''}`;
  window.print();
}

let toastT;
function toast(msg, err = false) {
  const t = $('#toast');
  t.textContent = msg; t.className = 'toast glass-strong' + (err ? ' err' : ''); t.hidden = false;
  clearTimeout(toastT); toastT = setTimeout(() => { t.hidden = true; }, 2400);
}

// ---------- حفظ النماذج ----------
const FORMS = {
  customer(f, ctx) {
    const name = (f.name || '').trim();
    if (!name) return toast('اكتب اسم الزبون', true);
    const old = ctx.id ? cust(ctx.id) : null;
    const c = { ...(old || {}), id: old ? old.id : uid(), name, phone: normDigits(f.phone).trim(),
      address: (f.address || '').trim(), notes: (f.notes || '').trim(), created: old ? old.created : today() };
    const ops = [up('Customers', c)];
    if (!old) { const m = readMeasures(f, c.id); if (m) ops.push(up('Measures', m)); }
    closeSheet(); mutate(ops);
    if (!old) go({ name: 'customer', id: c.id });
    toast('انحفظ ✅');
  },
  measure(f, ctx) {
    const m = readMeasures(f, ctx.customerId);
    if (!m) return toast('اكتب قياس واحد على الأقل', true);
    closeSheet(); mutate([up('Measures', m)]); toast('انحفظ القياس ✅');
  },
  order(f, ctx) {
    const old = ctx.id ? orderById(ctx.id) : null, cid = ctx.customerId;
    const ops = [];
    const base = (old && old.measureId && measureById(old.measureId)) || latestMeasure(cid);
    let measureId = base ? base.id : '';
    const m = readMeasures(f, cid);
    if (m) {
      if (base) m.notes = base.notes || '';
      if (!base || MF.some(([k]) => String(m[k]) !== String(base[k] ?? ''))) { ops.push(up('Measures', m)); measureId = m.id; }
    }
    const o = { ...(old || {}), id: old ? old.id : uid(), customerId: cid, measureId, qty: num(f.qty) || 1,
      fabric: (f.fabric || '').trim(), color: (f.color || '').trim(), total: num(f.total),
      status: old ? old.status : 'received', received: f.received || today(), due: f.due || '', notes: (f.notes || '').trim() };
    MODEL.forEach(([k]) => { o[k] = f[k] || ''; });
    ops.push(up('Orders', o));
    const dep = num(f.deposit);
    if (!old && dep > 0) ops.push(up('Payments', { id: uid(), orderId: o.id, customerId: cid, amount: dep, date: today(), note: 'عربون' }));
    closeSheet(); mutate(ops);
    if (!old) go({ name: 'order', id: o.id });
    toast('انحفظ الطلب ✅');
  },
  payment(f, ctx) {
    const amount = num(f.amount);
    if (amount <= 0) return toast('اكتب المبلغ', true);
    const o = orderById(ctx.orderId);
    closeSheet();
    mutate([up('Payments', { id: uid(), orderId: o.id, customerId: o.customerId, amount, date: f.date || today(), note: (f.note || '').trim() })]);
    toast('انسجلت الدفعة ✅');
  },
  settings(f) {
    S.cfg = { shop: (f.shop || '').trim(), url: (f.url || '').trim(), pin: (f.pin || '').trim() };
    store.set('cfg', S.cfg);
    closeSheet(); render(); sync(); toast('انحفظت الإعدادات');
  },
};

// ---------- الأزرار ----------
const ACT = {
  back, closeSheet,
  tab: d => setTab(d.t),
  open: d => go({ name: d.v, id: d.id }),
  sync: () => sync(),
  settings: settingsForm,
  filter: d => { S.orderFilter = d.k; render(); },
  newCustomer: () => customerForm(null),
  editCustomer: () => customerForm(cust(S.view.id)),
  newMeasure: () => measureForm(S.view.id),
  toggleHist: () => { S.view = { ...S.view, hist: !S.view.hist }; render(); },
  newOrder: d => {
    const cid = d.cid || (S.view && S.view.name === 'customer' ? S.view.id : null);
    if (cid) orderForm(cid); else pickCustomer();
  },
  pick: d => { closeSheet(); orderForm(d.id); },
  editOrder: () => { const o = orderById(S.view.id); orderForm(o.customerId, o); },
  newPayment: () => paymentForm(orderById(S.view.id)),
  print: () => printOrder(orderById(S.view.id)),
  status(d) {
    const o = orderById(S.view.id);
    if (!o || o.status === d.k) return;
    const n = { ...o, status: d.k };
    mutate([up('Orders', n)]);
    const c = cust(o.customerId);
    if (d.k === 'ready' && c && c.phone && confirm('تبعث رسالة واتساب للزبون إن الطلب جاهز؟')) window.open(waLink(c.phone, msgReady(c, n)), '_blank');
    if (d.k === 'delivered') {
      const bal = orderBal(n);
      if (bal > 0 && confirm(`باقي ${money(bal)} على الطلب.\nتسجّل إنه دفع المبلغ الباقي هسه؟`)) {
        mutate([up('Payments', { id: uid(), orderId: o.id, customerId: o.customerId, amount: bal, date: today(), note: 'عند التسليم' })]);
      }
    }
  },
  deletePayment(d) {
    const p = S.db.Payments.find(x => x.id === d.id);
    if (p && confirm(`تحذف دفعة ${money(p.amount)}؟`)) mutate([rm('Payments', p.id)]);
  },
  deleteOrder() {
    const o = orderById(S.view.id);
    if (!confirm('تحذف هذا الطلب ودفعاته؟')) return;
    mutate([...orderPayments(o.id).map(p => rm('Payments', p.id)), rm('Orders', o.id)]);
    toast('انحذف الطلب');
  },
  deleteCustomer() {
    const c = cust(S.view.id);
    const os = custOrders(c.id);
    if (!confirm(`تحذف ${c.name}${os.length ? ` مع ${os.length} طلب وكل دفعاته وقياساته` : ''}؟\nما تگدر ترجعه.`)) return;
    mutate([
      ...S.db.Payments.filter(p => p.customerId === c.id).map(p => rm('Payments', p.id)),
      ...os.map(o => rm('Orders', o.id)),
      ...custMeasures(c.id).map(m => rm('Measures', m.id)),
      rm('Customers', c.id),
    ]);
    toast('انحذف الزبون');
  },
  async testConn() {
    const cfg = { url: $('#f_url').value.trim(), pin: $('#f_pin').value.trim() };
    try { await api({ action: 'ping' }, cfg); toast('الاتصال شغّال ✅'); }
    catch (e) { toast(e.message || 'فشل الاتصال', true); }
  },
  async updateApp() {
    toast('جاري التحديث…');
    try {
      const regs = navigator.serviceWorker ? await navigator.serviceWorker.getRegistrations() : [];
      await Promise.all(regs.map(r => r.unregister()));
      if (window.caches) await Promise.all((await caches.keys()).map(k => caches.delete(k)));
    } catch { /* نكمل بإعادة التحميل */ }
    location.replace(location.pathname + '?u=' + Date.now());
  },
  resetLocal() {
    if (S.queue.length && !confirm(`عندك ${S.queue.length} تغيير بعده ما وصل للشيت وراح يضيع. تكمل؟`)) return;
    if (!S.queue.length && !confirm('تمسح النسخة المحلية وتحمّل من الشيت من جديد؟')) return;
    S.db = emptyDb(); S.queue = []; store.set('db', S.db); store.set('queue', S.queue);
    closeSheet(); render(); sync();
  },
};

document.addEventListener('click', e => {
  const tab = e.target.closest('[data-tab]');
  if (tab) return setTab(tab.dataset.tab);
  const el = e.target.closest('[data-act]');
  if (!el || !ACT[el.dataset.act]) return;
  e.preventDefault();
  ACT[el.dataset.act](el.dataset);
});

document.addEventListener('submit', e => {
  const form = e.target.closest('form[data-form]');
  if (!form) return;
  e.preventDefault();
  FORMS[form.dataset.form](Object.fromEntries(new FormData(form)), S.sheetCtx || {});
});

document.addEventListener('input', e => {
  if (e.target.id === 'q') {
    S.q = e.target.value;
    const name = (S.view || { name: S.tab }).name;
    if (LISTS[name]) $('#results').innerHTML = LISTS[name]();
  } else if (e.target.id === 'pq') {
    $('#pickList').innerHTML = pickList(e.target.value);
  }
});

// ---------- التشغيل ----------
render();
sync();
window.addEventListener('online', () => sync());
if ('serviceWorker' in navigator) {
  // إذا وصلت نسخة جديدة، يعيد التحميل مرة وحدة حتى تشتغل
  const hadController = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadController || S.reloadPending) return;
    S.reloadPending = true;
    if ($('#sheetWrap').hidden) location.reload(); // وإذا نموذج مفتوح، ينتظر لحد ما يتسكّر
  });
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).catch(() => {});
}
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState !== 'visible') return;
  sync();
  // الآيفون يرجّع الصفحة من الذاكرة، فنفحص إذا اكو نسخة جديدة كل ما ينفتح التطبيق
  if (navigator.serviceWorker) navigator.serviceWorker.getRegistration().then(r => r && r.update()).catch(() => {});
});
