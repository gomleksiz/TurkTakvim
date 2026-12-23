// ── Öneriler ────────────────────────────────────────────────────────
// Kişiler arasındaki bağı ve yılın durumunu günlük hayat önerisine çevirir.
// Metinler geleneğin temalarından yola çıkar; öneriler bu sitenin kendi yorumudur.

// Yakınlık türü: öneriler buna göre değişir
const RELATION_GROUP = {
  es: 'es', anne: 'buyuk', baba: 'buyuk', buyuk: 'buyuk', cocuk: 'cocuk', torun: 'cocuk',
  ortak: 'is', is: 'is', kardes: 'yakin', akraba: 'yakin', arkadas: 'yakin', diger: 'yakin',
};

// Aynı sütunların buluşması: hangi alanda, ne olur?
const PILLAR_BOND = {
  'Vitrin': {
    title: 'Dış dünya', hint: 'aile, çevre, alışkanlıklar',
    clash:   'Yıl hayvanlarınız karşıt. Aile, para ve sosyal hayat alışkanlıklarınız farklı olabilir. Dışarıdan “çok farklısınız” denebilir.',
    same:    'Yıl hayvanlarınız aynı. Dünyaya benzer bakarsınız. Aynı konuda inatlaşabilirsiniz.',
    trine:   'Yıl hayvanlarınız aynı üçlüde. Çevrenizle ve ortak planlarla kolay uyum sağlarsınız.',
    secret:  'Yıl hayvanlarınız gizli dost. Dışarıdan belli olmasa da birbirinizi kollarsınız.',
    neutral: 'Yıl hayvanlarınız nötr. Sosyal hayatta belirgin bir çekim ya da gerilim yok.',
  },
  'İç Dünya': {
    title: 'Duygular', hint: 'sevgi dili, yakınlık',
    clash:   'Ay hayvanlarınız karşıt. Duygularınızı farklı gösterirsiniz. Biriniz konuşmak isterken öbürü susmak isteyebilir.',
    same:    'Ay hayvanlarınız aynı. Birbirinizin ruh halini çabuk anlarsınız. Kötü günler de bulaşabilir.',
    trine:   'Ay hayvanlarınız aynı üçlüde. Duygusal yakınlık kolay kurulur.',
    secret:  'Ay hayvanlarınız gizli dost. Söylemeden de birbirinize destek olursunuz.',
    neutral: 'Ay hayvanlarınız nötr. Duygularınızı tahmin etmek yerine söylemek daha iyi işler.',
  },
  'Öz Kimlik': {
    title: 'Karakter', hint: 'öz benlik, karar verme',
    clash:   'Gün hayvanlarınız karşıt. En derin fark buradadır: karar verme biçiminiz ve öncelikleriniz çatışabilir.',
    same:    'Gün hayvanlarınız aynı. Karakteriniz benzer. Güçlü yanlarınız da kör noktalarınız da ortaktır.',
    trine:   'Gün hayvanlarınız aynı üçlüde. Temel değerlerde kolay buluşursunuz.',
    secret:  'Gün hayvanlarınız gizli dost. Zor günde birbirinize güvenirsiniz.',
    neutral: 'Gün hayvanlarınız nötr. Uyum, birlikte geçirdiğiniz zamanla oluşur.',
  },
};

