'use strict';
/* ============ تطبيق الخياط ============ */
const APP_VERSION = 11;

// ---------- الإعدادات الثابتة ----------
const MF = [ // القياسات (ثابتة لكل دشاديش الطلب)
  ['length', 'الطول'], ['shoulder', 'الكتف'], ['sleeve', 'الردن'], ['sleeveWidth', 'عرض الردن'],
  ['neck', 'الرقبة'], ['chest', 'الصدر'], ['netChest', 'صافي الصدر'], ['netBack', 'صافي الظهر'],
  ['belly', 'البطن'], ['hips', 'الحوض'], ['kneeWidth', 'عرض الركبة'], ['hem', 'الذيال'],
  ['bazmaLength', 'طول البزمة'], ['bazmaWidth', 'عرض البزمة'],
];
const MODEL = [ // خيارات كل دشداشة
  ['collar', 'الياخة', ['نص ياخة', 'نص ياخة وسط', 'نص ياخة عالية', 'ياخة كاملة قطرية', 'ياخة كاملة عادية']],
  ['sleeveType', 'نوع الردن', ['كبك قوس', 'كبك مثلث', 'كبك دور', 'كبك عدل', 'ردن عالي', 'بزمة طباقية', 'بزمة دكم']],
  ['chestPocket', 'جيب الصدر', ['مسطرة', 'رسمي', 'بدون جيب']],
  ['sidePocket', 'الجيوب الجانبية', ['عادي', 'معلّك']],
  ['closure', 'الزيك', ['مسطرة دكم', 'سحابة', 'بارز رسمي لاصق', 'بارز رسمي عادي', 'زيك مخفي رسمي']],
];
const ITEM_TEXT = [['fabric', 'القماش'], ['color', 'اللون']];
const STATUSES = [['received', 'مستلم'], ['sewing', 'قيد الخياطة'], ['ready', 'جاهز'], ['delivered', 'مُسلَّم']];
const ST = Object.fromEntries(STATUSES);
const TABLES = ['Customers', 'Measures', 'Orders', 'Items', 'Payments', 'Fabrics', 'Workers', 'Expenses', 'Config'];

// المظهر
const UI_DEFAULT = { theme: 'auto', accent: 'blue', size: 'm', font: 'system', wa: 'wa' };
const THEMES = { auto: 'تلقائي', light: 'فاتح', dark: 'داكن' };
const ACCENTS = { blue: ['أزرق', '#0a7cff'], teal: ['فيروزي', '#0e9aa7'], purple: ['بنفسجي', '#7c4dff'], pink: ['وردي', '#e0457b'], brown: ['بني', '#a0662b'] };
const SIZES = { s: ['صغير', 0.9], m: ['عادي', 1], l: ['كبير', 1.12], xl: ['كبير جداً', 1.25] };
const FONTS = {
  system: ['خط الآيفون', '-apple-system, "SF Arabic", system-ui, "Segoe UI", Tahoma, sans-serif', ''],
  cairo: ['Cairo', '"Cairo", sans-serif', 'Cairo:wght@400;600;700;800'],
  tajawal: ['Tajawal', '"Tajawal", sans-serif', 'Tajawal:wght@400;500;700;800'],
  almarai: ['Almarai', '"Almarai", sans-serif', 'Almarai:wght@400;700;800'],
  plex: ['IBM Plex', '"IBM Plex Sans Arabic", sans-serif', 'IBM+Plex+Sans+Arabic:wght@400;500;600;700'],
  kufi: ['Noto Kufi', '"Noto Kufi Arabic", sans-serif', 'Noto+Kufi+Arabic:wght@400;600;800'],
};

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
  share: '<svg viewBox="0 0 24 24"><path d="M12 3v13M7 8l5-5 5 5"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg>',
  camera: '<svg viewBox="0 0 24 24"><path d="M3 8a2 2 0 0 1 2-2h2l2-2h6l2 2h2a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><circle cx="12" cy="13" r="3.5"/></svg>',
  copy: '<svg viewBox="0 0 24 24"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></svg>',
  search: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>',
  trash: '<svg viewBox="0 0 24 24"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>',
};

// ---------- التخزين المحلي ----------
const store = {
  get(k, d) { try { const v = localStorage.getItem('kh_' + k); return v == null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('kh_' + k, JSON.stringify(v)); return true; } catch { return false; } },
};
const emptyDb = () => Object.fromEntries(TABLES.map(t => [t, []]));

