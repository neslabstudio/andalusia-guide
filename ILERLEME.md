# İlerleme kaydı

## Aşama 1 — İlk sürüm (yayında: https://neslabstudio.github.io/andalusia-guide/)

### Bitenler
- [x] Klasör yapısı: `css/`, `js/`, `data/yerler/`, `data/sinirlar/`, `lib/`, `icons/`
- [x] Leaflet 1.9.4 indirildi → `lib/leaflet/` (BSD-2 lisansı, `lib/leaflet/LICENSE`)
- [x] `data/sehirler.json` — rota sırasıyla 8 durak
- [x] `data/yerler/malaga.json` — 5 yapı (Alcazaba, Gibralfaro, Katedral, Roma Tiyatrosu, Picasso Müzesi), TR+EN, kaynaklı
- [x] `data/yerler/granada.json` — 14 kart: Nasrî Sarayları (9 oda + 3 eser), Alcazaba, V. Carlos Sarayı, Generalife, Katedral, Capilla Real, Albaicín, Albaicín anıtları (Bañuelo, Dar al-Horra, Horno de Oro, Chapiz, Zafra, Corral del Carbón), San Nicolás, Sacromonte
- [x] `index.html`, `css/style.css` (telefona göre, alttan açılan kart)
- [x] `js/ses.js` — sesli anlatım (cümle cümle okuma, duraklat, hız)

### Kalanlar
- [x] `js/app.js` — harita, işaretler, rota çizgisi, kartlar, dil düğmesi, Türkçe ses uyarısı
- [x] `sw.js` + `manifest.webmanifest` + simgeler — çevrimdışı çalışma, Ana Ekrana Ekle
- [x] "Bu şehrin haritasını çevrimdışı kaydet" düğmesi
- [x] Deneme: yayındaki site Chrome ile denendi — harita, kartlar, çevrimdışı kayıt (Granada: 171 parça) ve internetsiz açılış çalışıyor. iPhone Safari ve Türkçe ses telefonda denenecek.
- [x] GitHub: depo `neslabstudio/andalusia-guide`, GitHub Pages açık (main dalı, kök klasör). Kayıtlar gizli GitHub e-postasıyla. `CLAUDE.md` şimdilik .gitignore içinde.

## Aşama 2 — Elhamra ayrıntıları ve zaman çubuğu (yayında, v0.3.1)

### Bitenler
- [x] **Nasrî Sarayları oda kartları (v0.2.0):** 16 oda, ziyaret sırasıyla ve 4 bölümde (Mexuar / Comares / Aslanlar / Hristiyan dönemi eklemeleri). Odalara bağlı 9 eser (Comares Cephesi, Yedi gök tavanı, Aslanlar Çeşmesi, Krallar Salonu deri resimleri, İki Kızkardeş kubbesi ve İbn Zemrek şiiri vb.). Eserlerde ayrı kaynak bağlantısı.
- [x] Kartta oda dizini (dokununca odaya kayar; adres `#granada/nasri-saraylari/<oda>`), "Bütün odaları sırayla dinle" sesli gezi düğmesi.
- Kesin olmayan sayılar yazılmadı: Elçiler Salonu tavanındaki parça sayısı (8.017, tek kaynak) ve İki Kızkardeş kubbesindeki hücre sayısı "binlerce" diye geçiyor. Abencerrajlar efsanesi "efsane" olarak işaretli. Hamam ve Kraliçenin Köşkü "çoğu zaman kapalı" notuyla.

### Kalanlar
- [x] **Zaman çubuğu verisi:**
  - `data/sinirlar/<yil>.geojson` — 12 yıl (700, 800, 900, 1000, 1100, 1200, 1279, 1300, 1400, 1492, 1500, 1600), aourednik/historical-basemaps'ten (GPL-3.0) İberya + Kuzey Afrika için kesildi; her biri ~10 KB. Kaynak ve lisans: `data/sinirlar/KAYNAK.md`.
  - `data/donemler.json` — 29 güç, renkleri, kısa özetleri ve kaynakları.
  - `data/olaylar.json` — 34 olay (MÖ 1104 Gadir'den 1812 Cádiz Anayasası'na), her birinde kaynak; tartışmalı tarihler ve yaklaşık konumlar işaretli.
  - **Karar:** Hazır veri kaba ama kaynaklı; ilk sürümde o kullanılıyor ve "yaklaşık sınır" diye gösteriliyor. Tavaif (1031–1090) sınırları kaynakta yok; elle çizilmedi (sonraki sürüm için aday). Aradaki boşlukları olaylar katmanı dolduruyor.
