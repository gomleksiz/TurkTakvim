// ── 12 Hayvanlı Türk Takvimi · ortak hesap ──────────────────────────
// Bütün takvim matematiği burada. Sayfalar bu dosyayı theme.js'ten sonra yükler.

const SUPABASE_URL      = 'https://mkmohmyrarqbkpwjpicx.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1rbW9obXlyYXJxYmtwd2pwaWN4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDQ2OTQ5MjcsImV4cCI6MjA2MDI3MDkyN30.hkP0Pr3IF-171bFq2oV_kgiph7uwHJAjKrqvsRbVP_o';

// ── Modül 0: Sabit Veriler ───────────────────────────────────────
// HAYVANLAR: index 0 = Maymun → year % 12 formülüne tam oturur
// Doğrulama: 1908%12=0(Maymun) 1900%12=4(Sıçan) 2026%12=10(At) ✓
const ANIMALS = [
  {                                                          // 0 → Maymun (1908, 1920, 2016…)
    name: 'Maymun',
    altName: 'Biçin · Meçin (Kırgız) · Kizi (Hakas)',
    icon: '🐒',
    prophecy: 'Kışlar kısa ama çok soğuk geçer. Halk arasında kargaşa, hile ve hırsızlık yaygınlaşır. Meyveler doğal afetlerle mahvolur. Özellikle at ve deve nüfusunda hastalıklar yayılır.'
  },
  {                                                          // 1 → Horoz (1909, 1921, 2017…)
    name: 'Horoz',
    altName: 'Takagu · Tavuk · Took (Kırgız) · Tanah (Hakas)',
    icon: '🐓',
    prophecy: 'Kışlar uzun geçer. Yiyecek bolluğu vardır. Horozun yiyecek ararken çevreyi dağıtmasına benzer şekilde halk arasında kargaşa çıkar. Savaşlar, depremler ve hastalıklar bu yıl sık görülür.'
  },
  {                                                          // 2 → Köpek (1910, 1922, 2018…)
    name: 'Köpek',
    altName: 'İt · İt (Nogay, Kırgız) · Aday (Hakas)',
    icon: '🐕',
    prophecy: 'Kışlar soğuk geçer. Halk arasında endişe ve kargaşa egemen olur. İnsan ve hayvanlarda hastalık ve ölümler artar.'
  },
  {                                                          // 3 → Domuz (1911, 1923, 2019…)
    name: 'Domuz',
    altName: 'Tonguz · Donguz (Kırgız) · Soşa (Hakas)',
    icon: '🐗',
    prophecy: 'Kışlarda kar yağışı ağır olur. Halk arasında düşmanlık ve nefret artar. İnsan ve hayvanlarda hastalıklar yayılır ve çoğalır. Hırsızlık da bu yıl yaygınlaşır.'
  },
  {                                                          // 4 → Sıçan (1900, 1912, 2020…)
    name: 'Sıçan',
    altName: 'Fare · Çichqan · Şışkan (Nogay) · Çıçkan (Kırgız) · Küske (Hakas)',
    icon: '🐀',
    prophecy: 'Kışlar uzun ve soğuk geçer. Bol yağmur nedeniyle tahıl ve meyve bolluğu yaşanır. Ancak fareler tahılı tahrip ettiğinden halk arasında kargaşa ve çatışmaların çıkacağına inanılır.'
  },
  {                                                          // 5 → Öküz (1901, 1913, 2021…)
    name: 'Öküz',
    altName: 'Ud · Sığır · Sıyır (Nogay) · Uy (Kırgız) · İnək (Hakas)',
    icon: '🐂',
    prophecy: 'Kışlar sert ve soğuk geçer. Öküzün kavgacı doğasından dolayı savaşların yaşandığı bir yıldır. Halk arasında anlaşmazlık ve kargaşa yaygındır. İnsan ve hayvanlarda hastalık ve ölümler artar.'
  },
  {                                                          // 6 → Kaplan (1902, 1914, 2022…)
    name: 'Kaplan',
    altName: 'Bars · Pars · Bars (Nogay, Kırgız) · Tülgü (Hakas)',
    icon: '🐯',
    prophecy: 'Kışlar kısa ve soğuk, yazlar ise uzun ve sıcak geçer. Milletler arasında çatışmalar ve halk arasında anlaşmazlıklar çıkar. Kıtlık yaşanır, depremler sık görülür.'
  },
  {                                                          // 7 → Tavşan (1903, 1915, 2023…)
    name: 'Tavşan',
    altName: 'Tavışkan · Tabışkan · Koyan (Nogay) · Koyon (Kırgız) · Hozan (Hakas)',
    icon: '🐇',
    prophecy: 'Mevsimler düzenli seyreder. Yağmurlar bol olduğundan bereket hüküm sürer. Meyve ve sebze bolluğu yaşanır. Halk arasında adalet ve barış egemen olur.'
  },
  {                                                          // 8 → Ejderha (1904, 1916, 2024…)
    name: 'Ejderha',
    altName: 'Lu · Balık · Ulu~Balık (Nogay) · Uluu (Kırgız)',
    icon: '🐉',
    prophecy: 'Yağmurlar bol olup bereket ve bolluk getirir. Kışlar kar yağışlı geçer. Halk arasında anlaşmazlık ve kargaşa baş gösterir.'
  },
  {                                                          // 9 → Yılan (1905, 1917, 2025…)
    name: 'Yılan',
    altName: 'Çılan · Cılan (Nogay, Kırgız) · Çılan (Hakas)',
    icon: '🐍',
    prophecy: 'Kışlar uzun ve soğuk geçer. Az yağış nedeniyle kuraklık baş gösterir. Tahıl ve meyve verimi düşer, kıtlık artar. Hastalık ve ölüm çoğalır. Halk arasında kargaşa, yalan ve aldatmaca yükselir.'
  },
  {                                                          // 10 → At (1906, 1918, 2026…)
    name: 'At',
    altName: 'Yund · Yılkı (Nogay, Kırgız)',
    icon: '🐎',
    prophecy: 'Kışlar çetin geçer. Halk arasında anlaşmazlık ve huzursuzluk yaşanır. Dört ayaklı hayvanlarda hastalık ve ölümler yaygınlaşır.'
  },
  {                                                          // 11 → Koyun (1907, 1919, 2027…)
    name: 'Koyun',
    altName: 'Koç · Kon · Koy (Kırgız)',
    icon: '🐑',
    prophecy: 'Kışlar ılıman geçer. Bol yağış sayesinde su sıkıntısı yaşanmaz. Meyve ve tahılda bereket görülür. Halk arasındaki çatışmalar adalet ve barışla sonuçlanır.'
  },
];