// zit: en az bir sütun karşıt · uyum: karşıtlık yok ve puan yüksek · denge: arası
const BOND_ADVICE = {
  es: {
    zit: {
      what: 'Karşıtlık “anlaşamazsınız” demek değildir. Birinizin eksiğini öbürü tamamlayabilir. Ama aynı olaya çok farklı tepki verirsiniz.',
      do:   ['Tartışma büyürken ara verin ve ne zaman devam edeceğinizi söyleyin.', '“Sen hep…” yerine “Ben böyle hissettim” diye başlayın.', 'Para, aile ziyaretleri ve ev işi için açık kurallar koyun.', 'Haftada bir, sorun yokken de konuşmaya vakit ayırın.'],
      care: ['Eşinizi kendinize benzetmeye çalışmayın.', 'Eski kavgaları yeni tartışmaya taşımayın.', 'Yorgunken ya da öfkeliyken büyük karar almayın.'],
    },
    uyum: {
      what: 'Akış doğal. Birbirinizi çok açıklama yapmadan anlarsınız.',
      do:   ['Uyumu hafife almayın, teşekkür etmeyi sürdürün.', 'Birlikte bir hedef seçin: ev, yolculuk ya da birikim.', 'Zor konuları da iyi günlerde konuşun.'],
      care: ['“O zaten bilir” diye susmayın.', 'Rahatlık tekdüzeliğe dönmesin.'],
    },
    denge: {
      what: 'Ne güçlü bir çekim ne de belirgin bir gerilim var. İlişkiyi emeğiniz şekillendirir.',
      do:   ['İkinize ait küçük alışkanlıklar kurun.', 'Neye ihtiyacınız olduğunu açıkça söyleyin.', 'Farklı ilgi alanlarınıza yer açın.'],
      care: ['Sessizliği “sorun yok” diye okumayın.', 'Kararları tek başınıza alıp sonra haber vermeyin.'],
    },
  },
  buyuk: {
    zit: {
      what: 'Bakışınız farklı. Aynı konuda ikiniz de haklı hissedebilirsiniz.',
      do:   ['Önce dinleyin, sonra kendi kararınızı sakince söyleyin.', 'Sık ve kısa görüşmeler, uzun ve gergin olanlardan iyidir.', 'Ortak anıları konuşun, fikrini sorduğunuz konular bulun.'],
      care: ['Onu ikna etmeyi görev edinmeyin.', 'Sınırınızı öfkeyle değil, açık bir cümleyle çizin.'],
    },
    uyum: {
      what: 'Aranızda doğal bir destek var. Önerisi size iyi gelebilir.',
      do:   ['Önemli kararlarda fikrini sorun.', 'Aile hikâyelerini kaydedin.', 'Desteğinin değerini ona söyleyin.'],
      care: ['Kararın sorumluluğunu ona bırakmayın.'],
    },
    denge: {
      what: 'Bağınız sakin. Düzenli ilgiyle güçlenir.',
      do:   ['Düzenli arayın, özel günleri beklemeyin.', 'Birlikte yapılacak küçük bir iş bulun.'],
      care: ['İhtiyacını söylemeyebilir, siz sorun.'],
    },
  },
  cocuk: {
    zit: {
      what: 'Mizacınız farklı olabilir. Size kolay gelen ona zor gelebilir. Bu, onda bir sorun olduğunu göstermez.',
      do:   ['Önce duygusunu anlayın, sonra kuralı söyleyin.', 'Az sayıda ama net kural koyun.', 'İki seçenek sunun, seçimi ona bırakın.', 'Onun sevdiği bir şeyi birlikte yapın.'],
      care: ['Kendinizle ya da kardeşiyle kıyaslamayın.', '“Zor çocuk” gibi etiketler kullanmayın.', 'Bu yorumu ona bir kusur gibi anlatmayın.'],
    },
    uyum: {
      what: 'Birbirinizi kolay anlarsınız. Size açılması daha rahat olabilir.',
      do:   ['Bu yakınlığı güven için kullanın, sık sohbet edin.', 'Kendi yolunu denemesine izin verin.'],
      care: ['Arkadaş gibi olurken sınırları unutmayın.', 'Size benzediğini varsaymayın.'],
    },
    denge: {
      what: 'Bağınız birlikte geçirdiğiniz zamanla güçlenir.',
      do:   ['Her gün kısa da olsa yalnız ona ait bir zaman ayırın.', 'Neyi sevdiğini sorun ve merakına katılın.'],
      care: ['Sessizse nedenini nazikçe sorun.'],
    },
  },
  is: {
    zit: {
      what: 'Farklı bakış iyi bir ekip kurabilir: biri fırsatı, öbürü riski görür. Ama roller belirsizse çatışma çıkar.',
      do:   ['Görevleri ve son sözün kimde olduğunu yazın.', 'Para, pay ve ayrılma şartlarını baştan sözleşmeye koyun.', 'Önce küçük ve süresi belli bir işle deneyin.', 'Haftalık kısa bir toplantı yapın.'],
      care: ['Sözlü anlaşmayla yola çıkmayın.', 'Anlaşmazlığı ekibin ya da müşterinin önünde yaşamayın.', 'Baskı altında imza atmayın.'],
    },
    uyum: {
      what: 'Birlikte çalışmak kolay gelebilir. Kararlar hızlı çıkar.',
      do:   ['Uyuma rağmen her şeyi yazılı yapın.', 'Karşı görüşü söyleyecek üçüncü bir kişi bulun.', 'Hedefleri rakamla belirleyin.'],
      care: ['İyi anlaşmak, işin iyi olduğu anlamına gelmez.', 'Hesapları denetlemeyi “ayıp olur” diye atlamayın.'],
    },
    denge: {
      what: 'İlişkiyi iş sonuçları belirler. Beklentileri açık konuşmak yeterli olur.',
      do:   ['Kimin ne getirdiğini yazın: para, emek, çevre, bilgi.', 'İlk üç ay için ölçülebilir bir hedef koyun.'],
      care: ['Geçmiş işlerini ve referanslarını sormadan karar vermeyin.'],
    },
  },
  yakin: {
    zit: {
      what: 'Birbirinize yeni bakışlar katarsınız. Aynı farklar bazen yorar.',
      do:   ['Farklı düşündüğünüz konularda merakla soru sorun.', 'Kırıldığınızda bekletmeden, yalnızken söyleyin.', 'Birlikte iyi yaptığınız şeylere ağırlık verin.'],
      care: ['Şakayla iğnelemeyin.', 'Borç ve ortak para konularını net tutun.'],
    },
    uyum: {
      what: 'Aranız doğal olarak rahat. Zor günde aramak isteyeceğiniz biri olabilir.',
      do:   ['İyi haberlerinizi de paylaşın.', 'Siz de onun desteğe ihtiyacı olup olmadığını sorun.'],
      care: ['Hep aynı tarafın verdiği bir ilişkiye dönüşmesin.'],
    },
    denge: {
      what: 'Bağınız sakin. İlgi gösterdikçe yakınlaşırsınız.',
      do:   ['Ortak bir ilgi alanı bulun.', 'Arada bir ilk arayan siz olun.'],
      care: ['Uzak kalmayı kırgınlık sanmayın.'],
    },
  },
};

