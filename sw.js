/* Service worker: uygulamayı ve verileri çevrimdışı kullanılabilir kılar.
   Yeni sürüm yayınlarken SURUM değerini artırın. */
const SURUM = 'v0.1.0';
const UYGULAMA = 'uygulama-' + SURUM;
const KAROLAR = 'karolar-v1';
const KARO_SINIRI = 4000; // en fazla saklanacak harita parçası

const DOSYALAR = [
  './',
  'index.html',
  'css/style.css',
  'js/app.js',
  'js/ses.js',
  'lib/leaflet/leaflet.js',
  'lib/leaflet/leaflet.css',
  'lib/leaflet/images/layers.png',
  'lib/leaflet/images/layers-2x.png',
  'lib/leaflet/images/marker-icon.png',
  'lib/leaflet/images/marker-icon-2x.png',
  'lib/leaflet/images/marker-shadow.png',
  'manifest.webmanifest',
  'icons/icon-180.png',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'data/sehirler.json',
  'data/yerler/malaga.json',
  'data/yerler/granada.json'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(UYGULAMA).then(c => c.addAll(DOSYALAR)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(adlar => Promise.all(
      adlar.filter(a => a.startsWith('uygulama-') && a !== UYGULAMA).map(a => caches.delete(a))
    )).then(() => self.clients.claim())
  );
});

// Harita parçaları a/b/c/d alt alan adlarından gelir; hepsini tek bir adla saklarız.
function karoAnahtari(url) {
  return url.replace(/^https:\/\/[abcd]\.basemaps\.cartocdn\.com\//, 'https://a.basemaps.cartocdn.com/');
}

async function karoSiniriUygula() {
  const c = await caches.open(KAROLAR);
  const anahtarlar = await c.keys();
  const fazla = anahtarlar.length - KARO_SINIRI;
  for (let i = 0; i < fazla; i++) await c.delete(anahtarlar[i]);
}

self.addEventListener('fetch', e => {
  const istek = e.request;
  if (istek.method !== 'GET') return;
  const url = istek.url;

  // Harita parçaları: önce önbellek, yoksa internet (ve sakla)
  if (/^https:\/\/[abcd]\.basemaps\.cartocdn\.com\//.test(url)) {
    const anahtar = karoAnahtari(url);
    e.respondWith(caches.open(KAROLAR).then(async c => {
      const var_ = await c.match(anahtar);
      if (var_) return var_;
      try {
        const yanit = await fetch(istek);
        if (yanit.ok) { c.put(anahtar, yanit.clone()); karoSiniriUygula(); }
        return yanit;
      } catch (err) {
        return new Response('', { status: 504 });
      }
    }));
    return;
  }

  // Uygulama dosyaları ve veriler: önbellekten hemen ver, arka planda yenile
  if (new URL(url).origin === self.location.origin) {
    e.respondWith(caches.open(UYGULAMA).then(async c => {
      const var_ = await c.match(istek, { ignoreSearch: true });
      const ag = fetch(istek).then(y => { if (y.ok) c.put(istek, y.clone()); return y; }).catch(() => null);
      if (var_) { e.waitUntil(ag); return var_; }
      const y = await ag;
      return y || (istek.mode === 'navigate' ? c.match('index.html') : new Response('', { status: 504 }));
    }));
  }
});