// ── Element calculation ──────────────────────────────────────────
const ELEMENT_DATA = {
  'Metal':  { icon: '⚔️',  key: 'metal',  energy: 'keskin ve yapısal',      gift: 'disiplin ve kararlılık'     },
  'Su':     { icon: '💧',  key: 'su',     energy: 'derin ve akışkan',         gift: 'sezgi ve uyum gücü'         },
  'Ağaç':   { icon: '🌿',  key: 'agac',   energy: 'büyüyen ve yaratıcı',      gift: 'vizyon ve yenilenme'        },
  'Ateş':   { icon: '🔥',  key: 'ates',   energy: 'dönüştürücü ve dinamik',   gift: 'tutku ve eylem gücü'        },
  'Toprak': { icon: '🏔️', key: 'toprak', energy: 'dengeleyici ve köklü',     gift: 'istikrar ve sabır'          },
};

const ELEM_BY_DIGIT = ['Metal','Metal','Su','Su','Ağaç','Ağaç','Ateş','Ateş','Toprak','Toprak'];

function getElement(year) {
  const name = ELEM_BY_DIGIT[((year % 10) + 10) % 10];
  return { name, ...ELEMENT_DATA[name] };
}

// Per-animal energy descriptors — order matches new ANIMALS (0=Maymun)
const ANIMAL_ENERGIES = [
  { energy: 'çevik ve uyumlu',          gift: 'zeka ve yaratıcı çözümler'  }, // 0 Maymun
  { energy: 'disiplinli ve güvenilir',  gift: 'düzen ve dürüstlük'         }, // 1 Horoz
  { energy: 'sadık ve koruyucu',        gift: 'güvenilirlik ve bağlılık'   }, // 2 Köpek
  { energy: 'cömert ve bereketli',      gift: 'bolluk ve kararlılık'       }, // 3 Domuz
  { energy: 'stratejik ve çevik',       gift: 'zeka ve fırsatçılık'        }, // 4 Sıçan
  { energy: 'sabırlı ve güçlü',         gift: 'kararlılık ve dayanıklılık' }, // 5 Öküz
  { energy: 'cesur ve bağımsız',        gift: 'liderlik ve güç'            }, // 6 Kaplan
  { energy: 'zarif ve sezgisel',        gift: 'barış ve ince anlayış'      }, // 7 Tavşan
  { energy: 'mistik ve dönüştürücü',    gift: 'güç ve büyülü cazibe'       }, // 8 Ejderha
  { energy: 'derin ve stratejik',       gift: 'bilgelik ve sezgi'          }, // 9 Yılan
  { energy: 'özgür ve dinamik',         gift: 'enerji ve macera ruhu'      }, // 10 At
  { energy: 'uyumlu ve yaratıcı',       gift: 'empati ve bereket'          }, // 11 Koyun
];