const SAME_PILLARS = Object.keys(PILLAR_BOND);

// Bir yakınla bağın yorumu: üç alan + nasıl davranmalı + neye dikkat etmeli
function bondAdvice(me, person) {
  const { total, pair, sign } = bondScore(me, person);
  const areas = SAME_PILLARS.map(label => {
    const ix = pair.crossInteractions.find(x => x.labelA === label && x.labelB === label);
    const { title, hint } = PILLAR_BOND[label];
    return { title, hint, ix, text: PILLAR_BOND[label][ix.type] };
  });
  const opposed = areas.filter(a => a.ix.type === 'clash');
  const theme = opposed.length ? 'zit' : total >= 55 ? 'uyum' : 'denge';
  return { total, pair, sign, areas, opposed, theme, ...BOND_ADVICE[RELATION_GROUP[person.relation]][theme] };
}

// ── Yılın önerisi ────────────────────────────────────────────────
const YEAR_STATE = r => (r.type === 'zit' ? 'zit' : r.type === 'mucel' || r.type === 'buyuk' ? 'mucel' : r.tone);

// Kendi yılınız için
const OWN_YEAR = {
  zit: {
    do:   ['Büyük adımları parçalara bölün, her adımda durup bakın.', 'Biriken bir sorunu yıl başında ele alın.', 'Dinlenmeye ve yakınlarınıza yer ayırın.'],
    care: ['Öfkeyle istifa, ayrılık ya da büyük borç kararı vermeyin.', 'Önemli kararı bir gün bekletin ve güvendiğiniz birine danışın.'],
  },
  mucel: {
    do:   ['Geçen 12 yıla bakın: neyi sürdürecek, neyi bırakacaksınız?', 'Yeni dönem için bir ya da iki hedef seçin.', 'Gelenekte olduğu gibi paylaşın: bir iyilik ya da bağış yapın.'],
    care: ['Her şeyi aynı anda değiştirmeyin.', 'Yıllık sağlık kontrolünüzü ertelemeyin.'],
  },
  dikkat: {
    do:   ['Planlarınızda zaman ve para payı bırakın.', 'Elinizdeki işi sağlamlaştırın.'],
    care: ['Acele imza atmayın, koşulları iki kez okuyun.'],
  },
  destek: {
    do:   ['Ertelediğiniz adımı bu yıl planlayın.', 'Yardım isteyin, yeni insanlarla tanışın.', 'Çevrenizde zorlanan birine destek olun.'],
    care: ['İyi gidişe güvenip hesabı bırakmayın.'],
  },
  denge: {
    do:   ['Düzen kurun: birikim, sağlık, öğrenme.', 'Sıradaki yoğun yıla hazırlanın.'],
    care: ['Sakinliği durgunluk sanıp gereksiz risk almayın.'],
  },
};

