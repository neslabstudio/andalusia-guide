/* Service worker: uygulamayı ve verileri çevrimdışı kullanılabilir kılar.
   Yeni sürüm yayınlarken SURUM değerini artırın. */
const SURUM = 'v0.7.0';
const UYGULAMA = 'uygulama-' + SURUM;
const HARITA = 'harita-v1'; // js/harita-altlik.js ile aynı ad

const DOSYALAR = [
  './',
  'index.html',
  'css/style.css',
  'js/app.js',
  'js/ses.js',
  'js/harita-altlik.js',
  'js/zaman.js',
  'js/uc-boyut.js',
  'lib/three/three.module.min.js',
  'data/3d/nasri-saraylari.json',
  'lib/leaflet/leaflet.js',
  'lib/leaflet/leaflet.css',
  'lib/leaflet/images/layers.png',
  'lib/leaflet/images/layers-2x.png',
  'lib/leaflet/images/marker-icon.png',
  'lib/leaflet/images/marker-icon-2x.png',
  'lib/leaflet/images/marker-shadow.png',
  'lib/maplibre/maplibre-gl.js',
  'lib/maplibre/maplibre-gl.css',
  'lib/maplibre/leaflet-maplibre-gl.js',
  'manifest.webmanifest',
  'icons/icon-180.png',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'data/sehirler.json',
  'data/yerler/malaga.json',
  'data/yerler/granada.json',
  'data/yerler/sevilla.json',
  'data/yerler/cordoba.json',
  'data/donemler.json',
  'data/olaylar.json',
  'data/sinirlar/700.geojson',
  'data/sinirlar/800.geojson',
  'data/sinirlar/900.geojson',
  'data/sinirlar/1000.geojson',
  'data/sinirlar/1100.geojson',
  'data/sinirlar/1200.geojson',
  'data/sinirlar/1279.geojson',
  'data/sinirlar/1300.geojson',
  'data/sinirlar/1400.geojson',
  'data/sinirlar/1492.geojson',
  'data/sinirlar/1500.geojson',
  'data/sinirlar/1600.geojson'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(UYGULAMA).then(c => c.addAll(DOSYALAR)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(adlar => Promise.all(
      adlar.filter(a => (a.startsWith('uygulama-') && a !== UYGULAMA) || a === 'karolar-v1')
        .map(a => caches.delete(a))
    )).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const istek = e.request;
  if (istek.method !== 'GET') return;
  const url = new URL(istek.url);

  // Harita verileri (OpenFreeMap). Stil ve tilejson: önce internet; diğerleri: önce önbellek.
  if (url.hostname === 'tiles.openfreemap.org') {
    const degisken = url.pathname.startsWith('/styles/') || !/\.[a-z0-9]+$/i.test(url.pathname);
    e.respondWith(caches.open(HARITA).then(async c => {
      if (degisken) {
        try {
          const y = await fetch(istek);
          if (y.ok) c.put(istek.url, y.clone());
          return y;
        } catch (err) {
          return (await c.match(istek.url)) || new Response('', { status: 504 });
        }
      }
      const var_ = await c.match(istek.url);
      if (var_) return var_;
      try {
        const y = await fetch(istek);
        if (y.status === 200) c.put(istek.url, y.clone());
        return y;
      } catch (err) {
        return new Response('', { status: 504 });
      }
    }));
    return;
  }

  // Uygulama dosyaları ve veriler: önbellekten hemen ver, arka planda yenile
  if (url.origin === self.location.origin) {
    e.respondWith(caches.open(UYGULAMA).then(async c => {
      const var_ = await c.match(istek, { ignoreSearch: true });
      const ag = fetch(istek).then(y => { if (y.ok) c.put(istek, y.clone()); return y; }).catch(() => null);
      if (var_) { e.waitUntil(ag); return var_; }
      const y = await ag;
      return y || (istek.mode === 'navigate' ? c.match('index.html') : new Response('', { status: 504 }));
    }));
  }
});
