// ── Çevre ve önemli anlar · hesap ───────────────────────────────────
// Yalnızca saf fonksiyonlar: ekrana ve depoya dokunmaz. takvim.js'e dayanır.
//
// Veri biçimi:
//   people:  [{ id, name, birthDate, relation, ties: [kişi id] }]   (siz: id = 'ben')
//   moments: [{ id, title, year, month, mood, people: [kişi id] }]

const SELF_ID = 'ben';

const RELATIONS = {
  es:       { label: 'Eş / partner',   ring: 1 },
  anne:     { label: 'Anne',           ring: 1 },
  baba:     { label: 'Baba',           ring: 1 },
  cocuk:    { label: 'Çocuk',          ring: 1 },
  kardes:   { label: 'Kardeş',         ring: 1 },
  buyuk:    { label: 'Büyükanne / büyükbaba', ring: 2 },
  torun:    { label: 'Torun',          ring: 2 },
  akraba:   { label: 'Akraba',         ring: 2 },
  arkadas:  { label: 'Arkadaş',        ring: 2 },
  ortak:    { label: 'İş ortağı / ortak adayı', ring: 2 },
  is:       { label: 'İş arkadaşı',    ring: 2 },
  diger:    { label: 'Diğer',          ring: 2 },
};

const MOODS = {
  iyi:     { label: 'İyi',     icon: '🌟', cls: 'tone-green' },
  zor:     { label: 'Zor',     icon: '⛰️', cls: 'tone-red' },
  degisim: { label: 'Değişim', icon: '🌀', cls: 'tone-gold' },
};

// ── Burçlar ──────────────────────────────────────────────────────
// 12 Hayvanlı Takvim'den ayrı bir gelenektir (Batı astrolojisi, güneş burcu).
// start: burcun ilk günü (ay * 100 + gün). Sınır yıldan yıla bir gün oynayabilir.
const SIGNS = [
  { name: 'Koç',     icon: '♈', start: 321,  gift: 'girişkenlik ve hız' },
  { name: 'Boğa',    icon: '♉', start: 420,  gift: 'sabır ve para bilinci' },
  { name: 'İkizler', icon: '♊', start: 521,  gift: 'iletişim ve merak' },
  { name: 'Yengeç',  icon: '♋', start: 621,  gift: 'koruyuculuk ve sezgi' },
  { name: 'Aslan',   icon: '♌', start: 723,  gift: 'liderlik ve özgüven' },
  { name: 'Başak',   icon: '♍', start: 823,  gift: 'düzen ve ayrıntı' },
  { name: 'Terazi',  icon: '♎', start: 923,  gift: 'denge ve uzlaşma' },
  { name: 'Akrep',   icon: '♏', start: 1023, gift: 'odak ve derinlik' },
  { name: 'Yay',     icon: '♐', start: 1122, gift: 'vizyon ve iyimserlik' },
  { name: 'Oğlak',   icon: '♑', start: 1222, gift: 'disiplin ve planlama' },
  { name: 'Kova',    icon: '♒', start: 120,  gift: 'yenilik ve özgün fikir' },
  { name: 'Balık',   icon: '♓', start: 219,  gift: 'hayal gücü ve empati' },
];
const SIGN_ELEMENTS = ['Ateş', 'Toprak', 'Hava', 'Su'];

function sunSign(birthDate) {
  const date = parseLocalDate(birthDate);
  const code = d => (d.getMonth() + 1) * 100 + d.getDate();
  const indexOf = md => {
    let best = SIGNS.findIndex(s => s.start === 1222);      // 1–19 Ocak: Oğlak
    SIGNS.forEach((s, i) => { if (s.start <= md && (md < 1222 || i === 9) && (SIGNS[best].start === 1222 || s.start > SIGNS[best].start)) best = i; });
    return best;
  };
  const near = days => indexOf(code(new Date(date.getFullYear(), date.getMonth(), date.getDate() + days)));
  const index = near(0);
  return { index, ...SIGNS[index], element: SIGN_ELEMENTS[index % 4], cusp: near(-1) !== index || near(1) !== index };
}

