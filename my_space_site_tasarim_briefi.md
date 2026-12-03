# my_space.exe --- Kişisel Web Sitesi Tasarım Dosyası

> **Proje türü:** Kişisel link merkezi, dijital vitrin ve içerik arşivi\
> **Tasarım yönü:** 2000'ler internet kültürü + Matrix atmosferi + eski
> masaüstü işletim sistemi arayüzü\
> **Durum:** Tasarım konsepti ve temel özellikler belirlendi; içerikler,
> bağlantılar ve teknik entegrasyonlar daha sonra netleştirilecek.

------------------------------------------------------------------------

## 1. Projenin amacı

`my_space.exe`, kullanıcının internetteki bağlantılarını, sosyal medya
hesaplarını, içeriklerini ve kişisel arşivini tek bir kişisel web
sitesinde toplar.

Site sıradan bir bağlantı listesi gibi görünmemeli. Eski bir bilgisayar
masaüstü veya 2000'lerin kişisel internet sayfası hissi vermeli.
Ziyaretçi, sanki kullanıcının dijital dünyasındaki programları açıyormuş
gibi bölümler arasında gezebilmeli.

Temel yaklaşım:

-   Kişisel ve özgün bir ana sayfa.
-   Uygulama/program pencereleri gibi görünen kartlar.
-   Sosyal medya ve içerik platformlarına ait logolar.
-   Bağlantıları kategorilere ayıran bir arşiv.
-   Sol üstte etkileşimli bir D20 zar.
-   Alt bölümde Spotify ile ilişkilendirilecek müzik paneli.
-   İleride yazılar eklenebilecek bir blog alanı.

## 2. Görsel kimlik ve atmosfer

### Genel estetik

Saf neon/cyberpunk görünümünden kaçınılmalı. Hedef, Matrix'in karanlık
dijital atmosferini 2000'lerin masaüstü ve internet tasarımıyla
birleştirmek.

Referans hissi:

-   2000'lerin kişisel web siteleri ve masaüstü arayüzleri
-   Eski Windows program pencereleri
-   Matrix tarzı kod ve dijital yağmur
-   Retro bilgisayar terminalleri
-   Hafif CRT/ekran çizgileri ve piksel efektleri
-   Metalik, kabartmalı veya bevel kenarlıklar

### Renk paleti

Siyah ve koyu tonlar ana zemin olmalı. Yeşil, turuncu ve mor dengeli
vurgu renkleri olarak kullanılmalı. Her alan fosforlu yeşil veya yoğun
neon olmamalı.

  Renk        Önerilen kullanım
  ----------- ------------------------------------------
  `#050805`   Ana arka plan
  `#0B160E`   Kart ve pencere içleri
  `#00FF41`   Matrix yeşili; sınırlı vurgu
  `#39B95D`   İkincil yeşil
  `#A0B8A5`   Açıklama ve ikincil metin
  `#8B65B8`   Mor pencere başlıkları ve detaylar
  `#FF984C`   Turuncu vurgu, bağlantı ve özel durumlar

### Tipografi ve arayüz detayları

-   Başlık ve terminal metinlerinde monospace yazı tipleri.
-   Pencere başlıklarında eski masaüstü programı hissi.
-   Küçült, büyüt ve kapat düğmelerini andıran pencere kontrolleri.
-   İnce tarama çizgileri ve hafif görüntü bozulmaları.
-   Animasyonlar dikkat çekici ama içerik okumayı zorlaştırmayacak kadar
    ölçülü olmalı.
-   Matrix yağmuru arka planda hafif kullanılmalı; ana içeriğin önüne
    geçmemeli.

## 3. Ana sayfa yerleşimi

Paylaşılan görsel taslak temel yerleşim referansıdır.

### Üst menü çubuğu

-   Sol tarafta küçük profil/avatar simgesi ve `my_space.exe` yazısı.
-   Menü öğeleri: `File`, `Edit`, `View`, `Links`, `Help`.
-   Sağ tarafta ses simgesi ve retro tarih/saat göstergesi.
-   Tarih ve saat gerçek zamanlı gösterilebilir; görseldeki tarih
    yalnızca taslak örneğidir.

### Sol sütun

1.  **D20 alanı:** Sol üstte büyük ve tıklanabilir D20 zar.
2.  **Ana gezinme menüsü:**
    -   Home
    -   Links
    -   Blog
    -   Media
    -   About
