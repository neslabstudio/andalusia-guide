/* Endülüs Rehberi — şematik 3D görüntüleyici (three.js) */
import * as THREE from '../lib/three/three.module.min.js';

const R = () => window.Rehber;
const METIN = {
  tr: { kus: '🛩 Kuş bakışı', yuru: '🚶 Yürü', bilgi: 'ℹ︎ Model hakkında', kapat: 'Kapat', dinle: '🔊', kart: '📖 Kart',
        ipucu: 'Sürükle: bak · Yere dokun: oraya git · Etikete dokun: oda kartı · Sol alttaki daire: yürü',
        taramalar: 'Gerçek taramalar (Sketchfab, internet gerekir)', kaynaklar: 'Ölçü kaynakları', yazar: 'Yazar', lisans: 'Lisans',
        yok: '3D görüntü açılamadı: bu cihaz WebGL desteklemiyor.' },
  en: { kus: '🛩 Bird view', yuru: '🚶 Walk', bilgi: 'ℹ︎ About the model', kapat: 'Close', dinle: '🔊', kart: '📖 Card',
        ipucu: 'Drag: look · Tap the floor: go there · Tap a label: room card · Circle at bottom left: walk',
        taramalar: 'Real scans (Sketchfab, needs internet)', kaynaklar: 'Measurement sources', yazar: 'Author', lisans: 'Licence',
        yok: 'Could not open 3D: this device does not support WebGL.' }
};
const M = k => METIN[R().dil][k];
const tx = o => R().tx(o);

const RENK = { duvar: 0xdcc9a6, duvarIc: 0xe8dcc3, zemin: 0xeee8dc, avluZemin: 0xe4dccb, dis: 0xb9c2a0, su: 0x4f8fa8,
  cit: 0x46703a, tavan: 0x8a5a33, altin: 0xb8913a, kubbe: 0xd9c7a0, cati: 0xa4572f, sutun: 0xf4f1ea, cephe: 0xd8c08f, cam: 0x6d8fb0 };

let kok, sahne, kamera, cizici, model, odalar = [], noktalar = [], duvarlar = [], tavanlar, etiketler = [], zeminler = [];
let mod = 'kus', calisiyor = false, sonZaman = 0, hedef = null, joy = { x: 0, y: 0 }, siradaki = -1;
const goz = 1.6;
const yuru = { x: 0, z: 0, yon: 0, egim: 0 };
const kus = { x: 0, z: -3, yon: 0, egim: 55, uzak: 135 };

// ---------- Veri ----------
async function veriAl(yol) { const r = await fetch(yol); if (!r.ok) throw new Error(yol); return r.json(); }