// ── Critical milestone data ──────────────────────────────────────
// ── Türkçe ekler (Su'yun, Toprak'ın / Su'yu, Toprak'ı…) ──────────
const GENITIVE = {
  'Metal': "Metal'in", 'Su': "Su'yun", 'Ağaç': "Ağaç'ın", 'Ateş': "Ateş'in", 'Toprak': "Toprak'ın",
  'Maymun': "Maymun'un", 'Horoz': "Horoz'un", 'Köpek': "Köpek'in", 'Domuz': "Domuz'un",
  'Sıçan': "Sıçan'ın", 'Öküz': "Öküz'ün", 'Kaplan': "Kaplan'ın", 'Tavşan': "Tavşan'ın",
  'Ejderha': "Ejderha'nın", 'Yılan': "Yılan'ın", 'At': "At'ın", 'Koyun': "Koyun'un",
};

const ACCUSATIVE = {
  'Metal': "Metal'i", 'Su': "Su'yu", 'Ağaç': "Ağaç'ı", 'Ateş': "Ateş'i", 'Toprak': "Toprak'ı",
};

function gen(name) {
  return GENITIVE[name] || `${name}'in`;
}

// ── Müçel haritası ───────────────────────────────────────────────
// Hayvanınız her 12 yılda bir döner: müçel yılı (12, 24, 36… yaş).
// 6 yıl sonra karşıt hayvanın yılı gelir: zıt yıl (6, 18, 30… yaş).
// Üçlü uyum hayvanlarının yılları destek, gizli dostun yılı sessiz destek getirir.

// İlişki değerleri — eş uyumu sayfasıyla aynı
const REL_VALUE = { trine: 1, secret: 1, same: 0.5, neutral: 0, clash: -1 };

// Element döngüleri: besleme (Ağaç → Ateş → Toprak → Metal → Su → Ağaç)
// ve sınırlama (Ağaç → Toprak → Su → Ateş → Metal → Ağaç)
const ELEM_ORDER = ['Ağaç', 'Ateş', 'Toprak', 'Metal', 'Su'];
const ELEM_VALUE = { besler: 1, ayni: 0.5, verir: 0, yonetir: 0, sinirlar: -1 };

function elementRelation(yearElem, selfElem) {
  const i = ELEM_ORDER.indexOf(yearElem);
  const j = ELEM_ORDER.indexOf(selfElem);
  if (i === j) return 'ayni';
  if ((i + 1) % 5 === j) return 'besler';     // yılın elementi sizi besler
  if ((j + 1) % 5 === i) return 'verir';      // siz yılın elementini beslersiniz
  if ((i + 2) % 5 === j) return 'sinirlar';   // yılın elementi sizi sınırlar
  return 'yonetir';                            // siz yılın elementini sınırlarsınız
}

const ELEM_TEXT = {
  besler:   (e, s) => `${e}, ${ACCUSATIVE[s]} besler. Enerji ve destek gelir.`,
  ayni:     ()     => 'Aynı element: gücünüz artar.',
  verir:    (e)    => `Siz ${ACCUSATIVE[e]} beslersiniz. Bu yıl emek ve cömertlik ister.`,
  yonetir:  (e)    => `Siz ${ACCUSATIVE[e]} sınırlarsınız. Çabayla kazanç gelir.`,
  sinirlar: (e, s) => `${e}, ${ACCUSATIVE[s]} sınırlar. Baskı hissedebilirsiniz; sabırlı olun.`,
};

const TONES = {
  destek: { label: 'Destek yılı', cls: 'tone-green' },
  denge:  { label: 'Dengeli yıl', cls: 'tone-neutral' },
  dikkat: { label: 'Dikkat yılı', cls: 'tone-red' },
};