// Yakınınızın yılı için: ona nasıl destek olursunuz?
const THEIR_YEAR = {
  zit: {
    adult: ['Daha gergin ya da kararsız olabilir. Çözüm sunmadan önce dinleyin.', 'Yükünü hafifletecek somut bir iş üstlenin.'],
    child: ['Değişim onu daha çok etkileyebilir. Uyku, okul ve oyun düzenini koruyun.', 'Davranışı değişirse kızmadan önce ne olduğunu sorun.'],
  },
  mucel: {
    adult: ['Yeni bir dönem başlıyor. Ne istediğini sorun ve değişimine yer açın.', 'Bu yılı küçük bir kutlama ya da iyilikle birlikte karşılayın.'],
    child: ['Yeni bir döneme giriyor. Yaşına uygun yeni bir sorumluluk verin.', 'Bu yılı birlikte kutlayın, büyüdüğünü ona hissettirin.'],
  },
  dikkat: {
    adult: ['Baskı hissedebilir. Beklentilerinizi biraz düşürün, sık sık halini sorun.'],
    child: ['Daha çok ilgi isteyebilir. Programını hafif tutun.'],
  },
  destek: {
    adult: ['Enerjisi yerinde olabilir. Planlarında yanında olun, gerekirse ondan destek isteyin.'],
    child: ['Yeni bir beceri için iyi bir zaman olabilir. Merakını destekleyin.'],
  },
  denge: {
    adult: ['Sakin bir yıl. Birlikte düzenli vakit geçirmek için uygun.'],
    child: ['Sakin bir yıl. Düzenli alışkanlıklar kurmak için uygun.'],
  },
};

const isHard = state => state === 'zit' || state === 'dikkat';

// İki kişinin aynı yılı: ortak durum cümlesi + yakınınız için öneriler
function yearAdvice(mine, theirs) {
  const a = YEAR_STATE(mine), b = YEAR_STATE(theirs);
  let together;
  if (isHard(a) && isHard(b))  together = 'İkiniz için de dikkat isteyen bir yıl. Aynı anda yorulabilirsiniz. Büyük kararları bölün ve dışarıdan destek almayı baştan planlayın.';
  else if (isHard(a))          together = `Bu yıl zorlanan siz olabilirsiniz. ${theirs.age < 18 ? 'Gerginliğinizin ona yansımamasına özen gösterin.' : 'Ondan yardım istemekten çekinmeyin.'}`;
  else if (isHard(b))          together = 'Bu yıl o zorlanabilir, sizin yılınız daha rahat. Yükün bir kısmını siz taşıyabilirsiniz.';
  else if (a === 'mucel' && b === 'mucel') together = 'İkiniz de yeni bir döneme başlıyorsunuz. Hedeflerinizi birlikte konuşun.';
  else if (a === 'mucel' || b === 'mucel') together = `${a === 'mucel' ? 'Siz' : 'O'} yeni bir döneme başlıyor${a === 'mucel' ? 'sunuz' : ''}. Değişen istekleri erkenden konuşun.`;
  else if (a === 'destek' && b === 'destek') together = 'İkinizin de destek yılı. Birlikte bir adım atmak için uygun bir zaman.';
  else                         together = 'Aranızı zorlayan bir yıl görünmüyor. Düzenli vakit ayırmanız yeterli.';
  return { together, tips: THEIR_YEAR[b][theirs.age < 18 ? 'child' : 'adult'] };
}
