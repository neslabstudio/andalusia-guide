/* Endülüs Rehberi — ana uygulama */
(function () {
  'use strict';

  const SURUM = '0.1.0';

  // ---------- Arayüz metinleri ----------
  const METIN = {
    tr: {
      uygulamaAdi: 'Endülüs Rehberi', cevrimdisi: 'Çevrimdışı', rota: 'Rota', hiz: 'Hız',
      konumum: '📍 Konumumu göster', dinle: '🔊 Dinle', dinleKisa: '🔊',
      donem: 'Dönem', yaptiran: 'Yaptıran', kimler: 'Kimler geldi, kimler yaşadı',
      iliskiler: 'İlişkiler', odalar: 'Odalar', eserler: 'Eserler', baglantilar: 'Bağlantılar',
      kaynaklar: 'Kaynaklar', yapilar: 'Yapılar', hazirlaniyor: 'Bu şehrin kartları hazırlanıyor.',
      cevrimdisiKaydet: '⬇︎ Bu şehrin haritasını çevrimdışı kaydet',
      kaydediliyor: 'Harita kaydediliyor…', kaydedildi: 'Harita kaydedildi ✓ ({n} parça)',
      kaydetHata: 'Kaydedilemedi. İnternet bağlantısını kontrol edin.',
      googleEarth: 'Google Earth 3D görünümü', haritadaGoster: 'Haritada göster',
      yapan: 'Yapan', yil: 'Yıl', sehir: 'Şehir',
      kartNotu: 'İlk sürüm. Bilgiler kartın altındaki kaynaklara dayanır; "kesin değil" ya da "tartışmalı" yazan bilgiler doğrulanmamıştır.',
      sesYok: 'Bu tarayıcı sesli okumayı desteklemiyor.',
      trSesYok: 'Bu cihazda Türkçe ses bulunamadı. iPhone\'da şuradan indirebilirsiniz: Ayarlar › Erişilebilirlik › Seslendirilen İçerik › Sesler › Türkçe. İndirdikten sonra uygulamayı kapatıp yeniden açın.',
      enSesYok: 'Bu cihazda İngilizce ses bulunamadı.',
      konumHata: 'Konum alınamadı.',
      tamam: 'Tamam',
      tur: { katedral: 'Katedral / kilise', saray: 'Saray', kale: 'Kale', kopru: 'Köprü', muze: 'Müze', antik: 'Antik / tarihî yapı', mahalle: 'Mahalle / ev', manzara: 'Seyir noktası' }
    },
    en: {
      uygulamaAdi: 'Andalusia Guide', cevrimdisi: 'Offline', rota: 'Route', hiz: 'Speed',
      konumum: '📍 Show my location', dinle: '🔊 Listen', dinleKisa: '🔊',
      donem: 'Period', yaptiran: 'Built by', kimler: 'Who came, who lived here',
      iliskiler: 'Relations', odalar: 'Rooms', eserler: 'Works', baglantilar: 'Links',
      kaynaklar: 'Sources', yapilar: 'Places', hazirlaniyor: 'Cards for this city are in preparation.',
      cevrimdisiKaydet: '⬇︎ Save this city\'s map for offline use',
      kaydediliyor: 'Saving map…', kaydedildi: 'Map saved ✓ ({n} tiles)',
      kaydetHata: 'Could not save. Check your internet connection.',
      googleEarth: 'Google Earth 3D view', haritadaGoster: 'Show on map',
      yapan: 'By', yil: 'Year', sehir: 'City',
      kartNotu: 'First version. Information is based on the sources listed below; items marked "not certain" or "disputed" are unverified.',
      sesYok: 'This browser does not support speech.',
      trSesYok: 'No Turkish voice found on this device. On iPhone: Settings › Accessibility › Spoken Content › Voices › Turkish.',
      enSesYok: 'No English voice found on this device.',
      konumHata: 'Could not get your location.',
      tamam: 'OK',
      tur: { katedral: 'Cathedral / church', saray: 'Palace', kale: 'Fortress', kopru: 'Bridge', muze: 'Museum', antik: 'Ancient / historic site', mahalle: 'Quarter / house', manzara: 'Viewpoint' }
    }
  };
  const SIMGE = { katedral: '⛪', saray: '🕌', kale: '🏰', kopru: '🌉', muze: '🖼️', antik: '🏛️', mahalle: '🏘️', manzara: '👁️' };

  // ---------- Durum ----------
  let dil = 'tr';
  try { dil = localStorage.getItem('dil') || 'tr'; } catch (e) {}
  const T = (k) => METIN[dil][k] ?? k;
  const tx = (o) => (o && typeof o === 'object') ? (o[dil] ?? o.tr ?? '') : (o ?? '');

  const veri = { sehirler: [], sehirDetay: {} };   // sehirDetay[id] = { sehir, yerler }
  let harita, yerKatmani, sehirKatmani, konumIsareti;
  let aktif = null; // { sehirId, yerId? }

  // ---------- Yardımcılar ----------
  const $ = (s) => document.querySelector(s);
  const kacis = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const guvenliUrl = (u) => /^https?:\/\//i.test(u) ? u : '#';

  function uyariGoster(metin) {
    $('#uyari-metin').textContent = metin;
    $('#uyari-kapat').textContent = T('tamam');
    $('#uyari').hidden = false;
  }
  $('#uyari-kapat').addEventListener('click', () => { $('#uyari').hidden = true; });

  // ---------- Veri yükleme ----------
  async function jsonAl(yol) {
    const r = await fetch(yol);
    if (!r.ok) throw new Error(yol + ' ' + r.status);
    return r.json();
  }

  async function veriYukle() {
    const s = await jsonAl('data/sehirler.json');
    veri.sehirler = s.sehirler;
    await Promise.all(veri.sehirler.filter(x => x.dosya).map(async x => {
      try { veri.sehirDetay[x.id] = await jsonAl(x.dosya); }
      catch (e) { console.warn('Yüklenemedi:', x.dosya, e); }
    }));
  }

  // ---------- Harita ----------
  const KARO_URL = 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png';

  function haritaKur() {
    harita = L.map('harita', { zoomControl: false, attributionControl: true })
      .setView([36.85, -4.8], 8);
    L.control.zoom({ position: 'topright' }).addTo(harita);
    L.tileLayer(KARO_URL, {
      subdomains: 'abcd', maxZoom: 19, crossOrigin: true,
      attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> © <a href="https://carto.com/attributions">CARTO</a>'
    }).addTo(harita);

    // Rota çizgisi (gezi sırasıyla; rota dışı duraklar kesikli bağlanır)
    const ana = veri.sehirler.filter(s => !s.rotaDisi).map(s => s.konum);
    L.polyline(ana, { color: '#a4472b', weight: 3, opacity: .7, dashArray: null }).addTo(harita);
    veri.sehirler.forEach((s, i) => {
      if (!s.rotaDisi) return;
      const onceki = veri.sehirler.slice(0, i).reverse().find(x => !x.rotaDisi);
      if (onceki) L.polyline([onceki.konum, s.konum], { color: '#a4472b', weight: 2, opacity: .6, dashArray: '6 6' }).addTo(harita);
    });

    sehirKatmani = L.layerGroup().addTo(harita);
    yerKatmani = L.layerGroup();
    isaretleriCiz();

    harita.on('zoomend', yakinlikGuncelle);
    yakinlikGuncelle();
  }

  function isaretleriCiz() {
    sehirKatmani.clearLayers(); yerKatmani.clearLayers();
    veri.sehirler.forEach(s => {
      const bos = !veri.sehirDetay[s.id];
      const ikon = L.divIcon({ className: '', html: `<div class="isaret-sehir${bos ? ' bos' : ''}">${kacis(tx(s.ad))}</div>`, iconSize: null });
      L.marker(s.konum, { icon: ikon, keyboard: true, title: tx(s.ad) })
        .on('click', () => git({ sehirId: s.id }))
        .addTo(sehirKatmani);
    });
    Object.values(veri.sehirDetay).forEach(d => {
      d.yerler.forEach(y => {
        const ikon = L.divIcon({ className: 'isaret', html: SIMGE[y.tur] || '📍', iconSize: [34, 34] });
        L.marker(y.konum, { icon: ikon, title: tx(y.ad) })
          .bindTooltip(kacis(tx(y.ad)), { direction: 'top', offset: [0, -16], className: 'yer-etiket' })
          .on('click', () => git({ sehirId: d.sehir.id, yerId: y.id }))
          .addTo(yerKatmani);
      });
    });
  }

  function yakinlikGuncelle() {
    const z = harita.getZoom();
    if (z >= 13) { if (!harita.hasLayer(yerKatmani)) harita.addLayer(yerKatmani); if (harita.hasLayer(sehirKatmani)) harita.removeLayer(sehirKatmani); }
    else { if (harita.hasLayer(yerKatmani)) harita.removeLayer(yerKatmani); if (!harita.hasLayer(sehirKatmani)) harita.addLayer(sehirKatmani); }
  }

  // ---------- Menü ----------
  function menuCiz() {
    const ol = $('#sehir-listesi'); ol.innerHTML = '';
    veri.sehirler.forEach(s => {
      const li = document.createElement('li');
      if (!veri.sehirDetay[s.id]) li.className = 'bos';
      const b = document.createElement('button');
      b.textContent = tx(s.ad);
      b.addEventListener('click', () => { $('#menu').hidden = true; git({ sehirId: s.id }); });
      li.appendChild(b); ol.appendChild(li);
    });
    $('#surum').textContent = 'v' + SURUM;
  }
  $('#btn-menu').addEventListener('click', () => { $('#menu').hidden = !$('#menu').hidden; });

  // ---------- Gezinme (adres çubuğundaki #) ----------
  function git(hedef) {
    const h = hedef.yerId ? `#${hedef.sehirId}/${hedef.yerId}` : `#${hedef.sehirId}`;
    if (location.hash !== h) location.hash = h; else adresiUygula();
  }
  function adresiUygula() {
    const [sehirId, yerId] = location.hash.replace(/^#/, '').split('/');
    if (!sehirId) { kartKapat(false); return; }
    const s = veri.sehirler.find(x => x.id === sehirId);
    if (!s) return;
    const d = veri.sehirDetay[sehirId];
    const y = d && yerId ? d.yerler.find(x => x.id === yerId) : null;
    aktif = { sehirId, yerId: y ? y.id : null };
    if (y) { harita.flyTo(y.konum, Math.max(harita.getZoom(), 16), { duration: .6 }); yerKartiCiz(s, d, y); }
    else { harita.flyTo(s.konum, d ? 14 : 12, { duration: .8 }); sehirKartiCiz(s, d); }
  }
  window.addEventListener('hashchange', adresiUygula);

  // ---------- Kart ----------
  function kartAc() { $('#kart').hidden = false; $('#kart').classList.remove('kucuk'); $('#kart-icerik').scrollTop = 0; }
  function kartKapat(adresiTemizle = true) {
    $('#kart').hidden = true; aktif = null;
    if (adresiTemizle && location.hash) history.replaceState(null, '', location.pathname + location.search);
  }
  $('#kart-kapat').addEventListener('click', () => kartKapat());
  $('#kart-tutamak').addEventListener('click', () => $('#kart').classList.toggle('kucuk'));

  function dinleBtn(metin, baslik, kucuk) {
    const id = 'd' + Math.random().toString(36).slice(2, 9);
    dinlenecek[id] = { metin, baslik };
    return `<button class="btn-dinle${kucuk ? ' kucuk-btn' : ''}" data-dinle="${id}">${kucuk ? T('dinleKisa') : T('dinle')}</button>`;
  }
  let dinlenecek = {};

  function sehirKartiCiz(s, d) {
    dinlenecek = {};
    let h = `<h2>${kacis(tx(s.ad))}</h2>`;
    if (!d) {
      h += `<p>${kacis(T('hazirlaniyor'))}</p>`;
    } else {
      const ozet = tx(d.sehir.ozet);
      h += `<p class="ozet">${kacis(ozet)}</p>`;
      h += dinleBtn(`${tx(d.sehir.ad)}. ${ozet}`, tx(d.sehir.ad));
      h += `<h3>${kacis(T('yapilar'))}</h3><div class="yer-listesi">`;
      d.yerler.forEach(y => {
        h += `<button data-yer="${kacis(y.id)}"><span class="ikon">${SIMGE[y.tur] || '📍'}</span><span>${kacis(tx(y.ad))}<br><span class="kucuk">${kacis(T('tur')[y.tur] || '')}</span></span></button>`;
      });
      h += `</div>`;
    }
    h += `<h3>${kacis(T('cevrimdisi'))}</h3><button class="btn-ikincil" id="btn-kaydet">${kacis(T('cevrimdisiKaydet'))}</button><div class="ilerleme" id="kaydet-durum"></div>`;
    $('#kart-icerik').innerHTML = h;
    $('#kart-icerik').querySelectorAll('[data-yer]').forEach(b =>
      b.addEventListener('click', () => git({ sehirId: s.id, yerId: b.dataset.yer })));
    $('#btn-kaydet').addEventListener('click', () => sehirHaritasiniKaydet(s, d));
    dinleBaglantilari();
    kartAc();
  }

  function yerKartiCiz(s, d, y) {
    dinlenecek = {};
    const ad = tx(y.ad);
    let h = `<h2>${kacis(ad)}</h2>`;
    if (y.adYerel) h += `<p class="yerel">${kacis(y.adYerel)}</p>`;
    h += `<div class="etiketler"><span class="etiket">${SIMGE[y.tur] || ''} ${kacis(T('tur')[y.tur] || y.tur)}</span><span class="etiket">${kacis(tx(s.ad))}</span></div>`;
    if (tx(y.donem) && tx(y.donem) !== '—') h += `<p class="bilgi-satiri"><b>${kacis(T('donem'))}:</b> ${kacis(tx(y.donem))}</p>`;
    if (tx(y.yaptiran) && tx(y.yaptiran) !== '—') h += `<p class="bilgi-satiri"><b>${kacis(T('yaptiran'))}:</b> ${kacis(tx(y.yaptiran))}</p>`;

    const tumMetin = [ad, tx(y.ozet), tx(y.anlatim)].filter(Boolean).join('. ').replace(/\.\./g, '.');
    h += `<p class="ozet">${kacis(tx(y.ozet))}</p>`;
    h += dinleBtn(tumMetin, ad);
    if (tx(y.anlatim)) h += `<p>${kacis(tx(y.anlatim))}</p>`;

    if (y.kisiler?.length) {
      h += `<h3>${kacis(T('kimler'))}</h3><ul class="liste">`;
      y.kisiler.forEach(k => { h += `<li>${kacis(k.ad)}<span class="rol">${kacis(tx(k.rol))}</span></li>`; });
      h += `</ul>`;
    }
    if (y.iliskiler?.length) {
      h += `<h3>${kacis(T('iliskiler'))}</h3><ul class="liste">`;
      y.iliskiler.forEach(i => { h += `<li>${kacis(tx(i))}</li>`; });
      h += `</ul>`;
    }
    if (y.odalar?.length) {
      h += `<h3>${kacis(T('odalar'))}</h3>`;
      y.odalar.forEach(o => {
        h += `<div class="oda" id="oda-${kacis(o.id)}"><h4>${kacis(tx(o.ad))}</h4><p>${kacis(tx(o.aciklama))}</p>${dinleBtn(tx(o.ad) + '. ' + tx(o.aciklama), tx(o.ad), true)}</div>`;
      });
    }
    if (y.eserler?.length) {
      h += `<h3>${kacis(T('eserler'))}</h3>`;
      y.eserler.forEach(e => {
        const meta = [tx(e.tur), e.yapan ? `${T('yapan')}: ${e.yapan}` : '', e.yil ? `${T('yil')}: ${e.yil}` : ''].filter(Boolean).join(' · ');
        h += `<div class="eser"><h4>${kacis(tx(e.ad))}</h4><div class="meta">${kacis(meta)}</div><p>${kacis(tx(e.aciklama))}</p>${dinleBtn(tx(e.ad) + '. ' + tx(e.aciklama), tx(e.ad), true)}</div>`;
      });
    }

    const baglantilar = [...(y.baglantilar || [])];
    baglantilar.push({ ad: T('googleEarth'), url: `https://earth.google.com/web/@${y.konum[0]},${y.konum[1]},600a,800d,35y,0h,60t,0r` });
    h += `<h3>${kacis(T('baglantilar'))}</h3><ul class="liste">`;
    baglantilar.forEach(b => { h += `<li><a href="${kacis(guvenliUrl(b.url))}" target="_blank" rel="noopener">${kacis(b.ad)}</a></li>`; });
    h += `</ul>`;

    if (y.kaynaklar?.length) {
      h += `<h3>${kacis(T('kaynaklar'))}</h3><ol class="kaynaklar">`;
      y.kaynaklar.forEach(k => { h += `<li><a href="${kacis(guvenliUrl(k.url))}" target="_blank" rel="noopener">${kacis(k.ad)}</a></li>`; });
      h += `</ol>`;
    }
    h += `<p class="not">${kacis(T('kartNotu'))}</p>`;

    $('#kart-icerik').innerHTML = h;
    dinleBaglantilari();
    kartAc();
  }

  // ---------- Ses ----------
  function dinleBaglantilari() {
    $('#kart-icerik').querySelectorAll('[data-dinle]').forEach(b => {
      b.addEventListener('click', () => {
        const d = dinlenecek[b.dataset.dinle]; if (!d) return;
        if (!Ses.destek) { uyariGoster(T('sesYok')); return; }
        Ses.oku(d.metin, dil, d.baslik);   // önce oku (iPhone dokunuşla başlatılmasını ister)
        Ses.sesVarMi(dil).then(var_ => { if (!var_) uyariGoster(T(dil === 'tr' ? 'trSesYok' : 'enSesYok')); });
      });
    });
  }
  Ses.dinle(d => {
    $('#oynatici').hidden = !d.caliyor;
    $('#ses-oynat').textContent = d.duraklatildi ? '▶' : '⏸';
    $('#ses-baslik').textContent = d.baslik + (d.toplam > 1 ? `  (${Math.min(d.sira + 1, d.toplam)}/${d.toplam})` : '');
  });
  $('#ses-oynat').addEventListener('click', () => Ses.duraklatDevam());
  $('#ses-dur').addEventListener('click', () => Ses.durdur());
  $('#ses-hiz').addEventListener('change', e => {
    Ses.hizAyarla(parseFloat(e.target.value));
    try { localStorage.setItem('hiz', e.target.value); } catch (err) {}
  });
  try { const h = localStorage.getItem('hiz'); if (h) { $('#ses-hiz').value = h; Ses.hizAyarla(parseFloat(h)); } } catch (e) {}

  // ---------- Dil ----------
  function dilUygula() {
    document.documentElement.lang = dil;
    $('#btn-dil').textContent = dil === 'tr' ? 'EN' : 'TR';
    document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = T(el.dataset.i18n); });
    document.title = T('uygulamaAdi');
  }
  $('#btn-dil').addEventListener('click', () => {
    dil = dil === 'tr' ? 'en' : 'tr';
    try { localStorage.setItem('dil', dil); } catch (e) {}
    Ses.durdur();
    dilUygula(); isaretleriCiz(); menuCiz();
    if (!$('#kart').hidden) adresiUygula();
  });

  // ---------- Çevrimdışı harita kaydı ----------
  function karoNo(lat, lng, z) {
    const n = 2 ** z;
    const x = Math.floor((lng + 180) / 360 * n);
    const r = lat * Math.PI / 180;
    const y = Math.floor((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2 * n);
    return [x, y];
  }
  async function sehirHaritasiniKaydet(s, d) {
    const durumEl = $('#kaydet-durum');
    durumEl.textContent = T('kaydediliyor');
    // Şehir merkezi ve yapıları kapsayan kutu, biraz genişletilmiş
    const noktalar = [s.konum, ...(d ? d.yerler.map(y => y.konum) : [])];
    let gK = Math.min(...noktalar.map(p => p[0])) - 0.012, kK = Math.max(...noktalar.map(p => p[0])) + 0.012;
    let bK = Math.min(...noktalar.map(p => p[1])) - 0.015, dK = Math.max(...noktalar.map(p => p[1])) + 0.015;
    const r = (window.devicePixelRatio || 1) > 1 ? '@2x' : '';
    const urller = [];
    for (let z = 10; z <= 17; z++) {
      // düşük yakınlıkta daha geniş alan
      const pay = z <= 12 ? 0.15 : 0;
      const [x1, y1] = karoNo(kK + pay, bK - pay, z);
      const [x2, y2] = karoNo(gK - pay, dK + pay, z);
      for (let x = x1; x <= x2; x++) for (let y = y1; y <= y2; y++) {
        urller.push(`https://a.basemaps.cartocdn.com/light_all/${z}/${x}/${y}${r}.png`);
      }
    }
    if (urller.length > 1500) urller.length = 1500; // güvenlik sınırı
    let tamam = 0, hata = 0;
    const cache = await caches.open('karolar-v1');
    const kuyruk = urller.slice();
    async function isci() {
      while (kuyruk.length) {
        const u = kuyruk.shift();
        try {
          if (!(await cache.match(u))) {
            const yanit = await fetch(u, { mode: 'cors' });
            if (yanit.ok) await cache.put(u, yanit); else hata++;
          }
          tamam++;
        } catch (e) { hata++; }
        if ((tamam + hata) % 20 === 0) durumEl.textContent = `${T('kaydediliyor')} ${tamam + hata}/${urller.length}`;
      }
    }
    await Promise.all([isci(), isci(), isci(), isci()]);
    durumEl.textContent = hata > urller.length / 2 ? T('kaydetHata') : T('kaydedildi').replace('{n}', tamam);
  }

  // ---------- Konum ----------
  $('#btn-konum').addEventListener('click', () => {
    $('#menu').hidden = true;
    if (!navigator.geolocation) { uyariGoster(T('konumHata')); return; }
    navigator.geolocation.getCurrentPosition(p => {
      const ll = [p.coords.latitude, p.coords.longitude];
      if (konumIsareti) konumIsareti.setLatLng(ll);
      else konumIsareti = L.circleMarker(ll, { radius: 8, color: '#fff', weight: 3, fillColor: '#2f6bd8', fillOpacity: 1 }).addTo(harita);
      harita.flyTo(ll, 16);
    }, () => uyariGoster(T('konumHata')), { enableHighAccuracy: true, timeout: 15000 });
  });

  // ---------- Çevrimiçi / çevrimdışı ----------
  function agDurumu() { $('#durum').hidden = navigator.onLine; }
  window.addEventListener('online', agDurumu); window.addEventListener('offline', agDurumu);

  // ---------- Başlat ----------
  async function baslat() {
    dilUygula(); agDurumu();
    try { await veriYukle(); }
    catch (e) { uyariGoster('Veri yüklenemedi / Could not load data: ' + e.message); return; }
    haritaKur(); menuCiz();
    if (location.hash) adresiUygula();
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('sw.js').catch(e => console.warn('SW:', e));
    }
  }
  baslat();
})();