// Yıl türleri (doğum hayvanına göre)
const TYPE_META = {
  mucel: { label: 'Müçel yılı',   hint: 'hayvanınız döner' },
  buyuk: { label: 'Büyük müçel',  hint: 'hayvan ve element birlikte döner (60 yaş)' },
  zit:   { label: 'Zıt yıl',      hint: 'karşıt hayvanın yılı' },
  uyum:  { label: 'Uyum yılı',    hint: 'üçlü uyum hayvanının yılı' },
  dost:  { label: 'Dost yılı',    hint: 'gizli dostun yılı' },
};

// 12 yıllık dönemler (her müçelle yeni bir dönem başlar)
const CHAPTERS = [
  { name: 'Çocukluk',     desc: 'Aile, oyun ve büyüme yılları.' },
  { name: 'Gençlik',      desc: 'Kimlik, okul ve ilk bağımsız adımlar.' },
  { name: 'Kuruluş',      desc: 'İş, ev ve ortaklıkların kurulduğu yıllar.' },
  { name: 'Olgunlaşma',   desc: 'Sorumluluk ve derinleşme yılları.' },
  { name: 'Deneyim',      desc: 'Birikimin meyve verdiği yıllar.' },
  { name: 'İkinci bahar', desc: 'Büyük müçelden sonra yeni bir başlangıç.' },
  { name: 'Bilgelik',     desc: 'Bilginin yeni kuşaklara aktarıldığı yıllar.' },
  { name: 'Aksakallık',   desc: 'Saygı, huzur ve uzun ömür yılları.' },
];

function chapterOf(age) {
  return CHAPTERS[Math.min(Math.floor(Math.max(age, 0) / 12), CHAPTERS.length - 1)];
}

function yearType(ixType, age) {
  if (ixType === 'same')   return age === 0 ? null : age % 60 === 0 ? 'buyuk' : 'mucel';
  if (ixType === 'clash')  return 'zit';
  if (ixType === 'trine')  return 'uyum';
  if (ixType === 'secret') return 'dost';
  return null;
}

// Bir yılın kişiye etkisi: üç doğum hayvanıyla ilişki + element ilişkisi
function readYear(year, ctx) {
  const idx   = animalIndex(year);
  const name  = ANIMALS[idx].name;
  const elem  = getElement(year);
  const ixY   = getInteraction(name, ctx.yearAnimal);
  const ixM   = getInteraction(name, ctx.monthAnimal);
  const ixD   = getInteraction(name, ctx.dayAnimal);
  const er    = elementRelation(elem.name, ctx.selfElement);
  const score = REL_VALUE[ixY.type] + REL_VALUE[ixM.type] + REL_VALUE[ixD.type] + ELEM_VALUE[er];
  const tone  = score >= 1.5 ? 'destek' : score <= -1 ? 'dikkat' : 'denge';
  const age   = year - ctx.birthYear;
  return { year, age, idx, animal: ANIMALS[idx], elem, ixY, ixM, ixD, er, score, tone, type: yearType(ixY.type, age) };
}

function relationText(r, ctx) {
  const A = r.animal.name, B = ctx.yearAnimal;
  if (r.age === 0) return `Doğduğunuz yıl. ${A} sizin doğum hayvanınızdır.`;
  switch (r.ixY.type) {
    case 'same':
      return `${A} yılı geri döndü: bu sizin müçel yılınız. Yeni bir 12 yıllık dönem başlar. Gelenekte bu yıl dikkatle ve paylaşarak karşılanır.`;
    case 'clash':
      return `${A}, doğum hayvanınız ${B} ile karşıttır. Bu yıl gerilim ve değişim getirebilir. Acele kararlardan kaçının.`;
    case 'trine': {
      const t = TRINES.find(t => t.names.includes(A) && t.names.includes(B));
      return `${A} ve ${B} aynı üçlüdedir (${t.label}). Bu yıl destek ve akış getirir.`;
    }
    case 'secret':
      return `${A}, ${gen(B)} gizli dostudur. Bu yıl sessiz bir destek gelir.`;
    default:
      return `${A} yılı, ${B} için nötrdür. Sakin ve dengeli bir yıl.`;
  }
}

function elementText(r, ctx) {
  return `Yılın elementi ${r.elem.name}, sizinki ${ctx.selfElement}. ` + ELEM_TEXT[r.er](r.elem.name, ctx.selfElement);
}

