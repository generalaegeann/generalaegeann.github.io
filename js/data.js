/* ================================================================
   my_space.exe — İÇERİK DOSYASI
   ----------------------------------------------------------------
   Sitedeki tüm metinler, bağlantılar ve içerikler buradan gelir.
   Kod bilmeden güncellemek için sadece bu dosyayı düzenle:
   tırnak işaretlerinin ("...") içini değiştir, virgülleri silme.

   Boş bırakılan görseller ("") otomatik olarak retro bir
   yer tutucuyla gösterilir.
   ================================================================ */

window.SITE = {

  /* ---------- CANLI VERİ ----------
     Worker'ının adresini yaz (kurulum: SETUP.md). Doluysa TikTok son video,
     Letterboxd son log ve Spotify son çalınan şarkı otomatik güncellenir.
     Boşsa aşağıdaki elle girilmiş içerik görünür. */
  liveApi: "https://morning-waterfall-d3c3.ege-aksakal31.workers.dev/",

  /* ---------- PROFİL (user://me penceresi) ---------- */
  profile: {
    name: "user",
    avatar: "",                       // örn: "img/avatar.png"
    welcome: "// welcome\nmy digital space.\n\nfilmler, oyunlar, yazılar, rastgele düşünceler\nve internetin geri kalanı...",
    bio: "Burası kendini tanıttığın kısa açıklama. İki üç cümle yeterli: ne izlersin, ne oynarsın, internette nerede takılırsın.",
    about: [
      "Merhaba! Burası benim dijital masaüstüm. Bu metni js/data.js içinden değiştirebilirsin.",
      "Filmler, oyunlar, müzik ve internetin tuhaf köşeleri hakkında topladığım her şey burada duruyor."
    ],
    facts: [
      ["os", "my_space.exe v1.0"],
      ["location", "somewhere on the internet"],
      ["currently", "izliyor / oynuyor / dinliyor"],
      ["favorite die", "d20 (tek ve gerçek)"]
    ]
  },

  /* ---------- SOSYAL HESAPLAR (profil kartındaki butonlar) ----------
     icon: tiktok, letterboxd, spotify, youtube, instagram, x, steam, github */
  socials: [
    { icon: "tiktok",     label: "@generalaegean", url: "https://www.tiktok.com/@generalaegean" },
    { icon: "instagram",  label: "ege_aksakal",    url: "https://www.instagram.com/ege_aksakal/" },
    { icon: "letterboxd", label: "generalaegean",  url: "https://letterboxd.com/generalaegean/" },
    { icon: "steam",      label: "steam",          url: "https://steamcommunity.com/profiles/76561198416405256/" },
    { icon: "spotify",    label: "spotify",        url: "https://open.spotify.com/user/11178690426" }
  ],

  /* ---------- TikTok.exe ---------- */
  tiktok: {
    username: "@generalaegean",
    profileUrl: "https://www.tiktok.com/@generalaegean",
    latest: {
      caption: "Son videonun açıklaması buraya gelecek.",
      cover: "",                      // son videonun kapak görseli
      url: "https://www.tiktok.com/@generalaegean", // son videonun bağlantısı
      date: "2026-11-28"
    }
  },

  /* ---------- Letterboxd.exe ----------
     İlk sıradaki inceleme "son inceleme" olarak gösterilir.
     rating: 0–5 arası, yarım puan için .5 kullan. */
  letterboxd: {
    username: "generalaegean",
    profileUrl: "https://letterboxd.com/generalaegean/",
    reviews: [
      { film: "Stalker", year: 1979, rating: 4.5, poster: "", url: "https://letterboxd.com/",
        excerpt: "Örnek inceleme. Kendi Letterboxd incelemenden kısa bir alıntıyla değiştir.", date: "2026-11-30" },
      { film: "Paprika", year: 2006, rating: 4, poster: "", url: "https://letterboxd.com/",
        excerpt: "Örnek inceleme metni.", date: "2026-11-21" },
      { film: "The Matrix", year: 1999, rating: 5, poster: "", url: "https://letterboxd.com/",
        excerpt: "Örnek inceleme metni.", date: "2026-11-10" },
      { film: "Perfect Blue", year: 1997, rating: 4.5, poster: "", url: "https://letterboxd.com/",
        excerpt: "Örnek inceleme metni.", date: "2026-10-29" }
    ]
  },

  /* ---------- Spotify ----------
     embed: Spotify'da bir çalma listesinin / albümün / sanatçının
     "Paylaş > Bağlantıyı kopyala" adresini yapıştır
     (örn: https://open.spotify.com/playlist/XXXX). Doluysa
     Spotify'ın kendi oynatıcısı gösterilir; boşsa nowPlaying kartı. */
  spotify: {
    profileUrl: "https://open.spotify.com/user/11178690426",
    embed: "",
    label: "now playing",
    nowPlaying: { track: "Track Name", artist: "Artist Name", cover: "", url: "https://open.spotify.com/" },
    playlists: [
      { name: "late night signal", desc: "gece 3 kodlama müzikleri", url: "https://open.spotify.com/", embed: "" },
      { name: "rainy terminal", desc: "yağmurlu günler için", url: "https://open.spotify.com/", embed: "" }
    ]
  },

  /* ---------- Blog.exe ----------
     type: "thoughts" | "reviews" | "journal" */
  blog: {
    posts: [
      // { title: "İlk yazı", type: "thoughts", date: "2026-12-01", excerpt: "Kısa özet", url: "" }
    ]
  },

  /* ---------- status.log açılış mesajları ---------- */
  status: [
    "loading user profile........ OK",
    "mounting C:\\ARCHIVE......... OK",
    "mood: curious",
    "currently watching: something weird",
    "currently playing: one more turn"
  ],

  /* ---------- Links.exe ----------
     category: aşağıdaki kategorilerden biri (yenisi de yazılabilir)
     icon: tiktok, letterboxd, spotify, youtube, instagram, x, steam,
           github — ya da bir görsel adresi — ya da boş (harf ikonu)
     fav: true ise favorilerde ve ana sayfa kartında görünür */
  categories: ["Social", "Gaming", "Movies", "Music", "Reading", "Tools", "Websites", "Other"],
  links: [
    { name: "TikTok",           url: "https://www.tiktok.com/@generalaegean",   category: "Social",   icon: "tiktok",     fav: true },
    { name: "Instagram",        url: "https://www.instagram.com/ege_aksakal/",  category: "Social",   icon: "instagram",  fav: true },
    { name: "Pinterest",        url: "https://tr.pinterest.com/general_aegean/", category: "Social",  icon: "" },
    { name: "Steam",            url: "https://steamcommunity.com/profiles/76561198416405256/", category: "Gaming", icon: "steam", fav: true },
    { name: "Backloggd",        url: "https://backloggd.com/u/general_aegean/", category: "Gaming",   icon: "",           fav: true },
    { name: "BoardGameGeek",    url: "https://boardgamegeek.com/profile/General_aegean/games", category: "Gaming", icon: "" },
    { name: "itch.io",          url: "https://itch.io/",                        category: "Gaming",   icon: "" },
    { name: "Letterboxd",       url: "https://letterboxd.com/generalaegean/",   category: "Movies",   icon: "letterboxd", fav: true },
    { name: "IMDb",             url: "https://www.imdb.com/user/p.vnxbwoidyfarpfuariglrhghuq", category: "Movies", icon: "" },
    { name: "Serializd",        url: "https://www.serializd.com/user/generalaegean/profile", category: "Movies", icon: "" },
    { name: "MyAnimeList",      url: "https://myanimelist.net/profile/generalaegean", category: "Movies", icon: "", fav: true },
    { name: "Spotify",          url: "https://open.spotify.com/user/11178690426", category: "Music",    icon: "spotify",    fav: true },
    { name: "League of Comic Geeks", url: "https://leagueofcomicgeeks.com/profile/generalaegean/collection", category: "Reading", icon: "" },
    { name: "Goodreads",        url: "https://www.goodreads.com/",              category: "Reading",  icon: "" },
    { name: "Internet Archive", url: "https://archive.org/",                    category: "Websites", icon: "" },
    { name: "Wikipedia",        url: "https://www.wikipedia.org/",              category: "Websites", icon: "" }
  ],

  /* ---------- FATE.exe içerik havuzları ---------- */

  // 4 · WRONG TURN — rastgele web siteleri
  randomSites: [
    "https://neal.fun/",
    "https://www.windows93.net/",
    "https://theuselessweb.com/",
    "https://archive.org/web/",
    "https://www.spacejam.com/1996/"
  ],

  // 10 · HALF WAY THERE — film önerileri
  movies: [
    { title: "Ghost in the Shell", year: 1995, note: "Matrix'in büyük abisi.", url: "https://letterboxd.com/" },
    { title: "Dark City", year: 1998, note: "Gece hiç bitmiyor.", url: "https://letterboxd.com/" },
    { title: "eXistenZ", year: 1999, note: "Oyun mu, gerçek mi?", url: "https://letterboxd.com/" },
    { title: "Primer", year: 2004, note: "İki kez izlemen gerekecek.", url: "https://letterboxd.com/" }
  ],

  // 7 · MEMORY FRAGMENT — eski paylaşımlar / yazılar
  memories: [
    { title: "first_post.txt", date: "2009-03-14", text: "Örnek eski paylaşım. Buraya eski bir gönderini ya da notunu ekle.", url: "" },
    { title: "old_blog.html",  date: "2012-07-02", text: "Bir zamanlar yazılmış, unutulmuş bir şey.", url: "" }
  ],

  // 11 · SECRET MESSAGE
  secretMessages: [
    "> there is no spoon. ama kaşık çekmecesi hâlâ dolu.",
    "> bu sitede 1 gizli arşiv var. bulmak için şans gerekiyor.",
    "> sistem seni izlemiyor. sadece biraz merak ediyor."
  ],

  // 13 · GLITCH IN REALITY
  glitchMessages: [
    "> ...gördün mü? bir an her şey kaydı.",
    "> reality.dll yeniden yüklendi. bir şey eksik mi?",
    "> aynı kedi iki kez geçti."
  ],

  // 19 · THE PROPHECY
  prophecies: [
    "Bugün açtığın üçüncü sekme seni beklemediğin bir yere götürecek.",
    "Yakında bir film seni gece 2'ye kadar uyutmayacak.",
    "İzleme listen kısalmayacak. Ama bu iyi bir şey.",
    "Kaybettiğin bir şarkı yakında karşına çıkacak."
  ],

  // 16 · HIDDEN DIRECTORY — gizli bağlantı kategorisi
  hiddenDirectory: [
    { name: "secret_link_01", url: "https://www.windows93.net/", note: "gizli bağlantı — data.js'den değiştir" },
    { name: "secret_link_02", url: "https://neal.fun/",          note: "gizli bağlantı — data.js'den değiştir" }
  ],

  // 20 · NATURAL 20 — gizli arşiv
  hiddenArchive: [
    { title: "hidden_archive/01.txt", text: "Natural 20 atanlara özel içerik. Buraya gizli bir yazı, liste ya da bağlantı ekle.", url: "" },
    { title: "hidden_archive/02.lnk", text: "Gizli bir bağlantı.", url: "https://archive.org/" }
  ]
};
