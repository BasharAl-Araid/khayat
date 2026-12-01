/**
 * تطبيق الخياط — الخادم (Google Apps Script)
 * ينلصق داخل: Google Sheet ← الإضافات ← Apps Script
 *
 * ⚠️ غيّر الرمز السري هنا فقط (داخل محرر Apps Script) ولا ترفعه لـ GitHub.
 */
const PIN = '1234';

// كل جدول: اسم التبويب بالعربي + الأعمدة [المفتاح، العنوان، النوع]  (n = رقم)
const SCHEMA = {
  Customers: { title: 'الزبائن', cols: [
    ['id', 'المعرف'], ['name', 'الاسم'], ['phone', 'الهاتف'], ['address', 'العنوان'],
    ['notes', 'ملاحظات'], ['created', 'تاريخ الإضافة'],
  ]},
  Measures: { title: 'القياسات', cols: [
    ['id', 'المعرف'], ['customerId', 'معرف الزبون'], ['date', 'التاريخ'],
    ['length', 'الطول', 'n'], ['shoulder', 'الكتف', 'n'], ['chest', 'الصدر', 'n'],
    ['waist', 'الوسط', 'n'], ['sleeve', 'الردن', 'n'], ['sleeveWidth', 'عرض الكم', 'n'],
    ['cuff', 'فتحة الكم', 'n'], ['neck', 'الرقبة', 'n'], ['notes', 'ملاحظات'],
  ]},
  Orders: { title: 'الطلبات', cols: [
    ['id', 'المعرف'], ['customerId', 'معرف الزبون'], ['measureId', 'معرف القياس'],
    ['qty', 'العدد', 'n'], ['collar', 'الياخة'], ['sleeveType', 'الردن'], ['pockets', 'الجيوب'],
    ['closure', 'الإغلاق'], ['embroidery', 'تطريز'], ['fabric', 'القماش'], ['color', 'اللون'],
    ['total', 'السعر الكلي', 'n'], ['status', 'الحالة'], ['received', 'تاريخ الاستلام'],
    ['due', 'موعد التسليم'], ['notes', 'ملاحظات'],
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

/** شغّلها مرة وحدة من المحرر حتى تنسوى التبويبات وتعطي الصلاحيات */
function setup() {
  Object.keys(SCHEMA).forEach(sheet_);
}

function sheet_(key) {
  const def = SCHEMA[key];
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(def.title);
  if (!sh) sh = ss.insertSheet(def.title);
  if (sh.getLastRow() === 0) {
    sh.getRange(1, 1, 1, def.cols.length)
      .setValues([def.cols.map(c => c[1])])
      .setFontWeight('bold').setBackground('#e8f0fe');
    sh.setFrozenRows(1);
    sh.setRightToLeft(true);
  }
  return sh;
}

function readAll_(key) {
  const def = SCHEMA[key];
  const sh = sheet_(key);
  const last = sh.getLastRow();
  if (last < 2) return [];
  const tz = Session.getScriptTimeZone();
  return sh.getRange(2, 1, last - 1, def.cols.length).getValues()
    .filter(r => r[0] !== '')
    .map(r => {
      const o = {};
      def.cols.forEach((c, i) => {
        let v = r[i];
        if (v instanceof Date) v = Utilities.formatDate(v, tz, 'yyyy-MM-dd');
        o[c[0]] = v;
      });
      return o;
    });
}

function findRow_(sh, id) {
  if (sh.getLastRow() < 2) return 0;
  const cell = sh.getRange(2, 1, sh.getLastRow() - 1, 1)
    .createTextFinder(String(id)).matchEntireCell(true).findNext();
  return cell ? cell.getRow() : 0;
}

function upsert_(key, row) {
  if (!row || !row.id) throw new Error('سجل بدون معرف');
  const def = SCHEMA[key];
  const sh = sheet_(key);
  const values = def.cols.map(c => {
    const v = row[c[0]];
    if (c[2] === 'n') return v === '' || v == null || isNaN(Number(v)) ? '' : Number(v);
    return v == null ? '' : String(v);
  });
  const formats = def.cols.map(c => c[2] === 'n' ? '0.##' : '@');
  const r = findRow_(sh, row.id) || sh.getLastRow() + 1;
  sh.getRange(r, 1, 1, values.length).setNumberFormats([formats]).setValues([values]);
}

function remove_(key, id) {
  const sh = sheet_(key);
  const r = findRow_(sh, id);
  if (r) sh.deleteRow(r);
}
