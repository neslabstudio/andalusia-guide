/* Zaman çubuğu: seçilen yıldaki yaklaşık sınırlar ve olaylar */
(function () {
  'use strict';

  const METIN = {
    tr: {
      baslik: 'Zaman çubuğu', yaklasik: 'yaklaşık sınır', sinirYok: 'Bu yıl için sınır haritası yok',
      harita: 'Sınır haritası', kaynak: 'Kaynak', olaylar: 'Bu yılın olayları', yakindaOlay: 'Yakındaki olay',
      ayrinti: 'Ayrıntı', kapat: 'Kapat', taraflar: 'Taraflar', yillar: 'Dönem', mo: 'MÖ',
      yaklasikKonum: 'Konum yaklaşıktır.',
      tur: { kurulus: 'Kuruluş', gecis: 'Boğaz geçişi', savas: 'Savaş', kusatma: 'Kuşatma', fetih: 'Fetih', antlasma: 'Antlaşma', evlilik: 'Evlilik', sefer: 'Deniz seferi', isyan: 'İsyan', surgun: 'Sürgün', katliam: 'Katliam', salgin: 'Salgın' }
    },
    en: {
      baslik: 'Timeline', yaklasik: 'approximate border', sinirYok: 'No border map for this year',
      harita: 'Border map', kaynak: 'Source', olaylar: 'Events this year', yakindaOlay: 'Nearby event',
      ayrinti: 'Details', kapat: 'Close', taraflar: 'Parties', yillar: 'Period', mo: 'BC',
      yaklasikKonum: 'Location is approximate.',
      tur: { kurulus: 'Founding', gecis: 'Crossing of the Strait', savas: 'Battle', kusatma: 'Siege', fetih: 'Conquest', antlasma: 'Treaty', evlilik: 'Marriage', sefer: 'Voyage', isyan: 'Revolt', surgun: 'Expulsion', katliam: 'Massacre', salgin: 'Epidemic' }
    }
  };
  const SIMGE = { kurulus: '🏁', gecis: '⛵', savas: '⚔️', kusatma: '🏰', fetih: '🚩', antlasma: '📜', evlilik: '💍', sefer: '🧭', isyan: '🔥', surgun: '🚶', katliam: '🕯️', salgin: '☣️' };

  // Kaydırıcı konumu (0–1000) ile yıl arasındaki dönüşüm: ağırlık 700–1650 arasında
  const PARCALAR = [[0, 80, -1100, 700], [80, 960, 700, 1650], [960, 1000, 1650, 1812]];
  const konumdanYil = p => { for (const [a, b, y1, y2] of PARCALAR) if (p <= b) return Math.round(y1 + (p - a) / (b - a) * (y2 - y1)); return 1812; };
  const yildanKonum = y => { for (const [a, b, y1, y2] of PARCALAR) if (y <= y2) return Math.round(a + (Math.max(y, y1) - y1) / (y2 - y1) * (b - a)); return 1000; };

  let R = null;                 // app.js'nin verdiği arayüz (window.Rehber)
  let donemler = null, donemById = {}, olaylar = [], sinirYillari = [], sinirKaynagi = null;
  const sinirOnbellek = {};
  let acik = false, yil = 1238, gosterilenSinirYili = null, vurgulu = [];
  let sinirKatmani = null, olayKatmani = null;

  const M = (k) => METIN[R.dil][k];
  const yilYaz = y => y < 0 ? `${M('mo')} ${-y}` : String(y);
  const $ = s => document.querySelector(s);

  async function veriYukle() {
    if (donemler) return;
    const [d, o] = await Promise.all([fetch('data/donemler.json').then(r => r.json()), fetch('data/olaylar.json').then(r => r.json())]);
    donemler = d.donemler; sinirYillari = d.sinirYillari; sinirKaynagi = d.sinirKaynagi;
    donemler.forEach(x => { donemById[x.id] = x; });
    olaylar = o.olaylar.slice().sort((a, b) => a.yil - b.yil);
  }

  async function sinirAl(y) {
    if (!sinirOnbellek[y]) sinirOnbellek[y] = fetch(`data/sinirlar/${y}.geojson`).then(r => r.json());
    return sinirOnbellek[y];
  }

  function panelKur() {
    if ($('#zaman-panel')) return;
    const p = document.createElement('section');
    p.id = 'zaman-panel'; p.className = 'zaman-panel'; p.hidden = true;
    p.innerHTML = `
      <div class="zaman-ust">
        <button class="zaman-ok" id="z-onceki" aria-label="◀">◀</button>
        <div class="zaman-yil" id="z-yil"></div>
        <button class="zaman-ok" id="z-sonraki" aria-label="▶">▶</button>
        <button class="zaman-kapat" id="z-kapat" aria-label="✕">✕</button>
      </div>
      <input type="range" min="0" max="1000" step="1" id="z-kaydirici" class="zaman-kaydirici">
      <div class="zaman-olcek"><span>${'MÖ 1100'}</span><span>711</span><span>1031</span><span>1238</span><span>1492</span><span>1812</span></div>
      <div class="zaman-bilgi" id="z-bilgi"></div>
      <div class="zaman-olay" id="z-olay"></div>
      <div class="zaman-lejant" id="z-lejant"></div>`;
    document.body.appendChild(p);
    // Ölçek etiketlerini gerçek konumlarına yerleştir
    const olcek = p.querySelector('.zaman-olcek');
    olcek.innerHTML = [-1100, 711, 1031, 1238, 1492, 1812].map(y =>
      `<span style="left:${yildanKonum(y) / 10}%">${y < 0 ? 'MÖ ' + (-y) : y}</span>`).join('');
    $('#z-kaydirici').addEventListener('input', e => yilAyarla(konumdanYil(+e.target.value), false));
    $('#z-onceki').addEventListener('click', () => olayaAtla(-1));
    $('#z-sonraki').addEventListener('click', () => olayaAtla(1));
    $('#z-kapat').addEventListener('click', kapat);
  }

  function olayaAtla(yon) {
    const aday = yon > 0 ? olaylar.find(o => o.yil > yil) : [...olaylar].reverse().find(o => o.yil < yil);
    if (aday) yilAyarla(aday.yil, true);
  }

  async function yilAyarla(y, kaydiriciyiGuncelle) {
    yil = y;
    if (kaydiriciyiGuncelle) $('#z-kaydirici').value = yildanKonum(y);
    $('#z-yil').textContent = yilYaz(y);
    const sy = [...sinirYillari].reverse().find(s => s <= y) ?? null;
    $('#z-bilgi').innerHTML = sy === null
      ? `<span class="kucuk">${R.kacis(M('sinirYok'))}</span>`
      : `<span class="z-etiket">${R.kacis(M('yaklasik'))}</span> <span class="kucuk">${R.kacis(M('harita'))}: ${sy} · ${R.kacis(M('kaynak'))}: <a href="${sinirKaynagi.url}" target="_blank" rel="noopener">historical-basemaps</a></span>`;
    olaylariCiz();
    if (sy !== gosterilenSinirYili) {
      gosterilenSinirYili = sy;
      if (sinirKatmani) { R.harita.removeLayer(sinirKatmani); sinirKatmani = null; }
      if (sy !== null) {
        const g = await sinirAl(sy);
        if (gosterilenSinirYili !== sy || !acik) return; // bu arada yıl değişti
        sinirKatmani = L.geoJSON(g, {
          pane: 'sinirlar',
          filter: f => f.properties.kaynakAdi,
          style: f => {
            const d = donemById[f.properties.donem] || donemById.diger;
            return { color: d.renk, weight: 1.2, opacity: .8, fillColor: d.renk, fillOpacity: .32 };
          },
          onEachFeature: (f, katman) => katman.on('click', () => donemKarti(f.properties.donem, f.properties.kaynakAdi))
        }).addTo(R.harita);
        lejantCiz(g);
      } else lejantCiz(null);
    }
  }

  function lejantCiz(g) {
    const el = $('#z-lejant');
    if (!g) { el.innerHTML = ''; return; }
    const idler = [...new Set(g.features.filter(f => f.properties.kaynakAdi).map(f => f.properties.donem))]
      .filter(id => id !== 'diger');
    el.innerHTML = idler.map(id => {
      const d = donemById[id];
      return `<button class="z-donem" data-donem="${id}"><i style="background:${d.renk}"></i>${R.kacis(R.tx(d.ad))}</button>`;
    }).join('');
    el.querySelectorAll('[data-donem]').forEach(b => b.addEventListener('click', () => donemKarti(b.dataset.donem)));
  }

  function olaylariCiz() {
    if (olayKatmani) olayKatmani.clearLayers(); else olayKatmani = L.layerGroup().addTo(R.harita);
    // Seçilen yıla yakın olaylar (±25 yıl) ve yapı kartından gelen vurgulu olaylar
    const yakin = olaylar.filter(o => Math.abs(o.yil - yil) <= 25 || vurgulu.includes(o.id));
    yakin.forEach(o => {
      const tam = o.yil === yil || vurgulu.includes(o.id);
      const ikon = L.divIcon({ className: 'z-isaret' + (tam ? ' tam' : ''), html: SIMGE[o.tur] || '•', iconSize: tam ? [36, 36] : [28, 28] });
      L.marker(o.konum, { icon: ikon, pane: 'olaylar', title: R.tx(o.ad) })
        .bindTooltip(`${o.yil < 0 ? M('mo') + ' ' + (-o.yil) : o.yil} · ${R.kacis(R.tx(o.ad))}`, { direction: 'top', offset: [0, -14] })
        .on('click', () => olayKarti(o))
        .addTo(olayKatmani);
    });
    // Panelde: bu yıla en yakın olay
    const enYakin = olaylar.reduce((b, o) => (!b || Math.abs(o.yil - yil) < Math.abs(b.yil - yil)) ? o : b, null);
    const el = $('#z-olay');
    if (enYakin && Math.abs(enYakin.yil - yil) <= 25) {
      el.innerHTML = `<button class="z-olay-btn">${SIMGE[enYakin.tur] || ''} <b>${yilYaz(enYakin.yil)}</b> — ${R.kacis(R.tx(enYakin.ad))} <span class="kucuk">›</span></button>`;
      el.querySelector('button').addEventListener('click', () => olayKarti(enYakin));
    } else el.innerHTML = '';
  }

  function taraflarHtml(ids) {
    return (ids || []).map(id => {
      const d = donemById[id]; if (!d) return '';
      return `<button class="z-donem" data-donem="${id}"><i style="background:${d.renk}"></i>${R.kacis(R.tx(d.ad))}</button>`;
    }).join('');
  }

  function olayKarti(o) {
    R.yeniKart();
    const ad = R.tx(o.ad);
    const yilMetni = o.yilMetin ? R.tx(o.yilMetin) : yilYaz(o.yil);
    let h = `<h2>${R.kacis(ad)}</h2>`;
    h += `<div class="etiketler"><span class="etiket">${SIMGE[o.tur] || ''} ${R.kacis(M('tur')[o.tur] || o.tur)}</span><span class="etiket">${R.kacis(yilMetni)}</span></div>`;
    h += `<p class="ozet">${R.kacis(R.tx(o.aciklama))}</p>`;
    h += R.dinleBtn(`${ad}. ${yilMetni}. ${R.tx(o.aciklama)}`, ad);
    if (o.taraflar?.length) h += `<h3>${R.kacis(M('taraflar'))}</h3><div class="z-lejant-kart">${taraflarHtml(o.taraflar)}</div>`;
    if (o.konumYaklasik) h += `<p class="kucuk">${R.kacis(M('yaklasikKonum'))}</p>`;
    if (o.kaynak) h += `<h3>${R.kacis(M('kaynak'))}</h3><ol class="kaynaklar"><li><a href="${R.guvenliUrl(o.kaynak)}" target="_blank" rel="noopener">${R.kacis(decodeURIComponent(o.kaynak.replace(/^https?:\/\//, '')))}</a></li></ol>`;
    R.ozelKart(h);
    document.querySelectorAll('#kart-icerik [data-donem]').forEach(b => b.addEventListener('click', () => donemKarti(b.dataset.donem)));
    R.ortala(o.konum, Math.max(R.harita.getZoom(), 6));
  }

  function donemKarti(id, kaynakAdi) {
    const d = donemById[id] || donemById.diger;
    R.yeniKart();
    const ad = R.tx(d.ad);
    let h = `<h2><i class="renk-nokta" style="background:${d.renk}"></i>${R.kacis(ad)}</h2>`;
    if (d.yillar) h += `<p class="bilgi-satiri"><b>${R.kacis(M('yillar'))}:</b> ${R.kacis(d.yillar)}</p>`;
    if (id === 'diger' && kaynakAdi) h += `<p class="bilgi-satiri">${R.kacis(kaynakAdi)}</p>`;
    h += `<p class="ozet">${R.kacis(R.tx(d.ozet))}</p>`;
    h += R.dinleBtn(`${ad}. ${R.tx(d.ozet)}`, ad);
    h += `<p class="not">${R.kacis(R.tx(sinirKaynagi.not))}</p>`;
    if (d.kaynak) h += `<h3>${R.kacis(M('kaynak'))}</h3><ol class="kaynaklar"><li><a href="${R.guvenliUrl(d.kaynak)}" target="_blank" rel="noopener">${R.kacis(decodeURIComponent(d.kaynak.replace(/^https?:\/\//, '')))}</a></li></ol>`;
    R.ozelKart(h);
  }

  async function ac(secenek = {}) {
    R = window.Rehber;
    await veriYukle();
    panelKur();
    if (!R.harita.getPane('sinirlar')) { R.harita.createPane('sinirlar').style.zIndex = 350; R.harita.createPane('olaylar').style.zIndex = 620; }
    vurgulu = secenek.olaylar || [];
    acik = true;
    document.body.classList.add('zaman-acik');
    R.isaretleriGizle(true);
    $('#zaman-panel').hidden = false;
    R.kartKapat();
    R.harita.flyToBounds([[34.6, -9.8], [43.9, 3.4]], { duration: .8, paddingBottomRight: [0, 200] });
    gosterilenSinirYili = undefined;
    await yilAyarla(secenek.yil ?? yil, true);
  }

  function kapat() {
    acik = false; vurgulu = [];
    document.body.classList.remove('zaman-acik');
    R.isaretleriGizle(false);
    $('#zaman-panel').hidden = true;
    if (sinirKatmani) { R.harita.removeLayer(sinirKatmani); sinirKatmani = null; }
    if (olayKatmani) { R.harita.removeLayer(olayKatmani); olayKatmani = null; }
    gosterilenSinirYili = null;
  }

  function dilDegisti() {
    if (!acik) return;
    gosterilenSinirYili = undefined;
    yilAyarla(yil, false);
  }

  window.Zaman = { ac, kapat, dilDegisti, get acik() { return acik; } };
})();
