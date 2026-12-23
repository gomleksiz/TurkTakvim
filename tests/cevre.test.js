// Çalıştırma: node --test
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const T = vm.runInNewContext(`${read('takvim.js')}\n${read('cevre.js')}
${read('oneriler.js')}
  ;({ personChart, readYear, pairScore, getDayPillar, parseLocalDate, cleanCircle, mergeCircles, momentYear,
      yearRank, yearBond, momentLinks, echoes, chanceAtLeast, momentPattern, turningPeople,
      sunSign, signBond, bondScore, teamYears,
      RELATIONS, RELATION_GROUP, BOND_ADVICE, PILLAR_BOND, OWN_YEAR, THEIR_YEAR, bondAdvice, yearAdvice })`);
const plain = v => JSON.parse(JSON.stringify(v));
const moment = (id, year, extra = {}) => ({ id, title: id, year, month: null, mood: 'zor', people: [], ...extra });
const person = (id, birthDate, extra = {}) => ({ id, name: id, birthDate, relation: 'arkadas', ties: [], ...extra });

test('sütunlar bilinen tarihlerle uyuşur', () => {
  assert.deepEqual(plain(T.getDayPillar(T.parseLocalDate('2000-01-01'))), { animal: 'At', element: 'Toprak' });
  assert.equal(T.personChart('1985-02-03').yearAnimal, 'Sıçan');   // 4 Şubat'tan önce
  assert.equal(T.personChart('1985-02-04').yearAnimal, 'Öküz');
});

test('uyum puanı iki yönde de aynıdır', () => {
  const a = T.personChart('1985-03-12'), b = T.personChart('1991-07-01');
  assert.equal(T.pairScore(a, b).score, T.pairScore(b, a).score);
});

test('müçel ve zıt yıl, 12 yılın en yoğun iki yılıdır', () => {
  const c = T.personChart('1985-03-12');   // Öküz: 2027 Koyun = zıt, 2033 Öküz = müçel
  assert.equal(T.readYear(2027, c).type, 'zit');
  assert.ok(T.yearRank(2027, c, 2026) <= 2);
  assert.ok(T.yearRank(2033, c, 2026) <= 2);
});

test('ocak ayındaki an önceki takvim yılına sayılır', () => {
  assert.equal(T.momentYear(moment('a', 2020, { month: 1 })), 2019);
  assert.equal(T.momentYear(moment('a', 2020)), 2020);
});

test('yıllar ve anlar doğru bağlanır', () => {
  assert.deepEqual([12, 6, 60, 0, 5, 4].map(d => T.yearBond(2000, 2000 + d)), ['same', 'clash', 'buyuk', 'ayniyil', null, null]);
  const links = T.momentLinks([moment('a', 2003), moment('b', 2015), moment('c', 2010, { people: ['x'] }), moment('d', 2011, { people: ['x'] })]);
  assert.deepEqual(plain(links.map(l => l.a.id + l.b.id)), ['ab', 'cd']);
  assert.deepEqual(plain(T.echoes(2027, [moment('a', 2015), moment('b', 2016), moment('c', 2021)]).map(e => e.moment.id)), ['a', 'c']);
});

test('şans olasılığı hipergeometrik dağılıma uyar', () => {
  assert.equal(T.chanceAtLeast(0, 3, 2, 10), 1);
  assert.ok(Math.abs(T.chanceAtLeast(1, 1, 2, 10) - 0.2) < 1e-12);
  assert.ok(Math.abs(T.chanceAtLeast(2, 2, 2, 10) - 1 / 45) < 1e-12);
});

test('örüntü: aynı yıl bir kez sayılır, doğumdan önceki ve gelecekteki yıllar sayılmaz', () => {
  const c = T.personChart('1985-03-12');
  const p = T.momentPattern([moment('a', 1997), moment('b', 1997), moment('c', 2003), moment('d', 1980), moment('e', 2040), moment('f', 2004)], c, 2026);
  assert.equal(p.years, 3);
  assert.equal(p.hits, 2);
  assert.ok(Math.abs(p.base - 6 / 41) < 1e-12);   // 1991, 97, 2003, 09, 15, 21
});

test('bozuk kayıtlar ve kopuk bağlar temizlenir', () => {
  const d = T.cleanCircle({
    people: [person('a', '1990-01-01', { ties: ['a', 'b', 'yok'] }), person('b', '1991-01-01', { relation: '??' }), person('c', '1990-02-31'), null],
    moments: [moment('m', 2000, { people: ['a', 'yok'], month: 13, mood: '?' }), moment('n', 'x')],
  });
  assert.deepEqual(plain(d.people.map(p => [p.id, p.relation, p.ties])), [['a', 'arkadas', ['b']], ['b', 'diger', []]]);
  assert.deepEqual(plain(d.moments.map(m => [m.id, m.month, m.mood, m.people])), [['m', null, 'degisim', ['a']]]);
  assert.deepEqual(plain(T.cleanCircle(null)), { people: [], moments: [] });
});

