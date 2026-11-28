# Sınır verisinin kaynağı

Bu klasördeki `<yıl>.geojson` dosyaları **aourednik/historical-basemaps** projesinden türetilmiştir:
https://github.com/aourednik/historical-basemaps

- Lisans: **GPL-3.0** (`LICENSE-historical-basemaps` dosyasına bakın). Türetilmiş bu dosyalar da aynı lisansla paylaşılır.
- Yapılan değişiklikler: yalnızca İberya ve Kuzey Afrika (boylam -12…6, enlem 30…46) kesildi, koordinatlar 3 ondalığa yuvarlandı, her alana uygulamadaki dönem kimliği (`donem`) eklendi. Özgün ad `kaynakAdi` alanında durur.
- Sınırlar **yaklaşıktır** (kaynakta `BORDERPRECISION: 1`). Uygulamada "yaklaşık sınır" diye etiketlenir.
- 1600 haritasındaki "Watassid Morocco" uygulamada Saadî olarak gösterilir (o tarihte Fas'ı Saadîler yönetiyordu).