const S = {
  db: normalizeDb(store.get('db', null)),
  queue: store.get('queue', []),
  cfg: Object.assign({ url: '', pin: '', shop: '' }, store.get('cfg', {})),
  ui: Object.assign({}, UI_DEFAULT, store.get('ui', {})),
  lastSync: store.get('lastSync', null),
  meta: store.get('meta', {}),
  syncState: 'idle', syncError: '',
  tab: 'home', view: null, stack: [],
  q: '', orderFilter: 'active', sheetCtx: null, draft: null, reloadPending: false,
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
const unphoto = id => ({ op: 'unphoto', id });
const orderNo = o => '#' + String(o.id).slice(-4).toUpperCase();
// 12 حرف/رقم = أكثر من 4 مليون مليار احتمال، فما ينخمّن، والرابط يبقى قصير
const newToken = () => Array.from(crypto.getRandomValues(new Uint8Array(12)), b => 'abcdefghijklmnopqrstuvwxyz0123456789'[b % 36]).join('');

// إعدادات مشتركة محفوظة بالشيت (تبويب الإعدادات) حتى توصل لكل جهاز
const cfgVal = (k, d = '') => { const r = S.db.Config.find(x => x.id === k); return r && r.value !== '' ? r.value : d; };
const cfgOp = (k, v) => up('Config', { id: k, value: String(v ?? '') });
const shopName = () => cfgVal('shop', S.cfg.shop || '');

// ---------- قراءة البيانات ----------
const cust = id => S.db.Customers.find(c => c.id === id);
const orderById = id => S.db.Orders.find(o => o.id === id);
const measureById = id => S.db.Measures.find(m => m.id === id);
const custMeasures = cid => S.db.Measures.filter(m => m.customerId === cid)
  .sort((a, b) => String(b.date).localeCompare(String(a.date)) || String(b.id).localeCompare(String(a.id)));
const latestMeasure = cid => custMeasures(cid)[0];
const orderMeasure = o => (o.measureId && measureById(o.measureId)) || latestMeasure(o.customerId);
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
/** توحيد الكتابة العربية حتى البحث (بالكتابة أو بالصوت) ما يفرّق بين أ/ا، ة/ه، ى/ي والتشكيل */
const normAr = s => normDigits(s).toLowerCase()
  .replace(/[ً-ٰٟـ]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه')
  .replace(/ى/g, 'ي').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي').replace(/[.,،؟?!]/g, ' ').replace(/\s+/g, ' ').trim();
function matches(c, q) {
  if (!q) return true;
  const name = normAr(c.name), nq = normAr(q);
  if (!nq) return true;
  const qd = normDigits(q).replace(/\D/g, '');
  return nq.split(' ').every(w => name.includes(w))        // كل الكلمات بأي ترتيب
    || name.replace(/ /g, '').includes(nq.replace(/ /g, '')) // عبدالله = عبد الله
    || (qd.length >= 3 && normDigits(c.phone).replace(/\D/g, '').includes(qd));
}

/** دشاديش الطلب. الطلبات القديمة (قبل الإصدار 4) تفاصيلها بالطلب نفسه فتنعرض كدشداشة وحدة */
function orderItems(o) {
  const its = S.db.Items.filter(i => i.orderId === o.id).sort((a, b) => num(a.n) - num(b.n));
  if (its.length) return its;
  if (MODEL.some(([k]) => o[k]) || o.fabric || o.color) {
    return [{ id: '', legacy: true, ...Object.fromEntries(MODEL.map(([k]) => [k, o[k] || ''])),
      fabric: o.fabric || '', color: o.color || '', price: o.total, fabricPhoto: '', notes: '' }];
  }
  return [];
}
const orderCount = o => orderItems(o).length || num(o.qty) || 1;
const pieces = n => n === 1 ? 'دشداشة' : n === 2 ? 'دشداشتين' : `${n} دشاديش`;

// ---------- الصور (تنحفظ بـ Google Drive وتنخزن بالجهاز) ----------
const photoMem = {}, photoWait = {};
let photoActive = 0; const photoQ = [];
const photoSlot = () => new Promise(r => { if (photoActive < 3) { photoActive++; r(); } else photoQ.push(r); });
const photoFree = () => { const n = photoQ.shift(); if (n) n(); else photoActive--; };
const photoKey = id => new Request('photo/' + id);

async function photoPut(id, blob) {
  photoMem[id] = URL.createObjectURL(blob);
  try { const c = await caches.open('kh-photos'); await c.put(photoKey(id), new Response(blob, { headers: { 'Content-Type': blob.type } })); } catch { /* بدون كاش */ }
}
function photoURL(id) {
  if (!id) return Promise.resolve(null);
  if (photoMem[id]) return Promise.resolve(photoMem[id]);
  if (photoWait[id]) return photoWait[id];
  return photoWait[id] = (async () => {
    try {
      const c = await caches.open('kh-photos'); const r = await c.match(photoKey(id));
      if (r) return photoMem[id] = URL.createObjectURL(await r.blob());
    } catch { /* نكمل من الشيت */ }
    if (!S.cfg.url) return null;
    await photoSlot();
    try {
      const res = await api({ action: 'photo', id });
      if (!res) return null;
      const bin = atob(res.data), arr = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
      await photoPut(id, new Blob([arr], { type: res.mime || 'image/jpeg' }));
      return photoMem[id];
    } catch { return null; } finally { photoFree(); delete photoWait[id]; }
  })();
}
function hydrate(root = document) {
  root.querySelectorAll('img[data-photo]:not([data-done])').forEach(img => {
    img.dataset.done = '1';
    photoURL(img.dataset.photo).then(u => { if (u) img.src = u; });
  });
}
function compressImage(file, max = 1100, q = 0.72) {
  return new Promise((res, rej) => {
    const url = URL.createObjectURL(file), img = new Image();
    img.onload = () => {
      const s = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
      const c = document.createElement('canvas');
      c.width = Math.round(img.naturalWidth * s); c.height = Math.round(img.naturalHeight * s);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      c.toBlob(b => b ? res(b) : rej(new Error('ما گدرت أضغط الصورة')), 'image/jpeg', q);
    };
    img.onerror = () => { URL.revokeObjectURL(url); rej(new Error('ما گدرت أقرا الصورة')); };
    img.src = url;
  });
}
const blobToB64 = blob => new Promise((res, rej) => {
  const r = new FileReader(); r.onload = () => res(String(r.result).split(',')[1]); r.onerror = rej; r.readAsDataURL(blob);
});
const pendingPhotos = {}; // صور جديدة تنتظر الحفظ
async function photoOps(ids) {
  const ops = [];
  for (const id of ids) {
    if (!id || !pendingPhotos[id]) continue;
    ops.push({ op: 'photo', id, mime: 'image/jpeg', data: await blobToB64(pendingPhotos[id]) });
    delete pendingPhotos[id];
  }
  return ops;
}
const photoImg = (id, cls = '') => id ? `<img data-photo="${esc(id)}" class="${cls}" alt="">` : '';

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
        // دفعة بحجم معقول (الصور كبيرة)
        let n = 0, size = 0;
        while (n < S.queue.length && n < 40 && (n === 0 || size + JSON.stringify(S.queue[n]).length < 3e6)) {
          size += JSON.stringify(S.queue[n]).length; n++;
        }
        await api({ action: 'batch', ops: S.queue.slice(0, n) });
        S.queue.splice(0, n);
        store.set('queue', S.queue);
      }
      const all = await api({ action: 'all' });
      if (!S.queue.length) { S.db = normalizeDb(all); store.set('db', S.db); }
      S.meta = all._meta || {}; store.set('meta', S.meta);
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
  } else if (op.op === 'remove') {
    S.db[op.sheet] = t.filter(r => r.id !== op.id);
  }
}

function mutate(ops) {
  ops.forEach(applyOp);
  S.queue.push(...ops);
  store.set('db', S.db);
  if (!store.set('queue', S.queue)) toast('الذاكرة ممتلئة، خلي النت شغّال حتى تنحفظ الصور', true);
  render();
  sync();
}