// ---------- Geometri yardımcıları ----------
const malz = {};
function mat(renk, ek = {}) {
  const k = renk + JSON.stringify(ek);
  return malz[k] ||= new THREE.MeshLambertMaterial({ color: renk, ...ek });
}
function kutu(x0, y0, z0, x1, y1, z1, renk, grup = model) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), mat(renk));
  m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  grup.add(m); return m;
}
let ciniMat = null;
function cini() {
  if (ciniMat) return ciniMat;
  const d = desenDoku((g, s) => {
    g.fillStyle = '#f3eee2'; g.fillRect(0, 0, s, s);
    const renk = ['#2f6b5a', '#2b4d7a', '#b8862f', '#222'];
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
      g.fillStyle = renk[(i + j) % 4]; const cx = (i + .5) * s / 4, cy = (j + .5) * s / 4, r = s / 9;
      g.beginPath(); for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8, rr = k % 2 ? r * .6 : r; g.lineTo(cx + rr * Math.cos(a), cy + rr * Math.sin(a)); } g.fill();
    }
    g.fillStyle = '#6b3b22'; g.fillRect(0, 0, s, s * .06); g.fillRect(0, s * .94, s, s * .06);
  }, 128);
  return (ciniMat = new THREE.MeshLambertMaterial({ map: d }));
}
function supurgelik(x0, z0, x1, z1) {
  const L = Math.max(x1 - x0, z1 - z0), y = 1.2;
  const g = new THREE.BoxGeometry(x1 - x0, y, z1 - z0);
  const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * L / y);
  const m = new THREE.Mesh(g, cini()); m.position.set((x0 + x1) / 2, y / 2, (z0 + z1) / 2); model.add(m);
}
// Kenar boyunca kapı boşluklu duvar
function duvar(k, r, h, kapilar, renk, ic = false) {
  const [x0, z0, x1, z1] = r, t = 0.35;
  const yatay = k === 'n' || k === 's';
  const a = yatay ? x0 : z0, b = yatay ? x1 : z1;
  const sabit = { n: z0, s: z1, w: x0, e: x1 }[k];
  const bos = kapilar.filter(d => d.k === k).map(d => [d.t - d.w / 2, d.t + d.w / 2]).sort((p, q) => p[0] - q[0]);
  let bas = a;
  const parca = (p, q) => {
    if (q - p < 0.05) return;
    const m = yatay ? kutu(p, 0, sabit - t / 2, q, h, sabit + t / 2, renk) : kutu(sabit - t / 2, 0, p, sabit + t / 2, h, q, renk);
    duvarlar.push(yatay ? [p, sabit - t / 2, q, sabit + t / 2] : [sabit - t / 2, p, sabit + t / 2, q]);
    if (ic) { const u = t / 2 + 0.02; yatay ? supurgelik(p, sabit - u, q, sabit + u) : supurgelik(sabit - u, p, sabit + u, q); }
    return m;
  };
  bos.forEach(([p, q]) => {
    parca(bas, p);
    const kh = Math.min(h, 3.2);   // kapı üstü lento
    if (h > kh) yatay ? kutu(p, kh, sabit - t / 2, q, h, sabit + t / 2, renk) : kutu(sabit - t / 2, kh, p, sabit + t / 2, h, q, renk);
    bas = q;
  });
  parca(bas, b);
}
function zemin(r, renk, y = 0.01) {
  const [x0, z0, x1, z1] = r;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), mat(renk));
  m.rotation.x = -Math.PI / 2; m.position.set((x0 + x1) / 2, y, (z0 + z1) / 2);
  model.add(m); zeminler.push(m); return m;
}
function desenDoku(cizim, boyut = 256) {
  const c = document.createElement('canvas'); c.width = c.height = boyut;
  cizim(c.getContext('2d'), boyut);
  const d = new THREE.CanvasTexture(c); d.colorSpace = THREE.SRGBColorSpace; d.wrapS = d.wrapT = THREE.RepeatWrapping; return d;
}
function yildizDokusu() {
  return desenDoku((g, s) => {
    g.fillStyle = '#5b3a22'; g.fillRect(0, 0, s, s);
    g.strokeStyle = '#c9a66b'; g.lineWidth = 3;
    const yildiz = (cx, cy, r) => { g.beginPath(); for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, rr = i % 2 ? r * 0.55 : r; g.lineTo(cx + rr * Math.cos(a), cy + rr * Math.sin(a)); } g.closePath(); g.stroke(); };
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) yildiz((i + .5) * s / 4, (j + .5) * s / 4, s / 10);
  });
}
function tavan(o, grup) {
  const [x0, z0, x1, z1] = o.r, h = o.h, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, w = x1 - x0, d = z1 - z0;
  const duz = (renk, doku) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), doku ? new THREE.MeshLambertMaterial({ map: doku }) : mat(renk));
    m.rotation.x = Math.PI / 2; m.position.set(cx, h, cz); grup.add(m); return m;
  };
  switch (o.tavan) {
    case 'yildiz': { const dk = yildizDokusu(); dk.repeat.set(2, 2); duz(0, dk); break; }
    case 'altin': duz(RENK.altin); break;
    case 'cam': duz(RENK.cam); break;
    case 'tekne': {   // Bereket Salonu: beşik (tekne) tonoz
      const g = new THREE.CylinderGeometry(d / 2, d / 2, w, 24, 1, true, 0, Math.PI);
      const m = new THREE.Mesh(g, mat(RENK.tavan, { side: THREE.DoubleSide }));
      m.rotation.z = Math.PI / 2; m.position.set(cx, h - d / 2, cz);
      grup.add(m); break;
    }
    case 'kubbe8': case 'kubbe16': {
      const n = o.tavan === 'kubbe8' ? 8 : 16, r = Math.min(w, d) / 2 - 0.2;
      const g = new THREE.SphereGeometry(r, n, 8, 0, Math.PI * 2, 0, Math.PI / 2);
      const m = new THREE.Mesh(g, mat(RENK.kubbe, { side: THREE.DoubleSide }));
      m.position.set(cx, h, cz); grup.add(m);
      const halka = new THREE.Mesh(new THREE.RingGeometry(r, Math.max(w, d), n, 1), mat(RENK.kubbe, { side: THREE.DoubleSide }));
      halka.rotation.x = Math.PI / 2; halka.position.set(cx, h, cz); grup.add(halka);
      break;
    }
    case 'piramit': {
      const m = new THREE.Mesh(new THREE.ConeGeometry(Math.max(w, d) * 0.72, 3, 4, 1), mat(RENK.cati));
      m.rotation.y = Math.PI / 4; m.position.set(cx, h + 1.5, cz); grup.add(m); duz(RENK.tavan); break;
    }
    default: duz(RENK.tavan);
  }
}
// Kemerli revak cephesi (a→b doğrultusunda), altında sütunlar
function arkad(k) {
  const [ax, az] = k.a, [bx, bz] = k.b, yatay = az === bz;
  const L = yatay ? bx - ax : bz - az, n = k.n, orta = k.orta || 1;
  const birim = L / (n - 1 + orta), gen = i => (n % 2 && i === (n - 1) / 2) ? birim * orta : birim;
  const sekil = new THREE.Shape();
  sekil.moveTo(0, k.h); sekil.lineTo(L, k.h); sekil.lineTo(L, k.ys);
  let x = L; const sutunlar = [L];
  for (let i = n - 1; i >= 0; i--) {
    const g = gen(i), r = g / 2 - 0.12, cx = x - g / 2;
    sekil.lineTo(cx + r, k.ys);
    sekil.absarc(cx, k.ys, r, 0, Math.PI, false);
    sekil.lineTo(x - g, k.ys);
    x -= g; sutunlar.push(x);
  }
  sekil.lineTo(0, k.ys); sekil.lineTo(0, k.h);
  const geo = new THREE.ExtrudeGeometry(sekil, { depth: 0.45, bevelEnabled: false, curveSegments: 10 });
  const m = new THREE.Mesh(geo, mat(RENK.duvarIc));
  if (yatay) m.position.set(ax, 0, az - 0.22); else { m.rotation.y = -Math.PI / 2; m.position.set(ax + 0.22, 0, az); }
  model.add(m);
  const sg = new THREE.CylinderGeometry(k.sr, k.sr, k.ys, 10);
  const sm = new THREE.InstancedMesh(sg, mat(RENK.sutun), sutunlar.length);
  const mt = new THREE.Matrix4();
  sutunlar.forEach((s, i) => { mt.makeTranslation(yatay ? ax + s : ax, k.ys / 2, yatay ? az : az + s); sm.setMatrixAt(i, mt); });
  model.add(sm);
}
function cesme(c) {
  const kase = new THREE.Mesh(new THREE.CylinderGeometry(c.r, c.r * 0.7, 0.5, 24), mat(RENK.sutun));
  kase.position.set(c.x, c.kadeh || c.aslan ? 0.9 : 0.1, c.z); model.add(kase);
  const su = new THREE.Mesh(new THREE.CircleGeometry(c.r * 0.88, 24), mat(RENK.su));
  su.rotation.x = -Math.PI / 2; su.position.set(c.x, kase.position.y + 0.26, c.z); model.add(su);
  if (c.kadeh || c.aslan) { const ayak = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.3, 0.7, 12), mat(RENK.sutun)); ayak.position.set(c.x, 0.35, c.z); model.add(ayak); }
  if (c.aslan) {
    const g = new THREE.BoxGeometry(0.35, 0.55, 0.7);
    for (let i = 0; i < c.aslan; i++) {
      const a = i / c.aslan * Math.PI * 2, rr = c.r * 0.75;
      const m = new THREE.Mesh(g, mat(0xe9e2d3)); m.position.set(c.x + rr * Math.cos(a), 0.28, c.z + rr * Math.sin(a));
      m.rotation.y = -a; model.add(m);
    }
  }
}
function etiketSprite(metin, sira) {
  const c = document.createElement('canvas'), g = c.getContext('2d'), olcek = 2;
  g.font = `600 ${15 * olcek}px -apple-system, system-ui, sans-serif`;
  const yazi = metin ? `${sira} · ${metin}` : `${sira}`, w = Math.ceil(g.measureText(yazi).width) + 22 * olcek, h = 30 * olcek;
  c.width = w; c.height = h;
  g.font = `600 ${15 * olcek}px -apple-system, system-ui, sans-serif`;
  g.fillStyle = 'rgba(164,71,43,.93)'; g.beginPath(); g.roundRect(0, 0, w, h, h / 2); g.fill();
  g.fillStyle = '#fff'; g.textBaseline = 'middle'; g.fillText(yazi, 11 * olcek, h / 2 + 1);
  const d = new THREE.CanvasTexture(c); d.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: d, sizeAttenuation: false, depthTest: false, transparent: true }));
  s.renderOrder = 10;
  s.userData.oran = w / h;
  return s;
}

