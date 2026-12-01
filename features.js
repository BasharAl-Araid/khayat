'use strict';
/* ============ ميزات الإصدار 6 ============
 * المعمل (التقويم، الخياطين، الأقمشة)، الحسابات (الديون، التقارير، المصاريف)،
 * الأسعار التلقائية، كشف أخطاء القياسات، رسائل الواتساب، رابط المتابعة، ملصق QR، الوصل.
 */

Object.assign(S, {
  wsTab: 'calendar', accTab: 'debts', debtFilter: 'all', wkOff: 0, calDay: '',
  calMonth: today().slice(0, 7), repMonth: today().slice(0, 7), expMonth: today().slice(0, 7),
});
I.megaphone = '<svg viewBox="0 0 24 24"><path d="M3 10v4a1 1 0 0 0 1 1h3l6 4V5L7 9H4a1 1 0 0 0-1 1z"/><path d="M17 8a5 5 0 0 1 0 8M19.5 5.5a8.5 8.5 0 0 1 0 13"/></svg>';
I.left = '<svg viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6"/></svg>';
I.right = '<svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg>';

// ---------- أدوات عامة ----------
const MONTHS = ['كانون الثاني', 'شباط', 'آذار', 'نيسان', 'أيار', 'حزيران', 'تموز', 'آب', 'أيلول', 'تشرين الأول', 'تشرين الثاني', 'كانون الأول'];
const monthKey = d => String(d || '').slice(0, 7);
const monthName = k => { const [y, m] = k.split('-'); return `${MONTHS[+m - 1]} ${y}`; };
const parseD = s => { const [y, m, d] = String(s).split('-').map(Number); return new Date(y, m - 1, d || 1); };
const shiftMonth = (k, n) => isoDate(new Date(parseD(k + '-01').setMonth(parseD(k + '-01').getMonth() + n))).slice(0, 7);
const daysSince = d => Math.round((parseD(today()) - parseD(d)) / 864e5);
const sum = (arr, f) => arr.reduce((s, x) => s + num(f(x)), 0);
const short = v => v >= 1e6 ? (Math.round(v / 1e5) / 10) + 'م' : v >= 1e3 ? Math.round(v / 1e3) + 'أ' : String(Math.round(v));
const fmtDateTime = iso => { const d = new Date(iso); return isNaN(d) ? '—' : `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`; };
const segBar = (key, opts) => `<div class="segbar">${opts.map(([k, t]) => `<button class="${S[key] === k ? 'on' : ''}" data-act="seg" data-key="${key}" data-v="${k}">${t}</button>`).join('')}</div>`;
const monthNav = (key, label) => `<div class="month-nav"><button class="icon-btn" data-act="month" data-key="${key}" data-n="-1" aria-label="الشهر السابق">${I.right}</button>
  <b>${label || monthName(S[key])}</b><button class="icon-btn" data-act="month" data-key="${key}" data-n="1" aria-label="الشهر الجاي">${I.left}</button></div>`;
const cfgNum = (k, d) => num(cfgVal(k, '')) || d;
const extrasMap = () => { try { return JSON.parse(cfgVal('extras', '{}')) || {}; } catch { return {}; } };

Object.assign(ACT, {
  seg: d => { S[d.key] = d.v; render(); window.scrollTo(0, 0); },
  month: d => { S[d.key] = shiftMonth(S[d.key], +d.n); render(); },
  goto: d => {
    if (d.t === 'workshop') S.wsTab = d.sub;
    if (d.t === 'debts') S.accTab = d.sub;
    setTab(d.t);
    if (d.sub === 'campaign') eidCampaign();
  },
});

// ---------- الأسعار والأمتار ----------
function fabricByName(name) {
  const n = String(name || '').trim();
  return n ? S.db.Fabrics.find(f => String(f.name).trim() === n) : null;
}
/** سعر الدشداشة = سعر القماش من المخزن (أو سعر الخياطة فقط) + زيادات الموديل */
function suggestedPrice(it) {
  const f = fabricByName(it.fabric);
  let p = f ? num(f.price) : num(cfgVal('tailorPrice'));
  const ex = extrasMap();
  MODEL.forEach(([k]) => { p += num(ex[it[k]]); });
  return p || '';
}
/** الأمتار التقريبية حسب الطول، بس إذا القماش من المخزن */
function suggestedMeters(form, it) {
  if (it && !fabricByName(it.fabric)) return '';
  const L = form && form.elements.m_length ? measureVal(form.elements.m_length.value) : '';
  const base = cfgNum('meters150', 3.5);
  return Math.round((L ? base * L / 150 : base) * 10) / 10;
}
const fabricUsed = fid => sum(S.db.Items.filter(i => i.fabricId === fid), i => i.meters);
const fabricLeft = f => Math.round((num(f.stock) - fabricUsed(f.id)) * 10) / 10;
const lowFabrics = () => S.db.Fabrics.filter(f => num(f.min) > 0 && fabricLeft(f) <= num(f.min));

// ---------- كشف أخطاء القياسات ----------
const M_RANGE = {
  length: [80, 200], shoulder: [25, 80], sleeve: [30, 100], sleeveWidth: [8, 50], neck: [25, 70],
  chest: [30, 190], netChest: [20, 120], netBack: [20, 120], belly: [30, 200], hips: [30, 200],
  kneeWidth: [10, 70], hem: [30, 160], bazmaLength: [5, 50], bazmaWidth: [2, 30],
};
function measureWarnings(m, prev) {
  const out = [];
  MF.forEach(([k, t]) => {
    const v = m[k];
    if (v === '' || v == null) return;
    const [lo, hi] = M_RANGE[k] || [0, 1e9];
    if (v < lo || v > hi) { out.push(`• ${t}: ${v} — رقم غير طبيعي`); return; }
    if (prev && prev[k] !== '' && prev[k] != null) {
      const p = num(prev[k]);
      if (p && Math.abs(v - p) > Math.max(4, p * 0.12)) out.push(`• ${t}: ${v} — آخر مرة چان ${p}`);
    }
  });
  return out;
}
function measuresOk(m, prev) {
  const w = measureWarnings(m, prev);
  return !w.length || confirm('انتبه، هاي القياسات تبين غلط:\n\n' + w.join('\n') + '\n\nمتأكد منها وتريد تحفظ؟');
}
// تلوين الخانة فوراً إذا الرقم خارج المعقول
document.addEventListener('input', e => {
  const t = e.target;
  if (!t.name || !t.name.startsWith('m_')) return;
  const r = M_RANGE[t.name.slice(2)]; if (!r) return;
  const v = measureVal(t.value);
  t.closest('label')?.classList.toggle('bad', v !== '' && (v < r[0] || v > r[1]));
});

// ---------- الأعياد (بالتقويم الهجري) ----------
const eidCache = {};
function eidsOfYear(y) {
  if (eidCache[y]) return eidCache[y];
  const out = [];
  try {
    const fmt = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', { month: 'numeric', day: 'numeric' });
    const d = new Date(y, 0, 1);
    while (d.getFullYear() === y) {
      const p = fmt.formatToParts(d);
      const m = +p.find(x => x.type === 'month').value, dd = +p.find(x => x.type === 'day').value;
      if (m === 10 && dd === 1) out.push([isoDate(d), 'عيد الفطر']);
      if (m === 12 && dd === 10) out.push([isoDate(d), 'عيد الأضحى']);
      d.setDate(d.getDate() + 1);
    }
  } catch { /* المتصفح ما يدعم التقويم الهجري */ }
  return eidCache[y] = out;
}
const allEids = y => [...eidsOfYear(y - 1), ...eidsOfYear(y), ...eidsOfYear(y + 1)];
const eidOn = k => (eidsOfYear(+k.slice(0, 4)).find(e => e[0] === k) || [])[1] || '';
function nextEid() {
  const t = today();
  const e = allEids(new Date().getFullYear()).find(x => x[0] >= t);
  return e ? { date: e[0], name: e[1], days: daysSince(t) - daysSince(e[0]) } : null;
}
/** موسم العيد = العشرين يوم اللي قبل العيد (وقت الزحمة) */
function isEidSeason(mk) {
  const from = mk + '-01', to = mk + '-31';
  return allEids(+mk.slice(0, 4)).some(([d]) => {
    const s = new Date(parseD(d)); s.setDate(s.getDate() - 20);
    return isoDate(s) <= to && d >= from;
  });
}

