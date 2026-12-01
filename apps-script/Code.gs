/**
 * تطبيق الخياط — الخادم (Google Apps Script)
 * ينلصق داخل: Google Sheet ← الإضافات ← Apps Script
 *
 * ⚠️ غيّر الرمز السري هنا فقط (داخل محرر Apps Script) ولا ترفعه لـ GitHub.
 */
const PIN = '1234';

// كل جدول: اسم التبويب + الأعمدة [المفتاح، العنوان، النوع (n = رقم)، أسماء قديمة للعمود]
// الأعمدة تنقرا حسب العنوان مو حسب الترتيب، والعمود الناقص ينضاف تلقائياً بالنهاية.
const SCHEMA = {
  Customers: { title: 'الزبائن', cols: [
    ['id', 'المعرف'], ['name', 'الاسم'], ['phone', 'الهاتف'], ['address', 'العنوان'],
    ['notes', 'ملاحظات'], ['created', 'تاريخ الإضافة'], ['photo', 'الصورة'],
  ]},
  Measures: { title: 'القياسات', cols: [
    ['id', 'المعرف'], ['customerId', 'معرف الزبون'], ['date', 'التاريخ'],
    ['length', 'الطول', 'n'], ['shoulder', 'الكتف', 'n'], ['sleeve', 'الردن', 'n'],
    ['sleeveWidth', 'عرض الردن', 'n', ['عرض الكم']], ['neck', 'الرقبة', 'n'],
    ['chest', 'الصدر', 'n'], ['netChest', 'صافي الصدر', 'n'], ['netBack', 'صافي الظهر', 'n'],
    ['belly', 'البطن', 'n'], ['hips', 'الحوض', 'n'], ['kneeWidth', 'عرض الركبة', 'n'],
    ['hem', 'الذيال', 'n'], ['bazmaLength', 'طول البزمة', 'n'], ['bazmaWidth', 'عرض البزمة', 'n'],
    ['notes', 'ملاحظات'],
  ]},
  Orders: { title: 'الطلبات', cols: [
    ['id', 'المعرف'], ['customerId', 'معرف الزبون'], ['measureId', 'معرف القياس'],
    ['qty', 'العدد', 'n'], ['collar', 'الياخة'], ['sleeveType', 'نوع الردن', '', ['الردن']],
    ['chestPocket', 'جيب الصدر'], ['sidePocket', 'الجيوب الجانبية'], ['closure', 'الزيك', '', ['الإغلاق']],
    ['fabric', 'القماش'], ['color', 'اللون'], ['total', 'السعر الكلي', 'n'], ['status', 'الحالة'],
    ['received', 'تاريخ الاستلام'], ['due', 'موعد التسليم'], ['notes', 'ملاحظات'],
    ['readyDate', 'تاريخ الإنجاز'], ['token', 'رمز المتابعة'],
  ]},
  // كل طلب بيه دشداشة أو أكثر، وكل وحدة إلها تفاصيلها (الطلبات القديمة تفاصيلها بتبويب الطلبات)
  Items: { title: 'الدشاديش', cols: [
    ['id', 'المعرف'], ['orderId', 'معرف الطلب'], ['customerId', 'معرف الزبون'], ['n', 'الترتيب', 'n'],
    ['collar', 'الياخة'], ['sleeveType', 'نوع الردن'], ['chestPocket', 'جيب الصدر'],
    ['sidePocket', 'الجيوب الجانبية'], ['closure', 'الزيك'], ['fabric', 'القماش'], ['color', 'اللون'],
    ['price', 'السعر', 'n'], ['fabricPhoto', 'صورة القماش'], ['notes', 'ملاحظات'],
    ['fabricId', 'معرف القماش'], ['meters', 'الأمتار', 'n'], ['workerId', 'معرف الخياط'], ['wage', 'أجرة الخياط', 'n'],
  ]},
  Payments: { title: 'الدفعات', cols: [
    ['id', 'المعرف'], ['orderId', 'معرف الطلب'], ['customerId', 'معرف الزبون'],
    ['amount', 'المبلغ', 'n'], ['date', 'التاريخ'], ['note', 'ملاحظة'],
  ]},
  Fabrics: { title: 'الأقمشة', cols: [
    ['id', 'المعرف'], ['name', 'الاسم'], ['price', 'سعر الدشداشة', 'n'], ['stock', 'المستلم بالمتر', 'n'],
    ['min', 'حد التنبيه بالمتر', 'n'], ['notes', 'ملاحظات'],
  ]},
  Workers: { title: 'الخياطين', cols: [
    ['id', 'المعرف'], ['name', 'الاسم'], ['phone', 'الهاتف'], ['rate', 'أجرة القطعة', 'n'], ['active', 'فعّال'],
  ]},
  Expenses: { title: 'المصاريف', cols: [
    ['id', 'المعرف'], ['date', 'التاريخ'], ['category', 'النوع'], ['amount', 'المبلغ', 'n'],
    ['note', 'ملاحظة'], ['workerId', 'معرف الخياط'],
  ]},
  Config: { title: 'الإعدادات', cols: [['id', 'المفتاح'], ['value', 'القيمة']] },
};