// ---------- Sahne kurulumu ----------
function sahneKur(veri) {
  sahne = new THREE.Scene();
  sahne.background = new THREE.Color(0xcfe0ee);
  sahne.fog = new THREE.Fog(0xcfe0ee, 140, 320);
  sahne.add(new THREE.HemisphereLight(0xffffff, 0x9a8a70, 2.2));
  const gunes = new THREE.DirectionalLight(0xfff1d6, 1.6); gunes.position.set(-40, 80, 30); sahne.add(gunes);
  model = new THREE.Group(); sahne.add(model);
  tavanlar = new THREE.Group(); sahne.add(tavanlar);
  duvarlar = []; zeminler = [];

  const dis = new THREE.Mesh(new THREE.PlaneGeometry(400, 300), mat(RENK.dis));
  dis.rotation.x = -Math.PI / 2; dis.position.set(0, 0, 0); model.add(dis); zeminler.push(dis);

  veri.mekanlar.forEach(o => {
    const kap = o.kapilar || [], acik = o.acik || [];
    const avlu = o.tip === 'avlu' || o.tip === 'galeriAvlu';
    if (o.tip !== 'kosk' && o.tip !== 'kabuk') zemin(o.r, avlu ? RENK.avluZemin : RENK.zemin, o.tip === 'galeriAvlu' ? 0.015 : 0.02);
    if (o.tip === 'kosk') {
      const [x0, z0, x1, z1] = o.r, g = new THREE.CylinderGeometry(0.12, 0.12, o.h, 8);
      const cs = [[x0, z0], [x1, z0], [x0, z1], [x1, z1], [(x0 * 2 + x1) / 3, z0], [(x0 + x1 * 2) / 3, z0], [(x0 * 2 + x1) / 3, z1], [(x0 + x1 * 2) / 3, z1], [x0, (z0 * 2 + z1) / 3], [x0, (z0 + z1 * 2) / 3], [x1, (z0 * 2 + z1) / 3], [x1, (z0 + z1 * 2) / 3]];
      cs.forEach(([x, z]) => { const m = new THREE.Mesh(g, mat(RENK.sutun)); m.position.set(x, o.h / 2, z); model.add(m); });
      kutu(x0, o.h, z0, x1, o.h + 0.6, z1, RENK.duvarIc);
      const cati = new THREE.Mesh(new THREE.ConeGeometry((x1 - x0) * 0.74, 2.6, 4), mat(RENK.cati));
      cati.rotation.y = Math.PI / 4; cati.position.set((x0 + x1) / 2, o.h + 0.6 + 1.3, (z0 + z1) / 2); model.add(cati);
      return;
    }
    ['n', 's', 'w', 'e'].forEach(k => {
      if (acik.includes(k)) return;
      duvar(k, o.r, o.h, kap, o.cephe === k ? RENK.cephe : (avlu ? RENK.duvar : RENK.duvarIc), o.tip === 'oda' || o.tip === 'galeriAvlu');
    });
    (o.nis || []).forEach(k => {   // duvar nişleri (Elçiler Salonu: üç duvarda üçer niş)
      const [x0, z0, x1, z1] = o.r, yatay = k === 'n' || k === 's', sabit = { n: z0, s: z1, w: x0, e: x1 }[k];
      const ic = { n: 1, s: -1, w: 1, e: -1 }[k] * 0.2, a = yatay ? x0 : z0, b = yatay ? x1 : z1;
      [1, 2, 3].forEach(i => { const c = a + (b - a) * i / 4;
        yatay ? kutu(c - 1, 1.2, sabit + ic - 0.02, c + 1, 4.6, sabit + ic + 0.02, 0x7b5b3a) : kutu(sabit + ic - 0.02, 1.2, c - 1, sabit + ic + 0.02, 4.6, c + 1, 0x7b5b3a); });
    });
    if (o.tip === 'oda') tavan(o, tavanlar);
    if (o.tip === 'kabuk') {   // Comares Kulesi: dış hacim, üstü düz dam
      const [x0, z0, x1, z1] = o.r; kutu(x0, o.h - 0.3, z0, x1, o.h, z1, RENK.duvar, tavanlar);
    }
    if (o.tip === 'galeriAvlu') {   // avlu çevresindeki galeri çatısı
      const [x0, z0, x1, z1] = o.r, [a0, b0, a1, b1] = o.ic, y = o.galeriH;
      [[x0, z0, x1, b0], [x0, b1, x1, z1], [x0, b0, a0, b1], [a1, b0, x1, b1]].forEach(([p, q, r2, s]) => kutu(p, y, q, r2, y + 0.3, s, RENK.cati, tavanlar));
      // dış kemer cephesinin üstündeki duvar şeridi yok: arkadlar bunu verir
    }
  });
  veri.arkadlar.forEach(arkad);
  veri.havuzlar.forEach(h => { const m = zemin(h.r, RENK.su, h.kanal ? 0.03 : 0.05); zeminler.splice(zeminler.indexOf(m), 1); });
  veri.citler.forEach(c => { const [x0, z0, x1, z1] = c.r; kutu(x0, 0, z0, x1, c.h, z1, RENK.cit); });
  veri.cesmeler.forEach(cesme);
}