// ---------- ضغط الشغل ----------
const capacity = () => cfgNum('capacity', 5);
const dueLoad = (date, exceptOrder) => S.db.Orders
  .filter(o => o.due === date && o.status !== 'delivered' && o.id !== exceptOrder)
  .reduce((s, o) => s + orderCount(o), 0);
function nextFreeDay(from, need) {
  const d = parseD(from);
  for (let i = 0; i < 90; i++) { d.setDate(d.getDate() + 1); const k = isoDate(d); if (dueLoad(k) + need <= capacity()) return k; }
  return '';
}
function showDueLoad() {
  const el = $('#dueLoad'), inp = $('#f_due');
  if (!el || !inp) return;
  const date = inp.value;
  if (!date) { el.innerHTML = ''; return; }
  const mine = S.draft && S.draft.items ? S.draft.items.length : 1;
  const n = dueLoad(date, S.draft && S.draft.orderId), cap = capacity();
  let cls = 'ok', msg = `يوم ${fmtDate(date)}: ${n} محجوزة + ${mine} هذا الطلب، والطاقة ${cap}`;
  if (n + mine > cap) {
    cls = 'over';
    const free = nextFreeDay(date, mine);
    msg += free ? ` ⚠️ اليوم ممتلي، أقرب يوم يكفي: ${fmtDate(free)}` : ' ⚠️ اليوم ممتلي';
  }
  const e = allEids(+date.slice(0, 4)).find(([d]) => d >= date && daysSince(date) - daysSince(d) <= 14);
  el.innerHTML = `<div class="load ${cls}">${esc(msg)}${e ? `<br>🌙 قبل ${e[1]} بـ ${daysSince(date) - daysSince(e[0])} يوم` : ''}</div>`;
}

// ---------- الخياطين ----------
const workerById = id => S.db.Workers.find(w => w.id === id);
const activeWorkers = () => S.db.Workers.filter(w => w.active !== 'لا').sort((a, b) => String(a.name).localeCompare(String(b.name), 'ar'));
function workerOptions(sel) {
  const list = activeWorkers();
  const cur = workerById(sel);
  if (cur && !list.includes(cur)) list.push(cur);
  return `<option value="">— بدون —</option>` + list.map(w => `<option value="${esc(w.id)}"${w.id === sel ? ' selected' : ''}>${esc(w.name)}</option>`).join('');
}
function workerSelect(it) {
  if (!S.db.Workers.length) return '';
  return `<label class="assign"><span>الخياط</span><select data-assign="${esc(it.id)}">${workerOptions(it.workerId)}</select></label>`;
}
document.addEventListener('change', e => {
  const s = e.target.closest && e.target.closest('select[data-assign]');
  if (!s) return;
  const it = S.db.Items.find(i => i.id === s.dataset.assign); if (!it) return;
  const w = workerById(s.value);
  mutate([up('Items', { ...it, workerId: s.value, wage: s.value ? num(w && w.rate) : '' })]);
  toast(w ? `انطت لـ ${w.name}` : 'انشال الخياط');
});
function workerJobs(wid, from, to) {
  return S.db.Items.filter(i => i.workerId === wid).map(i => ({ i, o: orderById(i.orderId) }))
    .filter(x => x.o && x.o.readyDate && (!from || x.o.readyDate >= from) && (!to || x.o.readyDate <= to))
    .sort((a, b) => String(b.o.readyDate).localeCompare(String(a.o.readyDate)));
}
const workerPending = wid => S.db.Items.filter(i => { const o = orderById(i.orderId); return i.workerId === wid && o && !o.readyDate; }).length;
const workerEarned = (wid, from, to) => sum(workerJobs(wid, from, to), x => x.i.wage);
const workerPaid = wid => sum(S.db.Expenses.filter(x => x.workerId === wid), x => x.amount);
const workerBal = wid => workerEarned(wid) - workerPaid(wid);
/** الأسبوع العراقي: من السبت للجمعة */
function weekRange(off = 0) {
  const d = parseD(today());
  d.setDate(d.getDate() - ((d.getDay() + 1) % 7) + off * 7);
  const from = isoDate(d); d.setDate(d.getDate() + 6);
  return [from, isoDate(d)];
}

// ---------- الديون ----------
/** عمر الدين: من تاريخ أقدم طلب بعده عليه باقي */
function debtAge(cid) {
  const os = custOrders(cid).filter(o => orderBal(o) > 0);
  return os.length ? Math.max(...os.map(o => daysSince(o.received || today()))) : 0;
}

// ============ الشاشات ============

function homeAlerts() {
  const out = [];
  const low = lowFabrics();
  if (low.length) out.push(['warn', `🧵 قماش قرب يخلص: ${low.map(f => f.name).join('، ')}`, 'workshop', 'fabrics']);
  const over = [];
  for (let i = 0; i < 14; i++) { const k = addDays(i); if (dueLoad(k) > capacity()) over.push(fmtDate(k)); }
  if (over.length) out.push(['err', `📅 أيام فوق الطاقة: ${over.join('، ')}`, 'workshop', 'calendar']);
  const old = S.db.Customers.filter(c => custBal(c.id) > 0 && debtAge(c.id) > 30).length;
  if (old) out.push(['warn', `💰 ${old} زبون عليهم دين أكثر من شهر`, 'debts', 'debts']);
  if (S.cfg.url && S.lastSync) {
    const lb = S.meta && S.meta.lastBackup;
    if (lb && Date.now() - new Date(lb) > 9 * 864e5) out.push(['warn', '💾 آخر نسخة احتياطية قبل أكثر من أسبوع', '', '']);
  }
  const e = nextEid();
  if (e && e.days <= 40) out.push(['info', `🌙 ${e.name} بعد ${e.days} يوم، اضغط حتى تبعث حملة العيد`, 'customers', 'campaign']);
  return out.length ? `<div class="alerts">${out.map(([cls, t, tab, sub]) =>
    `<button class="alert ${cls}"${tab ? ` data-act="goto" data-t="${tab}" data-sub="${sub}"` : ''}>${esc(t)}</button>`).join('')}</div>` : '';
}

VIEWS.customers = () => rootTop('الزبائن',
  `<button class="icon-btn" data-act="eidCampaign" aria-label="حملة رسائل">${I.megaphone}</button>
   <button class="icon-btn" data-act="newCustomer" aria-label="زبون جديد">${I.plus}</button>`) +
  searchBox('بحث بالاسم أو الرقم') + `<div id="results">${LISTS.customers()}</div>`;

// ---------- تبويب المعمل ----------
VIEWS.workshop = () => {
  const add = S.wsTab === 'workers' ? `<button class="icon-btn" data-act="newWorker" aria-label="خياط جديد">${I.plus}</button>`
    : S.wsTab === 'fabrics' ? `<button class="icon-btn" data-act="newFabric" aria-label="قماش جديد">${I.plus}</button>` : '';
  return rootTop('المعمل', add) + segBar('wsTab', [['calendar', 'التقويم'], ['workers', 'الخياطين'], ['fabrics', 'الأقمشة']]) +
    ({ calendar: calendarView, workers: workersView, fabrics: fabricsView }[S.wsTab] || calendarView)();
};