- [x] **Zaman çubuğu ekranı (`js/zaman.js`):** üst çubukta ⏳ düğmesi; MÖ 1100–1812 kaydırıcı (alanın çoğu 700–1650'ye ayrılmış); seçilen yıla en yakın önceki sınır haritası "yaklaşık sınır" etiketiyle; ◀ ▶ ile olaydan olaya atlama; ±25 yıl içindeki olaylar haritada; krallık etiketleri ve krallık / olay kartları (sesli dinleme ve kaynakla). Zaman modunda şehir işaretleri gizleniyor.
- [x] **Yapı kartından "⏳ Zaman çubuğunda göster":** 7 Granada ve 3 Málaga yapısında (`zaman` alanı: yıl + ilgili olaylar). Kesin yapım yılı bilinmeyen yapılara (Corral del Carbón, Dar al-Horra) konmadı.
- [x] Chrome'da denendi: 1469/1504 yıllarında sınırlar, olaylar, olay kartı ve yapı kartından geçiş çalışıyor.

### Sonraki adaylar
- Tavaif krallıkları (1031–1090) ve 1212 / 1248 gibi ara yıllar için kaynaklara dayalı elle çizilmiş yaklaşık sınırlar.
- Altlık haritadaki bugünkü ülke adları ("Spain", "Morocco") zaman modunda kafa karıştırabilir; etiketleri sadeleştirmek.
- Boğaz çevresinde üst üste binen olay işaretlerini gruplamak.
- Aşama 3: Nasrî Sarayları 3D (şematik model).

## Málaga ayrıntıları (v0.4.0, yayında)
- **Alcazaba:** 17 bölüm, 4 kısımda (giriş surları / alt avlu / üst avlu sarayları / asker mahallesi), 11 eser. Her bölümde neyin özgün, neyin 1930–60'lar yeniden yapımı olduğu yazıyor. Restorasyon tarihi (Temboury, Torres Balbás, Guerrero-Strachan, Prieto Moreno) anlatıma eklendi.
- **Gibralfaro:** 7 bölüm (surlar, ana kapı, Beyaz Kule, Büyük Kule, Airón Kuyusu, eski cami, Yorumlama Merkezi), 1487 kuşatmasının ayrıntıları.
- **Katedral:** 23 bölüm/şapel, 42 eser; her eserde sanatçı, yıl/yüzyıl ve **üslup** (Gotik / Rönesans / Maniyerizm / Barok / Neoklasik). Yapım evreleri ve mimarlar anlatımda.
- Eser kutularında yeni **Üslup** alanı (`uslup`), bölüm başlığı "Bölümler ve odalar".
- Kaynaklar: katedralin ve Alcazaba'nın resmî siteleri, İspanyolca/İngilizce Wikipedia, monumentosdemalaga blogu (ikincil; kullanıldığı yerde belirtildi). Katedral sitesinin Evangelio nefi sayfası HTTP 500 verdi; o şapeller "konumu belirtilmemiş" bölümünde blogdan.
- Kaynakların çeliştiği yerler kartlarda açıkça yazıyor (ör. Pozo Airón 30/40 m, Pedro de Mena koro figürü 40/42, Encarnación sunağı tasarımcısı, Cristo del Perdón'un hangi şapelde olduğu).

## Aşama 3: Nasrî Sarayları 3D (v0.5.x, yayında)
- three.js 0.170.0 (MIT) `lib/three/` içinde; 3D modülü `js/uc-boyut.js` yalnızca düğmeye basınca yüklenir (ES modül, dinamik import).
- Model verisi `data/3d/nasri-saraylari.json`: mekânlar (dikdörtgen + kapılar), kemer dizileri, havuzlar, mersin çitleri, çeşmeler (12 aslanlı), 16 oda noktası. Yer kartında `model3d` alanı.
- Kaynaklı ölçüler: Mersin Avlusu 36,6×23 m, havuz 34×7,10 m, Comares Kulesi ~16 m genişlik, Elçiler Salonu 11,3 m kare / 18,2 m yükseklik ve üç duvarda nişler, Aslanlar Avlusu 28,7×15,6 m, 17/11 kemer açıklığı, iki köşk. Gerisi yaklaşık; modelde "Şematik model · ölçüler yaklaşık" etiketi ve "Model hakkında" kartında ayrıntı.
- Kullanım: kuş bakışı (sürükle = döndür, iki parmak = yakınlaştır/kaydır, numaraya dokun = o odaya in), yürüme (sürükle = bak, joystick = yürü, yere dokun = oraya git), ◀ ▶ ile ziyaret sırasında odalar, 🔊 oda anlatımı, 📖 oda kartı. Her oda kartında "🧊 3D" düğmesi o odaya götürür.
- Gerçek taramalar: Sketchfab bağlantıları (Aslanlı Çeşme fotogrametrisi vb.) yazar ve lisansıyla "Model hakkında" kartında; lisansı belirtilmemiş olanlar gömülmedi, yalnızca bağlantı.
- Çevrimdışı: 3D dosyaları servis çalışanının listesinde.
- Sonraki 3D adayları: Sevilla Real Alcázar ve Katedral; Nasrî modeline pencere/kafes ayrıntıları, Comares hamamının odaları.

## Sevilla ve Córdoba (v0.6.0, yayında)
- Kullanıcı isteği: şimdilik Sevilla ve Córdoba'ya odaklan.
- `data/yerler/sevilla.json`: Real Alcázar (11 bölüm), Katedral (12 bölüm: avlu, kapılar, Ana Şapel, Kraliyet Şapeli, Murillo, Kolomb'un mezarı, kutsal eşya odaları, Kapitül Salonu), Giralda, Archivo de Indias, Torre del Oro, Plaza de España, Casa de Pilatos, Triana Köprüsü.
- `data/yerler/cordoba.json`: Mezquita (4 yapım evresi + 6 bölüm), Medînetü'z-Zehrâ, Roma Köprüsü, Calahorra Kulesi, Sinagog. Córdoba rota dışı (Sevilla'dan kesikli çizgi).
- Kaynak sayfaların yalnızca özetinden okunabilen bilgiler kartlarda "(doğrulanmadı)" etiketli. Bulunamayan: Alcázar'daki Virgen de los Mareantes; Kolomb mezarının tarihi; Triana Köprüsü mühendisleri; Córdoba Alcázar de los Reyes Cristianos (kaynak sayfa açılmadı, kart yok).
- Tarifa ve Cádiz için araştırma yapıldı ama kartlar yazılmadı (kullanıcı Sevilla/Córdoba'yı öne aldı). Torre Tavira ve Puerta de Tierra sayfaları açılmadı.
- Sonraki adaylar: Córdoba Alcázar'ı için başka kaynak, Sevilla Alcázar 3D, Tarifa/Cádiz/Ronda/Órgiva kartları, büyük genişleme.

## Sevilla: Amerika ve İspanya tarihi (v0.7.x, yayında)
- Kullanıcı isteği: Sevilla'da Amerika ve İspanya tarihine odaklan.
- Yeni yapı: şehir **konuları** (`sehir.temalar` → adres `#sevilla/~<konu>/<bölüm>`). Her bölümde yıl, metin, sesli dinleme, "📍 Yapıya git", "⏳ Zamanda" ve kaynak.
- "🌎 Sevilla ve Amerika" (8 bölüm: Casa de Contratación 1503, Vespucci ve Padrón Real 1508, Macellan–Elcano 1519–1522, Hint Adaları Filosu, Lonja/Arşiv, Kolomb'un kalıntıları, tekelin Cádiz'e geçişi, 1929 İbero-Amerikan Sergisi).
- "👑 Sevilla ve İspanya tarihi" (7 bölüm: 1247–1248 kuşatma, Kastilya krallarının sarayı, 1391 katliamı, Engizisyon 1478–1834, Altın Çağ resmi, 1647–1652 vebası, 1808–1810 Merkezi Cunta).
- Yeni yapılar: San Jorge Kalesi (Engizisyon), Hospital de los Venerables, Başpiskoposluk Sarayı (koordinat yaklaşık).
- Zaman çubuğuna 8 olay; yeni olay türleri: katliam 🕯️, salgın ☣️.
- Bulunamayan kaynaklar: Real Fábrica de Tabacos, Cartuja manastırı, Universidad de Cargadores (1543), Barrio de Santa Cruz (sayfalar açılmadı). Bunlar eklenmedi.

## v0.7.2
- Granada kartlarından belirli bir bilet türüne yapılan göndermeler kaldırıldı; uygulama genel bir rehber olarak kalır.

## Büyük genişleme: coğrafya + tarih, Avrupa ve Asya (karar verildi, sırada)
Kullanıcının kararları:
- **Kapsam:** Avrupa + Batı ve Orta Asya (~50 güç): Bizans, Abbasîler, Fâtımîler, Memlükler, Osmanlı, Selçuklular, Safevîler, Moğollar/İlhanlılar, Altın Orda, Timurlular, Frank/Fransa, Kutsal Roma, Papalık, İtalyan şehir devletleri, İngiltere, Macaristan, Polonya, Rus knezlikleri vb.
- **Sıra:** Önce Nasrî Sarayları 3D (Aşama 3), sonra bu genişleme.
- **Derinlik:** Ayrıntılı krallık kartları (4–6 paragraf, hükümdar listesi, önemli olaylar, Endülüs'le ilişki), kaynaklı, TR+EN, sesli.
- Planlanan parçalar: dünya ölçeğinde zaman çubuğu (historical-basemaps zaten dünya verisi), başkentler arası ilişki çizgileri (savaş, ittifak, vergi, evlilik, ticaret, elçilik), coğrafya katmanı (boğazlar, ticaret yolları, dağlar, nehirler).

## Kararlar
- **Harita kütüphanesi:** Leaflet (basit, hafif, telefonda iyi çalışıyor).
- **Altlık harita:** OpenFreeMap "Positron" (vektör, anahtar gerektirmez) + MapLibre GL 4.7.1 + maplibre-gl-leaflet 0.1.4. CARTO denendi ama artık API anahtarı istiyor ("API KEY REQUIRED" resmi dönüyor), bırakıldı. Atıf: OpenFreeMap © OpenMapTiles © OpenStreetMap.
- **Çevrimdışı harita:** Harita verisi `harita-v1` önbelleğinde. Bakılan bölgeler kendiliğinden saklanıyor; şehir kartındaki düğme şehri (yakınlık 11–14) ve tüm rotayı (5–10) indiriyor. Vektör parçalar 14. yakınlıkta bitiyor, daha yakını aynı veriden çiziliyor.
- **Koordinatlar:** OpenStreetMap Nominatim'den alındı (Elhamra Alcazaba'sı elle, yaklaşık).
- **Kaynak düzeltmesi:** Capilla Real'deki demir parmaklık Bartolomé de Jaén'in, Juana–Felipe mezarı Bartolomé Ordóñez'in eseridir.
- **Kesin olmayan bilgiler** metin içinde "kesin değil / tartışmalı" diye işaretlendi (Málaga Katedrali kulesi anlatısı, Generalife adının kökeni, Botticelli atfı, Abencerrajlar efsanesi).
- **Mac'te git:** Xcode lisansı onaylanmadığı için `git` doğrudan çalışmıyor; komutlar `DEVELOPER_DIR=/Library/Developer/CommandLineTools` ile çalıştırılıyor.

## Sonraki aşama (Aşama 2) için notlar
- Elhamra oda kartlarını ayrıntılandır (yazıtların metinleri, Patronato kaynaklarıyla).
- Zaman çubuğunun ilk sürümü.
- `eski-oturum/` gelince metinleri karşılaştır ve aktar.

## Yayın notları
- Yeni sürüm yayınlarken `sw.js` içindeki `SURUM` değerini ve `js/app.js` içindeki `SURUM` değerini artır; yoksa telefonlar eski dosyaları göstermeye devam eder.
- Mac'te `git` ve `python3` için: `DEVELOPER_DIR=/Library/Developer/CommandLineTools`. GitHub aracı: `~/.local/bin/gh` (giriş yapıldı).
