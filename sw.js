/* مصاريفي — يخلي البرنامج يفتح ويشتغل من غير إنترنت */
const CACHE = 'masarify-v3';
const SHELL = ['./', './index.html'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);

  // أي حاجة من موقع تاني (أسعار العملات، المزامنة، قراية الفواتير) بتتجاب من النت على طول ومتتخزنش —
  // ما عدا الخطوط، دي بتتخزن عشان البرنامج يفتح من غير نت
  const fonts = url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com';
  if (url.origin !== self.location.origin && !fonts) return;

  // صفحة البرنامج: هات من الشبكة وحدّث النسخة، ولو مفيش نت هات المحفوظة.
  // ولو النت ضعيف ومارَدّش في 4 ثواني، افتح المحفوظة على طول (والجديدة بتتحفظ للمرة الجاية أول ما توصل)
  if (req.mode === 'navigate' || url.pathname.endsWith('index.html')) {
    const saved = () => caches.match('./index.html').then(r => r || caches.match('./'));
    const net = fetch(req);
    /* بنحفظ النسخة بس لو الصفحة جت سليمة */
    e.waitUntil(net.then(res => {
      if (res && res.ok) { const copy = res.clone(); return caches.open(CACHE).then(c => c.put('./index.html', copy)); }
    }).catch(() => {}));
    const slow = new Promise(ok => setTimeout(ok, 4000)).then(saved).then(r => r || net);
    e.respondWith(Promise.race([net, slow]).catch(saved));
    return;
  }

  // الخطوط وغيرها: من الكاش الأول وبعدين الشبكة
  e.respondWith(
    caches.match(req).then(hit => hit || fetch(req).then(res => {
      /* الخطوط جاية من جوجل كـ«opaque» (من غير status) — بتتخزن برضو */
      if (res && (res.status === 200 || res.type === 'opaque') && (url.protocol === 'https:' || url.protocol === 'http:')) {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(req, copy));
      }
      return res;
    }).catch(() => hit))
  );
});