// Bir yılın dürüst yorumu: ilişki, element, diğer sütunlar ve genel ton
function yearReadingHTML(r, ctx) {
  const row = (label, animal, ix) =>
    `<li><span class="muted">${label} (${animal}):</span> ${ixChipShort(ix)}</li>`;
  return `
    <p>${relationText(r, ctx)}</p>
    <p>${elementText(r, ctx)}</p>
    <p class="muted">Diğer sütunlarınızla:</p>
    <ul class="ix-list">
      ${row('Ay hayvanınız', ctx.monthAnimal, r.ixM)}
      ${row('Gün hayvanınız', ctx.dayAnimal, r.ixD)}
    </ul>
    <p class="tone-line">Genel: ${toneChip(r.tone)}</p>`;
}

// Zaman çizgisi ve yapay zekâ için önemli yıllar (1–96 yaş)
function keyYears(ctx, types) {
  const list = [];
  for (let age = 1; age <= 96; age++) {
    const r = readYear(ctx.birthYear + age, ctx);
    if (r.type && types.includes(r.type)) list.push(r);
  }
  return list;
}

// n. müçel = n. 12 yıllık dönem (0–11 yaş 1. müçel). Müçel yılı bir dönemi kapatır, yenisini açar.
function milestoneTitle(r) {
  const n = Math.round(r.age / 12);
  if (r.type === 'buyuk') return `Büyük müçel · ${chapterOf(r.age).name} başlar`;
  if (r.type === 'mucel') return `${n}. müçel tamamlanır · ${chapterOf(r.age).name} başlar`;
  if (r.type === 'zit')   return `Zıt yıl · ${Math.floor(r.age / 12) + 1}. müçelin ortası`;
  return r.type ? TYPE_META[r.type].label : 'Yıl';
}

function milestoneDesc(r) {
  const ch = chapterOf(r.age);
  if (r.type === 'buyuk') return `Hayvanınız ve elementiniz birlikte geri döner: 60 yıllık büyük döngü tamamlanır. Gelenekte ikinci doğum sayılır. Yeni dönem: ${ch.name}.`;
  if (r.type === 'mucel') return `${Math.round(r.age / 12)}. müçeliniz tamamlanır. Yeni dönem: ${ch.name}. ${ch.desc}`;
  if (r.type === 'zit')   return `Dönemin tam ortası: ${ch.name} döneminin dönüm noktası.`;
  return '';
}

// ── Görünüm yardımcıları ─────────────────────────────────────────
const IX_SHORT = {
  trine:   '✨ Uyum',
  secret:  '🤝 Gizli dost',
  clash:   '⚡ Gerilim',
  same:    '⭕ Aynı hayvan',
  neutral: '· Nötr',
};

function escapeHTML(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}

function cap(s) {
  return s.charAt(0).toLocaleUpperCase('tr') + s.slice(1);
}

function elemChip(name) {
  const ed = ELEMENT_DATA[name];
  if (!ed) return `<span class="chip">✦ ${name}</span>`;
  return `<span class="chip el-${ed.key}">${ed.icon} ${name}</span>`;
}

function typeChip(type) {
  return type ? `<span class="chip t-${type}">${TYPE_META[type].label}</span>` : '';
}

function toneChip(tone) {
  return `<span class="chip ${TONES[tone].cls}">${TONES[tone].label}</span>`;
}

function ixChipShort(ix) {
  return `<span class="chip ix-${ix.type}">${IX_SHORT[ix.type]}</span>`;
}

// ── Modül 1: Güneş Takvimi Senkronizasyonu ──────────────────────
// Ocak veya Şubat 4'ten önce → astronomik yıl bir önceki yıl
function getSolarYear(date) {
  const m = date.getMonth() + 1;
  const d = date.getDate();
  if (m === 1 || (m === 2 && d < 4)) return date.getFullYear() - 1;
  return date.getFullYear();
}

// ── Modül 2: Yıl Hayvanı (year % 12) ────────────────────────────
function animalIndex(year) {
  return ((year % 12) + 12) % 12;
}

// Years for a given animal index (base year: 1900 % 12 = 4 → Sıçan)
function getRecentYears(idx) {
  const currentYear = new Date().getFullYear();
  const years = [];
  const base = 1900 + ((idx - 4 + 12) % 12); // first year ≥ 1900 with year%12==idx
  for (let y = base; y <= currentYear + 72; y += 12) years.push(y);
  return years;
}