function noktalariKur(veri, yer) {
  const sira = yer.odalar.map(o => o.id);
  noktalar = veri.noktalar.filter(n => sira.includes(n.oda)).sort((a, b) => sira.indexOf(a.oda) - sira.indexOf(b.oda));
  etiketler.forEach(s => sahne.remove(s)); etiketler = [];
  noktalar.forEach((n, i) => {
    const oda = yer.odalar.find(o => o.id === n.oda);
    n.sira = i + 1; n.adTam = tx(oda.ad); n.ad = n.adTam.replace(/\s*\(.*\)\s*$/, '');
    n.metin = [tx(oda.ad), tx(oda.aciklama), ...(oda.eserler || []).map(e => tx(e.ad) + '. ' + tx(e.aciklama))].join('. ');
    const s = etiketSprite(n.ad, n.sira); s.userData.nokta = n; sahne.add(s); etiketler.push(s);
    const r = etiketSprite('', n.sira); r.userData.nokta = n; r.userData.rozet = true; sahne.add(r); etiketler.push(r);
    // yerdeki halka
    if (!n.halka) {
      n.halka = new THREE.Mesh(new THREE.RingGeometry(0.45, 0.7, 24), new THREE.MeshBasicMaterial({ color: 0xa4472b, transparent: true, opacity: .85 }));
      n.halka.rotation.x = -Math.PI / 2; n.halka.position.set(n.x, 0.06, n.z); sahne.add(n.halka);
    }
  });
  etiketKonumla();
}
function etiketKonumla() {
  const olcek = mod === 'kus' ? 0.04 : 0.055, yakin = kus.uzak < 70;
  etiketler.forEach(s => {
    const n = s.userData.nokta;
    s.position.set(n.x, mod === 'kus' ? 3 : 2.3, n.z);
    s.scale.set(olcek * s.userData.oran, olcek, 1);
    // kuş bakışında uzaktan numara, yakından ad; yürürken yalnızca yakındaki adlar
    if (mod === 'kus') s.visible = s.userData.rozet ? !yakin : yakin;
    else s.visible = !s.userData.rozet && Math.hypot(n.x - yuru.x, n.z - yuru.z) < 22;
  });
  if (mod === 'kus') etiketler.forEach(s => (s.material.depthTest = false));
  else etiketler.forEach(s => (s.material.depthTest = true));
}

