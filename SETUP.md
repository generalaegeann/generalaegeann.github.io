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

Letterboxd bu adımlarla hemen çalışır (günlüğündeki son 10 film, yorumlarıyla). TikTok'ta Worker önce
sabitlenmiş videoyu, yoksa son videoyu bulmaya çalışır. TikTok botlara kapalı olabildiği için en güvenilir
yol, sabitlenmiş videonun adresini Worker'a `TIKTOK_VIDEO_URL` değişkeni olarak yazmaktır.

## 2) Spotify refresh token (bir kere)
1. developer.spotify.com/dashboard → Create app. Redirect URI: `http://127.0.0.1:8888/callback`
2. Tarayıcıda aç (CLIENT_ID'yi yaz):
   `https://accounts.spotify.com/authorize?client_id=CLIENT_ID&response_type=code&redirect_uri=http%3A%2F%2F127.0.0.1%3A8888%2Fcallback&scope=user-read-recently-played%20user-read-currently-playing`
3. İzin ver. Açılamayan sayfanın adresindeki `code=...` değerini kopyala.
4. Terminalde:
   `curl -X POST https://accounts.spotify.com/api/token -u CLIENT_ID:CLIENT_SECRET -d grant_type=authorization_code -d code=KOD -d redirect_uri=http://127.0.0.1:8888/callback`
5. Çıkan `refresh_token` değerini Worker'a `SPOTIFY_REFRESH_TOKEN` olarak ekle.
   (Client secret ve refresh token'ı kimseyle paylaşma, sadece Worker'da dursun.)
