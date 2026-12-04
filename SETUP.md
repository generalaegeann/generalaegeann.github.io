# Canlı veri kurulumu (TikTok · Letterboxd · Spotify)

Tarayıcıdan doğrudan bu üç siteye bağlanılamaz (CORS + Spotify giriş gerektirir), bu yüzden
`worker.js` küçük bir ücretsiz Cloudflare Worker olarak çalışır; site 60 sn'de bir ona sorar.

## 1) Worker'ı oluştur
1. dash.cloudflare.com → Workers & Pages → Create → "Hello World" worker → Deploy
2. Edit code → içeriği `worker.js` ile değiştir → Deploy
3. Settings → Variables and Secrets → ekle:
   - `TIKTOK_USER` = generalaegean
   - `LETTERBOXD_USER` = generalaegean
   - `SPOTIFY_CLIENT_ID`, `SPOTIFY_CLIENT_SECRET`, `SPOTIFY_REFRESH_TOKEN` (secret) — aşağıda
4. Worker adresini (`https://....workers.dev/`) `js/data.js` içindeki `liveApi: ""` alanına yaz.

Letterboxd bu adımlarla hemen çalışır. TikTok otomatik bulunamazsa Worker'a `TIKTOK_VIDEO_URL`
değişkeni olarak son videonun adresini yaz (TikTok botlara kapalı olabiliyor).

## 1b) TikTok resmi API (KV ile)
Worker adresi aşağıda `WORKER` diye geçer (örn. `https://morning-waterfall-d3c3.ege-aksakal31.workers.dev`).

1. **KV oluştur:** Cloudflare → Storage & Databases → **KV** → Create → ad: `my-space-tiktok`
2. **Worker'a bağla:** Worker → Settings → **Bindings** → Add → KV namespace →
   Variable name: `TIKTOK_KV`, namespace: `my-space-tiktok` → Deploy
3. **developers.tiktok.com:** uygulama → **Sandbox** → Login Kit + Display API ekle,
   scope: `user.info.basic`, `video.list`. Login Kit → Web → **Redirect URI**:
   `WORKER/tiktok/callback` (birebir aynı, sonda `/` yok). Target users'a kendi hesabını ekle.
4. **Worker secret'ları:** `TIKTOK_CLIENT_KEY`, `TIKTOK_CLIENT_SECRET` (sandbox'taki değerler)
   ve `ADMIN_KEY` (kendin uydurduğun uzun bir şifre).
5. `worker.js`'i Worker'a yapıştır → Deploy.
6. Tarayıcıda aç: `WORKER/tiktok/login?key=ADMIN_KEY` → TikTok'ta izin ver →
   "✓ TikTok bağlandı" yazısını gör. Token'lar KV'ye kaydedilir ve kendiliğinden yenilenir.
7. `WORKER/` adresinde `"tiktok": {...}` dolu gelmeli (yanıt 5 dk önbellekte tutulur).

## 2) Spotify refresh token (bir kere)
1. developer.spotify.com/dashboard → Create app. Redirect URI: `http://127.0.0.1:8888/callback`
2. Tarayıcıda aç (CLIENT_ID'yi yaz):
   `https://accounts.spotify.com/authorize?client_id=CLIENT_ID&response_type=code&redirect_uri=http%3A%2F%2F127.0.0.1%3A8888%2Fcallback&scope=user-read-recently-played%20user-read-currently-playing`
3. İzin ver. Açılamayan sayfanın adresindeki `code=...` değerini kopyala.
4. Terminalde:
   `curl -X POST https://accounts.spotify.com/api/token -u CLIENT_ID:CLIENT_SECRET -d grant_type=authorization_code -d code=KOD -d redirect_uri=http://127.0.0.1:8888/callback`
5. Çıkan `refresh_token` değerini Worker'a `SPOTIFY_REFRESH_TOKEN` olarak ekle.
   (Client secret ve refresh token'ı kimseyle paylaşma, sadece Worker'da dursun.)