const BACKUP_KEEP = 12; // كم نسخة احتياطية تبقى

function doGet() {
  return ContentService.createTextOutput('تطبيق الخياط يشتغل ✅');
}

function doPost(e) {
  let out;
  try {
    const req = JSON.parse(e.postData.contents);
    // صفحة متابعة الزبون: بدون رمز سري، بس برمز الطلب الخاص
    if (req.action === 'public') out = { ok: true, result: publicOrder_(req.token) };
    else {
      if (String(req.pin) !== String(PIN)) throw new Error('الرمز السري غلط');
      out = { ok: true, result: handle_(req) };
    }
  } catch (err) {
    out = { ok: false, error: String((err && err.message) || err) };
  }
  return ContentService.createTextOutput(JSON.stringify(out))
    .setMimeType(ContentService.MimeType.JSON);
}

function handle_(req) {
  if (req.action === 'ping') return 'ok';
  if (req.action === 'all') {
    const res = {};
    Object.keys(SCHEMA).forEach(k => res[k] = readAll_(k));
    res._meta = { lastBackup: PropertiesService.getScriptProperties().getProperty('LAST_BACKUP') || '' };
    return res;
  }
  if (req.action === 'backup') return backup();
  if (req.action === 'photo') {
    const f = findPhoto_(req.id);
    if (!f) return null;
    const b = f.getBlob();
    return { mime: b.getContentType(), data: Utilities.base64Encode(b.getBytes()) };
  }
  if (req.action === 'batch') {
    const lock = LockService.getScriptLock();
    lock.waitLock(30000);
    try {
      (req.ops || []).forEach(op => {
        if (op.op === 'photo') return savePhoto_(op);
        if (op.op === 'unphoto') return removePhoto_(op.id);
        if (!SCHEMA[op.sheet]) throw new Error('جدول غير معروف: ' + op.sheet);
        if (op.op === 'upsert') upsert_(op.sheet, op.row);
        else if (op.op === 'remove') remove_(op.sheet, op.id);
        else throw new Error('عملية غير معروفة');
      });
    } finally {
      lock.releaseLock();
    }
    return (req.ops || []).length;
  }
  throw new Error('طلب غير معروف');
}

/** شغّلها مرة وحدة من المحرر (وبعد كل تحديث للسكربت) حتى تنسوى التبويبات والأعمدة */
function setup() {
  Object.keys(SCHEMA).forEach(sheet_);
  folder_(); // حتى يطلب صلاحية Google Drive للصور
  // نسخة احتياطية تلقائية كل يوم جمعة الساعة 3 الفجر
  if (!ScriptApp.getProjectTriggers().some(t => t.getHandlerFunction() === 'backup')) {
    ScriptApp.newTrigger('backup').timeBased().everyWeeks(1).onWeekDay(ScriptApp.WeekDay.FRIDAY).atHour(3).create();
  }
}

