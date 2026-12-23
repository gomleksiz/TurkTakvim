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
  is:       { label: 'İş arkadaşı',    ring: 2 },
  diger:    { label: 'Diğer',          ring: 2 },
};

const MOODS = {
  iyi:     { label: 'İyi',     icon: '🌟', cls: 'tone-green' },
  zor:     { label: 'Zor',     icon: '⛰️', cls: 'tone-red' },
  degisim: { label: 'Değişim', icon: '🌀', cls: 'tone-gold' },
};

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
