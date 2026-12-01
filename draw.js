'use strict';
/* ============ رسم الدشداشة (SVG) ============
 * رسم أمامي يتغيّر حسب: الياخة، نوع الردن (الكبك)، جيب الصدر، الجيوب الجانبية، الزيك، واللون.
 * نفس الرسم يُقص (viewBox) حتى يطلع كصورة صغيرة لكل خيار.
 */

const ROBE_COLORS = [
  [['أبيض', 'ابيض', 'ثلجي'], '#fbfbf8'], [['عاجي', 'كريمي', 'شكري'], '#f3ead6'], [['بيج'], '#e4d3b4'],
  [['رصاصي', 'رمادي', 'سكني'], '#a3a6ad'], [['فضي'], '#c9ccd2'], [['أسود', 'اسود'], '#2a2a2e'],
  [['جوزي'], '#8a6a4a'], [['بني', 'قهوائي'], '#7a5538'], [['سمائي'], '#bcd7ef'], [['كحلي'], '#27324d'],
  [['نيلي'], '#2f3f73'], [['أزرق', 'ازرق'], '#4a6fa5'], [['زيتي'], '#6b6b3a'], [['أخضر', 'اخضر'], '#5f7f5a'],
  [['خمري', 'عنابي'], '#6e2a35'],
];
function robeFill(color) {
  const c = String(color || '');
  for (const [names, hex] of ROBE_COLORS) if (names.some(n => c.includes(n))) return hex;
  return '#fbfbf8';
}
function isDarkHex(hex) {
  const n = parseInt(hex.slice(1), 16);
  return (((n >> 16) * 299) + (((n >> 8) & 255) * 587) + ((n & 255) * 114)) / 1000 < 115;
}

// المقصّات لكل خيار (x y w h)
const ROBE_CROP = {
  collar: '104 16 92 64',
  sleeveType: '0 222 84 72',
  chestPocket: '160 96 64 66',
  sidePocket: '74 232 52 100',
  closure: '108 34 84 164',
};

