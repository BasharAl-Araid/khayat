'use strict';
/* صفحة متابعة الطلب للزبون والخياط: تقرا الطلب برمزه الخاص بدون الرمز السري */
(function () {
  const STATUSES = [['received', 'مستلم'], ['sewing', 'قيد الخياطة'], ['ready', 'جاهز للاستلام'], ['delivered', 'مُسلَّم']];
  const MF = [['length', 'الطول'], ['shoulder', 'الكتف'], ['sleeve', 'الردن'], ['sleeveWidth', 'عرض الردن'],
    ['neck', 'الرقبة'], ['chest', 'الصدر'], ['netChest', 'صافي الصدر'], ['netBack', 'صافي الظهر'],
    ['belly', 'البطن'], ['hips', 'الحوض'], ['kneeWidth', 'عرض الركبة'], ['hem', 'الذيال'],
    ['bazmaLength', 'طول البزمة'], ['bazmaWidth', 'عرض البزمة']];
  const MODEL = [['collar', 'الياخة'], ['sleeveType', 'نوع الردن'], ['chestPocket', 'جيب الصدر'],
    ['sidePocket', 'الجيوب الجانبية'], ['closure', 'الزيك'], ['fabric', 'القماش'], ['color', 'اللون']];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const money = n => Number(n || 0).toLocaleString('en-US') + ' د.ع';
  const fmtDate = d => { const [, m, dd] = String(d || '').split('-'); return dd ? `${+dd}/${+m}` : '—'; };
  const app = document.getElementById('app');
  const fail = msg => { app.innerHTML = `<div class="card empty">${esc(msg)}</div>`; };

  const p = new URLSearchParams(location.hash.slice(1));
  const s = p.get('s') || '', t = p.get('t') || '';
  if (!/^[\w-]{20,120}$/.test(s) || !/^[a-z0-9]{16,40}$/.test(t)) return fail('الرابط ناقص أو غلط');

  fetch(`https://script.google.com/macros/s/${s}/exec`, { method: 'POST', body: JSON.stringify({ action: 'public', token: t }) })
    .then(r => r.json())
    .then(j => { if (!j.ok) throw new Error(j.error); show(j.result); })
    .catch(e => fail('ما گدرت أجيب الطلب: ' + (e.message || e)));

  function show(o) {
    document.title = `طلب ${o.no}` + (o.shop ? ` — ${o.shop}` : '');
    const si = STATUSES.findIndex(x => x[0] === o.status);
    const bal = Math.max(0, o.total - o.paid);
    const m = o.measures;
    app.innerHTML = `
      <div class="hero"><h1>${esc(o.shop || 'متابعة الطلب')}</h1><p>طلب ${esc(o.no)}${o.customer ? ` · ${esc(o.customer)}` : ''}</p></div>
      <div class="card">
        <div class="big-status" style="color:${si >= 2 ? 'var(--green)' : 'var(--accent)'}">${esc((STATUSES[si] || ['', '—'])[1])}</div>
        <div class="steps">${['مستلم', 'بالخياطة', 'جاهز', 'مُسلَّم'].map((n, i) => `<div class="step${i === si ? ' cur' : i < si ? ' done' : ''}" style="text-align:center">${n}</div>`).join('')}</div>
        <dl class="kv mt"><dt>الاستلام</dt><dd>${fmtDate(o.received)}</dd><dt>موعد التسليم</dt><dd>${fmtDate(o.due)}</dd>
          <dt>العدد</dt><dd>${o.qty}</dd></dl>
      </div>
      ${o.total ? `<div class="card"><h3>الحساب</h3><div class="money-grid">
        <div><span>المبلغ</span><b>${money(o.total)}</b></div><div><span>المدفوع</span><b class="zero">${money(o.paid)}</b></div>
        <div><span>الباقي</span><b class="${bal ? 'pos' : 'zero'}">${money(bal)}</b></div></div></div>` : ''}
      ${o.items.map((it, i) => `<div class="card item-view"><div class="iv-draw">${robeSVG(it)}</div>
        <div class="iv-info"><div class="iv-title">دشداشة ${i + 1}</div><dl class="kv">
        ${MODEL.map(([k, n]) => it[k] ? `<dt>${n}</dt><dd>${esc(it[k])}</dd>` : '').join('')}</dl>
        ${it.notes ? `<div class="note small mt">${esc(it.notes)}</div>` : ''}</div></div>`).join('')}
      ${m ? `<div class="card"><h3>القياسات</h3><div class="mgrid">${MF.map(([k, n]) =>
        `<div class="mcell"><span>${n}</span><b>${m[k] === '' || m[k] == null ? '—' : esc(m[k])}</b></div>`).join('')}</div></div>` : ''}
      ${o.shopPhone ? `<a class="btn green" href="tel:${esc(String(o.shopPhone).replace(/[^\d+]/g, ''))}">اتصل بالمحل</a>` : ''}`;
  }
})();