// ---------- Kamera ----------
const rad = d => d * Math.PI / 180;
function kameraGuncelle() {
  if (mod === 'kus') {
    const p = rad(kus.egim), y = rad(kus.yon);
    kamera.position.set(kus.x - Math.sin(y) * Math.cos(p) * kus.uzak, Math.sin(p) * kus.uzak, kus.z + Math.cos(y) * Math.cos(p) * kus.uzak);
    kamera.lookAt(kus.x, 0, kus.z);
  } else {
    kamera.position.set(yuru.x, goz, yuru.z);
    kamera.rotation.set(rad(yuru.egim), -rad(yuru.yon), 0, 'YXZ');
  }
}
function modAyarla(m) {
  mod = m;
  tavanlar.visible = m === 'yuru';
  kamera.fov = m === 'kus' ? 45 : 70; kamera.updateProjectionMatrix();
  kok.querySelector('#u3-mod').textContent = m === 'kus' ? M('yuru') : M('kus');
  kok.querySelector('#u3-joy').hidden = m === 'kus';
  etiketKonumla(); kameraGuncelle();
}
function noktayaGit(n, hemen = false) {
  siradaki = noktalar.indexOf(n);
  hedef = { x: n.x, z: n.z, yon: n.yon ?? yuru.yon, egim: n.egim ?? 0 };
  if (mod !== 'yuru') { yuru.x = n.x; yuru.z = n.z; yuru.yon = hedef.yon; yuru.egim = hedef.egim; hedef = null; modAyarla('yuru'); }
  else if (hemen) { Object.assign(yuru, hedef); hedef = null; }
  altBilgi();
}
function altBilgi() {
  const n = noktalar[siradaki];
  kok.querySelector('#u3-oda').textContent = n ? `${n.sira}/${noktalar.length} · ${n.ad}` : M('ipucu');
  kok.querySelector('#u3-dinle').disabled = kok.querySelector('#u3-kart').disabled = !n;
}

