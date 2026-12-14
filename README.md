# Yeşim Vadisi 2.1

Mayaların tapınaklarından esinlenen bir ormanda geçen, çevrimdışı Android eşleştirme oyunu. 200 bölüm boyunca süre ve hamle sınırı yok. Reklam, ödeme, can sistemi veya internet izni gerektirmez.

**[Android için Yeşim Vadisi 2.1’i indir](https://github.com/MrAllNeo/Yesim-vadisi/raw/refs/heads/main/releases/Yesim-Vadisi-2.1.apk)** · Android 8.0 ve üzeri

![Soldan sağa yakut, elmas, zümrüt, lapis, yeşim, matkap ve renkli küre](taslar.png)

## Güncelleme

2.0 kuruluysa uygulamayı silmeden APK’yı aç ve **Güncelle** seçeneğine dokun. Paket adı, imza ve kayıt biçimi korundu. İlk sürümü kullanıyorsan haritadaki **Ayarlar → Eski bölümümü seç** menüsünden geldiğin bölümü açabilirsin. İlk sürümdeki yıldızlar ve yarım tahtalar aktarılmaz.

- Beş taşın kesimi yenilendi. Yakut sekizgen, elmas baklava, zümrüt köşeleri kesik dikdörtgen, lapis altıgen ve yeşim damla biçiminde. Normal taşlar beklerken hareketsiz kalır.
- Kırılma 425 ms sürer. Yüzeyde ince çatlaklar belirir, ardından dönen parçalar yayılır. Güneşin iki halkası 590 ms içinde söner.
- Kelebek 760 ms boyunca kanat çırparak kavisli bir yol izler. Matkap taşıyorsa hedefe ulaştığında çalıştırır.
- Daha az parçacık ve hareket için **Ayarlar → Hafif animasyon** seçeneğini aç.

## Oyundan görüntüler

<p>
  <img src="screens/oyun.png" alt="8 × 9 taşlı ilk avlu ve bölüm hedefleri" width="300">
  <img src="screens/harita.png" alt="Güneş Kapısı bölge haritası" width="300">
</p>

## Oyun

- 200 bölüm, 20 çift aşamalı final, 220 tahta, 12 şekil ve 20 bölge. Gündüz ve gece çizimleri ile iki özgün müzik dönüşümlü kullanılır. Taşlar her yeni tahtada rastgele dağılır. Hedef, şekil ve engel düzeni bölümden gelir.
- Hamle için kaydır veya iki komşuya sırayla dokun. Üçlüler kırılır. Dörtlüler matkap, 2×2 kareler kelebek, L ve T güneş, beşli düz sıralar renkli küre oluşturur. Özel güce iki kez dokunabilir ya da komşusuyla değiştirebilirsin.
- Sarmaşığın yanında bir, kayanın yanında iki kez eşleştir. Mavi zemindeki taşı kırarak buzu aç. İdolün altını boşaltıp sütunun sonuna indir. Yeşil kareye bitişik bir taş kırarak çiçek yetiştir. Bir taşın komşuluğu sadece dört yönde değerlendirilir.
- Her bitiriş bir yıldız kazandırır. En az iki dalgalı zincir ve önerilen hamle hedefi birer ilave yıldız verir. Puan satırına dokunarak hedefi görebilirsin. 6 tahta rengi toplam yıldızla açılır. Çift aşamalı final bir mühür verir. Her tamamlanan hamle cihazda kaydedilir.
- Özel güçleri ve hedefleri görmek için oyun sırasında **Rehber → Birleşimler ve hedefler** menüsünü aç.

## Teknik yapı

- assets/engine.js bölüm planlarını, şekilleri, engelleri, güçleri, hedefleri, ipuçlarını ve düşüşleri yönetir. Aktif tahta geometrisini use(state) kurar. Aynı oturumda farklı bir kayıt açarken bu işlev çağrılmalıdır.
- assets/jewels.js gerçek zamanlı WebGL mineral, matkap, küre ve parçacık modellerini çizer. WebGL kullanılamıyorsa önceden çizilmiş taşlar ve sade efektler gösterilir. Yeni kelebek, güneş, idol, kaplamalar ve ışıklar Canvas 2D ile çizilir.
- assets/magic.js, assets/game.js, assets/style.css ve assets/index.html arayüzü, sesleri, kayıtları ve animasyonları yönetir. MainActivity.java çevrimdışı Android kabuğudur.
- music.py ve evening.py müzikleri yeniden üretir. Bunlar için NumPy, SciPy ve FFmpeg gerekir. Hazır sesler depoda bulunduğu için derlemede çalıştırılmaları gerekmez.
- Nunito yazı tipi için assets/OFL.txt dosyasına bak. İki özel arka plan bu oyun için yapay zekâyla üretildi.

## Derleme

JDK 17, Android SDK platform 35 ve build tools 35.0.0 ile Linux üzerinde JAVA_HOME ve ANDROID_HOME tanımla. zip ve openssl kurulu olmalı. bash build.sh komutuyla APK üret. OUTPUT belirtilmezse build klasörü kullanılır. Daha önceki kendi sürümünü güncellemek için aynı özel imza anahtarını ve parolayı bu klasörde kullan. Dosyalar yoksa yeni anahtar üretilir. Anahtar dosyalarını depoya ekleme. Yeni bir sürüm çıkarırken manifestteki versionCode değerini artır.

## Testler

- node check.cjs özel taş çiftleri, açılış dersleri, güneş darbesi ve kaya dayanıklılığını ve efekt zamanlamalarını sınar.
- node solve.cjs ve node solve.cjs 98721 bütün tahtaları iki rastgele diziyle çözer.
- node ui-test.cjs ekran ve ses aygıtları yerine test nesneleriyle 1. bölümden 200. bölüme kadar ilerlemeyi, dokunma koordinatlarını ve kayıtların açılmasını denetler.

Bu testler fiziksel telefonda ses ve performans ölçümü yapmaz.

## Geriye dönük uyumluluk

WebView sürümü 85'ten eskiyse uygulama yazılım çizimine geçer, sistem yazı tipini ve önceden çizilmiş taşları kullanır. Güncel WebView'da WebGL varsayılandır. Grafik bağlamı alınamazsa 2B çizim devreye girer.

## Paket doğrulama

- APK SHA-256 `2fa32bf647a43408dcb023a05d92a69723396cc11bd5cb66a2d7e80618ad53f4`
- İmza sertifikası SHA-256 `2ce10b2393e2108223185417bd0d5b302f560d9620f4ec78836a8623d53d11fd`

Özel imza anahtarı depoda bulunmaz. Kendi anahtarınla derlediğin APK, buradan indirdiğin sürümün üzerine kurulamaz.