// ---------- النسخة الاحتياطية ----------
function backup() {
  const props = PropertiesService.getScriptProperties();
  let folder;
  try { folder = DriveApp.getFolderById(props.getProperty('BACKUP_FOLDER')); }
  catch (e) { folder = DriveApp.createFolder('نسخ احتياطية - الخياط'); props.setProperty('BACKUP_FOLDER', folder.getId()); }
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const stamp = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd HH-mm');
  DriveApp.getFileById(ss.getId()).makeCopy(ss.getName() + ' - نسخة ' + stamp, folder);
  // نخلي آخر النسخ بس
  const files = [];
  const it = folder.getFiles();
  while (it.hasNext()) files.push(it.next());
  files.sort((a, b) => b.getDateCreated() - a.getDateCreated()).slice(BACKUP_KEEP).forEach(f => f.setTrashed(true));
  const now = new Date().toISOString();
  props.setProperty('LAST_BACKUP', now);
  return now;
}

// ---------- صفحة المتابعة العامة ----------
function publicOrder_(token) {
  if (!/^[a-z0-9]{10,40}$/.test(String(token || ''))) throw new Error('رابط غير صحيح');
  const orders = readAll_('Orders');
  const o = orders.filter(x => x.token === token)[0];
  if (!o) throw new Error('الطلب غير موجود');
  const c = readAll_('Customers').filter(x => x.id === o.customerId)[0] || {};
  const items = readAll_('Items').filter(i => i.orderId === o.id).sort((a, b) => a.n - b.n)
    .map(i => ({ collar: i.collar, sleeveType: i.sleeveType, chestPocket: i.chestPocket, sidePocket: i.sidePocket,
      closure: i.closure, fabric: i.fabric, color: i.color, notes: i.notes }));
  if (!items.length && (o.collar || o.closure || o.fabric || o.color)) {
    items.push({ collar: o.collar, sleeveType: o.sleeveType, chestPocket: '', sidePocket: '', closure: o.closure, fabric: o.fabric, color: o.color, notes: '' });
  }
  const measures = readAll_('Measures');
  const m = measures.filter(x => x.id === o.measureId)[0] ||
    measures.filter(x => x.customerId === o.customerId).sort((a, b) => String(b.date).localeCompare(String(a.date)))[0] || null;
  if (m) { delete m.id; delete m.customerId; }
  const paid = readAll_('Payments').filter(p => p.orderId === o.id).reduce((s, p) => s + Number(p.amount || 0), 0);
  const cfg = {};
  readAll_('Config').forEach(r => cfg[r.id] = r.value);
  // نسخة صغيرة من الشعار (التطبيق يسويها) حتى تطلع بالصفحة
  let logo = '';
  if (cfg.logoSmall) {
    try {
      const f = findPhoto_(cfg.logoSmall);
      if (f) { const b = f.getBlob(); logo = 'data:' + b.getContentType() + ';base64,' + Utilities.base64Encode(b.getBytes()); }
    } catch (e) { /* بدون شعار */ }
  }
  return {
    shop: cfg.shop || '', shopPhone: cfg.shopPhone || '', logo: logo,
    customer: String(c.name || '').split(' ')[0],
    no: '#' + String(o.id).slice(-4).toUpperCase(),
    status: o.status, received: o.received, due: o.due,
    total: Number(o.total || 0), paid: paid, items: items, measures: m, qty: Number(o.qty || items.length || 1),
  };
}

// ---------- الصور: مجلد خاص بـ Google Drive (مو مشارك ويا أحد) ----------
function folder_() {
  const props = PropertiesService.getScriptProperties();
  const id = props.getProperty('PHOTO_FOLDER');
  if (id) { try { return DriveApp.getFolderById(id); } catch (e) { /* انحذف، نسوي جديد */ } }
  const f = DriveApp.createFolder('صور تطبيق الخياط');
  props.setProperty('PHOTO_FOLDER', f.getId());
  return f;
}
function photoName_(id) {
  if (!/^[a-z0-9]{6,40}$/.test(String(id))) throw new Error('معرف صورة غلط');
  return id + '.jpg';
}
function findPhoto_(id) {
  const it = folder_().getFilesByName(photoName_(id));
  return it.hasNext() ? it.next() : null;
}
function savePhoto_(op) {
  if (findPhoto_(op.id)) return;
  const mime = /^image\/(jpeg|png|webp)$/.test(op.mime) ? op.mime : 'image/jpeg';
  folder_().createFile(Utilities.newBlob(Utilities.base64Decode(op.data), mime, photoName_(op.id)));
}
function removePhoto_(id) {
  const f = findPhoto_(id);
  if (f) f.setTrashed(true);
}

