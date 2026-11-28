# İlerleme kaydı

## Aşama 1 — İlk sürüm (devam ediyor)

### Bitenler
- [x] Klasör yapısı: `css/`, `js/`, `data/yerler/`, `data/sinirlar/`, `lib/`, `icons/`
- [x] Leaflet 1.9.4 indirildi → `lib/leaflet/` (BSD-2 lisansı, `lib/leaflet/LICENSE`)
- [x] `data/sehirler.json` — rota sırasıyla 8 durak
- [x] `data/yerler/malaga.json` — 5 yapı (Alcazaba, Gibralfaro, Katedral, Roma Tiyatrosu, Picasso Müzesi), TR+EN, kaynaklı
- [x] `data/yerler/granada.json` — 14 kart: Nasrî Sarayları (9 oda + 3 eser), Alcazaba, V. Carlos Sarayı, Generalife, Katedral, Capilla Real, Albaicín, Dobla de Oro anıtları (Bañuelo, Dar al-Horra, Horno de Oro, Chapiz, Zafra, Corral del Carbón), San Nicolás, Sacromonte
- [x] `index.html`, `css/style.css` (telefona göre, alttan açılan kart)
- [x] `js/ses.js` — sesli anlatım (cümle cümle okuma, duraklat, hız)

### Kalanlar
- [x] `js/app.js` — harita, işaretler, rota çizgisi, kartlar, dil düğmesi, Türkçe ses uyarısı
- [x] `sw.js` + `manifest.webmanifest` + simgeler — çevrimdışı çalışma, Ana Ekrana Ekle
- [x] "Bu şehrin haritasını çevrimdışı kaydet" düğmesi
- [~] Bilgisayarda deneme — JS yazım kontrolü geçti; tarayıcıda deneme yapılamadı (yerel sunucu izni verilmedi). Telefonda GitHub Pages üzerinden denenecek.
- [~] Git deposu kuruldu (`main` dalı, dosyalar eklendi, henüz kayıt yok). Bekleyen: GitHub gizli e-posta adresi, `gh auth login`, depo oluşturma, yükleme, Pages.

## Kararlar
- **Harita kütüphanesi:** Leaflet (basit, hafif, telefonda iyi çalışıyor).
- **Altlık harita:** CARTO "Positron" (light_all). Sunucusu CORS'a izin veriyor (kontrol edildi), bu yüzden harita parçaları önbelleğe alınabiliyor. Atıf: © OpenStreetMap katkıcıları © CARTO.
- **Çevrimdışı harita:** Toplu indirme yok. Bakılan parçalar kendiliğinden saklanıyor; ayrıca şehir başına, merkez çevresinde sınırlı bir indirme düğmesi.
- **Koordinatlar:** OpenStreetMap Nominatim'den alındı (Elhamra Alcazaba'sı elle, yaklaşık).
- **Kaynak düzeltmesi:** Capilla Real'deki demir parmaklık Bartolomé de Jaén'in, Juana–Felipe mezarı Bartolomé Ordóñez'in eseridir.
- **Kesin olmayan bilgiler** metin içinde "kesin değil / tartışmalı" diye işaretlendi (Málaga Katedrali kulesi anlatısı, Generalife adının kökeni, Botticelli atfı, Abencerrajlar efsanesi).
- **Mac'te git:** Xcode lisansı onaylanmadığı için `git` doğrudan çalışmıyor; komutlar `DEVELOPER_DIR=/Library/Developer/CommandLineTools` ile çalıştırılıyor.

## Sonraki aşama (Aşama 2) için notlar
- Elhamra oda kartlarını ayrıntılandır (yazıtların metinleri, Patronato kaynaklarıyla).
- Zaman çubuğunun ilk sürümü.
- `eski-oturum/` gelince metinleri karşılaştır ve aktar.