function robeSVG(it, crop) {
  const fill = robeFill(it.color);
  const dark = isDarkHex(fill);
  const ln = dark ? '#ececf1' : '#2b2f3a';
  const st = dark ? 'rgba(255,255,255,.55)' : 'rgba(43,47,58,.5)';
  const S = `stroke="${ln}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"`;
  const dash = `stroke="${st}" stroke-width="1.2" stroke-dasharray="3 2.5" fill="none"`;
  const btn = (x, y, r = 2.6) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${ln}"/>`;
  const mirror = g => g + `<g transform="translate(300,0) scale(-1,1)">${g}</g>`;
  let out = '';

  // الجسم
  out += `<path d="M128,40 L80,56 Q66,62 60,80 L22,258 L58,270 L94,140 L86,505 L214,505 L206,140 L242,270 L278,258 L240,80 Q234,62 220,56 L172,40 Q150,58 128,40 Z" fill="${fill}" ${S}/>`;
  out += `<path d="M90,498 H210" ${dash}/>`;

  // الجيوب الجانبية
  const side = {
    'عادي': `<path d="M98,252 L97,318" ${S} fill="none"/><path d="M95,252 H101 M94,318 H100" ${S}/>`,
    'معلّك': `<path d="M98,252 L97,318" ${S} fill="none"/><path d="M93,246 H113 L111,266 Q103,272 95,266 Z" fill="${fill}" ${S}/>${btn(103, 260, 2.2)}`,
  }[it.sidePocket];
  if (side) out += mirror(side);

  // جيب الصدر (يسار اللابس = يمين الصورة)
  out += {
    'مسطرة': `<rect x="177" y="124" width="28" height="7" rx="1" fill="${fill}" ${S} transform="rotate(-4 191 127)"/><path d="M179,127 H203" ${dash} transform="rotate(-4 191 127)"/>`,
    'رسمي': `<path d="M176,112 H206 V142 L191,150 L176,142 Z" fill="${fill}" ${S}/><path d="M176,118 H206" ${dash}/>`,
  }[it.chestPocket] || '';

  // الزيك
  out += {
    'مسطرة دكم': `<rect x="146" y="49" width="8" height="136" rx="1" fill="${fill}" ${S}/>${[72, 102, 132, 162].map(y => btn(150, y)).join('')}`,
    'سحابة': `<path d="M150,49 V178" ${S}/>${Array.from({ length: 25 }, (_, i) => `<path d="M147.5,${54 + i * 5} H152.5" stroke="${ln}" stroke-width="1.2"/>`).join('')}<rect x="146.5" y="50" width="7" height="12" rx="2" fill="${ln}"/>`,
    'بارز رسمي لاصق': `<rect x="142" y="49" width="16" height="140" rx="1.5" fill="${fill}" ${S}/><path d="M145,52 V186 M155,52 V186" ${dash}/>${[72, 102, 132, 162].map(y => `<circle cx="150" cy="${y}" r="2" fill="none" stroke="${st}" stroke-width="1.2"/>`).join('')}`,
    'بارز رسمي عادي': `<rect x="142" y="49" width="16" height="140" rx="1.5" fill="${fill}" ${S}/>${[72, 102, 132, 162].map(y => btn(150, y, 3)).join('')}`,
    'زيك مخفي رسمي': `<path d="M150,49 V186" ${S}/><path d="M156,52 V186 Q153,190 150,186" ${dash}/>`,
  }[it.closure] || '';

  // الياخة
  const stand = h => mirror(`<path d="M127,40 Q138,49.5 148,49 L148,${49 - h} Q138,${49.5 - h} 127,${40 - h} Z" fill="${fill}" ${S}/>`);
  out += {
    'نص ياخة': stand(6),
    'نص ياخة وسط': stand(10),
    'نص ياخة عالية': stand(14),
    'ياخة كاملة عادية': stand(9) + mirror(`<path d="M125,31 L147,49 L141,72 L114,50 Z" fill="${fill}" ${S}/>`),
    'ياخة كاملة قطرية': stand(11) + mirror(`<path d="M124,29 L147,48 Q147,60 138,66 Q126,66 114,52 Z" fill="${fill}" ${S}/><path d="M126,35 L143,50" ${dash}/>`),
  }[it.collar] || '';

  // الكبك
  const part = d => `<path d="${d}" fill="${fill}" ${S}/>`;
  const kabak = d => part(d) + `<path d="M-16,-18.5 H16" ${dash}/>` + btn(10, -10, 2.4);
  const cuff = {
    'كبك قوس': kabak('M-19,-22 H19 V-5 Q0,9 -19,-5 Z'),
    'كبك مثلث': kabak('M-19,-22 H19 V-6 L0,5 L-19,-6 Z'),
    'كبك دور': kabak('M-19,-22 H19 V-9 Q19,0 10,0 H-10 Q-19,0 -19,-9 Z'),
    'كبك عدل': kabak('M-19,-22 H19 V0 H-19 Z'),
    // بزمة أطول
    'ردن عالي': part('M-19,-36 H19 V0 H-19 Z') + `<path d="M-16,-32.5 H16 M-16,-3.5 H16" ${dash}/>` + btn(10, -18, 2.4),
    // طبقتين: الطبقة الفوقانية مطوية على التحتانية، والحافة متراكبة
    'بزمة طباقية': part('M-19,-26 H19 V0 H-19 Z') + part('M-19,-26 H19 V-12 H-19 Z') +
      `<path d="M7,-12 V0" ${S}/><path d="M-16,-22.5 H16 M-16,-3.5 H4" ${dash}/>`,
    // بزمة بدكمتين
    'بزمة دكم': part('M-19,-24 H19 V0 H-19 Z') + `<path d="M-16,-20.5 H16 M-16,-3.5 H16" ${dash}/>` + btn(-6, -12, 2.6) + btn(8, -12, 2.6),
  }[it.sleeveType];
  if (cuff) out += mirror(`<g transform="translate(40,264) rotate(18.43)">${cuff}</g>`);

  const vb = crop ? ROBE_CROP[crop] : '0 0 300 520';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="رسم الدشداشة">${out}</svg>`;
}
