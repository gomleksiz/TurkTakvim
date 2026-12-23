// ── Üyelik ve saklama ───────────────────────────────────────────────
// Bilgiler önce bu cihazda (localStorage) durur; üyelik gerekmez.
// Giriş yapılırsa Supabase'deki takvim_circles tablosuyla eşitlenir.
// Giriş düğmeleri yalnızca Supabase'de açık olan sağlayıcılar için görünür.

const Uye = (function () {
  const DATA_KEY = 'tt-cevre';
  const AUTH_KEY = 'tt-uye';
  const TABLE    = 'takvim_circles';
  const LIB      = 'vendor/supabase-js-2.121.0.js';
  const PROVIDERS = { google: 'Google', facebook: 'Facebook' };

  // rev: bulutta en son görülen sürüm · owner: bu verinin sahibi olan üye
  let store = { data: { people: [], moments: [] }, dirty: false, owner: null, rev: 0 };
  let state = { user: null, providers: [], sync: 'local', error: '' };   // sync: local | syncing | ok | error
  let client = null, edits = 0, timer = null, queue = Promise.resolve();
  let onChange = () => {};

  // ── Cihaz ──
  function readLocal() {
    try {
      const s = JSON.parse(localStorage.getItem(DATA_KEY));
      if (s) store = { data: cleanCircle(s.data), dirty: !!s.dirty, owner: s.owner || null, rev: s.rev || 0 };
    } catch (e) { /* bozuk kayıt ya da kapalı depo: boş başla */ }
  }

  function writeLocal() {
    try { localStorage.setItem(DATA_KEY, JSON.stringify(store)); return true; }
    catch (e) { return false; }
  }

  function set(patch) { Object.assign(state, patch); onChange(); }

  // ── Supabase ──
  function loadLibrary() {
    if (window.supabase) return Promise.resolve();
    return new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = LIB;
      s.onload = resolve;
      s.onerror = () => { s.remove(); reject(new Error('Üyelik betiği yüklenemedi.')); };
      document.head.appendChild(s);
    });
  }

  async function getClient() {
    if (client) return client;
    await loadLibrary();
    if (!client) {
      client = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
        auth: { flowType: 'pkce', storageKey: AUTH_KEY },
      });
    }
    return client;
  }

  async function fetchProviders() {
    try {
      const res = await fetch(`${SUPABASE_URL}/auth/v1/settings`, { headers: { apikey: SUPABASE_ANON_KEY } });
      if (!res.ok) return [];
      const { external = {} } = await res.json();
      return Object.keys(PROVIDERS).filter(p => external[p]);
    } catch (e) { return []; }
  }

  // ── Eşitleme ──
  const isEmpty = d => !d.people.length && !d.moments.length;

  async function readCloud() {
    const { data, error } = await client.from(TABLE).select('data, rev').eq('user_id', state.user.id).maybeSingle();
    if (error) throw error;
    return data && { data: cleanCircle(data.data), rev: data.rev };
  }

  // Bulutla karşılaştırır; gönderilecek değişiklik kaldıysa store.dirty = true olur.
  async function pull() {
    const uid = state.user.id;
    const row = await readCloud();
    const mine = store.owner === uid;

    if (store.owner && !mine) {
      // Cihazdaki veri başka bir üyenin: bu hesaba asla karıştırma
      store = { data: row ? row.data : { people: [], moments: [] }, dirty: false, owner: uid, rev: row ? row.rev : 0 };
    } else if (!row) {
      // Hesap başka bir cihazdan silindiyse, değişmemiş eski kopyayı geri yükleme
      if (mine && store.rev > 0 && !store.dirty) store.data = { people: [], moments: [] };
      store.owner = uid; store.rev = 0; store.dirty = !isEmpty(store.data);
    } else if (mine && !store.dirty) {
      store.data = row.data; store.rev = row.rev;
    } else if (mine && row.rev === store.rev) {
      /* yalnızca bu cihaz değişti: olduğu gibi gönderilecek */
    } else {
      // İki tarafta da veri var. Kendi değişikliğim kazanır; misafir verisinde hesap kazanır.
      const had = !isEmpty(store.data);
      store.data  = mine ? mergeCircles(store.data, row.data) : mergeCircles(row.data, store.data);
      store.dirty = had; store.owner = uid; store.rev = row.rev;
    }
    writeLocal();
  }

  // Sürüm numarası değişmediyse yazar. Değiştiyse false döner (başka cihaz yazmış).
  async function push() {
    const seen = edits, next = store.rev + 1;
    const table = client.from(TABLE);
    const { data, error } = store.rev === 0
      ? await table.insert({ user_id: state.user.id, data: store.data, rev: next }).select('rev')
      : await table.update({ data: store.data, rev: next }).eq('user_id', state.user.id).eq('rev', store.rev).select('rev');
    if (error && error.code !== '23505') throw error;   // 23505: satır bu arada oluşmuş
    if (error || !data.length) return false;
    store.rev = next;
    if (seen === edits) store.dirty = false;
    writeLocal();
    return true;
  }

  function sync() {
    queue = queue.then(async () => {
      if (!state.user) return;
      set({ sync: 'syncing', error: '' });
      try {
        await pull();
        for (let i = 0; i < 3 && store.dirty; i++) if (!(await push())) await pull();
        set({ sync: store.dirty ? 'error' : 'ok', error: store.dirty ? 'Değişiklikler henüz gönderilemedi.' : '' });
      } catch (e) {
        set({ sync: 'error', error: 'Hesabınızla eşitlenemedi. Bilgiler bu cihazda duruyor.' });
        console.error('Eşitleme hatası:', e);
      }
    });
    return queue;
  }

  // ── Dışa açılan işlevler ──
  async function init(listener) {
    onChange = listener;
    readLocal();
    onChange();

    const url      = new URL(window.location.href);
    const returned = url.searchParams.has('code');
    const failed   = url.searchParams.get('error_description');
    let hasSession = false;
    try { hasSession = !!localStorage.getItem(AUTH_KEY); } catch (e) { /* depo kapalı */ }

    if (returned || hasSession) {
      try {
        const c = await getClient();
        const { data } = await c.auth.getSession();
        state.user = data.session?.user || null;
      } catch (e) { console.error('Oturum açılamadı:', e); }
    }
    if (failed || (returned && !state.user)) showToast('Giriş tamamlanamadı. Lütfen yeniden deneyin.');
    if (returned || failed) {
      ['code', 'error', 'error_code', 'error_description'].forEach(k => url.searchParams.delete(k));
      history.replaceState(null, '', url.pathname + url.search);
    }

    if (state.user) await sync();
    else set({ providers: await fetchProviders() });
  }

  function save(data) {
    store.data  = cleanCircle(data);
    store.dirty = true;
    edits++;
    if (!writeLocal()) showToast('Bu tarayıcı bilgileri saklayamıyor.');
    onChange();
    clearTimeout(timer);
    if (state.user) timer = setTimeout(sync, 800);
  }

  async function signIn(provider) {
    try {
      const c = await getClient();
      const { error } = await c.auth.signInWithOAuth({
        provider,
        options: { redirectTo: window.location.origin + window.location.pathname },
      });
      if (error) throw error;
    } catch (e) { showToast('Giriş başlatılamadı. Lütfen yeniden deneyin.'); }
  }

  function clearDevice() {
    store = { data: { people: [], moments: [] }, dirty: false, owner: null, rev: 0 };
    try { localStorage.removeItem(DATA_KEY); } catch (e) { /* depo kapalı */ }
  }

  // Çıkışta cihazdaki kopya silinir. Önce her şeyin hesaba ulaştığından emin olunur.
  async function signOut() {
    clearTimeout(timer);
    await sync();
    if (store.dirty || state.sync === 'error') {
      showToast('Çıkış yapılmadı: değişiklikler hesaba gönderilemedi.');
      return;
    }
    await client.auth.signOut({ scope: 'local' });
    clearDevice();
    set({ user: null, sync: 'local', error: '', providers: await fetchProviders() });
  }

  // Cihazdaki ve (giriş yapıldıysa) hesaptaki bütün kişi ve anları siler
  async function eraseAll() {
    clearTimeout(timer);
    await queue;
    if (state.user) {
      const { error } = await client.from(TABLE).delete().eq('user_id', state.user.id);
      if (error) { showToast('Silinemedi. Lütfen yeniden deneyin.'); return; }
    }
    clearDevice();
    if (state.user) store.owner = state.user.id;
    showToast('Bütün bilgiler silindi.');
    onChange();
  }

  return {
    init, save, signIn, signOut, eraseAll, sync, PROVIDERS,
    get data()  { return store.data; },
    get state() { return state; },
  };
})();