// ---------- المظهر ----------
function applyUI() {
  const root = document.documentElement, ui = S.ui;
  if (ui.theme === 'auto') delete root.dataset.theme; else root.dataset.theme = ui.theme;
  root.style.setProperty('--accent', (ACCENTS[ui.accent] || ACCENTS.blue)[1]);
  root.style.setProperty('--zoom', (SIZES[ui.size] || SIZES.m)[1]);
  const f = FONTS[ui.font] || FONTS.system;
  root.style.setProperty('--font', f[1]);
  if (f[2]) {
    const href = `https://fonts.googleapis.com/css2?family=${f[2]}&display=swap`;
    let link = $('#gfont');
    if (!link) { link = document.createElement('link'); link.id = 'gfont'; link.rel = 'stylesheet'; document.head.appendChild(link); }
    if (link.href !== href) link.href = href;
  }
  requestAnimationFrame(() => {
    const bg = getComputedStyle(root).getPropertyValue('--bg').trim();
    document.querySelectorAll('meta[name=theme-color]').forEach(m => m.setAttribute('content', bg));
  });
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
  hydrate($('#app'));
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
const micBtn = target => `<button type="button" class="mic" data-act="voice" data-for="${target}" aria-label="بحث بالصوت">
  <svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg></button>`;
function searchBox(ph) {
  return `<div class="search">${I.search}<input id="q" type="search" placeholder="${ph}" value="${esc(S.q)}" autocomplete="off">${micBtn('q')}</div>`;
}
const avatar = (c, cls = 'avatar') => `<div class="${cls}">${esc(initial(c.name))}${photoImg(c.photo)}</div>`;
function custRow(c, showBal = true) {
  const bal = custBal(c.id);
  return `<button class="row" data-act="open" data-v="customer" data-id="${esc(c.id)}">
    ${avatar(c)}
    <div class="main"><div class="title">${esc(c.name)}</div><div class="sub">${esc(c.phone || 'بدون رقم')}</div></div>
    ${showBal && bal > 0 ? `<span class="badge b-debt">${money(bal)}</span>` : ''}${I.chev}</button>`;
}
function orderRow(o, withName = true) {
  const c = cust(o.customerId) || { name: '—' };
  const bal = orderBal(o), n = orderCount(o);
  const badge = isLate(o) ? '<span class="badge b-late">متأخر</span>' : `<span class="badge b-${esc(o.status)}">${ST[o.status] || ''}</span>`;
  const due = o.due ? 'التسليم ' + fmtDate(o.due) : 'بدون موعد';
  return `<button class="row" data-act="open" data-v="order" data-id="${esc(o.id)}">
    ${withName ? avatar(c) : ''}
    <div class="main"><div class="title">${withName ? esc(c.name) : `${pieces(n)} · ${fmtDate(o.received)}`}</div>
      <div class="sub">${withName ? `${pieces(n)} · ${due}` : due}</div></div>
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
/**
 * واتساب الأعمال بالآيفون ما يقبل روابط مباشرة، فإذا مختار "الأعمال" بالإعدادات
 * نفتح قائمة المشاركة مال الآيفون بالرسالة، والمستخدم يختار واتساب الأعمال والمحادثة.
 */
function shareWa(url) {
  const text = new URL(url).searchParams.get('text') || '';
  navigator.share({ text }).catch(e => { if (e.name !== 'AbortError') window.open(url, '_blank'); });
}
const useShare = () => S.ui.wa === 'biz' && !!navigator.share;
function openWa(url) { if (useShare()) shareWa(url); else window.open(url, '_blank'); }
document.addEventListener('click', e => {
  const a = e.target.closest && e.target.closest('a[href^="https://wa.me/"]');
  if (!a || !useShare()) return;
  e.preventDefault(); // بدون stopPropagation حتى علامة "انبعث" بالحملات تشتغل
  shareWa(a.getAttribute('href'));
}, true);
const shopLine = () => shopName() ? `\n${shopName()}` : '';
function msgReady(c, o) {
  const bal = orderBal(o), n = orderCount(o);
  return `السلام عليكم ${c.name} 🌷\n${n > 1 ? `دشاديشك (${n}) جاهزة` : 'دشداشتك جاهزة'} للاستلام.\n` +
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
      const no = q.replace('#', '').toUpperCase();
      return !q || matches(cust(o.customerId) || {}, q) || (no.length >= 2 && orderNo(o).includes(no));
    });
    rows = f === 'delivered' || f === 'all' ? rows.sort(byRecent) : rows.sort(byDue);
    return rows.length ? list(rows.map(o => orderRow(o))) : '<div class="empty">ما كو طلبات</div>';
  },
};

function itemDetails(it) {
  return `<dl class="kv">${MODEL.map(([k, t]) => it[k] ? `<dt>${t}</dt><dd>${esc(it[k])}</dd>` : '').join('')}
    ${ITEM_TEXT.map(([k, t]) => it[k] ? `<dt>${t}</dt><dd>${esc(it[k])}</dd>` : '').join('')}
    ${num(it.price) ? `<dt>السعر</dt><dd>${money(it.price)}</dd>` : ''}</dl>
    ${it.notes ? `<div class="note small mt">${esc(it.notes)}</div>` : ''}`;
}

const VIEWS = {
  home() {
    const active = S.db.Orders.filter(o => o.status !== 'delivered');
    const ready = active.filter(o => o.status === 'ready').length;
    const debt = S.db.Customers.reduce((s, c) => s + Math.max(0, custBal(c.id)), 0);
    const upcoming = active.slice().sort(byDue).slice(0, 10);
    return rootTop(shopName() || 'الخياط', `<button class="icon-btn" data-act="settings" aria-label="الإعدادات">${I.gear}</button>`) +
      (typeof homeAlerts === 'function' ? homeAlerts() : '') +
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
      searchBox('بحث باسم الزبون أو رقم الطلب') +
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
        <div class="cust-head">
          <div class="avatar-lg"${c.photo ? ` data-act="viewPhoto" data-id="${esc(c.photo)}"` : ' data-act="editCustomer"'}>${esc(initial(c.name))}${photoImg(c.photo)}</div>
          <dl class="kv">
            <dt>الهاتف</dt><dd dir="ltr" style="text-align:right">${esc(c.phone || '—')}</dd>
            ${c.address ? `<dt>العنوان</dt><dd>${esc(c.address)}</dd>` : ''}
            <dt>من</dt><dd>${fmtDate(c.created) || '—'}</dd>
          </dl>
        </div>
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
    const m = orderMeasure(o), items = orderItems(o);
    const pays = orderPayments(o.id), paid = orderPaid(o.id), bal = num(o.total) - paid;
    const si = STATUSES.findIndex(s => s[0] === o.status);
    return subTop(c.name, `<button class="icon-btn" data-act="editOrder" aria-label="تعديل">${I.edit}</button>`) +
      `<div class="card"><div class="card-head"><h3>الحالة</h3>
        ${isLate(o) ? '<span class="badge b-late">متأخر</span>' : ''}</div>
        <div class="steps">${STATUSES.map(([k, t], i) => `<button class="step${i === si ? ' cur' : i < si ? ' done' : ''}" data-act="status" data-k="${k}">${t}</button>`).join('')}</div>
        <dl class="kv mt"><dt>الاستلام</dt><dd>${fmtDate(o.received) || '—'}</dd><dt>التسليم</dt><dd>${fmtDate(o.due) || '—'}</dd>
          <dt>رقم الطلب</dt><dd>${esc(orderNo(o))}</dd></dl>
        ${o.notes ? `<div class="note mt">${esc(o.notes)}</div>` : ''}
      </div>
      <div class="card"><div class="card-head"><h3>الحساب</h3><button class="link" data-act="newPayment">+ دفعة</button></div>
        <div class="money-grid">
          <div><span>السعر</span><b>${money(o.total)}</b></div>
          <div><span>المدفوع</span><b class="zero">${money(paid)}</b></div>
          <div><span>الباقي</span><b class="${bal > 0 ? 'pos' : 'zero'}">${money(bal)}</b></div></div>
        ${pays.length ? `<div class="mt">${pays.map(p => `<div class="row" style="padding:10px 0">
          <div class="main"><div class="title">${money(p.amount)}</div><div class="sub">${fmtDate(p.date)}${p.note ? ' · ' + esc(p.note) : ''}</div></div>
          <span class="row-acts"><button class="link" data-act="receipt" data-id="${esc(p.id)}">وصل</button>
          <button class="link" style="color:var(--red)" data-act="deletePayment" data-id="${esc(p.id)}">حذف</button></span></div>`).join('')}</div>` : ''}
      </div>
      <h3 class="group-title">${items.length ? pieces(items.length) : 'الدشاديش'}</h3>
      ${items.length ? items.map((it, i) => `<div class="card item-view">
        <div class="iv-draw">${robeSVG(it)}</div>
        <div class="iv-info"><div class="iv-title">دشداشة ${i + 1}</div>${itemDetails(it)}
          ${it.id && typeof workerSelect === 'function' ? workerSelect(it) : ''}
          ${it.fabricPhoto ? `<div class="fabric-thumb" data-act="viewPhoto" data-id="${esc(it.fabricPhoto)}">${photoImg(it.fabricPhoto)}</div>` : ''}</div>
      </div>`).join('') : '<div class="card empty">ما كو تفاصيل، اضغط تعديل وضيف دشداشة</div>'}
      <div class="card"><h3>القياسات ${m ? `<span class="small">(${fmtDate(m.date)})</span>` : ''}</h3>${measureGrid(m)}</div>
      <div class="btns">
        <button class="btn primary" data-act="shareOrder">${I.share} مشاركة / طباعة</button>
        ${c.phone ? `<a class="btn green" href="${esc(waLink(c.phone, o.status === 'ready' ? msgReady(c, o) : msgCustomer(c)))}" target="_blank" rel="noopener">${I.wa} واتساب</a>` : `<button class="btn" data-act="open" data-v="customer" data-id="${esc(c.id)}">ملف الزبون</button>`}
      </div>
      <div class="btns">
        <button class="btn" data-act="trackLink">${I.share} رابط المتابعة</button>
        <button class="btn" data-act="qrLabel">${I.print} ملصق QR</button>
      </div>
      ${c.phone ? `<button class="btn" data-act="open" data-v="customer" data-id="${esc(c.id)}" style="margin-bottom:14px">ملف الزبون</button>` : ''}
      <button class="btn danger" data-act="deleteOrder">${I.trash} حذف الطلب</button>`;
  },
};

// ---------- الورقة المنبثقة ----------
function openSheet(title, body, { form = '', submit = 'حفظ', ctx = {} } = {}) {
  S.sheetCtx = ctx;
  const head = `<div class="sheet-head"><button type="button" class="link" data-act="closeSheet">إلغاء</button><h2>${esc(title)}</h2>
    ${form ? `<button type="submit" class="link"><b>${submit}</b></button>` : '<span style="min-width:60px"></span>'}</div>`;
  const inner = form ? `<form data-form="${form}" novalidate autocomplete="off">${head}${body}</form>` : head + body;
  $('#sheet').innerHTML = `<div class="sheet-inner">${inner}</div>`;
  $('#sheetWrap').hidden = false;
  $('#sheet').scrollTop = 0;
  document.body.style.overflow = 'hidden';
  hydrate($('#sheet'));
}
function closeSheet() {
  $('#sheetWrap').hidden = true; $('#sheet').innerHTML = ''; S.sheetCtx = null; S.draft = null;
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
const photoInput = target => `<input type="file" accept="image/*" class="file-hidden" data-photo-for="${target}">`;

function customerForm(c) {
  S.draft = { photo: c?.photo || '', oldPhoto: c?.photo || '' };
  openSheet(c ? 'تعديل الزبون' : 'زبون جديد',
    `<div class="photo-pick"><label class="avatar-lg" id="custPhoto">${c?.photo ? photoImg(c.photo) : I.camera}${photoInput('customer')}</label>
      <span class="small muted">${c?.photo ? 'اضغط حتى تغيّر الصورة' : 'اضغط حتى تضيف صورة'}</span></div>
    <div class="group">${field('name', 'الاسم', c?.name, 'required')}
      ${field('phone', 'الهاتف', c?.phone, 'type="tel" inputmode="tel" dir="ltr" style="text-align:right" placeholder="07xx xxx xxxx"')}
      ${field('address', 'العنوان', c?.address)}${area('notes', 'ملاحظات', c?.notes)}</div>
      ${c ? '' : `<h3 class="group-title">القياسات (اختياري)</h3>${measureFields()}
        <div class="group">${area('m_notes', 'ملاحظات القياس')}</div>`}`,
    { form: 'customer', ctx: { id: c?.id } });
}

function measureForm(cid) {
  const last = latestMeasure(cid);
  openSheet('قياس جديد', `<p class="small muted" style="margin:0 6px 10px">${last ? 'معبّى من آخر قياس، عدّل اللي تغيّر.' : ''}</p>
    ${measureFields(last)}<div class="group">${area('m_notes', 'ملاحظات', last?.notes)}</div>`,
    { form: 'measure', ctx: { customerId: cid } });
}

// ----- نموذج الطلب (أكثر من دشداشة) -----
const newItem = (from = {}) => ({
  iid: uid(), id: '', ...Object.fromEntries(MODEL.map(([k, , opts]) => [k, from[k] || opts[0]])),
  fabric: from.fabric || '', color: from.color || '', price: '', fabricPhoto: '', notes: '',
  meters: '', workerId: from.workerId || '', priceAuto: true, metersAuto: true,
});
function itemEditor(it, i, count) {
  const tiles = ([k, t, opts]) => `<div class="opt"><span>${t}</span><div class="tiles">${opts.map((x, j) =>
    `<input type="radio" name="${k}__${it.iid}" id="r_${k}_${it.iid}_${j}" value="${esc(x)}"${it[k] === x ? ' checked' : ''}>
     <label for="r_${k}_${it.iid}_${j}"><span class="tile-img">${robeSVG({ ...it, [k]: x }, k)}</span><span class="tile-txt">${esc(x)}</span></label>`).join('')}</div></div>`;
  return `<div class="item-card" data-iid="${it.iid}">
    <div class="item-head"><b>دشداشة ${i + 1}</b><span class="item-acts">
      <button type="button" class="link" data-act="dupItem" data-iid="${it.iid}">${I.copy} تكرار</button>
      ${count > 1 ? `<button type="button" class="link" style="color:var(--red)" data-act="delItem" data-iid="${it.iid}">حذف</button>` : ''}</span></div>
    <div class="item-preview">${robeSVG(it)}</div>
    ${MODEL.map(tiles).join('')}
    <div class="group">
      <div class="field"><label>القماش</label><input name="fabric__${it.iid}" list="fabricList" value="${esc(it.fabric)}" placeholder="اختار من المخزن أو اكتب"></div>
      <div class="field"><label>اللون</label><input name="color__${it.iid}" value="${esc(it.color)}" placeholder="مثل: أبيض، كحلي، بيج"></div>
      <div class="field"><label>السعر</label><input name="price__${it.iid}" inputmode="numeric" value="${esc(it.price)}" placeholder="بالدينار"><span class="hint" data-hint="price"></span></div>
      <div class="field"><label>الأمتار</label><input name="meters__${it.iid}" inputmode="decimal" value="${esc(it.meters)}" placeholder="تقريباً"><span class="hint">م</span></div>
      ${typeof workerOptions === 'function' && S.db.Workers.length ? `<div class="field"><label>الخياط</label><select name="workerId__${it.iid}">${workerOptions(it.workerId)}</select></div>` : ''}
      <div class="field"><label>ملاحظات</label><input name="notes__${it.iid}" value="${esc(it.notes)}"></div>
    </div>
    <label class="fabric-pick">${it.fabricPhoto ? photoImg(it.fabricPhoto) : `${I.camera}<span>صورة القماش</span>`}${photoInput('item:' + it.iid)}</label>
  </div>`;
}
function readItems() {
  const form = $('#sheet form'); if (!form || !S.draft) return;
  S.draft.items.forEach(it => {
    MODEL.forEach(([k]) => { const r = form.querySelector(`[name="${k}__${it.iid}"]:checked`); it[k] = r ? r.value : ''; });
    ['fabric', 'color', 'price', 'notes', 'meters', 'workerId'].forEach(k => { const el = form.elements[`${k}__${it.iid}`]; if (el) it[k] = el.value; });
    const fab = typeof fabricByName === 'function' ? fabricByName(it.fabric) : null;
    it.fabricId = fab ? fab.id : '';
  });
}
/** السعر والأمتار التلقائية (من قائمة الأسعار وطول الدشداشة) إذا المستخدم ما كتبهن بإيده */
function autoFill(card) {
  if (typeof suggestedPrice !== 'function' || !S.draft) return;
  const it = S.draft.items.find(x => x.iid === card.dataset.iid); if (!it) return;
  const form = $('#sheet form');
  const p = suggestedPrice(it), mt = suggestedMeters(form, it);
  const pe = form.elements[`price__${it.iid}`], me = form.elements[`meters__${it.iid}`];
  if (it.priceAuto && pe) { pe.value = p || ''; it.price = pe.value; }
  if (it.metersAuto && me) { me.value = mt || ''; it.meters = me.value; }
  const h = card.querySelector('[data-hint="price"]');
  if (h) h.textContent = it.priceAuto && p ? 'تلقائي' : '';
}
function renderItems() {
  const box = $('#items'); if (!box) return;
  box.innerHTML = S.draft.items.map((it, i) => itemEditor(it, i, S.draft.items.length)).join('');
  box.querySelectorAll('.item-card').forEach(autoFill);
  hydrate(box); updateTotal();
}
function updateTotal() {
  const el = $('#orderTotal'); if (!el) return;
  el.textContent = money(S.draft.items.reduce((s, it) => s + num(it.price), 0));
}

function orderForm(cid, o) {
  const c = cust(cid);
  const m = o ? orderMeasure(o) : latestMeasure(cid);
  const items = o ? orderItems(o).map(it => ({ ...it, iid: uid(), priceAuto: false, metersAuto: false })) : [];
  if (!items.length) items.push(newItem());
  S.draft = { items, oldItems: o ? S.db.Items.filter(i => i.orderId === o.id) : [], orderId: o?.id || '' };
  const fabrics = S.db.Fabrics.map(f => `<option value="${esc(f.name)}"></option>`).join('');
  openSheet(o ? 'تعديل الطلب' : `طلب جديد — ${c.name}`,
    `<datalist id="fabricList">${fabrics}<option value="قماش الزبون"></option></datalist>
    <h3 class="group-title">القياسات ${m ? '(ثابتة لكل الدشاديش)' : '(ما مسجلة سابقاً)'}</h3>${measureFields(m)}
    <div id="items"></div>
    <button type="button" class="btn" data-act="addItem" style="margin-bottom:16px">${I.plus} إضافة دشداشة</button>
    <h3 class="group-title">الحساب والمواعيد</h3>
    <div class="group">
      <div class="field"><label>المجموع</label><b id="orderTotal" style="flex:1">0 د.ع</b></div>
      ${o ? '' : field('deposit', 'العربون', '', 'inputmode="numeric" placeholder="0"')}
      ${field('received', 'الاستلام', o ? o.received : today(), 'type="date"')}
      ${field('due', 'التسليم', o ? o.due : addDays(7), 'type="date"')}
      <div id="dueLoad"></div>
      ${area('notes', 'ملاحظات', o?.notes)}</div>`,
    { form: 'order', ctx: { customerId: cid, id: o?.id } });
  renderItems();
  if (typeof showDueLoad === 'function') showDueLoad();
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
  openSheet('اختار الزبون', `<div class="search">${I.search}<input id="pq" type="search" placeholder="بحث بالاسم أو الرقم" autocomplete="off">${micBtn('pq')}</div>
    <button class="btn" data-act="newCustomer" style="margin-bottom:14px">${I.plus} زبون جديد</button>
    <div id="pickList">${pickList('')}</div>`);
}
function pickList(q) {
  const rows = S.db.Customers.filter(c => matches(c, q.trim())).sort((a, b) => String(a.name).localeCompare(String(b.name), 'ar')).slice(0, 60);
  return rows.length ? `<div class="card list">${rows.map(c => `<button class="row" data-act="pick" data-id="${esc(c.id)}">
    ${avatar(c)}<div class="main"><div class="title">${esc(c.name)}</div>
    <div class="sub">${esc(c.phone || '')}</div></div>${I.chev}</button>`).join('')}</div>` : '<div class="empty">ما لگيت</div>';
}

function settingsForm() {
  S.draft = { logo: cfgVal('logo') };
  const chipRow = (k, map, label) => `<div class="opt"><span>${label}</span><div class="chips wrap">${Object.entries(map).map(([v, t]) =>
    `<button type="button" class="chip${S.ui[k] === v ? ' on' : ''}" data-act="ui" data-k="${k}" data-v="${v}">${Array.isArray(t) ? t[0] : t}</button>`).join('')}</div></div>`;
  openSheet('الإعدادات', `
    <h3 class="group-title">المظهر</h3>
    <div class="card">
      ${chipRow('theme', THEMES, 'الثيم')}
      ${chipRow('wa', { wa: 'واتساب العادي (تلقائي)', biz: 'واتساب الأعمال (بالمشاركة)' }, 'الرسائل تنبعث من')}
      <p class="small muted" style="margin:-4px 6px 10px">• العادي: يفتح محادثة الزبون مباشرة والرسالة جاهزة.<br>• الأعمال: تطلع قائمة المشاركة، تختار منها واتساب الأعمال وبعدين محادثة الزبون.</p>
      <div class="opt"><span>اللون</span><div class="swatches">${Object.entries(ACCENTS).map(([v, [t, hex]]) =>
        `<button type="button" class="swatch${S.ui.accent === v ? ' on' : ''}" data-act="ui" data-k="accent" data-v="${v}" style="--c:${hex}" aria-label="${t}"></button>`).join('')}</div></div>
      ${chipRow('size', SIZES, 'حجم الخط')}
      ${chipRow('font', FONTS, 'نوع الخط')}
    </div>
    ${typeof settingsExtra === 'function' ? settingsExtra() : ''}
    <h3 class="group-title">الاتصال بالشيت</h3>
    <div class="group">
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

// ---------- صورة الطلب (مشاركة وطباعة) ----------
const loadImg = src => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });

async function orderImage(o) {
  const c = cust(o.customerId) || { name: '—', phone: '' };
  const m = orderMeasure(o) || {}, items = orderItems(o);
  const W = 1080, P = 56, font = getComputedStyle(document.body).fontFamily;
  const accent = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#0a7cff';
  try { await document.fonts.ready; } catch { /* عادي */ }
  const ITEM_H = 640;
  const H = 300 + 300 + items.length * (ITEM_H + 30) + (o.notes ? 120 : 0) + 80;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const x = cv.getContext('2d');
  x.fillStyle = '#ffffff'; x.fillRect(0, 0, W, H);
  x.direction = 'rtl'; x.textAlign = 'right'; x.textBaseline = 'alphabetic';
  const T = (t, px, y, { w = 600, color = '#16181d', at = W - P, align = 'right' } = {}) => {
    x.font = `${w} ${px}px ${font}`; x.fillStyle = color; x.textAlign = align; x.fillText(String(t), at, y);
  };
  const box = (bx, by, bw, bh, r, fill) => { x.beginPath(); x.roundRect(bx, by, bw, bh, r); x.fillStyle = fill; x.fill(); };

  // الرأس
  box(0, 0, W, 210, 0, accent);
  await drawLogo(x, P, 35, 140);
  T(shopName() || 'بطاقة خياطة', 48, 82, { w: 800, color: '#fff' });
  T(`${c.name}${c.phone ? '  ·  ' + c.phone : ''}`, 36, 140, { w: 700, color: '#fff' });
  T(`طلب ${orderNo(o)}  ·  الاستلام ${fmtDate(o.received) || '—'}  ·  التسليم ${fmtDate(o.due) || '—'}  ·  ${pieces(items.length || 1)}`, 27, 186, { w: 500, color: 'rgba(255,255,255,.9)' });

  // القياسات
  let y = 260;
  T('القياسات', 32, y, { w: 800 });
  y += 24;
  const cols = 7, gap = 10, cw = (W - P * 2 - gap * (cols - 1)) / cols, ch = 104;
  MF.forEach(([k, t], i) => {
    const r = Math.floor(i / cols), col = i % cols;
    const bx = W - P - (col + 1) * cw - col * gap, by = y + r * (ch + gap);
    box(bx, by, cw, ch, 16, '#eef3fb');
    T(t, 21, by + 36, { w: 500, color: '#6c6f7a', at: bx + cw / 2, align: 'center' });
    T(m[k] === '' || m[k] == null ? '—' : m[k], 38, by + 84, { w: 800, at: bx + cw / 2, align: 'center' });
  });
  y += 2 * (ch + gap) + 40;

  // الدشاديش
  for (let i = 0; i < items.length; i++) {
    const it = items[i];
    box(P, y, W - P * 2, ITEM_H, 28, '#f6f7fa');
    const svg = robeSVG(it);
    const img = await loadImg('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg));
    const dh = ITEM_H - 50, dw = dh * 300 / 520;
    x.drawImage(img, P + 30, y + 25, dw, dh);
    let ty = y + 70;
    const right = W - P - 36;
    T(`دشداشة ${i + 1}`, 38, ty, { w: 800, at: right, color: accent }); ty += 60;
    MODEL.forEach(([k, t]) => { if (it[k]) { T(t, 26, ty, { w: 500, color: '#6c6f7a', at: right }); T(it[k], 30, ty, { w: 700, at: right - 210 }); ty += 52; } });
    ITEM_TEXT.forEach(([k, t]) => { if (it[k]) { T(t, 26, ty, { w: 500, color: '#6c6f7a', at: right }); T(it[k], 30, ty, { w: 700, at: right - 210 }); ty += 52; } });
    if (num(it.price)) { T('السعر', 26, ty, { w: 500, color: '#6c6f7a', at: right }); T(money(it.price), 30, ty, { w: 700, at: right - 210 }); ty += 52; }
    if (it.notes) { T(it.notes, 25, ty, { w: 500, color: '#444', at: right }); ty += 46; }
    if (it.fabricPhoto) {
      const u = await photoURL(it.fabricPhoto);
      if (u) {
        try {
          const fi = await loadImg(u), s = 150;
          const fx = right - s, fy = Math.min(ty, y + ITEM_H - s - 24);
          x.save(); x.beginPath(); x.roundRect(fx, fy, s, s, 18); x.clip();
          const k = Math.max(s / fi.width, s / fi.height);
          x.drawImage(fi, fx + (s - fi.width * k) / 2, fy + (s - fi.height * k) / 2, fi.width * k, fi.height * k);
          x.restore();
        } catch { /* بدون صورة */ }
      }
    }
    y += ITEM_H + 30;
  }
  if (o.notes) { T('ملاحظات: ' + o.notes, 28, y + 30, { w: 500, color: '#333' }); y += 120; }
  T(`${today()}`, 20, H - 30, { w: 400, color: '#9a9ead', at: P, align: 'left' });
  return new Promise(res => cv.toBlob(res, 'image/png'));
}

/** شعار المحل (إذا موجود) بدائرة بيضاء */
async function drawLogo(x, lx, ly, s) {
  const id = cfgVal('logo'); if (!id) return false;
  const u = await photoURL(id); if (!u) return false;
  try {
    const im = await loadImg(u);
    x.save(); x.beginPath(); x.arc(lx + s / 2, ly + s / 2, s / 2, 0, Math.PI * 2); x.fillStyle = '#fff'; x.fill(); x.clip();
    const k = Math.max(s / im.width, s / im.height);
    x.drawImage(im, lx + (s - im.width * k) / 2, ly + (s - im.height * k) / 2, im.width * k, im.height * k);
    x.restore();
    return true;
  } catch { return false; }
}

let shareFile = null, shareText = '';
/** يعرض صورة جاهزة ويا زر مشاركة (لازم ضغطة مباشرة من المستخدم) وزر طباعة */
async function shareImage(make, filename, title, note, text = '') {
  toast('جاري تجهيز الصورة…');
  try {
    const blob = await make();
    shareFile = new File([blob], filename, { type: 'image/png' }); shareText = text;
    const url = URL.createObjectURL(blob);
    $('#print').innerHTML = `<img src="${url}" alt="">`;
    const canShare = navigator.canShare && navigator.canShare({ files: [shareFile] });
    openSheet(title, `<img class="share-preview" src="${url}" alt="${esc(title)}">
      <div class="btns">
        ${canShare ? `<button class="btn primary" data-act="doShare">${I.share} مشاركة</button>` : `<a class="btn primary" href="${url}" download="${esc(filename)}">${I.share} حفظ الصورة</a>`}
        <button class="btn" data-act="doPrint">${I.print} طباعة</button>
      </div>
      <p class="small muted center">${note}</p>`);
    $('#toast').hidden = true;
  } catch (e) {
    toast('ما گدرت أسوي الصورة: ' + (e.message || e), true);
  }
}
function shareOrder(o) {
  const c = cust(o.customerId) || { name: 'طلب' };
  return shareImage(() => orderImage(o), `${c.name} ${orderNo(o)}.png`, 'مشاركة الطلب', 'تگدر تبعثها للمعمل أو للزبون بالواتساب');
}

let toastT;
function toast(msg, err = false) {
  const t = $('#toast');
  t.textContent = msg; t.className = 'toast glass-strong' + (err ? ' err' : ''); t.hidden = false;
  clearTimeout(toastT); toastT = setTimeout(() => { t.hidden = true; }, 2400);
}

// ---------- حفظ النماذج ----------
const FORMS = {
  async customer(f, ctx) {
    const name = (f.name || '').trim();
    if (!name) return toast('اكتب اسم الزبون', true);
    const old = ctx.id ? cust(ctx.id) : null;
    const photo = S.draft.photo, oldPhoto = S.draft.oldPhoto;
    const c = { ...(old || {}), id: old ? old.id : uid(), name, phone: normDigits(f.phone).trim(),
      address: (f.address || '').trim(), notes: (f.notes || '').trim(), created: old ? old.created : today(), photo };
    const m = old ? null : readMeasures(f, c.id);
    if (m && !measuresOk(m, null)) return;
    const ops = [...await photoOps([photo]), up('Customers', c)];
    if (oldPhoto && oldPhoto !== photo) ops.push(unphoto(oldPhoto));
    if (m) ops.push(up('Measures', m));
    closeSheet(); mutate(ops);
    if (!old) go({ name: 'customer', id: c.id });
    toast('انحفظ ✅');
  },
  measure(f, ctx) {
    const m = readMeasures(f, ctx.customerId);
    if (!m) return toast('اكتب قياس واحد على الأقل', true);
    if (!measuresOk(m, latestMeasure(ctx.customerId))) return;
    closeSheet(); mutate([up('Measures', m)]); toast('انحفظ القياس ✅');
  },
  async order(f, ctx) {
    readItems();
    const old = ctx.id ? orderById(ctx.id) : null, cid = ctx.customerId;
    const items = S.draft.items, oldItems = S.draft.oldItems;
    const ops = [];
    const base = old ? orderMeasure(old) : latestMeasure(cid);
    let measureId = base ? base.id : '';
    const m = readMeasures(f, cid);
    if (m) {
      if (base) m.notes = base.notes || '';
      if (!base || MF.some(([k]) => String(m[k]) !== String(base[k] ?? ''))) {
        if (!measuresOk(m, base)) return;
        ops.push(up('Measures', m)); measureId = m.id;
      }
    }
    const total = items.reduce((s, it) => s + num(it.price), 0);
    const o = { ...(old || {}), id: old ? old.id : uid(), customerId: cid, measureId, qty: items.length, total,
      status: old ? old.status : 'received', received: f.received || today(), due: f.due || '', notes: (f.notes || '').trim(),
      ...Object.fromEntries(MODEL.map(([k]) => [k, ''])), fabric: '', color: '',
      token: (old && old.token) || newToken(), readyDate: (old && old.readyDate) || '' };
    ops.push(...await photoOps(items.map(it => it.fabricPhoto)));
    ops.push(up('Orders', o));
    const keep = new Set();
    items.forEach((it, i) => {
      const id = it.id || uid(); keep.add(id);
      const prev = oldItems.find(x => x.id === it.id);
      // أجرة الخياط تنحفظ وقت التحديد، حتى لو تغيّرت أجرته بعدين ما تتغير الطلبات القديمة
      const w = S.db.Workers.find(x => x.id === it.workerId);
      const wage = !it.workerId ? '' : prev && prev.workerId === it.workerId && prev.wage !== '' ? num(prev.wage) : num(w && w.rate);
      ops.push(up('Items', { id, orderId: o.id, customerId: cid, n: i + 1,
        ...Object.fromEntries(MODEL.map(([k]) => [k, it[k] || ''])),
        fabric: (it.fabric || '').trim(), color: (it.color || '').trim(), price: num(it.price),
        fabricPhoto: it.fabricPhoto || '', notes: (it.notes || '').trim(),
        fabricId: it.fabricId || '', meters: measureVal(it.meters), workerId: it.workerId || '', wage }));
    });
    const usedPhotos = new Set(items.map(it => it.fabricPhoto).filter(Boolean));
    oldItems.forEach(it => {
      if (!keep.has(it.id)) ops.push(rm('Items', it.id));
      if (it.fabricPhoto && !usedPhotos.has(it.fabricPhoto)) ops.push(unphoto(it.fabricPhoto));
    });
    const dep = num(f.deposit);
    if (!old && dep > 0) ops.push(up('Payments', { id: uid(), orderId: o.id, customerId: cid, amount: dep, date: today(), note: 'عربون' }));
    closeSheet(); mutate(ops);
    if (!old) { go({ name: 'order', id: o.id }); if (typeof confirmOrderSheet === 'function') confirmOrderSheet(o.id); }
    toast('انحفظ الطلب ✅');
  },
  payment(f, ctx) {
    const amount = num(f.amount);
    if (amount <= 0) return toast('اكتب المبلغ', true);
    const o = orderById(ctx.orderId);
    const p = { id: uid(), orderId: o.id, customerId: o.customerId, amount, date: f.date || today(), note: (f.note || '').trim() };
    closeSheet();
    mutate([up('Payments', p)]);
    toast('انسجلت الدفعة ✅');
    if (typeof receiptOffer === 'function') receiptOffer(p.id);
  },
  async settings(f) {
    S.cfg = { shop: (f.shop || '').trim(), url: (f.url || '').trim(), pin: (f.pin || '').trim() };
    store.set('cfg', S.cfg);
    const ops = typeof settingsExtraOps === 'function' ? await settingsExtraOps(f) : [];
    closeSheet();
    if (ops.length) mutate(ops); else { render(); sync(); }
    toast('انحفظت الإعدادات');
  },
};

// ---------- الأزرار ----------
function orderDeleteOps(o) {
  const its = S.db.Items.filter(i => i.orderId === o.id);
  return [
    ...orderPayments(o.id).map(p => rm('Payments', p.id)),
    ...its.map(i => rm('Items', i.id)),
    ...its.filter(i => i.fabricPhoto).map(i => unphoto(i.fabricPhoto)),
    rm('Orders', o.id),
  ];
}

const ACT = {
  back, closeSheet,
  tab: d => setTab(d.t),
  open: d => { closeSheet(); go({ name: d.v, id: d.id }); },
  sync: () => sync(),
  settings: () => settingsForm(),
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
  addItem: () => {
    readItems();
    const last = S.draft.items[S.draft.items.length - 1];
    S.draft.items.push(newItem({ ...last, price: last ? last.price : '' }));
    renderItems();
    const cards = document.querySelectorAll('.item-card'); cards[cards.length - 1]?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  },
  dupItem: d => {
    readItems();
    const i = S.draft.items.findIndex(x => x.iid === d.iid);
    S.draft.items.splice(i + 1, 0, { ...S.draft.items[i], iid: uid(), id: '' });
    renderItems(); toast('انضافت نسخة');
  },
  delItem: d => {
    readItems();
    if (!confirm('تحذف هاي الدشداشة من الطلب؟')) return;
    S.draft.items = S.draft.items.filter(x => x.iid !== d.iid);
    renderItems();
  },
  newPayment: () => paymentForm(orderById(S.view.id)),
  shareOrder: () => shareOrder(orderById(S.view.id)),
  async doShare() {
    try { await navigator.share(shareText ? { files: [shareFile], text: shareText } : { files: [shareFile], title: shareFile.name }); }
    catch (e) { if (e.name !== 'AbortError') toast('ما گدرت أشارك: ' + e.message, true); }
  },
  doPrint: () => window.print(),
  viewPhoto: d => {
    openSheet('الصورة', `<img class="viewer" data-photo="${esc(d.id)}" alt="">`);
  },
  ui: d => {
    S.ui[d.k] = d.v; store.set('ui', S.ui); applyUI();
    if (d.k === 'wa') render(); // حتى روابط الصفحة تتحدّث
    document.querySelectorAll(`[data-act="ui"][data-k="${d.k}"]`).forEach(b => b.classList.toggle('on', b.dataset.v === d.v));
  },
  status(d) {
    const o = orderById(S.view.id);
    if (!o || o.status === d.k) return;
    // تاريخ الإنجاز: منه تنحسب أجور الخياطين بالأسبوع
    const done = d.k === 'ready' || d.k === 'delivered';
    const n = { ...o, status: d.k, readyDate: done ? (o.readyDate || today()) : '' };
    mutate([up('Orders', n)]);
    const c = cust(o.customerId);
    if (d.k === 'ready' && c && c.phone && confirm('تبعث رسالة واتساب للزبون إن الطلب جاهز؟')) openWa(waLink(c.phone, msgReady(c, n)));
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
    if (!confirm('تحذف هذا الطلب مع دشاديشه ودفعاته؟')) return;
    mutate(orderDeleteOps(o));
    toast('انحذف الطلب');
  },
  deleteCustomer() {
    const c = cust(S.view.id);
    const os = custOrders(c.id);
    if (!confirm(`تحذف ${c.name}${os.length ? ` مع ${os.length} طلب وكل دفعاته وقياساته` : ''}؟\nما تگدر ترجعه.`)) return;
    mutate([
      ...os.flatMap(orderDeleteOps),
      ...S.db.Payments.filter(p => p.customerId === c.id && !orderById(p.orderId)).map(p => rm('Payments', p.id)),
      ...custMeasures(c.id).map(m => rm('Measures', m.id)),
      ...(c.photo ? [unphoto(c.photo)] : []),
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
      if (window.caches) await Promise.all((await caches.keys()).filter(k => k !== 'kh-photos').map(k => caches.delete(k)));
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
  Promise.resolve(FORMS[form.dataset.form](Object.fromEntries(new FormData(form)), S.sheetCtx || {}))
    .catch(err => toast('ما انحفظ: ' + (err.message || err), true));
});

document.addEventListener('input', e => {
  const t = e.target;
  if (t.id === 'q') {
    S.q = t.value;
    const name = (S.view || { name: S.tab }).name;
    if (LISTS[name]) $('#results').innerHTML = LISTS[name]();
    hydrate($('#results'));
  } else if (t.id === 'pq') {
    $('#pickList').innerHTML = pickList(t.value);
    hydrate($('#pickList'));
  } else if (t.name && S.draft && S.draft.items) {
    // إذا كتب السعر أو الأمتار بإيده، نوگف التعبئة التلقائية (وإذا مسحه ترجع)
    const it = S.draft.items.find(x => t.name.endsWith('__' + x.iid));
    if (it && t.name.startsWith('price__')) it.priceAuto = t.value.trim() === '';
    if (it && t.name.startsWith('meters__')) it.metersAuto = t.value.trim() === '';
    if (t.name === 'm_length') document.querySelectorAll('.item-card').forEach(autoFill);
    readItems(); updateTotal();
  }
});

document.addEventListener('change', async e => {
  const t = e.target;
  // تغيير خيار أو لون ← تحديث رسم الدشداشة
  const card = t.closest && t.closest('.item-card');
  if (card && S.draft && (t.type === 'radio' || t.name.startsWith('color__') || t.name.startsWith('fabric__'))) {
    readItems();
    const it = S.draft.items.find(x => x.iid === card.dataset.iid);
    card.querySelector('.item-preview').innerHTML = robeSVG(it);
    const tiles = card.querySelectorAll('.tile-img');
    let i = 0;
    MODEL.forEach(([k, , opts]) => opts.forEach(x => { const el = tiles[i++]; if (el) el.innerHTML = robeSVG({ ...it, [k]: x }, k); }));
    autoFill(card); updateTotal();
  }
  if (t.id === 'f_due' && typeof showDueLoad === 'function') showDueLoad();
  // اختيار صورة
  if (t.dataset && t.dataset.photoFor && t.files && t.files[0]) {
    try {
      toast('جاري تجهيز الصورة…');
      const blob = await compressImage(t.files[0]);
      const id = uid();
      await photoPut(id, blob);
      pendingPhotos[id] = blob;
      const img = `<img src="${photoMem[id]}" alt="">`;
      if (t.dataset.photoFor === 'customer') {
        S.draft.photo = id;
        const box = $('#custPhoto'); box.innerHTML = img; box.appendChild(t);
      } else if (t.dataset.photoFor === 'logo') {
        S.draft.logo = id;
        const box = $('#logoPick'); box.innerHTML = img; box.appendChild(t);
      } else {
        readItems();
        const iid = t.dataset.photoFor.slice(5);
        const it = S.draft.items.find(x => x.iid === iid); it.fabricPhoto = id;
        const box = t.closest('.fabric-pick'); box.innerHTML = img; box.appendChild(t);
      }
      t.value = '';
      $('#toast').hidden = true;
    } catch (err) { toast(err.message || 'ما گدرت أضيف الصورة', true); }
  }
});