// ---------- Çarpışma ----------
function carpismaCoz(x, z) {
  const r = 0.3;
  for (const [x0, z0, x1, z1] of duvarlar) {
    const nx = Math.max(x0, Math.min(x, x1)), nz = Math.max(z0, Math.min(z, z1));
    const dx = x - nx, dz = z - nz, d = Math.hypot(dx, dz);
    if (d < r) {
      if (d > 1e-6) { x = nx + dx / d * r; z = nz + dz / d * r; }
      else { // merkez duvarın içinde: en kısa yoldan dışarı it
        const secenek = [[x0 - r, z], [x1 + r, z], [x, z0 - r], [x, z1 + r]];
        secenek.sort((a, b) => Math.hypot(a[0] - x, a[1] - z) - Math.hypot(b[0] - x, b[1] - z));
        [x, z] = secenek[0];
      }
    }
  }
  return [x, z];
}

// ---------- Döngü ----------
function dongu(t) {
  if (!calisiyor) return;
  const dt = Math.min(0.05, (t - sonZaman) / 1000 || 0); sonZaman = t;
  if (mod === 'yuru') {
    if (hedef) {
      const k = 1 - Math.pow(0.02, dt);
      yuru.x += (hedef.x - yuru.x) * k; yuru.z += (hedef.z - yuru.z) * k;
      let dy = ((hedef.yon - yuru.yon + 540) % 360) - 180; yuru.yon += dy * k; yuru.egim += (hedef.egim - yuru.egim) * k;
      if (Math.hypot(hedef.x - yuru.x, hedef.z - yuru.z) < 0.05 && Math.abs(dy) < 0.5) hedef = null;
    }
    if (joy.x || joy.y) {
      hedef = null;
      const hiz = 3.2, y = rad(yuru.yon);
      const ileri = -joy.y * hiz * dt, yan = joy.x * hiz * dt;
      [yuru.x, yuru.z] = carpismaCoz(yuru.x + Math.sin(y) * ileri + Math.cos(y) * yan, yuru.z - Math.cos(y) * ileri + Math.sin(y) * yan);
    }
    etiketKonumla();
  }
  kameraGuncelle();
  if (mod === 'kus') etiketKonumla();
  cizici.render(sahne, kamera);
  requestAnimationFrame(dongu);
}
let ilkSigdir = true;
function boyutla() {
  const w = kok.clientWidth, h = kok.clientHeight;
  if (ilkSigdir && w && h) { ilkSigdir = false;
    if (h > w) Object.assign(kus, { x: 1, z: -2, yon: -90, egim: 62, uzak: 175 }); else Object.assign(kus, { x: 1, z: -2, yon: 0, egim: 55, uzak: 120 }); }
  cizici.setSize(w, h, false); kamera.aspect = w / h; kamera.updateProjectionMatrix();
}