function calendarView() {
  const mk = S.calMonth, cap = capacity();
  const first = parseD(mk + '-01'), days = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  const lead = (first.getDay() + 1) % 7; // يبدي من السبت
  let cells = '<div></div>'.repeat(lead);
  for (let d = 1; d <= days; d++) {
    const k = `${mk}-${pad(d)}`, n = dueLoad(k), eid = eidOn(k);
    const lvl = !n ? '' : n > cap ? ' l3' : n >= cap * 0.7 ? ' l2' : ' l1';
    cells += `<button class="cal-day${lvl}${k === today() ? ' today' : ''}${S.calDay === k ? ' sel' : ''}${eid ? ' eid' : ''}" data-act="calDay" data-k="${k}" aria-label="${d}: ${n} دشداشة">
      <span>${d}</span>${n ? `<b>${n}</b>` : ''}${eid ? '<i>🌙</i>' : ''}</button>`;
  }
  const day = S.calDay && monthKey(S.calDay) === mk ? S.calDay : '';
  const dayOrders = day ? S.db.Orders.filter(o => o.due === day && o.status !== 'delivered') : [];
  const monthEids = eidsOfYear(+mk.slice(0, 4)).filter(([d]) => monthKey(d) === mk);
  return `${monthNav('calMonth')}
    <div class="card cal">
      <div class="cal-head">${['س', 'ح', 'ن', 'ث', 'ر', 'خ', 'ج'].map(x => `<span>${x}</span>`).join('')}</div>
      <div class="cal-grid">${cells}</div>
      <div class="cal-legend"><span><i class="l1"></i>خفيف</span><span><i class="l2"></i>قريب يمتلي</span><span><i class="l3"></i>فوق الطاقة</span></div>
      <p class="small muted center" style="margin:6px 0 0">الرقم = دشاديش لازم تتسلّم بهذا اليوم · الطاقة ${cap} باليوم (تتغيّر من الإعدادات)</p>
    </div>
    ${monthEids.map(([d, n]) => `<div class="alert info">🌙 ${n}: ${fmtDate(d)} تقريباً. خلّي الحجوزات قبله بأسبوع على الأقل.</div>`).join('')}
    ${day ? `<h3 class="group-title">تسليم يوم ${fmtDate(day)} (${dueLoad(day)} دشداشة)</h3>
      ${dayOrders.length ? list(dayOrders.map(o => orderRow(o))) : '<div class="card empty">ما كو طلبات بهذا اليوم</div>'}` : '<p class="small muted center">اضغط على أي يوم حتى تشوف طلباته</p>'}`;
}
ACT.calDay = d => { S.calDay = S.calDay === d.k ? '' : d.k; render(); };

function workersView() {
  if (!S.db.Workers.length) return `<div class="card empty">ما مضاف خياطين بعد.<br><br><button class="btn primary" data-act="newWorker">${I.plus} إضافة خياط</button></div>`;
  const [from, to] = weekRange(0);
  return list(S.db.Workers.slice().sort((a, b) => String(a.name).localeCompare(String(b.name), 'ar')).map(w => {
    const bal = workerBal(w.id), week = workerJobs(w.id, from, to).length, pend = workerPending(w.id);
    return `<button class="row" data-act="worker" data-id="${esc(w.id)}">
      <div class="avatar">${esc(initial(w.name))}</div>
      <div class="main"><div class="title">${esc(w.name)}${w.active === 'لا' ? ' <span class="small muted">(متوقف)</span>' : ''}</div>
        <div class="sub">هذا الأسبوع ${week} · قيد الشغل ${pend} · القطعة ${money(w.rate)}</div></div>
      <div class="end">${bal > 0 ? `<span class="badge b-debt">له ${money(bal)}</span>` : '<span class="badge b-delivered">مسدّد</span>'}</div></button>`;
  })) + '<p class="small muted center">الأجرة تنحسب لما يصير الطلب "جاهز". حدد الخياط لكل دشداشة من صفحة الطلب.</p>';
}

function workerSheet(wid) {
  const w = workerById(wid); if (!w) return;
  const [from, to] = weekRange(S.wkOff);
  const jobs = workerJobs(w.id, from, to), weekTotal = sum(jobs, x => x.i.wage);
  const earned = workerEarned(w.id), paid = workerPaid(w.id), bal = earned - paid;
  const stmt = `كشف حساب ${w.name}\nأسبوع ${fmtDate(from)} - ${fmtDate(to)}\n` +
    jobs.map(x => `• ${(cust(x.o.customerId) || {}).name || ''} ${orderNo(x.o)}: ${money(x.i.wage)}`).join('\n') +
    `\nمجموع الأسبوع: ${money(weekTotal)}\nالباقي إلك الكلي: ${money(bal)}` + shopLine();
  openSheet(w.name, `
    <div class="card"><div class="money-grid">
      <div><span>المستحق الكلي</span><b>${money(earned)}</b></div>
      <div><span>المستلم</span><b class="zero">${money(paid)}</b></div>
      <div><span>الباقي إله</span><b class="${bal > 0 ? 'pos' : 'zero'}">${money(bal)}</b></div></div></div>
    <div class="month-nav"><button class="icon-btn" data-act="wkWeek" data-id="${esc(w.id)}" data-n="-1">${I.right}</button>
      <b>أسبوع ${fmtDate(from)} - ${fmtDate(to)}</b>
      <button class="icon-btn" data-act="wkWeek" data-id="${esc(w.id)}" data-n="1">${I.left}</button></div>
    ${jobs.length ? `<div class="card list">${jobs.map(x => `<div class="row"><div class="main">
      <div class="title">${esc((cust(x.o.customerId) || {}).name || '—')} ${esc(orderNo(x.o))}</div>
      <div class="sub">${fmtDate(x.o.readyDate)} · ${esc(x.i.collar || '')}</div></div><b>${money(x.i.wage)}</b></div>`).join('')}</div>`
      : '<div class="card empty">ما خلّص شي بهذا الأسبوع</div>'}
    <p class="center"><b>مجموع الأسبوع: ${money(weekTotal)}</b> (${jobs.length} دشداشة)</p>
    <div class="btns">
      <button class="btn primary" data-act="payWorker" data-id="${esc(w.id)}" ${bal > 0 ? '' : 'disabled'}>تسديد ${bal > 0 ? money(bal) : ''}</button>
      ${w.phone ? `<a class="btn green" href="${esc(waLink(w.phone, stmt))}" target="_blank" rel="noopener">${I.wa} الكشف</a>` : '<span></span>'}
    </div>
    <button class="btn" data-act="editWorker" data-id="${esc(w.id)}">${I.edit} تعديل الخياط</button>`);
}
Object.assign(ACT, {
  worker: d => { S.wkOff = 0; workerSheet(d.id); },
  wkWeek: d => { S.wkOff += +d.n; workerSheet(d.id); },
  newWorker: () => workerForm(null),
  editWorker: d => workerForm(workerById(d.id)),
  payWorker: d => { const w = workerById(d.id); expenseForm({ category: 'أجور الخياطين', amount: workerBal(w.id), workerId: w.id, note: w.name }); },
});
function workerForm(w) {
  openSheet(w ? 'تعديل الخياط' : 'خياط جديد', `<div class="group">
    ${field('name', 'الاسم', w?.name, 'required')}
    ${field('phone', 'الهاتف', w?.phone, 'type="tel" dir="ltr" style="text-align:right" placeholder="07xx xxx xxxx"')}
    ${field('rate', 'أجرة القطعة', w?.rate, 'inputmode="numeric" placeholder="بالدينار لكل دشداشة"')}
    <div class="field"><label>يشتغل هسه</label><input type="checkbox" name="active" ${!w || w.active !== 'لا' ? 'checked' : ''} style="flex:none;width:24px;height:24px"></div></div>
    <p class="small muted center">إذا غيّرت الأجرة، الدشاديش المحددة قبل تبقى بأجرتها القديمة.</p>`,
    { form: 'worker', ctx: { id: w?.id } });
}
FORMS.worker = (f, ctx) => {
  const name = (f.name || '').trim(); if (!name) return toast('اكتب الاسم', true);
  const old = ctx.id ? workerById(ctx.id) : null;
  closeSheet();
  mutate([up('Workers', { ...(old || {}), id: old ? old.id : uid(), name, phone: normDigits(f.phone).trim(), rate: num(f.rate), active: f.active ? 'نعم' : 'لا' })]);
  toast('انحفظ ✅');
};