// ── Modül 3: Ay Hayvanı (Güneş takvimi dilimlerine göre) ─────────
// Her yıl ~4 Şubat'ta başlayan Kaplan ayından itibaren 12 dilim.
// Eşik: ayın 4'ü baz alınır (algoritma basitleştirmesi).
const MONTH_ANIMALS = ['Kaplan','Tavşan','Ejderha','Yılan','At','Koyun',
                        'Maymun','Horoz','Köpek','Domuz','Sıçan','Öküz'];

function getMonthPosition(date) {
  const md = (date.getMonth() + 1) * 100 + date.getDate();
  if (md >= 1207 || md <  105) return 10; // Sıçan ayı  (7 Ara – 4 Oca)
  if (md >= 105  && md <  204) return 11; // Öküz ayı   (5 Oca – 3 Şub)
  if (md >= 204  && md <  306) return  0; // Kaplan ayı (4 Şub – 5 Mar)
  if (md >= 306  && md <  405) return  1; // Tavşan ayı (6 Mar – 4 Nis)
  if (md >= 405  && md <  506) return  2; // Ejderha    (5 Nis – 5 May)
  if (md >= 506  && md <  606) return  3; // Yılan      (6 May – 5 Haz)
  if (md >= 606  && md <  707) return  4; // At         (6 Haz – 6 Tem)
  if (md >= 707  && md <  807) return  5; // Koyun      (7 Tem – 6 Ağu)
  if (md >= 807  && md <  908) return  6; // Maymun     (7 Ağu – 7 Eyl)
  if (md >= 908  && md < 1008) return  7; // Horoz      (8 Eyl – 7 Eki)
  if (md >= 1008 && md < 1107) return  8; // Köpek      (8 Eki – 6 Kas)
  return 9;                               // Domuz      (7 Kas – 6 Ara)
}

function getMonthPillar(date, solarYear) {
  const pos       = getMonthPosition(date);          // 0 = Kaplan ayı
  const yearStem  = (((solarYear - 4) % 10) + 10) % 10;   // 0 = Ağaç (Jia) yılı, ör. 2024
  // Kaplan ayının gövdesi yıl gövdesine bağlıdır ("beş kaplan" kuralı):
  // Jia/Ji → Ateş (2), Yi/Geng → Toprak (4), Bing/Xin → Metal (6),
  // Ding/Ren → Su (8), Wu/Gui → Ağaç (0). Ör. Eylül 2026 = Ateş Horoz.
  const tigerStem = ((yearStem % 5) * 2 + 2) % 10;
  const monthStem = (tigerStem + pos) % 10;
  const elemNames = ['Ağaç','Ağaç','Ateş','Ateş','Toprak','Toprak','Metal','Metal','Su','Su'];
  return { animal: MONTH_ANIMALS[pos], element: elemNames[monthStem] };
}

// ── Modül 4: Gün Sütunu (60 günlük Jiazi döngüsü) ───────────────
// Referans: 1 Ocak 1900 = Ağaç Köpek (döngünün 10. günü).
// Doğrulama: 1 Ekim 1949 = Ağaç Sıçan, 1 Ocak 2000 = Toprak At.
const DAY_ANIMALS  = ['Sıçan','Öküz','Kaplan','Tavşan','Ejderha','Yılan',
                       'At','Koyun','Maymun','Horoz','Köpek','Domuz'];
const DAY_ELEMENTS = ['Ağaç','Ağaç','Ateş','Ateş','Toprak','Toprak',
                       'Metal','Metal','Su','Su'];

function getDayPillar(date) {
  const jd      = dateToJD(date);
  const epochJD = dateToJD(new Date(1900, 0, 1)); // 1 Oca 1900 = Ağaç Köpek
  const pos     = ((jd - epochJD + 10) % 60 + 60) % 60;
  return { animal: DAY_ANIMALS[pos % 12], element: DAY_ELEMENTS[pos % 10] };
}

// Helper: find ANIMALS entry by name
function animalByName(name) {
  return ANIMALS.find(a => a.name === name) || { icon: '?', name };
}

// Past years (>= 1924) and future years (> currentYear) split
function splitYears(idx) {
  const currentYear = new Date().getFullYear();
  const all = getRecentYears(idx).filter(y => y >= 1924);
  return {
    past: all.filter(y => y <= currentYear),
    future: all.filter(y => y > currentYear)
  };
}

const TR_MONTHS = ['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran',
                   'Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'];