3.  **Dekoratif mini pencere:** Matrix gözü veya dijital görüntü gibi
    küçük bir görsel panel. İşlevsel olmak zorunda değil.

### Üst ana profil penceresi

-   Pencere adı: `user://me`
-   Profil görseli.
-   Kısa karşılama metni.
-   Kullanıcının kendisini tanıttığı kısa açıklama.
-   Sağ tarafta tel kafes dünya küresi veya benzeri dijital görsel.

Örnek metin (sonradan değiştirilebilir):

``` text
// welcome
my digital space.

filmler, oyunlar, yazılar, rastgele düşünceler
ve internetin geri kalanı...
```

### Ana içerik kartları

Kartlar eski masaüstü uygulamaları gibi görünmeli:

-   `TikTok.exe`
-   `Letterboxd.exe`
-   `Blog.exe`
-   `Links.exe`

Kartlarda platform logosu, kısa açıklama, görsel/kapak ve ilgili sayfaya
giden bağlantı bulunabilir.

### Alt durum ve müzik paneli

-   Pencere adı: `status.log`
-   Sistem durumu veya kısa durum mesajları.
-   Sağ tarafta Spotify müzik alanı.
-   Albüm kapağı, şarkı adı, sanatçı ve Spotify'a gitme bağlantısı.
-   Oynatma kontrolleri yalnızca entegrasyon teknik olarak
    destekleniyorsa gösterilmeli.

### Alt görev çubuğu

Eski masaüstü görev çubuğu görünümü kullanılabilir. Start düğmesi ve
birkaç retro ikon dekoratif veya site içi gezinme kısayolu olabilir.

## 4. Ana bölümler ve işlevleri

### TikTok.exe

-   TikTok logosu ve son paylaşım alanı.
-   Son videonun kapağı/önizlemesi.
-   Kullanıcı adı ve paylaşım bağlantısı.
-   Mümkünse son paylaşım otomatik güncellenir.
-   Otomatik veri çekme mümkün değilse içerik elle güncellenebilir.

### Letterboxd.exe

-   Letterboxd logosu.
-   Son film incelemesi.
-   Film posteri, film adı, yıl ve verilen puan.
-   İncelemeden kısa bir alıntı veya özet.
-   Tıklanınca ilgili Letterboxd incelemesine gider.
-   Mümkünse son incelemeler otomatik güncellenir; uygun veri erişimi
    yoksa elle yönetilebilir.

### Blog.exe

Blog bölümü için fikir var ancak kullanıcı henüz düzenli yazı yazmaya
başlamadı. Bu nedenle bölüm şimdilik tasarımda yer alabilir; içerik
eklemek zorunlu değil.

İleride şu içerik türleri kullanılabilir:

-   **Thoughts:** Kısa düşünceler.
-   **Reviews:** Film, oyun, kitap ve diğer incelemeler.
-   **Journal:** Daha uzun kişisel yazılar.

Blog kartı, yazılar hazır olana kadar kısa bir tanıtım veya "coming
soon" görünümü taşıyabilir.

### Links.exe

Kullanıcının çok sayıda bağlantısı bulunacak. Bağlantıların sayısı ve
kategorileri daha sonra kullanıcı tarafından verilecek.

Planlanan özellikler:

-   Uygulama ve site logolarıyla kare bağlantı kartları.
-   Kategorilere ayrılmış bağlantı arşivi.
-   Arama alanı.
-   Favorilere ekleme.
-   Bağlantı ekleme, düzenleme ve silme.
-   Bağlantıları sürükleyerek sıralama (uygulanabilirse).
-   Kartlara tıklanınca ilgili siteyi açma.

Önerilen kategori fikirleri (kesinleşmedi):

-   Social
-   Gaming
-   Movies
-   Music
-   Reading
-   Tools
-   Websites
-   Other

Kategoriler, kullanıcı bağlantı sayısını ve listesini paylaştıktan sonra
kesinleştirilecek.

### Spotify / müzik paneli

Sağ alt bölümdeki müzik paneli korunacak.

Hedeflenen görünüm:

-   Albüm kapağı
-   Şarkı adı
-   Sanatçı
-   Spotify'a açma bağlantısı
-   Mümkünse o anda dinlenen parçanın canlı bilgisi

Spotify entegrasyonu için Spotify API ve kullanıcı yetkilendirmesi
gerekebilir. Şu anki dinleme bilgisini almak için uygun Spotify erişim
izinleri ve hesap koşulları kontrol edilmeli. Daha kolay alternatif
olarak belirli bir çalma listesini veya sanatçıyı Spotify Embed ile
göstermek. Gerçek oynatma kontrolleri, yalnızca desteklenen Spotify
entegrasyonu varsa sunulmalı.