function fabricsView() {
  if (!S.db.Fabrics.length) return `<div class="card empty">ما مضاف أقمشة بعد.<br>ضيف الأقمشة اللي عندك بالمخزن، ويا سعر الدشداشة من كل قماش،
    وراح ينكتب السعر لحاله بالطلب وتنخصم الأمتار من المخزن.<br><br><button class="btn primary" data-act="newFabric">${I.plus} إضافة قماش</button></div>`;
  return list(S.db.Fabrics.slice().sort((a, b) => String(a.name).localeCompare(String(b.name), 'ar')).map(f => {
    const left = fabricLeft(f), stock = num(f.stock), low = num(f.min) > 0 && left <= num(f.min);
    const pct = stock > 0 ? Math.max(0, Math.min(100, left / stock * 100)) : 0;
    return `<button class="row" data-act="editFabric" data-id="${esc(f.id)}">
      <div class="main"><div class="title">${esc(f.name)}</div>
        <div class="sub">سعر الدشداشة ${money(f.price)}</div>
        <div class="meter"><i style="width:${pct}%" class="${low ? 'low' : ''}"></i></div></div>
      <div class="end"><b class="${low ? 'pos' : ''}">${left} م</b>${low ? '<span class="badge b-late">قرب يخلص</span>' : `<span class="small muted">من ${stock} م</span>`}</div></button>`;
  })) + '<p class="small muted center">الأمتار تنخصم لحالها من كل دشداشة قماشها من المخزن.</p>';
}
function fabricForm(f) {
  const used = f ? fabricUsed(f.id) : 0;
  openSheet(f ? f.name : 'قماش جديد', `<div class="group">
    ${field('name', 'الاسم', f?.name, 'required placeholder="مثل: ياباني أبيض"')}
    ${field('price', 'سعر الدشداشة', f?.price, 'inputmode="numeric" placeholder="بالدينار (قماش + خياطة)"')}
    ${field('min', 'نبّهني تحت', f?.min, 'inputmode="decimal" placeholder="متر"')}
    ${area('notes', 'ملاحظات', f?.notes)}</div>
    <h3 class="group-title">المخزن</h3>
    ${f ? `<div class="card"><div class="money-grid">
      <div><span>المستلم</span><b>${num(f.stock)} م</b></div><div><span>المستعمل</span><b>${Math.round(used * 10) / 10} م</b></div>
      <div><span>الباقي</span><b>${fabricLeft(f)} م</b></div></div></div>` : ''}
    <div class="group">${field('add', f ? 'إضافة كمية' : 'الكمية', '', 'inputmode="decimal" placeholder="أمتار جديدة وصلت"')}</div>
    ${f ? `<button type="button" class="btn danger" data-act="deleteFabric" data-id="${esc(f.id)}">${I.trash} حذف القماش</button>` : ''}`,
    { form: 'fabric', ctx: { id: f?.id } });
}
Object.assign(ACT, {
  newFabric: () => fabricForm(null),
  editFabric: d => fabricForm(S.db.Fabrics.find(f => f.id === d.id)),
  deleteFabric: d => {
    const f = S.db.Fabrics.find(x => x.id === d.id);
    if (f && confirm(`تحذف ${f.name}؟ الطلبات القديمة ما تتأثر.`)) { closeSheet(); mutate([rm('Fabrics', f.id)]); }
  },
});
FORMS.fabric = (f, ctx) => {
  const name = (f.name || '').trim(); if (!name) return toast('اكتب اسم القماش', true);
  const old = ctx.id ? S.db.Fabrics.find(x => x.id === ctx.id) : null;
  if (S.db.Fabrics.some(x => x.name.trim() === name && x.id !== ctx.id)) return toast('هذا الاسم موجود', true);
  closeSheet();
  mutate([up('Fabrics', { ...(old || {}), id: old ? old.id : uid(), name, price: num(f.price), min: measureVal(f.min),
    stock: Math.round((num(old && old.stock) + num(f.add)) * 10) / 10, notes: (f.notes || '').trim() })]);
  toast('انحفظ ✅');
};

// ---------- تبويب الحسابات ----------
VIEWS.debts = () => {
  const add = S.accTab === 'expenses' ? `<button class="icon-btn" data-act="newExpense" aria-label="مصروف جديد">${I.plus}</button>` : '';
  return rootTop('الحسابات', add) + segBar('accTab', [['debts', 'الديون'], ['reports', 'التقارير'], ['expenses', 'المصاريف']]) +
    ({ debts: debtsView, reports: reportsView, expenses: expensesView }[S.accTab] || debtsView)();
};

function debtsView() {
  let debtors = S.db.Customers.map(c => ({ c, bal: custBal(c.id), age: debtAge(c.id) })).filter(x => x.bal > 0);
  const total = sum(debtors, x => x.bal);
  const old = debtors.filter(x => x.age > 30);
  if (S.debtFilter === '30') debtors = old;
  if (S.debtFilter === '60') debtors = debtors.filter(x => x.age > 60);
  debtors.sort((a, b) => b.age - a.age || b.bal - a.bal);
  return `<div class="stats" style="grid-template-columns:1fr 1fr">
      <div class="stat card money"><b class="pos">${money(total)}</b><span>مجموع الديون</span></div>
      <div class="stat card money"><b class="${old.length ? 'pos' : ''}">${money(sum(old, x => x.bal))}</b><span>أكثر من شهر (${old.length})</span></div>
    </div>
    <div class="chips">${[['all', 'الكل'], ['30', 'أكثر من شهر'], ['60', 'أكثر من شهرين']].map(([k, t]) =>
      `<button class="chip${S.debtFilter === k ? ' on' : ''}" data-act="seg" data-key="debtFilter" data-v="${k}">${t}</button>`).join('')}</div>
    ${debtors.length ? `<button class="btn green" data-act="debtCampaign" style="margin-bottom:14px">${I.wa} تذكير ${debtors.filter(x => x.c.phone).length} زبون بالواتساب</button>` +
      list(debtors.map(({ c, bal, age }) => `<button class="row" data-act="open" data-v="customer" data-id="${esc(c.id)}">
        ${avatar(c)}<div class="main"><div class="title">${esc(c.name)}</div>
        <div class="sub">${age > 0 ? `من ${age} يوم` : 'اليوم'}${c.phone ? '' : ' · بدون رقم'}</div></div>
        <div class="end"><span class="badge b-debt">${money(bal)}</span>${age > 30 ? '<span class="badge b-late">متأخر</span>' : ''}</div></button>`))
      : '<div class="card empty">ما أحد عليه دين بهذا التصنيف 👌</div>'}`;
}

function monthStats(mk) {
  const orders = S.db.Orders.filter(o => monthKey(o.received) === mk);
  const income = sum(S.db.Payments.filter(p => monthKey(p.date) === mk), p => p.amount);
  const expenses = sum(S.db.Expenses.filter(x => monthKey(x.date) === mk), x => x.amount);
  return { income, expenses, profit: income - expenses, orders, pieces: sum(orders, o => orderCount(o)), sales: sum(orders, o => o.total) };
}
function topCounts(items, key, n = 3) {
  const m = {};
  items.forEach(i => { const v = String(i[key] || '').trim(); if (v) m[v] = (m[v] || 0) + 1; });
  return Object.entries(m).sort((a, b) => b[1] - a[1]).slice(0, n);
}