const TR_DAYS   = ['Pazar','Pazartesi','Salı','Çarşamba','Perşembe','Cuma','Cumartesi'];

// Turkic lunar month names (from Divanü Lüğat-it-Türk tradition)
const TURKIC_MONTHS = [
  'Aram Ay',       // 1. ay
  'İkinç Ay',      // 2. ay
  'Üçünç Ay',      // 3. ay
  'Törtinç Ay',    // 4. ay
  'Beşinç Ay',     // 5. ay
  'Altınç Ay',     // 6. ay
  'Yitinç Ay',     // 7. ay
  'Sekizinç Ay',   // 8. ay
  'Dokuzunç Ay',   // 9. ay
  'Onunç Ay',      // 10. ay
  'Bir Yirminç Ay',// 11. ay
  'Çakşaput Ay'    // 12. ay (oruç ayı)
];

// Julian Day Number for a local (year, month, day) — no timezone shift
function dateToJD(date) {
  const y = date.getFullYear();
  const m = date.getMonth() + 1;
  const d = date.getDate();
  const A = Math.floor((14 - m) / 12);
  const Y = y + 4800 - A;
  const M = m + 12 * A - 3;
  return d + Math.floor((153 * M + 2) / 5) + 365 * Y +
         Math.floor(Y / 4) - Math.floor(Y / 100) +
         Math.floor(Y / 400) - 32045;
}

// Reference new moon: 6 January 2000 (JD 2451550.26)
const JD_REF_NEW_MOON = 2451550.26;
const SYNODIC_MONTH   = 29.53058867;

// Ay yılının başı: 21 Ocak'tan sonraki ilk yeni ay (geleneksel ay-güneş yılbaşı)
function lunarYearStart(year) {
  const jan21 = dateToJD(new Date(year, 0, 21));
  return JD_REF_NEW_MOON + Math.ceil((jan21 - JD_REF_NEW_MOON) / SYNODIC_MONTH) * SYNODIC_MONTH;
}

function turkicLunarDate(date) {
  const jd = dateToJD(date);

  let yearStartJD = lunarYearStart(date.getFullYear());
  if (jd < yearStartJD) yearStartJD = lunarYearStart(date.getFullYear() - 1);

  const daysSinceYearStart = jd - yearStartJD;
  const monthIdx  = Math.floor(daysSinceYearStart / SYNODIC_MONTH);   // 0-based
  const dayInMonth = Math.floor(daysSinceYearStart % SYNODIC_MONTH) + 1;

  const clampedIdx = Math.max(0, Math.min(11, monthIdx));
  return {
    monthName: TURKIC_MONTHS[clampedIdx],
    monthNum:  clampedIdx + 1,
    day:       dayInMonth
  };
}

function formatDateTR(date) {
  return `${date.getDate()} ${TR_MONTHS[date.getMonth()]} ${date.getFullYear()}, ${TR_DAYS[date.getDay()]}`;
}

// Parse YYYY-MM-DD without timezone shift
function parseLocalDate(str) {
  const [y, m, d] = str.split('-').map(Number);
  return new Date(y, m - 1, d);
}

// ── Etkileşim Matrisi (Interaction Matrix) ──────────────────────
const TRINES = [
  { names: ['Koyun','Tavşan','Domuz'],    label: 'Diplomasi ve Sanat',  color: '#6dbf6d' },
  { names: ['Kaplan','At','Köpek'],       label: 'Aksiyon ve Liderlik', color: '#e87050' },
  { names: ['Sıçan','Ejderha','Maymun'],  label: 'Zeka ve Strateji',    color: '#5bb8e8' },
  { names: ['Öküz','Yılan','Horoz'],      label: 'Disiplin ve Emek',    color: '#c4956a' },
];

const SECRET_FRIENDS = {
  'Sıçan':'Öküz',    'Öküz':'Sıçan',
  'Kaplan':'Domuz',  'Domuz':'Kaplan',
  'Tavşan':'Köpek',  'Köpek':'Tavşan',
  'Ejderha':'Horoz', 'Horoz':'Ejderha',
  'Yılan':'Maymun',  'Maymun':'Yılan',
  'At':'Koyun',      'Koyun':'At',
};