## 5. D20 --- FATE.exe

D20, sitenin imza özelliğidir. Başka zar türleri eklenmeyecek; yalnızca
tek bir D20 bulunacak.

### Temel davranış

-   Zar sol üst köşede sürekli görünür.
-   Zar tıklanınca 3 boyutlu dönme/yuvarlanma animasyonu oynar.
-   Sonuç 1--20 arasında adil ve rastgele seçilir.
-   Aynı sayının arka arkaya gelmesi mümkündür.
-   Her sonucun kendine ait başlığı, kısa metni ve olayı bulunur.
-   Bazı sonuçlar site içindeki bölümlere veya harici bağlantılara
    yönlendirebilir.
-   Atış geçmişi `ROLL HISTORY.log` benzeri bir alanda gösterilebilir.
-   1 ve 20 özel animasyonlara sahiptir.

### Önerilen sonuç tablosu

Aşağıdaki tablo ilk içerik taslağıdır; bağlantılar eklendikçe bazı
sonuçlar gerçek kişisel bağlantılara yönlendirilecek.

  ------------------------------------------------------------------------
                           D20 Başlık                Olay / davranış
  ---------------------------- --------------------- ---------------------
                             1 SYSTEM FAILURE        Özel kritik
                                                     başarısızlık
                                                     animasyonu;
                                                     `ERROR 001` mesajı.

                             2 LOST SIGNAL           Aradığın bağlantı şu
                                                     anda kayıp.

                             3 CORRUPTED DATA        Bozulmuş dosya
                                                     efektiyle rastgele
                                                     bir arşiv açılır.

                             4 WRONG TURN            Rastgele bir web
                                                     sitesi açılır.

                             5 BAD OMEN              Şansın pek yanında
                                                     değil; rastgele bir
                                                     film incelemesi
                                                     gösterilir.

                             6 NEW CONNECTION        Rastgele bir sosyal
                                                     medya bağlantısı
                                                     açılır.

                             7 MEMORY FRAGMENT       Eski bir paylaşım
                                                     veya yazı gösterilir.

                             8 UNEXPECTED VISITOR    Rastgele bir oyun
                                                     bağlantısı
                                                     keşfedilir.

                             9 TRANSMISSION RECEIVED Spotify çalma
                                                     listelerinden biri
                                                     açılır.

                            10 HALF WAY THERE        Rastgele bir film
                                                     önerilir.

                            11 SECRET MESSAGE        Gizli bir sistem
                                                     mesajı gösterilir.

                            12 NEW DISCOVERY         Daha önce ziyaret
                                                     edilmemiş bir
                                                     bağlantı açılır.

                            13 GLITCH IN REALITY     Kısa ekran bozulması
                                                     ve gizli mesaj
                                                     gösterilir.

                            14 DEJA VU               Rastgele bir
                                                     Letterboxd incelemesi
                                                     tekrar gösterilir.

                            15 THE ARCHIVIST         Arşivden rastgele bir
                                                     içerik seçilir.

                            16 HIDDEN DIRECTORY      Gizli bağlantı
                                                     kategorisi açılır.

                            17 ALTERNATE REALITY     Ana sayfanın
                                                     alternatif renk
                                                     düzeni kısa
                                                     süreliğine
                                                     etkinleşir.

                            18 SYSTEM OVERRIDE       Özel animasyonla
                                                     rastgele bir içerik
                                                     açılır.

                            19 THE PROPHECY          Kullanıcıya özel bir
                                                     kehanet mesajı
                                                     gösterilir.

                            20 NATURAL 20            Kritik başarı
                                                     animasyonu ve gizli
                                                     arşive erişim.
  ------------------------------------------------------------------------

### Natural 1 --- Critical Failure animasyonu

1.  Zar hızla dönmeye başlar.
2.  Ekran aniden donar.
3.  Görüntü yatay çizgilerle bozulur.
4.  Kırmızı-turuncu `ERROR 001` yazısı belirir.
5.  Zarın çevresinde pikseller dağılır.
6.  Eski bilgisayar hata sesi çalar (ses tercihi ve tarayıcı izni
    uygunsa).
7.  Terminal mesajı görünür:

``` text
FATAL ERROR:
REALITY.EXE HAS STOPPED RESPONDING.

The system recommends trying again.
```