/** رسم أعمدة: الوارد آخر 12 شهر (سلسلة وحدة)، الشهر المختار غامق، وأشهر العيد عليها 🌙 */
function incomeChart(endMk) {
  const months = Array.from({ length: 12 }, (_, i) => shiftMonth(endMk, i - 11));
  const vals = months.map(k => monthStats(k).income);
  const max = Math.max(...vals, 1);
  const W = 340, top = 20, ph = 110, base = top + ph, gap = 4, bw = (W - gap * 11) / 12;
  let bars = '', labels = '', hits = '';
  months.forEach((k, i) => {
    const x = W - (i + 1) * bw - i * gap; // الأقدم يمين، الأحدث يسار
    const v = vals[i], h = v / max * ph, y = base - h, r = Math.min(4, h / 2, bw / 2);
    const sel = k === S.repMonth;
    if (h > 0) bars += `<path class="ch-bar${sel ? '' : ' dim'}" d="M${x},${base} V${y + r} Q${x},${y} ${x + r},${y} H${x + bw - r} Q${x + bw},${y} ${x + bw},${y + r} V${base} Z"/>`;
    if (v && (sel || v === max)) labels += `<text class="ch-val" x="${x + bw / 2}" y="${y - 5}" text-anchor="middle">${short(v)}</text>`;
    labels += `<text class="ch-txt${sel ? ' sel' : ''}" x="${x + bw / 2}" y="${base + 14}" text-anchor="middle">${+k.slice(5)}</text>`;
    if (isEidSeason(k)) labels += `<text x="${x + bw / 2}" y="${base + 28}" text-anchor="middle" font-size="9">🌙</text>`;
    hits += `<rect x="${x - gap / 2}" y="0" width="${bw + gap}" height="${base + 30}" fill="transparent" data-act="repMonth" data-k="${k}"><title>${monthName(k)}: ${money(v)}</title></rect>`;
  });
  return `<svg class="chart" viewBox="0 0 ${W} ${base + 32}" role="img" aria-label="الوارد بآخر 12 شهر">
    <line class="ch-grid" x1="0" x2="${W}" y1="${top + ph / 2}" y2="${top + ph / 2}"/>
    <line class="ch-axis" x1="0" x2="${W}" y1="${base}" y2="${base}"/>${bars}${labels}${hits}</svg>`;
}
ACT.repMonth = d => { S.repMonth = d.k; render(); };

function reportsView() {
  const mk = S.repMonth, st = monthStats(mk), prev = monthStats(shiftMonth(mk, -1));
  const items = st.orders.flatMap(orderItems);
  const diff = prev.income ? Math.round((st.income - prev.income) / prev.income * 100) : null;
  // موسم العيد ويا باقي السنة (آخر 12 شهر)
  const months = Array.from({ length: 12 }, (_, i) => shiftMonth(mk, i - 11));
  const eidM = months.filter(isEidSeason), other = months.filter(k => !isEidSeason(k));
  const avg = ks => ks.length ? Math.round(sum(ks, k => monthStats(k).income) / ks.length) : 0;
  const tops = [['fabric', 'أكثر الأقمشة'], ['collar', 'أكثر الياخات'], ['sleeveType', 'أكثر الردون'], ['closure', 'أكثر الزيك']]
    .map(([k, t]) => [t, topCounts(items, k)]).filter(x => x[1].length);
  return `${monthNav('repMonth')}
    <div class="stats">
      <div class="stat card money"><b class="zero">${money(st.income)}</b><span>الوارد</span></div>
      <div class="stat card money"><b>${money(st.expenses)}</b><span>المصاريف</span></div>
      <div class="stat card money"><b class="${st.profit < 0 ? 'pos' : 'zero'}">${money(st.profit)}</b><span>الصافي</span></div>
    </div>
    <div class="stats">
      <div class="stat card"><b>${st.orders.length}</b><span>طلب</span></div>
      <div class="stat card"><b>${st.pieces}</b><span>دشداشة</span></div>
      <div class="stat card money"><b>${money(st.sales)}</b><span>قيمة الطلبات</span></div>
    </div>
    ${diff !== null ? `<p class="small muted center" style="margin-top:-4px">الوارد ${diff >= 0 ? 'زاد' : 'نقص'} ${Math.abs(diff)}% عن ${monthName(shiftMonth(mk, -1))}</p>` : ''}
    <div class="card"><h3>الوارد بآخر 12 شهر</h3>${incomeChart(mk)}
      <p class="small muted" style="margin:4px 0 0">اضغط على أي عمود حتى تشوف شهره · 🌙 موسم العيد</p></div>
    ${eidM.length && other.length ? `<div class="card"><h3>موسم العيد ويا باقي السنة</h3><div class="money-grid" style="grid-template-columns:1fr 1fr">
      <div><span>🌙 متوسط شهر العيد</span><b>${money(avg(eidM))}</b></div><div><span>متوسط باقي الأشهر</span><b>${money(avg(other))}</b></div></div></div>` : ''}
    ${tops.length ? `<div class="card"><h3>الأكثر طلباً بـ ${monthName(mk)}</h3>${tops.map(([t, rows]) => {
      const mx = rows[0][1];
      return `<div class="top-group"><span class="small muted">${t}</span>${rows.map(([n, c]) =>
        `<div class="top-row"><span>${esc(n)}</span><div class="top-bar"><i style="width:${c / mx * 100}%"></i></div><b>${c}</b></div>`).join('')}</div>`;
    }).join('')}</div>` : '<div class="card empty">ما كو طلبات بهذا الشهر</div>'}`;
}

const EXP_CATS = ['إيجار', 'خيوط ودكم', 'أجور الخياطين', 'كهرباء ومولدة', 'أقمشة', 'نقل', 'أخرى'];
function expensesView() {
  const mk = S.expMonth;
  const rows = S.db.Expenses.filter(x => monthKey(x.date) === mk).sort((a, b) => String(b.date).localeCompare(String(a.date)));
  const total = sum(rows, x => x.amount);
  const byCat = EXP_CATS.map(c => [c, sum(rows.filter(x => x.category === c), x => x.amount)]).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]);
  return `${monthNav('expMonth')}
    <div class="stat card money" style="margin-bottom:14px"><b>${money(total)}</b><span>مصاريف ${monthName(mk)}</span></div>
    ${byCat.length ? `<div class="card">${byCat.map(([c, v]) => `<div class="top-row"><span>${c}</span><div class="top-bar"><i style="width:${v / byCat[0][1] * 100}%"></i></div><b>${short(v)}</b></div>`).join('')}</div>` : ''}
    <button class="btn primary" data-act="newExpense" style="margin-bottom:14px">${I.plus} مصروف جديد</button>
    ${rows.length ? list(rows.map(x => `<div class="row"><div class="main"><div class="title">${esc(x.category)}${x.note ? ` · ${esc(x.note)}` : ''}</div>
      <div class="sub">${fmtDate(x.date)}</div></div><b>${money(x.amount)}</b>
      <button class="link" style="color:var(--red)" data-act="deleteExpense" data-id="${esc(x.id)}">حذف</button></div>`)) : '<div class="card empty">ما كو مصاريف بهذا الشهر</div>'}`;
}
function expenseForm(pre = {}) {
  const cat = pre.category || EXP_CATS[0];
  openSheet(pre.workerId ? 'تسديد خياط' : 'مصروف جديد', `<div class="group">
    ${field('amount', 'المبلغ', pre.amount || '', 'inputmode="numeric" placeholder="بالدينار"')}
    ${field('date', 'التاريخ', today(), 'type="date"')}
    ${field('note', 'ملاحظة', pre.note || '')}</div>
    <div class="opt"><span>النوع</span><div class="seg">${EXP_CATS.map((c, i) =>
      `<input type="radio" name="category" id="ec${i}" value="${c}"${c === cat ? ' checked' : ''}><label for="ec${i}">${c}</label>`).join('')}</div></div>`,
    { form: 'expense', ctx: { workerId: pre.workerId || '' } });
}
Object.assign(ACT, {
  newExpense: () => expenseForm(),
  deleteExpense: d => { const x = S.db.Expenses.find(e => e.id === d.id); if (x && confirm(`تحذف مصروف ${money(x.amount)}؟`)) mutate([rm('Expenses', x.id)]); },
});
FORMS.expense = (f, ctx) => {
  const amount = num(f.amount); if (amount <= 0) return toast('اكتب المبلغ', true);
  closeSheet();
  mutate([up('Expenses', { id: uid(), date: f.date || today(), category: f.category || 'أخرى', amount, note: (f.note || '').trim(), workerId: ctx.workerId || '' })]);
  toast('انسجل ✅');
};