// ---------- Dokunma ----------
function dokunmaKur(tuval) {
  const isaret = new Map(); let surukle = null, kistirma = null;
  const isin = new THREE.Raycaster(), v = new THREE.Vector2();
  const kaydir = (dx, dy) => { const y = rad(kus.yon), s = kus.uzak / 450; kus.x -= (Math.cos(y) * dx - Math.sin(y) * dy) * s; kus.z -= (Math.sin(y) * dx + Math.cos(y) * dy) * s; };
  const sec = (e) => {
    const b = tuval.getBoundingClientRect();
    v.set(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1);
    isin.setFromCamera(v, kamera);
    const e1 = isin.intersectObjects(etiketler.filter(s => s.visible))[0];
    if (e1) return { nokta: e1.object.userData.nokta };
    const e2 = isin.intersectObjects([...model.children, ...(tavanlar.visible ? tavanlar.children : [])], false)[0];
    if (e2 && zeminler.includes(e2.object)) return { yer: e2.point };
    return null;
  };
  tuval.addEventListener('pointerdown', e => {
    tuval.setPointerCapture(e.pointerId);
    isaret.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: performance.now() });
    if (isaret.size === 2) { const [a, b] = [...isaret.values()]; kistirma = { d: Math.hypot(a.x - b.x, a.y - b.y), uzak: kus.uzak, mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2 }; }
  });
  tuval.addEventListener('pointermove', e => {
    const p = isaret.get(e.pointerId); if (!p) return;
    const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
    if (isaret.size === 2 && kistirma) {
      const [a, b] = [...isaret.values()];
      if (mod === 'kus') {
        kus.uzak = Math.max(25, Math.min(220, kistirma.uzak * kistirma.d / Math.max(20, Math.hypot(a.x - b.x, a.y - b.y))));
        const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2; kaydir(mx - kistirma.mx, my - kistirma.my); kistirma.mx = mx; kistirma.my = my;
      }
      return;
    }
    if (mod === 'kus') {
      if (e.shiftKey || e.buttons === 2) kaydir(dx, dy);
      else { kus.yon -= dx * 0.3; kus.egim = Math.max(15, Math.min(89, kus.egim + dy * 0.25)); }
    } else {
      hedef = null;
      yuru.yon -= dx * 0.25; yuru.egim = Math.max(-80, Math.min(80, yuru.egim + dy * 0.2));
    }
  });
  const birak = e => {
    const p = isaret.get(e.pointerId); isaret.delete(e.pointerId);
    if (isaret.size < 2) kistirma = null;
    if (!p || e.type === 'pointercancel') return;
    if (Math.hypot(e.clientX - p.x0, e.clientY - p.y0) < 8 && performance.now() - p.t < 400 && isaret.size === 0) {
      const s = sec(e); if (!s) return;
      if (s.nokta) { if (mod === 'kus') noktayaGit(s.nokta); else kartAc(s.nokta); }
      else if (s.yer) {
        if (mod === 'kus') { yuru.x = s.yer.x; yuru.z = s.yer.z; yuru.egim = 0; yuru.yon = kus.yon; siradaki = -1; altBilgi(); modAyarla('yuru'); }
        else hedef = { x: s.yer.x, z: s.yer.z, yon: yuru.yon, egim: yuru.egim };
      }
    }
  };
  tuval.addEventListener('pointerup', birak); tuval.addEventListener('pointercancel', birak);
  tuval.addEventListener('wheel', e => { e.preventDefault(); if (mod === 'kus') kus.uzak = Math.max(25, Math.min(220, kus.uzak * (1 + e.deltaY * 0.001))); }, { passive: false });
  tuval.addEventListener('contextmenu', e => e.preventDefault());

  // Joystick
  const j = kok.querySelector('#u3-joy'), top = j.firstElementChild;
  let jid = null;
  const jHareket = e => {
    const b = j.getBoundingClientRect(), r = b.width / 2;
    let x = (e.clientX - b.left - r) / r, y = (e.clientY - b.top - r) / r; const d = Math.hypot(x, y);
    if (d > 1) { x /= d; y /= d; }
    joy.x = Math.abs(x) < 0.15 ? 0 : x; joy.y = Math.abs(y) < 0.15 ? 0 : y;
    top.style.transform = `translate(${x * r * 0.6}px, ${y * r * 0.6}px)`;
  };
  j.addEventListener('pointerdown', e => { jid = e.pointerId; j.setPointerCapture(jid); jHareket(e); e.stopPropagation(); });
  j.addEventListener('pointermove', e => { if (e.pointerId === jid) jHareket(e); });
  const jBirak = e => { if (e.pointerId !== jid) return; jid = null; joy.x = joy.y = 0; top.style.transform = ''; };
  j.addEventListener('pointerup', jBirak); j.addEventListener('pointercancel', jBirak);

  // Klavye (bilgisayar)
  const tus = {};
  const tusGuncelle = () => { joy.x = (tus.d ? 1 : 0) - (tus.a ? 1 : 0); joy.y = (tus.s ? 1 : 0) - (tus.w ? 1 : 0); };
  const harita = { ArrowUp: 'w', ArrowDown: 's', ArrowLeft: 'a', ArrowRight: 'd', w: 'w', a: 'a', s: 's', d: 'd' };
  kok._tus = e => { if (!calisiyor || mod !== 'yuru' || !harita[e.key]) return; tus[harita[e.key]] = e.type === 'keydown'; tusGuncelle(); };
  window.addEventListener('keydown', kok._tus); window.addEventListener('keyup', kok._tus);
}

function kartAc(n) {
  location.hash = `#${veriDurum.veri.sehir}/${veriDurum.veri.yer}/${n.oda}`;
}
function dinle() {
  const n = noktalar[siradaki]; if (!n || !window.Ses) return;
  Ses.oku(n.metin, R().dil, n.ad);
}
function bilgiKarti() {
  const v = veriDurum.veri, k = R().kacis, u = R().guvenliUrl;
  let h = `<h2>${k(tx(v.ad))}</h2><p class="etiket-yaklasik">${k(tx(v.etiket))}</p><p>${k(tx(v.not))}</p>`;
  h += `<h3>${k(M('taramalar'))}</h3><ul class="liste">`;
  v.taramalar.forEach(t => { h += `<li><a href="${k(u(t.url))}" target="_blank" rel="noopener">${k(t.ad)}</a><br><span class="kucuk">${k(M('yazar'))}: ${k(t.yazar)} · ${k(M('lisans'))}: ${k(tx(t.lisans))}</span></li>`; });
  h += `</ul><h3>${k(M('kaynaklar'))}</h3><ol class="kaynaklar">`;
  v.kaynaklar.forEach(s => { h += `<li><a href="${k(u(s.url))}" target="_blank" rel="noopener">${k(s.ad)}</a></li>`; });
  h += `</ol><p class="not">three.js (MIT)</p>`;
  R().ozelKart(h);
}