const CLASHES = {
  'Sıçan':'At',      'At':'Sıçan',
  'Öküz':'Koyun',    'Koyun':'Öküz',
  'Kaplan':'Maymun', 'Maymun':'Kaplan',
  'Tavşan':'Horoz',  'Horoz':'Tavşan',
  'Ejderha':'Köpek', 'Köpek':'Ejderha',
  'Yılan':'Domuz',   'Domuz':'Yılan',
};

function getInteraction(a, b) {
  if (a === b) return { type: 'same', label: 'Aynı Hayvan', icon: '⭕' };
  for (const t of TRINES) {
    if (t.names.includes(a) && t.names.includes(b))
      return { type: 'trine', label: `Üçlü Uyum · ${t.label}`, icon: '✨' };
  }
  if (SECRET_FRIENDS[a] === b) return { type: 'secret', label: 'Gizli Dostluk', icon: '🤝' };
  if (CLASHES[a] === b)        return { type: 'clash',  label: 'Zıtlık / Gerilim', icon: '⚡' };
  return { type: 'neutral', label: 'Nötr', icon: '·' };
}

// ── İki kişinin uyumu ────────────────────────────────────────────
// İki kişinin elementi: biri diğerini besliyorsa +1, aynıysa +0.5, biri diğerini sınırlıyorsa −1
function elementPair(a, b) {
  const i = ELEM_ORDER.indexOf(a), j = ELEM_ORDER.indexOf(b);
  if (i === j) return { value: 0.5, text: `İkisi de ${a}: aynı element, güç birliği.` };
  if ((i + 1) % 5 === j) return { value: 1, text: `${a}, ${ACCUSATIVE[b]} besler: doğal destek.` };
  if ((j + 1) % 5 === i) return { value: 1, text: `${b}, ${ACCUSATIVE[a]} besler: doğal destek.` };
  const [x, y] = (i + 2) % 5 === j ? [a, b] : [b, a];
  return { value: -1, text: `${x}, ${ACCUSATIVE[y]} sınırlar: denge için emek ister.` };
}

// Sütun ağırlıkları: öz kimlikler (gün × gün) en çok sayılır
const PAIR_WEIGHT = { 'Öz Kimlik-Öz Kimlik': 3, 'Vitrin-Vitrin': 2, 'İç Dünya-İç Dünya': 2 };

function pairWeight(labelA, labelB) {
  return PAIR_WEIGHT[`${labelA}-${labelB}`] || 1;
}

// 9 eşleşme (toplam ağırlık 13) + 2 element eşleşmesi → ham puan −15 … +15 → 0–100
function toPercent(raw) {
  return Math.round((raw + 15) / 30 * 100);
}

const pillarsOf = p => [
  { label: 'Vitrin',    anim: p.yearPillar.animal  },
  { label: 'İç Dünya',  anim: p.monthPillar.animal },
  { label: 'Öz Kimlik', anim: p.dayPillar.animal   },
];

// Uyum puanı: 9 sütun eşleşmesi (ağırlıklı) + yıl ve gün elementleri
function pairScore(p1, p2) {
  let raw = 0;
  const crossInteractions = [];
  for (const a of pillarsOf(p1)) {
    for (const b of pillarsOf(p2)) {
      const ix     = getInteraction(a.anim, b.anim);
      const weight = pairWeight(a.label, b.label);
      raw += weight * REL_VALUE[ix.type];
      crossInteractions.push({ labelA: a.label, labelB: b.label, animalA: a.anim, animalB: b.anim, weight, ...ix });
    }
  }
  const elementHarmony = {
    year: elementPair(p1.yearPillar.element, p2.yearPillar.element),
    day:  elementPair(p1.dayPillar.element,  p2.dayPillar.element),
  };
  raw += elementHarmony.year.value + elementHarmony.day.value;
  return { score: toPercent(raw), crossInteractions, elementHarmony };
}

// Doğum tarihinden kişi haritası ("YYYY-AA-GG"). readYear bunu bağlam olarak alır.
function personChart(birthDate) {
  const date      = parseLocalDate(birthDate);
  const birthYear = getSolarYear(date);
  const animal    = ANIMALS[animalIndex(birthYear)];
  const element   = getElement(birthYear).name;
  const monthPillar = getMonthPillar(date, birthYear);
  const dayPillar   = getDayPillar(date);
  return {
    birthYear, icon: animal.icon,
    yearPillar: { animal: animal.name, element }, monthPillar, dayPillar,
    yearAnimal: animal.name, monthAnimal: monthPillar.animal, dayAnimal: dayPillar.animal,
    selfElement: element,
  };
}
