// تحديث رقم الكاش لتطبيق المهندس (v26) لضمان التقاط الملفات الجديدة فوراً
const V = 'muhandis-v29';
const CORE = [
  './',
  './index.html',
  './ddr1.html',
  './manifest.webmanifest',
  './icon-192.png',
  './js/ai.js',
  './js/ui.js',
  './js/martyrs.js',
  'https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700&display=swap',
  'https://cdn.jsdelivr.net/npm/exceljs@4.4.0/dist/exceljs.min.js',
  'https://cdn.jsdelivr.net/npm/docx@8.5.0/build/index.umd.js',
  'https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js',
  'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth-compat.js',
  'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore-compat.js',
  'https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js'
];

const CDN = [
  'cdn.jsdelivr.net',
  'www.gstatic.com',
  'fonts.googleapis.com',
  'fonts.gstatic.com',
  'cdnjs.cloudflare.com'
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(V).then((c) => Promise.all(CORE.map((u) => c.add(u).catch(() => {}))))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((ks) =>
      Promise.all(ks.filter((k) => k !== V).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (e) => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);

  // Firestore / Auth تمر مباشرة بدون اعتراض
  if (u.origin !== location.origin && !CDN.includes(u.hostname)) return;

  if (r.mode === 'navigate') {
    e.respondWith(
      fetch(r)
        .then((x) => {
          const c = x.clone();
          caches.open(V).then((k) => k.put(r, c)).catch(() => {});
          return x;
        })
        .catch(() =>
          caches.match(r, { ignoreSearch: true }).then((m) => m || caches.match('./index.html') || caches.match('./'))
        )
    );
    return;
  }

  e.respondWith(
    caches.match(r).then((m) => {
      if (m) return m;
      return fetch(r)
        .then((x) => {
          if (x && (x.ok || x.type === 'opaque')) {
            const c = x.clone();
            caches.open(V).then((k) => k.put(r, c)).catch(() => {});
          }
          return x;
        })
        .catch(() => m);
    })
  );
});