// ---------- رسائل جماعية (حملة العيد وتذكير الديون) ----------
const fillTpl = (tpl, p) => tpl.replace(/\{الاسم\}/g, p.c.name).replace(/\{المبلغ\}/g, money(p.bal || 0)).replace(/\{المحل\}/g, shopName());
function campaignSheet(key, title, tpl, people) {
  S.camp = { key, tpl, people: people.filter(p => p.c.phone) };
  openSheet(title, `<div class="group"><div class="field"><textarea id="campTpl" rows="5" style="padding:12px 0">${esc(tpl)}</textarea></div></div>
    <p class="small muted" style="margin:-6px 6px 12px">تگدر تستعمل {الاسم} و{المبلغ} و{المحل}. اضغط "إرسال" لكل زبون، ينفتح الواتساب برسالته، وبعدين ارجع للتطبيق للي بعده.</p>
    <div id="campList">${campRows()}</div>`);
}
function campRows() {
  const sent = store.get('camp_' + S.camp.key, {});
  if (!S.camp.people.length) return '<div class="card empty">ما كو زبائن عندهم أرقام</div>';
  return `<p class="small muted center">انبعث ${S.camp.people.filter(p => sent[p.c.id]).length} من ${S.camp.people.length}</p>` +
    list(S.camp.people.map(p => `<div class="row">${avatar(p.c)}<div class="main"><div class="title">${esc(p.c.name)}</div>
      <div class="sub">${esc(p.sub || p.c.phone)}</div></div>
      <a class="btn sm${sent[p.c.id] ? '' : ' green'}" href="${esc(waLink(p.c.phone, fillTpl(S.camp.tpl, p)))}" target="_blank" rel="noopener" data-sent="${esc(p.c.id)}">${sent[p.c.id] ? '✓ انبعث' : 'إرسال'}</a></div>`));
}
document.addEventListener('input', e => {
  if (e.target.id !== 'campTpl' || !S.camp) return;
  S.camp.tpl = e.target.value;
  const box = $('#campList'); if (box) { box.innerHTML = campRows(); hydrate(box); }
});
document.addEventListener('click', e => {
  const a = e.target.closest && e.target.closest('a[data-sent]');
  if (!a || !S.camp) return;
  const sent = store.get('camp_' + S.camp.key, {}); sent[a.dataset.sent] = 1; store.set('camp_' + S.camp.key, sent);
  setTimeout(() => { const box = $('#campList'); if (box) { box.innerHTML = campRows(); hydrate(box); } }, 400);
});
function eidCampaign() {
  const e = nextEid();
  const when = e ? `${e.name} قريب (تقريباً ${fmtDate(e.date)})` : 'العيد قريب';
  const tpl = `السلام عليكم {الاسم} 🌙\n${when}، احجز موعد دشداشتك من هسه حتى نلحك نخلصها قبل العيد.\n{المحل}`;
  campaignSheet('eid_' + (e ? e.date : today().slice(0, 7)), 'حملة العيد', tpl,
    S.db.Customers.slice().sort((a, b) => String(a.name).localeCompare(String(b.name), 'ar')).map(c => ({ c })));
}
Object.assign(ACT, {
  eidCampaign,
  debtCampaign: () => {
    let people = S.db.Customers.map(c => ({ c, bal: custBal(c.id), age: debtAge(c.id) })).filter(x => x.bal > 0);
    if (S.debtFilter === '30') people = people.filter(x => x.age > 30);
    if (S.debtFilter === '60') people = people.filter(x => x.age > 60);
    people.sort((a, b) => b.age - a.age).forEach(p => { p.sub = `${money(p.bal)} · من ${p.age} يوم`; });
    campaignSheet('debt_' + today(), 'تذكير الديون', 'السلام عليكم {الاسم}\nنذكّرك بالمبلغ المتبقي: {المبلغ}.\nشكراً لك.\n{المحل}', people);
  },
});