test('birleştirme kayıp vermez, aynı kimlikte ilk taraf kazanır', () => {
  const m = T.mergeCircles({ people: [person('ben', '1985-03-12')], moments: [] }, { people: [person('ben', '1999-01-01'), person('z', '1990-01-01')], moments: [moment('m', 2000)] });
  assert.deepEqual(plain(m.people.map(p => p.birthDate)), ['1985-03-12', '1990-01-01']);
  assert.equal(m.moments.length, 1);
});

test('dönüm yılındaki yakınlar bulunur', () => {
  const list = [person('okuz', '1985-05-05'), person('koyun', '1991-05-05'), person('at', '1990-05-05'), person('dogmamis', '2030-05-05')];
  assert.deepEqual(plain(T.turningPeople(2027, list).map(x => x.person.id)), ['okuz', 'koyun']);
});

test('burçlar sınır günlerinde doğru değişir', () => {
  const cases = { '2000-01-01': 'Oğlak', '2000-01-19': 'Oğlak', '2000-01-20': 'Kova', '2000-02-19': 'Balık', '2000-03-20': 'Balık',
    '2000-03-21': 'Koç', '2000-04-20': 'Boğa', '2000-05-21': 'İkizler', '2000-06-21': 'Yengeç', '2000-07-23': 'Aslan', '2000-08-23': 'Başak',
    '2000-09-23': 'Terazi', '2000-10-23': 'Akrep', '2000-11-22': 'Yay', '2000-12-21': 'Yay', '2000-12-22': 'Oğlak', '2000-12-31': 'Oğlak' };
  for (const [d, name] of Object.entries(cases)) assert.equal(T.sunSign(d).name, name, d);
  assert.equal(T.sunSign('2000-03-20').cusp, true);
  assert.equal(T.sunSign('2000-04-05').cusp, false);
  assert.equal(T.sunSign('2000-04-05').element, 'Ateş');
});

test('burç bağı ve bağ puanı', () => {
  assert.equal(T.signBond('2000-04-05', '2000-08-01').label, 'Aynı element');     // Koç – Aslan
  assert.equal(T.signBond('2000-03-01', '2000-04-05').label, 'Komşu burçlar');    // Balık – Koç
  assert.equal(T.signBond('2000-04-05', '2000-10-01').label, 'Karşıt burçlar');   // Koç – Terazi
  const a = person('a', '1985-03-12'), b = person('b', '1991-07-01');
  const s = T.bondScore(a, b);
  assert.equal(s.total, Math.round(s.pair.score * 0.7 + s.sign.score * 0.3));
  assert.equal(s.total, T.bondScore(b, a).total);
});

test('ortak iş: zıt yıl uygun sayılmaz', () => {
  const { good, careful } = T.teamYears([person('okuz', '1985-05-05'), person('at', '1990-05-05')], 2027);
  assert.ok(careful.some(y => y.year === 2027 && y.careful.some(p => p.id === 'okuz')));
  assert.ok(careful.some(y => y.year === 2032 && y.careful.some(p => p.id === 'at')));
  assert.ok(good.length <= 3 && good.every(g => !careful.some(c => c.year === g.year)));
});

test('her yakınlık türünün ve yıl durumunun önerisi vardır', () => {
  for (const rel of Object.keys(T.RELATIONS)) {
    for (const theme of ['zit', 'uyum', 'denge']) {
      const a = T.BOND_ADVICE[T.RELATION_GROUP[rel]][theme];
      assert.ok(a.what && a.do.length && a.care.length, `${rel} ${theme}`);
    }
  }
  for (const area of Object.values(T.PILLAR_BOND)) for (const ix of ['clash', 'same', 'trine', 'secret', 'neutral']) assert.ok(area[ix]);
  for (const st of ['zit', 'mucel', 'dikkat', 'destek', 'denge']) assert.ok(T.OWN_YEAR[st].do && T.THEIR_YEAR[st].adult && T.THEIR_YEAR[st].child);
});

test('karşıt eşe zıt önerisi, iki kişinin zor yılına ortak uyarı', () => {
  const me = person('ben', '1985-03-12'), es = person('es', '1991-07-01', { relation: 'es' });   // Öküz × Koyun
  const a = T.bondAdvice(me, es);
  assert.equal(a.theme, 'zit');
  assert.equal(a.opposed[0].title, 'Dış dünya');
  const at = (d, y) => T.readYear(y, T.personChart(d));
  assert.match(T.yearAdvice(at('1985-03-12', 2027), at('1985-10-10', 2027)).together, /İkiniz için de dikkat/);
  assert.match(T.yearAdvice(at('1985-03-12', 2027), at('2015-09-09', 2027)).together, /ona yansımamasına/);
});
