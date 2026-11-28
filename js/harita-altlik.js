/* Altlık harita: OpenFreeMap "Positron" vektör haritası (anahtar gerektirmez).
   Harita verileri tarayıcının önbelleğine (Cache API) yazılır; böylece daha önce bakılan
   ya da "çevrimdışı kaydet" ile indirilen bölgeler internet olmadan da görünür. */
(function () {
  'use strict';

  const STIL_URL = 'https://tiles.openfreemap.org/styles/positron';
  const ONBELLEK = 'harita-v1';
  const ATIF = '<a href="https://openfreemap.org" target="_blank" rel="noopener">OpenFreeMap</a> ' +
    '© <a href="https://www.openmaptiles.org/" target="_blank" rel="noopener">OpenMapTiles</a> ' +
    '© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>';

  const ofm = (u) => typeof u === 'string' ? u.replace(/^https:\/\//, 'ofm://') : u;
  const https = (u) => u.replace(/^ofm:\/\//, 'https://');

  // Önce önbellek (harita parçaları, yazı tipleri değişmez)
  async function onbellekOnce(url) {
    const c = await caches.open(ONBELLEK);
    const var_ = await c.match(url);
    if (var_) return var_;
    const y = await fetch(url);
    if (y.ok && y.status === 200) await c.put(url, y.clone());
    return y;
  }
  // Önce internet (stil ve tilejson zamanla değişir), yoksa önbellek
  async function agOnce(url) {
    const c = await caches.open(ONBELLEK);
    try {
      const y = await fetch(url, { cache: 'no-cache' });
      if (y.ok) { await c.put(url, y.clone()); return y; }
      throw new Error(String(y.status));
    } catch (e) {
      const var_ = await c.match(url);
      if (var_) return var_;
      throw e;
    }
  }

  // MapLibre'nin harita verisi isteklerini buradan geçir (Web Worker istekleri dahil)
  maplibregl.addProtocol('ofm', async (params) => {
    const url = https(params.url);
    if (params.type === 'json') {
      const j = await (await agOnce(url)).json();
      if (Array.isArray(j.tiles)) j.tiles = j.tiles.map(ofm);
      return { data: j };
    }
    const y = await onbellekOnce(url);
    if (y.status === 204 || y.status === 404) return { data: new ArrayBuffer(0) };
    if (!y.ok) throw new Error('Harita parçası alınamadı: ' + y.status);
    return { data: await y.arrayBuffer() };
  });

  let hamStil = null;
  async function stilAl() {
    if (!hamStil) hamStil = await (await agOnce(STIL_URL)).json();
    return hamStil;
  }

  function stiliCevir(s) {
    const k = JSON.parse(JSON.stringify(s));
    Object.values(k.sources || {}).forEach(src => {
      if (src.url) src.url = ofm(src.url);
      if (Array.isArray(src.tiles)) src.tiles = src.tiles.map(ofm);
    });
    if (k.glyphs) k.glyphs = ofm(k.glyphs);
    return k; // sprite https olarak kalır; service worker önbelleğe alır
  }

  async function katman() {
    const stil = stiliCevir(await stilAl());
    return L.maplibreGL({ style: stil, attribution: ATIF });
  }

  // ---- Bölge indirme ----
  function karoNo(lat, lng, z) {
    const n = 2 ** z;
    const x = Math.floor((lng + 180) / 360 * n);
    const r = lat * Math.PI / 180;
    const y = Math.floor((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2 * n);
    return [Math.max(0, Math.min(n - 1, x)), Math.max(0, Math.min(n - 1, y))];
  }
  function karolar(sablon, kutu, zMin, zMax, payF) {
    const [g, b, k, d] = kutu; // güney, batı, kuzey, doğu
    const sonuc = [];
    for (let z = zMin; z <= zMax; z++) {
      const p = payF(z);
      const [x1, y1] = karoNo(k + p, b - p, z);
      const [x2, y2] = karoNo(g - p, d + p, z);
      for (let x = x1; x <= x2; x++) for (let y = y1; y <= y2; y++) {
        sonuc.push(sablon.replace('{z}', z).replace('{x}', x).replace('{y}', y));
      }
    }
    return sonuc;
  }

  // kutu: [güney, batı, kuzey, doğu]; rotaKutusu: tüm gezi bölgesi (düşük yakınlık için)
  async function bolgeKaydet(kutu, rotaKutusu, ilerle) {
    const stil = await stilAl();
    const urller = new Set();

    for (const src of Object.values(stil.sources || {})) {
      let sablon = null, maxz = src.maxzoom;
      if (src.url) {
        const tj = await (await agOnce(src.url)).json();
        sablon = tj.tiles && tj.tiles[0]; maxz = tj.maxzoom ?? maxz;
      } else if (src.tiles) sablon = src.tiles[0];
      if (!sablon) continue;
      maxz = Math.min(maxz ?? 14, 14);
      // tüm rota bölgesi: genel görünüm
      karolar(sablon, rotaKutusu, 5, Math.min(maxz, 10), () => 0.3).forEach(u => urller.add(u));
      // şehir: ayrıntılı
      karolar(sablon, kutu, 11, maxz, z => z <= 12 ? 0.05 : 0.02).forEach(u => urller.add(u));
    }
    // Yazı tipleri (Türkçe ve İspanyolca harfler 0–511 aralığında)
    if (stil.glyphs) {
      const fontlar = new Set();
      (stil.layers || []).forEach(l => {
        const f = l.layout && l.layout['text-font'];
        if (Array.isArray(f) && f.every(x => typeof x === 'string')) fontlar.add(f.join(','));
      });
      fontlar.forEach(f => ['0-255', '256-511', '8192-8447'].forEach(r =>
        urller.add(stil.glyphs.replace('{fontstack}', encodeURIComponent(f)).replace('{range}', r))));
    }
    // Simgeler
    if (typeof stil.sprite === 'string') {
      ['.json', '.png', '@2x.json', '@2x.png'].forEach(e => urller.add(stil.sprite + e));
    }

    const liste = [...urller].slice(0, 3000);
    let bitti = 0, hata = 0;
    const kuyruk = liste.slice();
    async function isci() {
      while (kuyruk.length) {
        const u = kuyruk.shift();
        try { const y = await onbellekOnce(u); if (!y.ok) hata++; } catch (e) { hata++; }
        bitti++;
        if (ilerle && bitti % 10 === 0) ilerle(bitti, liste.length);
      }
    }
    await Promise.all([isci(), isci(), isci(), isci()]);
    return { toplam: liste.length, hata };
  }

  window.Altlik = { katman, bolgeKaydet, ONBELLEK, ATIF };
})();