// ---------- رابط المتابعة وملصق QR ----------
const scriptId = () => { const m = String(S.cfg.url).match(/\/macros\/s\/([\w-]+)\/exec/); return m ? m[1] : ''; };
const appBase = () => location.href.split(/[?#]/)[0].replace(/[^/]*$/, '');
/** رابط قصير (…/t/#رمز) إذا السكربت هو نفسه المكتوب بـ config.js، وإلا الرابط الطويل */
const trackURL = o => typeof KH_SCRIPT_ID === 'string' && KH_SCRIPT_ID === scriptId()
  ? `${appBase()}t/#${o.token}`
  : `${appBase()}track.html#s=${scriptId()}&t=${o.token}`;
function ensureToken(o) {
  if (o.token) return o;
  const n = { ...o, token: newToken() };
  mutate([up('Orders', n)]);
  return n;
}
function orderConfirmMsg(o, c) {
  const paid = orderPaid(o.id), bal = num(o.total) - paid;
  return `السلام عليكم ${c.name} 🌷\nاستلمنا طلبك *${orderNo(o)}* (${pieces(orderCount(o))})\n\n` +
    `📅 موعد التسليم: ${o.due ? fmtDate(o.due) : 'نبلغك'}\n` +
    (num(o.total) ? `💵 المبلغ: ${money(o.total)}\n` : '') +
    (paid ? `✅ العربون: ${money(paid)}\n⏳ الباقي: ${money(bal)}\n` : '') +
    (scriptId() && o.token ? `\n🔗 تابع طلبك:\n${trackURL(o)}\n` : '') +
    `\nشكراً لثقتك` + shopLine();
}
function confirmOrderSheet(oid) {
  const o = orderById(oid); if (!o) return;
  const c = cust(o.customerId) || { name: '', phone: '' };
  const msg = orderConfirmMsg(o, c);
  openSheet('انحفظ الطلب ✅', `<div class="card"><div class="note small">${esc(msg)}</div></div>
    <div class="btns">
      ${c.phone ? `<a class="btn green" href="${esc(waLink(c.phone, msg))}" target="_blank" rel="noopener">${I.wa} رسالة تأكيد</a>` : '<span></span>'}
      <button class="btn primary" data-act="shareOrder">${I.share} صورة الطلب</button>
    </div>
    <p class="small muted center">ابعث الرسالة للزبون، وبعدها تگدر تبعثله صورة الطلب هم.</p>`);
}
Object.assign(ACT, {
  trackLink() {
    if (!scriptId()) return toast('اضبط رابط السكربت بالإعدادات أول', true);
    const o = ensureToken(orderById(S.view.id));
    const c = cust(o.customerId) || { name: '', phone: '' };
    const url = trackURL(o);
    const msg = `السلام عليكم ${c.name} 🌷\nتگدر تتابع حالة طلبك *${orderNo(o)}* من هنا:\n\n🔗 ${url}\n` + shopLine();
    openSheet('رابط المتابعة', `<div class="card"><div class="link-box" dir="ltr">${esc(url)}</div></div>
      <div class="btns">
        ${c.phone ? `<a class="btn green" href="${esc(waLink(c.phone, msg))}" target="_blank" rel="noopener">${I.wa} ابعثه للزبون</a>` : '<span></span>'}
        <button class="btn" data-act="copyLink" data-url="${esc(url)}">${I.copy} نسخ</button>
      </div>
      <p class="small muted center">الصفحة تعرض حالة الطلب وموعده وتفاصيل الدشاديش والقياسات. ما تحتاج الرمز السري، وكل طلب إله رابط خاص ما ينخمّن.</p>`);
  },
  async copyLink(d) {
    try { await navigator.clipboard.writeText(d.url); toast('انتسخ ✅'); } catch { toast('ما گدرت أنسخ، اضغط مطوّل على الرابط', true); }
  },
  async qrLabel() {
    if (!scriptId()) return toast('اضبط رابط السكربت بالإعدادات أول', true);
    const o = ensureToken(orderById(S.view.id));
    try { await loadQR(); } catch (e) { return toast(e.message, true); }
    shareImage(() => labelImage(o), `ملصق ${orderNo(o)}.png`, 'ملصق QR',
      'اطبعه والزگه على القماش. الخياط يصوّر الرمز بكامرة الموبايل ويشوف الرسم والقياسات');
  },
  receipt(d) {
    const p = S.db.Payments.find(x => x.id === d.id); if (!p) return;
    const c = cust(p.customerId) || { name: '' };
    shareImage(() => receiptImage(p), `وصل ${c.name}.png`, 'الوصل', 'ابعثه للزبون بالواتساب أو اطبعه',
      c.name ? `وصل دفعة ${money(p.amount)} — ${shopName()}` : '');
  },
  async backupNow() {
    toast('جاري عمل نسخة…');
    try { const t = await api({ action: 'backup' }); S.meta = { ...(S.meta || {}), lastBackup: t }; store.set('meta', S.meta); toast('انسوت النسخة ✅'); }
    catch (e) { toast('ما صارت: ' + e.message, true); }
  },
});
function receiptOffer(pid) {
  openSheet('انسجلت الدفعة ✅', `<p class="center">تبعث للزبون وصل بهاي الدفعة؟</p>
    <div class="btns"><button class="btn primary" data-act="receipt" data-id="${esc(pid)}">إرسال وصل</button>
    <button class="btn" data-act="closeSheet">لا، شكراً</button></div>`);
}

// مكتبة QR تنحمّل أول مرة من cdnjs، والآيفون يحفظها (sw.js) حتى تشتغل بدون نت بعدين
let qrLoading = null;
function loadQR() {
  if (window.qrcode) return Promise.resolve(window.qrcode);
  return qrLoading || (qrLoading = new Promise((res, rej) => {
    const s = document.createElement('script');
    s.src = 'https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js';
    s.onload = () => window.qrcode ? res(window.qrcode) : rej(new Error('ما انحملت مكتبة QR'));
    s.onerror = () => { qrLoading = null; rej(new Error('يحتاج نت أول مرة حتى تنحمّل مكتبة QR')); };
    document.head.appendChild(s);
  }));
}
function drawQR(x, text, px, py, size) {
  const q = window.qrcode(0, 'M'); q.addData(text); q.make();
  const n = q.getModuleCount(), cell = size / (n + 4);
  x.fillStyle = '#fff'; x.fillRect(px, py, size, size);
  x.fillStyle = '#000';
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) {
    if (q.isDark(r, c)) x.fillRect(px + (c + 2) * cell, py + (r + 2) * cell, Math.ceil(cell), Math.ceil(cell));
  }
}

function canvasKit(W, H) {
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const x = cv.getContext('2d');
  const font = getComputedStyle(document.body).fontFamily;
  const accent = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#0a7cff';
  x.fillStyle = '#fff'; x.fillRect(0, 0, W, H);
  x.direction = 'rtl';
  const T = (t, px, y, { w = 600, color = '#16181d', at = W - 50, align = 'right' } = {}) => {
    x.font = `${w} ${px}px ${font}`; x.fillStyle = color; x.textAlign = align; x.fillText(String(t), at, y);
  };
  const box = (bx, by, bw, bh, r, fill) => { x.beginPath(); x.roundRect(bx, by, bw, bh, r); x.fillStyle = fill; x.fill(); };
  return { cv, x, T, box, accent, done: () => new Promise(res => cv.toBlob(res, 'image/png')) };
}

async function labelImage(o) {
  const c = cust(o.customerId) || { name: '' }, items = orderItems(o);
  const W = 1000, H = 600, k = canvasKit(W, H);
  try { await document.fonts.ready; } catch { /* عادي */ }
  k.x.strokeStyle = '#000'; k.x.lineWidth = 4; k.x.setLineDash([14, 10]); k.x.strokeRect(10, 10, W - 20, H - 20); k.x.setLineDash([]);
  drawQR(k.x, trackURL(o), 40, 40, 520);
  const R = W - 50;
  k.T(shopName() || 'الخياط', 30, 85, { w: 700, color: '#555', at: R });
  k.T(orderNo(o), 84, 185, { w: 800, at: R });
  k.T(c.name, 40, 250, { w: 800, at: R });
  k.T(`التسليم: ${fmtDate(o.due) || '—'}`, 34, 310, { w: 700, at: R });
  k.T(pieces(items.length || 1), 30, 360, { w: 600, color: '#333', at: R });
  items.slice(0, 4).forEach((it, i) => k.T(`${i + 1}. ${[it.collar, it.sleeveType, it.color].filter(Boolean).join(' · ')}`, 20, 400 + i * 32, { w: 500, color: '#444', at: R }));
  k.T('صوّر الرمز حتى تشوف الرسم والقياسات', 20, H - 40, { w: 500, color: '#777', at: R });
  return k.done();
}

async function receiptImage(p) {
  const o = orderById(p.orderId) || { id: p.orderId, total: 0 };
  const c = cust(p.customerId) || { name: '—', phone: '' };
  const paidAll = orderPaid(o.id), bal = num(o.total) - paidAll;
  // الطول حسب عدد السطور: 7 سطور + صندوق المبلغ + الملاحظة (إذا موجودة) + الشكر والتوقيع
  const W = 900, H = 310 + 7 * 80 + 200 + (p.note ? 80 : 0) + 170, k = canvasKit(W, H), P = 60;
  try { await document.fonts.ready; } catch { /* عادي */ }
  k.box(0, 0, W, 230, 0, k.accent);
  const hasLogo = await drawLogo(k.x, P, 45, 140);
  k.T(shopName() || 'الخياط', 50, 110, { w: 800, color: '#fff', at: W - P });
  k.T('وصل قبض', 32, 165, { w: 600, color: 'rgba(255,255,255,.9)', at: W - P });
  if (cfgVal('shopPhone')) k.T(cfgVal('shopPhone'), 24, 205, { w: 500, color: 'rgba(255,255,255,.85)', at: W - P });
  void hasLogo;
  let y = 310;
  const row = (label, value, opt = {}) => {
    k.T(label, 28, y, { w: 500, color: '#6c6f7a', at: W - P });
    k.T(value, opt.px || 32, y, { w: opt.w || 700, color: opt.color || '#16181d', at: P, align: 'left' });
    k.x.fillStyle = '#eceef3'; k.x.fillRect(P, y + 26, W - P * 2, 2);
    y += opt.gap || 80;
  };
  row('رقم الوصل', '#' + String(p.id).slice(-5).toUpperCase());
  row('التاريخ', fmtDate(p.date) + ' ' + String(p.date).slice(0, 4));
  row('استلمنا من', c.name);
  k.box(P, y - 20, W - P * 2, 150, 24, '#eef7f1');
  k.T('المبلغ المستلم', 28, y + 30, { w: 600, color: '#1a7f45', at: W - P - 30 });
  k.T(money(p.amount), 64, y + 105, { w: 800, color: '#1a7f45', at: W - P - 30 });
  y += 200;
  row('عن طلب', `${orderNo(o)} (${pieces(orderCount(o))})`);
  row('مجموع الطلب', money(o.total));
  row('المدفوع لحد الآن', money(paidAll));
  row('الباقي', money(Math.max(0, bal)), { color: bal > 0 ? '#c62f26' : '#1a7f45' });
  if (p.note) row('ملاحظة', p.note, { w: 500, px: 28 });
  k.T('شكراً لتعاملكم 🌷', 34, H - 120, { w: 700, color: k.accent, at: W / 2, align: 'center' });
  k.x.fillStyle = '#c9ccd4'; k.x.fillRect(P, H - 70, 260, 2);
  k.T('التوقيع', 22, H - 40, { w: 500, color: '#9a9ead', at: P + 130, align: 'center' });
  return k.done();
}

// ---------- إعدادات إضافية ----------
function settingsExtra() {
  const ex = extrasMap(), logo = cfgVal('logo'), lb = S.meta && S.meta.lastBackup;
  return `<h3 class="group-title">المحل</h3>
    <div class="photo-pick"><label class="avatar-lg" id="logoPick">${logo ? photoImg(logo) : I.camera}${photoInput('logo')}</label>
      <span class="small muted">شعار المحل (يطلع بالوصل وصورة الطلب)</span></div>
    <div class="group">${field('shop', 'اسم المحل', shopName(), 'placeholder="يطلع بالرسائل والصور"')}
      ${field('shopPhone', 'هاتف المحل', cfgVal('shopPhone'), 'type="tel" dir="ltr" style="text-align:right" placeholder="يطلع بالوصل"')}</div>
    <h3 class="group-title">الأسعار والشغل</h3>
    <div class="group">
      ${field('tailorPrice', 'خياطة فقط', cfgVal('tailorPrice'), 'inputmode="numeric" placeholder="إذا القماش من الزبون"')}
      ${field('capacity', 'الطاقة باليوم', cfgVal('capacity', '5'), 'inputmode="numeric" placeholder="كم دشداشة تخلص باليوم"')}
      ${field('meters150', 'أمتار الدشداشة', cfgVal('meters150', '3.5'), 'inputmode="decimal" placeholder="لدشداشة طولها 150"')}</div>
    <p class="small muted" style="margin:-8px 6px 12px">سعر القماش ينضبط من المعمل ← الأقمشة. و"أمتار الدشداشة" لطول 150، والتطبيق يحسبها حسب طول كل زبون.</p>
    <details class="card"><summary><b>زيادات على السعر حسب الموديل</b></summary>
      <p class="small muted">مثلاً ياخة كاملة +2000. تنضاف لحالها على سعر الدشداشة.</p>
      ${MODEL.map(([, t, opts]) => `<div class="opt"><span>${t}</span><div class="extras">${opts.map(o =>
        `<label><span>${esc(o)}</span><input name="ex__${esc(o)}" inputmode="numeric" value="${esc(ex[o] || '')}" placeholder="0"></label>`).join('')}</div></div>`).join('')}
    </details>
    <h3 class="group-title">النسخة الاحتياطية</h3>
    <div class="card small"><dl class="kv"><dt>آخر نسخة</dt><dd>${lb ? fmtDateTime(lb) : 'ما كو بعد'}</dd></dl>
      <p class="muted" style="margin:8px 0">تنسوى لحالها كل جمعة بمجلد "نسخ احتياطية - الخياط" بـ Drive، وتبقى آخر 12 نسخة.</p>
      <button type="button" class="btn sm" data-act="backupNow">نسخة هسه</button></div>`;
}
async function settingsExtraOps(f) {
  const ops = [];
  const set = (k, v) => { if (String(cfgVal(k, '')) !== String(v)) ops.push(cfgOp(k, v)); };
  set('shop', (f.shop || '').trim());
  set('shopPhone', normDigits(f.shopPhone || '').trim());
  set('tailorPrice', num(f.tailorPrice) || '');
  set('capacity', num(f.capacity) || 5);
  set('meters150', measureVal(f.meters150) || 3.5);
  const ex = {};
  Object.keys(f).filter(k => k.startsWith('ex__')).forEach(k => { const v = num(f[k]); if (v) ex[k.slice(4)] = v; });
  if (JSON.stringify(ex) !== JSON.stringify(extrasMap())) ops.push(cfgOp('extras', JSON.stringify(ex)));
  if (S.draft && (S.draft.logo || '') !== cfgVal('logo')) {
    const old = cfgVal('logo'), oldSmall = cfgVal('logoSmall');
    const blob = pendingPhotos[S.draft.logo];
    const smallOps = blob ? await logoSmallOps(blob) : [cfgOp('logoSmall', '')];
    ops.unshift(...await photoOps([S.draft.logo]));
    if (old) ops.push(unphoto(old));
    if (oldSmall) ops.push(unphoto(oldSmall));
    ops.push(cfgOp('logo', S.draft.logo || ''), ...smallOps);
  }
  return ops;
}

/** نسخة صغيرة (240px) من الشعار لصفحة متابعة الزبون */
async function logoSmallOps(blob) {
  const small = await compressImage(blob, 240, 0.82);
  const id = uid();
  await photoPut(id, small); pendingPhotos[id] = small;
  return [...await photoOps([id]), cfgOp('logoSmall', id)];
}
/** الشعار القديم (قبل الإصدار 7) ما إله نسخة صغيرة، فنسويها مرة وحدة */
let logoFixing = false;
async function ensureLogoSmall() {
  const logo = cfgVal('logo');
  if (logoFixing || !logo || cfgVal('logoSmall') || !S.cfg.url || S.queue.length) return;
  logoFixing = true;
  try {
    const u = await photoURL(logo); if (!u) return;
    mutate(await logoSmallOps(await (await fetch(u)).blob()));
  } catch { /* نحاول المرة الجاية */ } finally { logoFixing = false; }
}

// ---------- البحث بالصوت ----------
let voiceRec = null;
ACT.voice = d => {
  const input = document.getElementById(d.for);
  const btn = document.querySelector(`.mic[data-for="${d.for}"]`);
  if (!input) return;
  if (voiceRec) { voiceRec.stop(); return; } // ضغطة ثانية توگف
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  // إذا الجهاز ما يدعم التعرف على الصوت: نفتح الكيبورد وننصح بمايك الكيبورد
  const fallback = msg => { toast(msg, true); input.focus(); };
  if (!SR) return fallback('اضغط على مايك الكيبورد 🎤 واحچي الاسم');
  const r = new SR();
  r.lang = 'ar-IQ'; r.interimResults = true; r.continuous = false; r.maxAlternatives = 1;
  r.onstart = () => { btn && btn.classList.add('listening'); toast('🎤 احچي اسم الزبون…'); };
  r.onresult = e => {
    const text = Array.from(e.results).map(x => x[0].transcript).join(' ').replace(/[.,،؟?!]/g, '').trim();
    input.value = text;
    input.dispatchEvent(new Event('input', { bubbles: true }));
  };
  r.onerror = e => {
    if (e.error === 'not-allowed' || e.error === 'service-not-allowed') fallback('الصوت مو مسموح هنا، استعمل مايك الكيبورد 🎤');
    else if (e.error === 'no-speech') toast('ما سمعت شي، جرّب مرة ثانية', true);
    else if (e.error !== 'aborted') fallback('ما اشتغل الصوت، استعمل مايك الكيبورد 🎤');
  };
  r.onend = () => { btn && btn.classList.remove('listening'); voiceRec = null; if (input.value) $('#toast').hidden = true; };
  voiceRec = r;
  try { r.start(); } catch { voiceRec = null; fallback('ما اشتغل الصوت، استعمل مايك الكيبورد 🎤'); }
};