// İki burcun çember üzerindeki uzaklığı (0–6) → geleneksel açı ve puan.
// Açıların yönü gelenekten, puanlar bu sitenin kendi ölçeğindendir.
const SIGN_BONDS = [
  { label: 'Aynı burç',        score: 70, text: 'Birbirinizi kolay anlarsınız. Zayıf yanlarınız da benzer olabilir.' },
  { label: 'Komşu burçlar',    score: 45, text: 'Bakışınız farklıdır. Birbirinizden öğrenirsiniz.' },
  { label: 'Destekleyen açı',  score: 75, text: 'Fikir alışverişi rahat akar.' },
  { label: 'Gerilimli açı',    score: 30, text: 'Tarzlarınız çatışabilir. Görev paylaşımını baştan konuşun.' },
  { label: 'Aynı element',     score: 90, text: 'Doğal bir uyum ve benzer bir enerji.' },
  { label: 'Uzak burçlar',     score: 40, text: 'Alışkanlıklarınız farklıdır. Uyum için zaman gerekir.' },
  { label: 'Karşıt burçlar',   score: 55, text: 'Birbirinizi tamamlarsınız, ama denge ister.' },
];

function signBond(dateA, dateB) {
  const d = Math.abs(sunSign(dateA).index - sunSign(dateB).index);
  return SIGN_BONDS[Math.min(d, 12 - d)];
}

// Çevrem'deki bağ puanı: %70 hayvan takvimi, %30 burç
const SIGN_SHARE = 0.3;
function bondScore(a, b) {
  const pair = pairScore(personChart(a.birthDate), personChart(b.birthDate));
  const sign = signBond(a.birthDate, b.birthDate);
  return { total: Math.round(pair.score * (1 - SIGN_SHARE) + sign.score * SIGN_SHARE), pair, sign };
}

// ── Ortak iş ─────────────────────────────────────────────────────
// Bir ekibin 12 yılı. careful: zıt ya da Dikkat yılında olan kişiler.
// good: kimsenin zorlanmadığı yıllardan toplam puanı en yüksek üçü.
function teamYears(team, from) {
  const years = [];
  for (let year = from; year < from + 12; year++) {
    const list = circleYear(year, team);
    years.push({
      year,
      score:   list.reduce((sum, x) => sum + x.r.score, 0),
      careful: list.filter(x => x.r.type === 'zit' || x.r.tone === 'dikkat').map(x => x.person),
    });
  }
  const good = years.filter(y => !y.careful.length && y.score > 0)
    .sort((a, b) => b.score - a.score || a.year - b.year).slice(0, 3)
    .sort((a, b) => a.year - b.year);
  return { good, calm: years.filter(y => !y.careful.length && !good.includes(y)), careful: years.filter(y => y.careful.length) };
}

const TURNING = ['mucel', 'buyuk', 'zit'];
const isTurning = r => TURNING.includes(r.type);

// ── Veri temizliği ───────────────────────────────────────────────
// Buluttan veya depodan gelen bozuk kayıtlar sayfayı düşürmesin.
function cleanCircle(raw) {
  const list = v => (Array.isArray(v) ? v.filter(x => x && typeof x === 'object' && typeof x.id === 'string') : []);
  const text = v => String(v ?? '').trim().slice(0, 80);
  const validDate = v => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
    const d = parseLocalDate(v), [y, m, day] = v.split('-').map(Number);
    return y >= 1900 && d.getFullYear() === y && d.getMonth() === m - 1 && d.getDate() === day;
  };

  const people = list(raw?.people)
    .filter(p => validDate(p.birthDate))
    .map(p => ({
      id: p.id, name: text(p.name) || 'İsimsiz', birthDate: p.birthDate,
      relation: RELATIONS[p.relation] ? p.relation : 'diger',
      ties: Array.isArray(p.ties) ? p.ties : [],
    }));
  const ids = new Set(people.map(p => p.id));
  for (const p of people) p.ties = p.ties.filter(id => ids.has(id) && id !== p.id && id !== SELF_ID);

  const moments = list(raw?.moments)
    .filter(m => Number.isInteger(m.year) && m.year >= 1900 && m.year <= 2200)
    .map(m => ({
      id: m.id, title: text(m.title) || 'Adsız an', year: m.year,
      month: Number.isInteger(m.month) && m.month >= 1 && m.month <= 12 ? m.month : null,
      mood: MOODS[m.mood] ? m.mood : 'degisim',
      people: Array.isArray(m.people) ? m.people.filter(id => ids.has(id) && id !== SELF_ID) : [],
    }));
  return { people, moments };
}

// İki kaydı kimliğe göre birleştirir. Aynı kimlikte `winner` kazanır.
function mergeCircles(winner, other) {
  const union = (a, b) => [...a, ...b.filter(x => !a.some(y => y.id === x.id))];
  return cleanCircle({
    people:  union(winner.people, other.people),
    moments: union(winner.moments, other.moments),
  });
}

// ── Yıllar ───────────────────────────────────────────────────────
// Takvim yılı 4 Şubat'ta başlar: Ocak ayındaki bir an önceki yıla aittir.
const momentYear = m => (m.month === 1 ? m.year - 1 : m.year);