### Natural 20 --- Critical Success animasyonu

1.  Arka plandaki Matrix yağmuru durur.
2.  Zar havaya yükselir ve yavaşça kendi ekseninde döner.
3.  Etrafında mor ve turuncu ışık halkaları oluşur.
4.  Zar 20 yüzü yukarı bakacak şekilde durur.
5.  Ekranda kısa bir parlama gerçekleşir.
6.  Mor ve turuncu piksellerle özel bir patlama efekti oluşur.
7.  Gizli arşiv penceresi açılır.

Mesaj:

``` text
SYSTEM OVERRIDE:
ACCESS GRANTED.

YOU HAVE BROKEN THE SYSTEM.

Congratulations. Today, probability is on your side.
Access to the hidden archive has been granted.
```

### Diğer sonuçların animasyonu

2--19 arası sonuçlarda standart zar atış animasyonu oynar. Sonuç
belirdiğinde ilgili başlık ve olaya özel küçük bir görsel efekt veya
pencere açılır.

### D20 olasılığı

Tercih edilen sistem gerçek D20 olasılığıdır:

-   Her sayı için eşit olasılık: %5.
-   Natural 1: %5.
-   Natural 20: %5.
-   Kritik sonuçlar ağırlıklı veya hileli olmamalı.

### Atış geçmişi

Son atışlar tarih/saat, zar sonucu, olay başlığı ve tetiklenen eylemle
birlikte gösterilebilir. Geçmişin kalıcı tutulması istenirse tarayıcı
depolaması veya bir veritabanı seçilmelidir.

## 6. Teknik ve işlevsel gereksinimler

-   Site masaüstünde görsel taslağa mümkün olduğunca yakın olmalı.
-   Mobil cihazlarda kartlar ve pencereler uygun şekilde yeniden
    düzenlenmeli.
-   Link arşivi kullanıcı tarafından kod değiştirmeden yönetilebilmeli.
-   Harici bağlantılar doğru hedefe gitmeli.
-   TikTok ve Letterboxd verileri için otomatik güncelleme olanağı
    araştırılmalı; API veya erişim kısıtları varsa manuel güncelleme
    alternatifi sunulmalı.
-   Spotify için Embed veya Spotify API seçenekleri değerlendirilmeli.
-   D20 sonucu istemci tarafında güvenilir rastgele sayı üretimiyle
    seçilmeli.
-   Animasyonlar performansı ve erişilebilirliği olumsuz etkilememeli.
-   Kullanıcı hareket azaltma tercihi etkinse yoğun animasyonlar
    azaltılmalı.
-   Sesler varsayılan olarak kapalı olabilir; ses çalmak için kullanıcı
    etkileşimi istenmeli.

## 7. Henüz netleşmeyen konular

1.  Links.exe içindeki bağlantıların toplam sayısı.
2.  Bağlantıların kategorileri ve her kategorideki bağlantılar.
3.  TikTok hesabı ve son paylaşım bilgisinin nasıl alınacağı.
4.  Letterboxd hesabı ve incelemelerin nasıl gösterileceği.
5.  Spotify bağlantı yöntemi: canlı dinleme bilgisi mi, gömülü çalma
    listesi mi?
6.  Blog bölümünün ilk sürümde aktif olup olmayacağı.
7.  Gizli arşivde hangi özel içeriklerin bulunacağı.
8.  Profil görseli, kullanıcı adı ve karşılama metni.
9.  Site adı `my_space.exe` olarak kalacak mı?

------------------------------------------------------------------------

## 8. Tasarımın kısa özeti

`my_space.exe`, 2000'lerin kişisel internet kültüründen ilham alan,
Matrix atmosferli bir kişisel web merkezidir. Siyah ve koyu arka plan;
yeşil, mor ve turuncu vurgular; eski masaüstü pencereleri, terminal
yazıları, CRT detayları ve retro görev çubuğu kullanır.

Ana sayfa TikTok, Letterboxd, Blog, Links ve Spotify alanlarını içerir.
Sol üstteki D20, `FATE.exe` adlı rastgele olay sistemini çalıştırır. Her
zar sonucu küçük bir olay veya bağlantı üretir; Natural 1 ve Natural 20
ise özel animasyonlara sahiptir.

**Ana tasarım ilkesi:** Site, sadece bağlantıların listelendiği bir
sayfa değil; kullanıcının dijital dünyası içinde dolaşılan,
keşfedilebilir ve kendine özgü bir masaüstü deneyimi olmalıdır.