// ---------- Arayüz ----------
const veriDurum = {};
function arayuzKur() {
  kok = document.createElement('div');
  kok.id = 'uc-boyut'; kok.className = 'uc-boyut';
  kok.innerHTML = `
    <canvas id="u3-tuval"></canvas>
    <div class="u3-ust"><span class="u3-etiket" id="u3-etiket"></span>
      <button class="u3-btn" id="u3-bilgi"></button><button class="u3-btn" id="u3-kapat" aria-label="Kapat">✕</button></div>
    <div class="u3-joy" id="u3-joy" hidden><span></span></div>
    <div class="u3-alt">
      <button class="u3-btn" id="u3-mod"></button>
      <button class="u3-btn" id="u3-geri" aria-label="Önceki">◀</button>
      <span class="u3-oda" id="u3-oda"></span>
      <button class="u3-btn" id="u3-ileri" aria-label="Sonraki">▶</button>
      <button class="u3-btn" id="u3-dinle">🔊</button>
      <button class="u3-btn" id="u3-kart"></button>
    </div>`;
  document.body.appendChild(kok);
  kok.querySelector('#u3-kapat').addEventListener('click', kapat);
  kok.querySelector('#u3-bilgi').addEventListener('click', bilgiKarti);
  kok.querySelector('#u3-mod').addEventListener('click', () => modAyarla(mod === 'kus' ? 'yuru' : 'kus'));
  kok.querySelector('#u3-ileri').addEventListener('click', () => noktayaGit(noktalar[(siradaki + 1) % noktalar.length]));
  kok.querySelector('#u3-geri').addEventListener('click', () => noktayaGit(noktalar[(siradaki - 1 + noktalar.length) % noktalar.length]));
  kok.querySelector('#u3-dinle').addEventListener('click', dinle);
  kok.querySelector('#u3-kart').addEventListener('click', () => { const n = noktalar[siradaki]; if (n) kartAc(n); });
}
function metinleriYaz() {
  kok.querySelector('#u3-etiket').textContent = tx(veriDurum.veri.etiket);
  kok.querySelector('#u3-bilgi').textContent = M('bilgi');
  kok.querySelector('#u3-kart').textContent = M('kart');
  kok.querySelector('#u3-mod').textContent = mod === 'kus' ? M('yuru') : M('kus');
}

export async function ac(yol = 'data/3d/nasri-saraylari.json') {
  if (!kok) arayuzKur();
  kok.hidden = false; document.body.classList.add('u3-acik');
  if (!cizici) {
    const tuval = kok.querySelector('#u3-tuval');
    try { cizici = new THREE.WebGLRenderer({ canvas: tuval, antialias: true }); }
    catch (e) { kok.hidden = true; document.body.classList.remove('u3-acik'); alert(M('yok')); return; }
    cizici.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    kamera = new THREE.PerspectiveCamera(45, 1, 0.1, 600);
    veriDurum.veri = await veriAl(yol);
    sahneKur(veriDurum.veri);
    dokunmaKur(tuval);
    window.addEventListener('resize', () => { if (calisiyor) boyutla(); });
    const b = veriDurum.veri.baslangic; Object.assign(yuru, { x: b.x, z: b.z, yon: b.yon, egim: 0 });
  }
  const sehir = await veriAl(`data/yerler/${veriDurum.veri.sehir}.json`);
  veriDurum.yer = sehir.yerler.find(y => y.id === veriDurum.veri.yer);
  noktalariKur(veriDurum.veri, veriDurum.yer);
  metinleriYaz(); altBilgi();
  boyutla(); modAyarla(mod);
  calisiyor = true; sonZaman = performance.now(); requestAnimationFrame(dongu);
}
export function kapat() {
  calisiyor = false; if (kok) kok.hidden = true; document.body.classList.remove('u3-acik');
  joy.x = joy.y = 0;
}
export function dilDegisti() {
  if (!kok || kok.hidden) return;
  noktalariKur(veriDurum.veri, veriDurum.yer); metinleriYaz(); altBilgi();
}
export function odayaGit(odaId) {
  const n = noktalar.find(p => p.oda === odaId); if (n) noktayaGit(n, true);
}
window.UcBoyut = { ac, kapat, dilDegisti, odayaGit, get acik() { return calisiyor; } };