const cache_ = {};

/** يرجّع التبويب وعناوين أعمدته، ويضيف أي عمود ناقص */
function sheet_(key) {
  if (cache_[key]) return cache_[key];
  const def = SCHEMA[key];
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(def.title);
  if (!sh) { sh = ss.insertSheet(def.title); sh.setRightToLeft(true); }
  const lastCol = sh.getLastColumn();
  const header = lastCol ? sh.getRange(1, 1, 1, lastCol).getValues()[0].map(String) : [];
  let changed = false;
  def.cols.forEach(c => {
    if (header.indexOf(c[1]) >= 0) return;
    const old = (c[3] || []).map(a => header.indexOf(a)).filter(i => i >= 0)[0];
    if (old !== undefined) header[old] = c[1]; else header.push(c[1]);
    changed = true;
  });
  if (changed) {
    if (header.length > sh.getMaxColumns()) sh.insertColumnsAfter(sh.getMaxColumns(), header.length - sh.getMaxColumns());
    sh.getRange(1, 1, 1, header.length).setValues([header]).setFontWeight('bold').setBackground('#e8f0fe');
    sh.setFrozenRows(1);
  }
  const idx = {};
  def.cols.forEach(c => idx[c[0]] = header.indexOf(c[1]));
  return cache_[key] = { sh, header, idx };
}

function readAll_(key) {
  const def = SCHEMA[key];
  const { sh, header, idx } = sheet_(key);
  const last = sh.getLastRow();
  if (last < 2) return [];
  const tz = Session.getScriptTimeZone();
  return sh.getRange(2, 1, last - 1, header.length).getValues()
    .filter(r => r[idx.id] !== '')
    .map(r => {
      const o = {};
      def.cols.forEach(c => {
        let v = r[idx[c[0]]];
        if (v instanceof Date) v = Utilities.formatDate(v, tz, 'yyyy-MM-dd');
        o[c[0]] = v === undefined ? '' : v;
      });
      return o;
    });
}

function findRow_(t, id) {
  if (t.sh.getLastRow() < 2) return 0;
  const cell = t.sh.getRange(2, t.idx.id + 1, t.sh.getLastRow() - 1, 1)
    .createTextFinder(String(id)).matchEntireCell(true).findNext();
  return cell ? cell.getRow() : 0;
}

function upsert_(key, row) {
  if (!row || !row.id) throw new Error('سجل بدون معرف');
  const def = SCHEMA[key];
  const t = sheet_(key);
  const existing = findRow_(t, row.id);
  const r = existing || t.sh.getLastRow() + 1;
  const range = t.sh.getRange(r, 1, 1, t.header.length);
  // الأعمدة القديمة اللي ما بالقائمة تبقى مثل ما هي
  const values = existing ? range.getValues()[0] : t.header.map(() => '');
  const formats = existing ? range.getNumberFormats()[0] : t.header.map(() => '@');
  def.cols.forEach(c => {
    const i = t.idx[c[0]];
    const v = row[c[0]];
    if (c[2] === 'n') {
      values[i] = v === '' || v == null || isNaN(Number(v)) ? '' : Number(v);
      formats[i] = '0.##';
    } else {
      values[i] = v == null ? '' : String(v);
      formats[i] = '@';
    }
  });
  range.setNumberFormats([formats]).setValues([values]);
}

function remove_(key, id) {
  const t = sheet_(key);
  const r = findRow_(t, id);
  if (r) t.sh.deleteRow(r);
}
