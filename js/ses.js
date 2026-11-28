/* Sesli anlatım: tarayıcının kendi konuşma motoru (Web Speech API).
   Uzun metinler cümle cümle okunur; iPhone Safari uzun metinleri yarıda kesebildiği için. */
(function () {
  'use strict';
  const synth = window.speechSynthesis;
  const destek = !!synth && typeof SpeechSynthesisUtterance !== 'undefined';

  const durum = {
    parcalar: [], sira: 0, dil: 'tr', hiz: 1, caliyor: false, duraklatildi: false,
    baslik: '', kimlik: 0, dinleyiciler: []
  };

  let sesler = [];
  function sesleriYukle() { if (destek) sesler = synth.getVoices() || []; }
  if (destek) {
    sesleriYukle();
    if ('onvoiceschanged' in synth) synth.onvoiceschanged = sesleriYukle;
  }

  function sesBul(dil) {
    const onek = dil === 'tr' ? 'tr' : 'en';
    const uygun = sesler.filter(v => (v.lang || '').toLowerCase().replace('_', '-').startsWith(onek));
    if (!uygun.length) return null;
    if (onek === 'en') {
      return uygun.find(v => /en-us/i.test(v.lang) && v.localService) ||
             uygun.find(v => /en-us/i.test(v.lang)) || uygun[0];
    }
    return uygun.find(v => v.localService) || uygun[0];
  }

  // Sesler bazı tarayıcılarda geç yüklenir; kısa bir süre bekleyip karar ver.
  function sesVarMi(dil) {
    return new Promise(res => {
      if (!destek) return res(false);
      sesleriYukle();
      if (sesBul(dil)) return res(true);
      setTimeout(() => { sesleriYukle(); res(!!sesBul(dil)); }, 1200);
    });
  }

  function parcala(metin) {
    const temiz = String(metin).replace(/\s+/g, ' ').trim();
    const cumleler = temiz.match(/[^.!?…]+[.!?…]*\s*/g) || [temiz];
    const sonuc = []; let tampon = '';
    for (const c of cumleler) {
      if ((tampon + c).length > 220 && tampon) { sonuc.push(tampon.trim()); tampon = ''; }
      tampon += c;
    }
    if (tampon.trim()) sonuc.push(tampon.trim());
    return sonuc;
  }

  function bildir() { durum.dinleyiciler.forEach(f => f(durumOzet())); }
  function durumOzet() {
    return { caliyor: durum.caliyor, duraklatildi: durum.duraklatildi, baslik: durum.baslik,
             sira: durum.sira, toplam: durum.parcalar.length };
  }

  function parcaOku() {
    const kimlik = durum.kimlik;
    if (durum.sira >= durum.parcalar.length) { durum.caliyor = false; bildir(); return; }
    const u = new SpeechSynthesisUtterance(durum.parcalar[durum.sira]);
    const v = sesBul(durum.dil);
    if (v) u.voice = v;
    u.lang = v ? v.lang : (durum.dil === 'tr' ? 'tr-TR' : 'en-US');
    u.rate = durum.hiz;
    u.onend = () => {
      if (kimlik !== durum.kimlik || !durum.caliyor) return;
      durum.sira++; parcaOku();
    };
    u.onerror = (e) => {
      if (kimlik !== durum.kimlik) return;
      if (e.error === 'interrupted' || e.error === 'canceled') return;
      durum.sira++; parcaOku();
    };
    synth.speak(u);
    bildir();
  }

  const Ses = {
    destek,
    sesVarMi,
    oku(metin, dil, baslik) {
      if (!destek) return;
      synth.cancel();
      durum.kimlik++;
      durum.parcalar = parcala(metin);
      durum.sira = 0; durum.dil = dil; durum.baslik = baslik || '';
      durum.caliyor = true; durum.duraklatildi = false;
      parcaOku();
    },
    duraklatDevam() {
      if (!destek || !durum.caliyor) return;
      if (durum.duraklatildi) {
        durum.duraklatildi = false;
        // iOS'ta resume bazen çalışmaz; o yüzden kalınan cümleden yeniden başlat.
        synth.cancel(); durum.kimlik++; parcaOku();
      } else {
        durum.duraklatildi = true;
        synth.cancel(); durum.kimlik++;
        bildir();
      }
    },
    durdur() {
      if (!destek) return;
      durum.kimlik++; synth.cancel();
      durum.caliyor = false; durum.duraklatildi = false; bildir();
    },
    hizAyarla(h) {
      durum.hiz = h;
      if (durum.caliyor && !durum.duraklatildi) { synth.cancel(); durum.kimlik++; parcaOku(); }
    },
    dinle(f) { durum.dinleyiciler.push(f); }
  };

  window.Ses = Ses;
})();
