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
    ['notes', 'ملاحظات'], ['created', 'تاريخ الإضافة'],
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
  ]},
  Payments: { title: 'الدفعات', cols: [
    ['id', 'المعرف'], ['orderId', 'معرف الطلب'], ['customerId', 'معرف الزبون'],
    ['amount', 'المبلغ', 'n'], ['date', 'التاريخ'], ['note', 'ملاحظة'],
  ]},
};

function doGet() {
  return ContentService.createTextOutput('تطبيق الخياط يشتغل ✅');
}

function doPost(e) {
  let out;
  try {
    const req = JSON.parse(e.postData.contents);
    if (String(req.pin) !== String(PIN)) throw new Error('الرمز السري غلط');
    out = { ok: true, result: handle_(req) };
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
    return res;
  }
  if (req.action === 'batch') {
    const lock = LockService.getScriptLock();
    lock.waitLock(20000);
    try {
      (req.ops || []).forEach(op => {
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