// Bir yılın ağırlığı: ne kadar çok işaret üst üste gelirse o kadar yüksek.
// Bu puan geleneğin değil, bu sitenin kendi sıralama yöntemidir.
const TYPE_WEIGHT = { buyuk: 5, mucel: 4, zit: 4, uyum: 1.5, dost: 1.5 };
const SIDE_WEIGHT = { same: 1, clash: 1, trine: 0.5, secret: 0.5, neutral: 0 };
const ELEM_WEIGHT = { besler: 1, sinirlar: 1, ayni: 0.5, verir: 0, yonetir: 0 };

function yearWeight(r) {
  return (TYPE_WEIGHT[r.type] || 0) + SIDE_WEIGHT[r.ixM.type] + SIDE_WEIGHT[r.ixD.type] + ELEM_WEIGHT[r.er];
}

// Yılın, `from` yılından başlayan 12 yıl içindeki sırası (1 = en yoğun)
function yearRank(year, chart, from) {
  const mine = yearWeight(readYear(year, chart));
  let rank = 1;
  for (let y = from; y < from + 12; y++) if (yearWeight(readYear(y, chart)) > mine) rank++;
  return rank;
}

// ── Anların birbiriyle bağı ──────────────────────────────────────
// Yalnızca güçlü bağlar: aynı hayvan (12'nin katı) ve karşıt hayvan (6 yıl kayık).
function yearBond(a, b) {
  const diff = Math.abs(a - b);
  if (diff === 0)       return 'ayniyil';
  if (diff % 60 === 0)  return 'buyuk';
  if (diff % 12 === 0)  return 'same';
  if (diff % 6 === 0)   return 'clash';
  return null;
}

function momentLinks(moments) {
  const links = [];
  for (let i = 0; i < moments.length; i++) {
    for (let j = i + 1; j < moments.length; j++) {
      const a = moments[i], b = moments[j];
      const bond   = yearBond(momentYear(a), momentYear(b));
      const shared = a.people.filter(id => b.people.includes(id));
      if (bond || shared.length) links.push({ a, b, bond, shared });
    }
  }
  return links;
}

// Seçilen yıla bağlanan anlar ("bu yıl hangi anılarınızın yankısı?")
function echoes(year, moments) {
  return moments
    .map(m => ({ moment: m, bond: yearBond(momentYear(m), year) }))
    .filter(e => e.bond && e.bond !== 'ayniyil');
}

// ── Örüntü gerçek mi, şans mı? ───────────────────────────────────
// N yıl içinde K dönüm yılı varken, rastgele seçilen n yılın en az k tanesinin
// dönüm yılına denk gelme olasılığı (hipergeometrik dağılım).
function chanceAtLeast(k, n, K, N) {
  const choose = (a, b) => {
    if (b < 0 || b > a) return 0;
    let r = 1;
    for (let i = 1; i <= b; i++) r = r * (a - b + i) / i;
    return r;
  };
  let p = 0;
  for (let x = k; x <= Math.min(n, K); x++) p += choose(K, x) * choose(N - K, n - x);
  return Math.min(1, p / choose(N, n));
}

function momentPattern(moments, chart, thisYear) {
  const lived = [];
  for (let y = chart.birthYear + 1; y <= thisYear; y++) lived.push(readYear(y, chart));
  const past = moments.filter(m => momentYear(m) > chart.birthYear && momentYear(m) <= thisYear);
  // Aynı yıldaki birkaç an tek sayılır; yoksa sonuç olduğundan güçlü görünür.
  const years   = [...new Set(past.map(momentYear))];
  const turning = lived.filter(isTurning).length;
  const hits    = years.filter(y => isTurning(readYear(y, chart))).length;

  const toneShare = (mood, tone) => {
    const own = past.filter(m => m.mood === mood);
    return {
      count: own.length,
      hits:  own.filter(m => readYear(momentYear(m), chart).tone === tone).length,
      base:  lived.length ? lived.filter(r => r.tone === tone).length / lived.length : 0,
    };
  };

  return {
    years: years.length, hits,
    base:   lived.length ? turning / lived.length : 0,
    chance: years.length ? chanceAtLeast(hits, years.length, turning, lived.length) : 1,
    zor: toneShare('zor', 'dikkat'),
    iyi: toneShare('iyi', 'destek'),
  };
}

// ── Çevrenin yılı ────────────────────────────────────────────────
// `year` yılında doğmuş olan herkesin o yılki durumu
function circleYear(year, people) {
  return people
    .map(person => ({ person, r: readYear(year, personChart(person.birthDate)) }))
    .filter(x => x.r.age >= 0);
}

const turningPeople = (year, people) => circleYear(year, people).filter(x => isTurning(x.r));
