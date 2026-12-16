/* Endülüs Rehberi — ana uygulama */
(function () {
  'use strict';

  const SURUM = '0.7.2';

  // ---------- Arayüz metinleri ----------
  const METIN = {
    tr: {
      uygulamaAdi: 'Endülüs Rehberi', cevrimdisi: 'Çevrimdışı', rota: 'Rota', hiz: 'Hız',
      konumum: '📍 Konumumu göster', dinle: '🔊 Dinle', dinleKisa: '🔊',
      donem: 'Dönem', yaptiran: 'Yaptıran', kimler: 'Kimler geldi, kimler yaşadı',
      iliskiler: 'İlişkiler', odalar: 'Bölümler ve odalar', eserler: 'Eserler', baglantilar: 'Bağlantılar',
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
      haritaYok: 'Altlık harita yüklenemedi. İnternet yoksa ve bu bölge daha önce kaydedilmediyse yalnızca işaretler görünür.',
      tamam: 'Tamam', zamandaGoster: '⏳ Zaman çubuğunda göster', model3d: '🧊 3D şematik modeli aç', konular: 'Tarih konuları', yapiyaGit: '📍 Yapıya git', zamanda: '⏳ Zamanda', tumunuDinle: '🎧 Bütün konuyu dinle', oda3d: '🧊 3D', yukleniyor3d: '3D model yükleniyor…',
      sesliGezi: 'sesli gezi', sesliGeziBtn: '🎧 Bütün bölümleri sırayla dinle', uslup: 'Üslup', kaynak: 'Kaynak',
      tur: { katedral: 'Katedral / kilise', saray: 'Saray', kale: 'Kale', kopru: 'Köprü', muze: 'Müze', antik: 'Antik / tarihî yapı', mahalle: 'Mahalle / ev', manzara: 'Seyir noktası' }
    },
    en: {
      uygulamaAdi: 'Andalusia Guide', cevrimdisi: 'Offline', rota: 'Route', hiz: 'Speed',
      konumum: '📍 Show my location', dinle: '🔊 Listen', dinleKisa: '🔊',
      donem: 'Period', yaptiran: 'Built by', kimler: 'Who came, who lived here',
      iliskiler: 'Relations', odalar: 'Parts and rooms', eserler: 'Works', baglantilar: 'Links',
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
      haritaYok: 'The base map could not load. Offline, only markers are shown unless this area was saved before.',
      tamam: 'OK', zamandaGoster: '⏳ Show on the timeline', model3d: '🧊 Open the schematic 3D model', konular: 'History topics', yapiyaGit: '📍 Go to the place', zamanda: '⏳ Timeline', tumunuDinle: '🎧 Listen to the whole topic', oda3d: '🧊 3D', yukleniyor3d: 'Loading 3D model…',
      sesliGezi: 'audio tour', sesliGeziBtn: '🎧 Listen to all parts in order', uslup: 'Style', kaynak: 'Source',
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
  function haritaKur() {
    harita = L.map('harita', { zoomControl: false, attributionControl: true, minZoom: 5, maxZoom: 19 })
      .setView([36.85, -4.8], 8);
    L.control.zoom({ position: 'topright' }).addTo(harita);
    Altlik.katman()
      .then(k => { k.addTo(harita); harita.attributionControl.addAttribution(Altlik.ATIF); })
      .catch(e => { console.warn('Altlık harita:', e); uyariGoster(T('haritaYok')); });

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

  let isaretlerGizli = false;
  function isaretleriGizle(gizle) {
    isaretlerGizli = gizle;
    if (gizle) { harita.removeLayer(sehirKatmani); harita.removeLayer(yerKatmani); } else yakinlikGuncelle();
  }
  function yakinlikGuncelle() {
    if (isaretlerGizli) return;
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
    const [sehirId, yerId, odaId] = location.hash.replace(/^#/, '').split('/');
    if (!sehirId) { kartKapat(false); return; }
    const s = veri.sehirler.find(x => x.id === sehirId);
    if (!s) return;
    const d = veri.sehirDetay[sehirId];
    if (d && yerId && yerId.startsWith('~')) {
      const t = (d.sehir.temalar || []).find(x => x.id === yerId.slice(1));
      if (t) {
        aktif = { sehirId, yerId: null };
        if (aktifKart !== sehirId + '/' + yerId) { temaKartiCiz(s, d, t); ortala(s.konum, 13); }
        aktifKart = sehirId + '/' + yerId;
        if (odaId) odayaKaydir(odaId);
        return;
      }
    }
    const y = d && yerId ? d.yerler.find(x => x.id === yerId) : null;
    aktif = { sehirId, yerId: y ? y.id : null };
    // Kart açıkken hedefi, kartın üstünde kalan görünür alanın ortasına getir
    if (y) {
      const ayniKart = aktifKart === sehirId + '/' + y.id;
      if (!ayniKart) { yerKartiCiz(s, d, y); ortala(y.konum, Math.max(harita.getZoom(), 16)); }
      aktifKart = sehirId + '/' + y.id;
      if (odaId) odayaKaydir(odaId);
    }
    else { aktifKart = sehirId; sehirKartiCiz(s, d); ortala(s.konum, d ? 14 : 12); }
  }
  function ortala(ll, z = harita.getZoom()) {
    const kart = $("#kart");
    const genis = window.innerWidth >= 760;
    const ortu = (!kart.hidden && !genis) ? kart.getBoundingClientRect().height : 0;
    const p = harita.project(ll, z).add([genis && !kart.hidden ? 220 : 0, ortu / 2]);
    harita.flyTo(harita.unproject(p, z), z, { duration: .7 });
  }
  window.addEventListener('hashchange', adresiUygula);

  // ---------- Kart ----------
  function kartAc() { $('#kart').hidden = false; $('#kart').classList.remove('kucuk'); $('#kart-icerik').scrollTop = 0; }
  function kartKapat(adresiTemizle = true) {
    $('#kart').hidden = true; aktif = null; aktifKart = null;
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
      if (d.sehir.temalar?.length) {
        h += `<h3>${kacis(T('konular'))}</h3><div class="yer-listesi">`;
        d.sehir.temalar.forEach(t => {
          h += `<button data-tema="${kacis(t.id)}"><span class="ikon">${t.ikon || '📜'}</span><span>${kacis(tx(t.ad))}<br><span class="kucuk">${kacis(temaAraligi(t))}</span></span></button>`;
        });
        h += `</div>`;
      }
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
    $('#kart-icerik').querySelectorAll('[data-tema]').forEach(b =>
      b.addEventListener('click', () => git({ sehirId: s.id, yerId: '~' + b.dataset.tema })));
    $('#btn-kaydet').addEventListener('click', () => sehirHaritasiniKaydet(s, d));
    dinleBaglantilari();
    kartAc();
  }

  let aktifKart = null;
  function odayaKaydir(odaId) {
    const el = document.getElementById('oda-' + odaId);
    if (!el) return;
    $('#kart').classList.remove('kucuk');
    requestAnimationFrame(() => {
      const kap = $('#kart-icerik');
      const hedefY = () => kap.scrollTop + el.getBoundingClientRect().top - kap.getBoundingClientRect().top - 8;
      kap.scrollTop = hedefY();
      // kart açılırken yerleşim değişirse konumu düzelt
      setTimeout(() => { if (Math.abs(hedefY() - kap.scrollTop) > 4) kap.scrollTop = hedefY(); }, 450);
      el.classList.add('vurgulu'); setTimeout(() => el.classList.remove('vurgulu'), 1600);
    });
  }

  function eserHtml(e, ic) {
    const meta = [tx(e.tur), e.yapan ? `${T('yapan')}: ${e.yapan}` : '', e.yil ? `${T('yil')}: ${e.yil}` : '', e.uslup ? `${T('uslup')}: ${tx(e.uslup)}` : ''].filter(Boolean).join(' · ');
    let h = `<div class="eser${ic ? ' ic' : ''}"><h4>${ic ? '◆ ' : ''}${kacis(tx(e.ad))}</h4><div class="meta">${kacis(meta)}</div><p>${kacis(tx(e.aciklama))}</p>`;
    if (e.kaynak) h += `<p class="kucuk">${kacis(T('kaynak'))}: <a href="${kacis(guvenliUrl(e.kaynak.url))}" target="_blank" rel="noopener">${kacis(e.kaynak.ad)}</a></p>`;
    return h + dinleBtn(tx(e.ad) + '. ' + tx(e.aciklama), tx(e.ad), true) + `</div>`;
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
      h += `<h3>${kacis(T('odalar'))} (${y.odalar.length})</h3>`;
      if (y.ziyaretNotu) h += `<p class="kucuk">${kacis(tx(y.ziyaretNotu))}</p>`;
      // Bütün odaları (ve eserlerini) sırayla dinle: sesli gezi
      const tur = y.odalar.map(o => [tx(o.ad), tx(o.aciklama),
        ...(o.eserler || []).map(e => tx(e.ad) + '. ' + tx(e.aciklama))].join('. ')).join('. ');
      h += dinleBtn(tur, `${ad} — ${T('sesliGezi')}`).replace(T('dinle'), T('sesliGeziBtn'));
      const bolumAdi = Object.fromEntries((y.bolumler || []).map(b => [b.id, tx(b.ad)]));
      let sonBolum = null;
      h += `<div class="odalar-dizini">` + y.odalar.map(o =>
        `<a href="#${kacis(s.id)}/${kacis(y.id)}/${kacis(o.id)}">${kacis(tx(o.ad))}</a>`).join('') + `</div>`;
      y.odalar.forEach((o, i) => {
        if (o.bolum && o.bolum !== sonBolum && bolumAdi[o.bolum]) { h += `<h4 class="bolum">${kacis(bolumAdi[o.bolum])}</h4>`; sonBolum = o.bolum; }
        h += `<div class="oda" id="oda-${kacis(o.id)}"><h4><span class="sira">${i + 1}</span>${kacis(tx(o.ad))}</h4><p>${kacis(tx(o.aciklama))}</p>`;
        const odaMetni = [tx(o.ad), tx(o.aciklama), ...(o.eserler || []).map(e => tx(e.ad) + '. ' + tx(e.aciklama))].join('. ');
        h += dinleBtn(odaMetni, tx(o.ad), true);
        if (y.model3d) h += ` <button class="btn-dinle kucuk-btn btn-3d" data-oda="${kacis(o.id)}">${kacis(T('oda3d'))}</button>`;
        (o.eserler || []).forEach(e => { h += eserHtml(e, true); });
        h += `</div>`;
      });
    }
    if (y.eserler?.length) {
      h += `<h3>${kacis(T('eserler'))}</h3>`;
      y.eserler.forEach(e => { h += eserHtml(e, false); });
    }

    if (y.model3d) h += `<p><button class="btn-ikincil btn-3d" data-oda="">${kacis(T('model3d'))}</button></p>`;
    if (y.zaman) h += `<p><button class="btn-ikincil" id="btn-zamanda">${kacis(T('zamandaGoster'))}</button></p>`;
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
    const zb = $('#btn-zamanda');
    if (zb) zb.addEventListener('click', () => Zaman.ac({ yil: y.zaman.yil, olaylar: y.zaman.olaylar || [] }));
    document.querySelectorAll('#kart-icerik .btn-3d').forEach(b => b.addEventListener('click', () => ucBoyutAc(y.model3d, b.dataset.oda)));
    kartAc();
  }

  // ---------- Tarih konusu kartı (şehir temaları) ----------
  function temaAraligi(t) {
    const yillar = t.bolumler.flatMap(b => (String(b.yil).match(/\d{3,4}/g) || []).map(Number));
    return yillar.length ? `${Math.min(...yillar)}–${Math.max(...yillar)}` : '';
  }
  function temaKartiCiz(s, d, t) {
    dinlenecek = {};
    const ad = tx(t.ad);
    let h = `<h2>${t.ikon || ''} ${kacis(ad)}</h2>`;
    h += `<div class="etiketler"><span class="etiket">${kacis(tx(s.ad))}</span><span class="etiket">${kacis(temaAraligi(t))}</span></div>`;
    h += `<p class="ozet">${kacis(tx(t.ozet))}</p>`;
    const hepsi = [ad, tx(t.ozet), ...t.bolumler.map(b => `${b.yil}. ${tx(b.ad)}. ${tx(b.metin)}`)].join('. ');
    h += dinleBtn(hepsi, ad).replace(T('dinle'), T('tumunuDinle'));
    h += `<div class="odalar-dizini">` + t.bolumler.map(b => `<a href="#${kacis(s.id)}/~${kacis(t.id)}/${kacis(b.id)}">${kacis(b.yil)}</a>`).join('') + `</div>`;
    t.bolumler.forEach(b => {
      h += `<div class="oda" id="oda-${kacis(b.id)}"><h4><span class="sira yil">${kacis(b.yil)}</span>${kacis(tx(b.ad))}</h4><p>${kacis(tx(b.metin))}</p><p class="tema-dugmeler">`;
      h += dinleBtn(`${b.yil}. ${tx(b.ad)}. ${tx(b.metin)}`, tx(b.ad), true);
      if (b.yer && d.yerler.some(y => y.id === b.yer)) h += ` <a class="btn-dinle kucuk-btn" href="#${kacis(s.id)}/${kacis(b.yer)}${b.oda ? '/' + kacis(b.oda) : ''}">${kacis(T('yapiyaGit'))}</a>`;
      if (b.olay) h += ` <button class="btn-dinle kucuk-btn" data-zaman-olay="${kacis(b.olay)}">${kacis(T('zamanda'))}</button>`;
      h += `</p>`;
      if (b.kaynak) h += `<p class="kucuk">${kacis(T('kaynak'))}: <a href="${kacis(guvenliUrl(b.kaynak.url))}" target="_blank" rel="noopener">${kacis(b.kaynak.ad)}</a></p>`;
      h += `</div>`;
    });
    h += `<p class="not">${kacis(T('kartNotu'))}</p>`;
    $('#kart-icerik').innerHTML = h;
    dinleBaglantilari();
    $('#kart-icerik').querySelectorAll('[data-zaman-olay]').forEach(btn => btn.addEventListener('click', async () => {
      const id = btn.dataset.zamanOlay;
      let yil = parseInt(t.bolumler.find(b => b.olay === id).yil, 10);
      try { const o = (await (await fetch('data/olaylar.json')).json()).olaylar.find(x => x.id === id); if (o) yil = o.yil; } catch (e) {}
      Zaman.ac({ yil, olaylar: [id] });
    }));
    kartAc();
  }

  // ---------- 3D (gerektiğinde yüklenir) ----------
  async function ucBoyutAc(yol, odaId) {
    try {
      if (!window.UcBoyut) { uyariGoster(T('yukleniyor3d')); await import(new URL('js/uc-boyut.js', document.baseURI).href); $('#uyari').hidden = true; }
      if (Zaman.acik) Zaman.kapat();
      kartKapat();
      await window.UcBoyut.ac(yol);
      if (odaId) window.UcBoyut.odayaGit(odaId);
    } catch (e) { console.error(e); uyariGoster('3D: ' + e.message); }
  }

  // Zaman çubuğu gibi modüller için kart
  function ozelKart(html) {
    $('#kart-icerik').innerHTML = html;
    dinleBaglantilari(); kartAc(); aktifKart = null;
    if (location.hash) history.replaceState(null, '', location.pathname + location.search);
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
    if (!$('#kart').hidden && location.hash) { aktifKart = null; adresiUygula(); }
    else if (!$('#kart').hidden) kartKapat();
    if (window.Zaman) Zaman.dilDegisti();
    if (window.UcBoyut) UcBoyut.dilDegisti();
  });

  // ---------- Çevrimdışı harita kaydı ----------
  async function sehirHaritasiniKaydet(s, d) {
    const durumEl = $('#kaydet-durum');
    const btn = $('#btn-kaydet'); if (btn) btn.disabled = true;
    durumEl.textContent = T('kaydediliyor');
    // Şehir merkezi ve yapıları kapsayan kutu: [güney, batı, kuzey, doğu]
    const noktalar = [s.konum, ...(d ? d.yerler.map(y => y.konum) : [])];
    const kutu = [Math.min(...noktalar.map(p => p[0])), Math.min(...noktalar.map(p => p[1])),
                  Math.max(...noktalar.map(p => p[0])), Math.max(...noktalar.map(p => p[1]))];
    const tum = veri.sehirler.map(x => x.konum);
    const rotaKutusu = [Math.min(...tum.map(p => p[0])), Math.min(...tum.map(p => p[1])),
                        Math.max(...tum.map(p => p[0])), Math.max(...tum.map(p => p[1]))];
    try {
      const r = await Altlik.bolgeKaydet(kutu, rotaKutusu, (n, top) => {
        durumEl.textContent = `${T('kaydediliyor')} ${n}/${top}`;
      });
      durumEl.textContent = r.hata > r.toplam / 2 ? T('kaydetHata') : T('kaydedildi').replace('{n}', r.toplam - r.hata);
    } catch (e) {
      console.warn(e); durumEl.textContent = T('kaydetHata');
    }
    if (btn) btn.disabled = false;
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
    window.Rehber = {
      get harita() { return harita; }, get dil() { return dil; }, T, tx, kacis, guvenliUrl,
      dinleBtn, yeniKart() { dinlenecek = {}; }, ozelKart, kartKapat: () => kartKapat(), ortala, isaretleriGizle
    };
    $('#btn-zaman').addEventListener('click', () => { if (Zaman.acik) Zaman.kapat(); else Zaman.ac(); });
    if (location.hash) adresiUygula();
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('sw.js').catch(e => console.warn('SW:', e));
    }
  }
  baslat();
})();
