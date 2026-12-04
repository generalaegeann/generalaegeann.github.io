/* my_space.exe — canlı veri Worker'ı (Cloudflare Workers, ücretsiz)
   GET → { tiktok, letterboxd, spotify }  (her biri bağımsız; hata olanı null döner)

   Ayarlar (Worker > Settings > Variables and Secrets):
     TIKTOK_USER          generalaegean
     LETTERBOXD_USER      generalaegean
     SPOTIFY_CLIENT_ID    (secret)
     SPOTIFY_CLIENT_SECRET(secret)
     SPOTIFY_REFRESH_TOKEN(secret)
     TIKTOK_CLIENT_KEY    (secret) developers.tiktok.com → uygulama / sandbox
     TIKTOK_CLIENT_SECRET (secret)
     ADMIN_KEY            (secret) /tiktok/login'i sadece senin açabilmen için uzun rastgele bir şifre
     TIKTOK_KV            (binding) KV namespace — Settings → Bindings → KV namespace
     TIKTOK_VIDEO_URL     (opsiyonel) API bağlı değilse son videonun adresi
     ALLOWED_ORIGIN       (opsiyonel) sitenin adresi, örn. https://siten.com
*/

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36';

const strip = (h) => h.replace(/<[^>]*>/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;|&#x27;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\s+/g, ' ').trim();
const tag = (x, name) => { const m = x.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`)); return m ? m[1].replace(/^<!\[CDATA\[|\]\]>$/g, '').trim() : ''; };

/* ---------- Letterboxd: RSS'teki ilk film kaydı ---------- */
async function letterboxd(env) {
  const user = env.LETTERBOXD_USER || 'generalaegean';
  const r = await fetch(`https://letterboxd.com/${user}/rss/`, { headers: { 'User-Agent': UA }, cf: { cacheTtl: 300 } });
  if (!r.ok) return null;
  const xml = await r.text();
  const items = xml.split('<item>').slice(1);
  const it = items.find((i) => i.includes('<letterboxd:filmTitle>'));
  if (!it) return null;
  const desc = tag(it, 'description');
  const img = (desc.match(/<img[^>]+src="([^"]+)"/) || [])[1] || '';
  let excerpt = strip(desc.replace(/<p><img[^>]*\/?>\s*<\/p>/, ''));
  if (/^Watched on /i.test(excerpt)) excerpt = '';
  const rating = parseFloat(tag(it, 'letterboxd:memberRating'));
  return {
    film: tag(it, 'letterboxd:filmTitle'),
    year: parseInt(tag(it, 'letterboxd:filmYear'), 10) || '',
    rating: Number.isFinite(rating) ? rating : 0,
    poster: img,
    url: tag(it, 'link'),
    excerpt: excerpt.slice(0, 220),
    date: tag(it, 'letterboxd:watchedDate') || ''
  };
}

/* ---------- Spotify: şu an çalan, yoksa son çalınan ---------- */
async function spotify(env) {
  if (!env.SPOTIFY_REFRESH_TOKEN) return null;
  const tr = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: {
      Authorization: 'Basic ' + btoa(`${env.SPOTIFY_CLIENT_ID}:${env.SPOTIFY_CLIENT_SECRET}`),
      'Content-Type': 'application/x-www-form-urlencoded'
    },
    body: new URLSearchParams({ grant_type: 'refresh_token', refresh_token: env.SPOTIFY_REFRESH_TOKEN })
  });
  if (!tr.ok) return null;
  const { access_token } = await tr.json();
  const h = { Authorization: `Bearer ${access_token}` };
  const shape = (t, live) => t && ({
    track: t.name,
    artist: (t.artists || []).map((a) => a.name).join(', '),
    cover: ((t.album && t.album.images) || [])[1]?.url || ((t.album && t.album.images) || [])[0]?.url || '',
    url: (t.external_urls && t.external_urls.spotify) || '',
    live
  });
  const cur = await fetch('https://api.spotify.com/v1/me/player/currently-playing', { headers: h });
  if (cur.status === 200) {
    const d = await cur.json();
    if (d && d.is_playing && d.item && d.currently_playing_type === 'track') return shape(d.item, true);
  }
  const rec = await fetch('https://api.spotify.com/v1/me/player/recently-played?limit=1', { headers: h });
  if (!rec.ok) return null;
  const d = await rec.json();
  return shape(d.items && d.items[0] && d.items[0].track, false);
}

/* ---------- TikTok resmi API (KV'de saklanan token ile) ----------
   /tiktok/login?key=ADMIN_KEY  → TikTok izin ekranına yönlendirir
   /tiktok/callback             → kodu token'a çevirir, KV'ye yazar
   Token'lar KV'de durur çünkü TikTok her yenilemede yeni refresh_token verebilir. */
const TT_AUTH = 'https://www.tiktok.com/v2/auth/authorize/';
const TT_TOKEN = 'https://open.tiktokapis.com/v2/oauth/token/';
const ttRedirect = (req) => new URL('/tiktok/callback', req.url).toString();
const page = (msg, status = 200) => new Response(
  `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><body style="background:#050805;color:#00FF41;font:16px monospace;padding:24px">${msg}</body>`,
  { status, headers: { 'Content-Type': 'text/html; charset=utf-8' } });

async function ttTokenRequest(env, params, prev = {}) {
  const r = await fetch(TT_TOKEN, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded', 'Cache-Control': 'no-cache' },
    body: new URLSearchParams({ client_key: env.TIKTOK_CLIENT_KEY, client_secret: env.TIKTOK_CLIENT_SECRET, ...params })
  });
  const d = await r.json().catch(() => ({}));
  if (!d.access_token) throw new Error(d.error_description || d.error || `token ${r.status}`);
  const now = Date.now();
  const t = {
    access_token: d.access_token,
    refresh_token: d.refresh_token || prev.refresh_token,
    expires_at: now + ((d.expires_in || 86400) - 300) * 1000,
    refresh_expires_at: d.refresh_expires_in ? now + d.refresh_expires_in * 1000 : prev.refresh_expires_at,
    open_id: d.open_id || prev.open_id
  };
  await env.TIKTOK_KV.put('tokens', JSON.stringify(t));
  return t;
}

async function ttAccessToken(env) {
  const t = await env.TIKTOK_KV.get('tokens', 'json');
  if (!t) return null;
  if (Date.now() < t.expires_at) return t.access_token;
  const n = await ttTokenRequest(env, { grant_type: 'refresh_token', refresh_token: t.refresh_token }, t);
  return n.access_token;
}

async function tiktokApi(env) {
  if (!env.TIKTOK_KV || !env.TIKTOK_CLIENT_KEY) return null;
  const cached = await env.TIKTOK_KV.get('latest', 'json');
  if (cached) return cached;
  const token = await ttAccessToken(env);
  if (!token) return null;
  const r = await fetch('https://open.tiktokapis.com/v2/video/list/?fields=id,title,video_description,cover_image_url,share_url,create_time', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ max_count: 1 })
  });
  if (!r.ok) return null;
  const d = await r.json();
  const v = d.data && d.data.videos && d.data.videos[0];
  if (!v) return null;
  const user = env.TIKTOK_USER || 'generalaegean';
  const out = {
    url: `https://www.tiktok.com/@${user}/video/${v.id}`,
    caption: (v.title || v.video_description || '').slice(0, 200),
    cover: v.cover_image_url || '',
    date: v.create_time ? new Date(v.create_time * 1000).toISOString().slice(0, 10) : ''
  };
  await env.TIKTOK_KV.put('latest', JSON.stringify(out), { expirationTtl: 300 });
  return out;
}

async function tiktokRoutes(request, env, path) {
  if (!env.TIKTOK_KV) return page('TIKTOK_KV bağlı değil (Settings → Bindings).', 500);
  const url = new URL(request.url);
  if (path === '/tiktok/login') {
    if (!env.ADMIN_KEY || url.searchParams.get('key') !== env.ADMIN_KEY) return page('Yetkisiz.', 403);
    const state = crypto.randomUUID();
    await env.TIKTOK_KV.put(`state:${state}`, '1', { expirationTtl: 600 });
    const q = new URLSearchParams({
      client_key: env.TIKTOK_CLIENT_KEY, scope: 'user.info.basic,video.list',
      response_type: 'code', redirect_uri: ttRedirect(request), state
    });
    return Response.redirect(`${TT_AUTH}?${q}`, 302);
  }
  if (path === '/tiktok/callback') {
    const state = url.searchParams.get('state') || '';
    if (url.searchParams.get('error')) return page(`TikTok hatası: ${url.searchParams.get('error_description') || url.searchParams.get('error')}`, 400);
    if (!state || !(await env.TIKTOK_KV.get(`state:${state}`))) return page('Geçersiz veya süresi dolmuş istek. /tiktok/login ile tekrar dene.', 400);
    await env.TIKTOK_KV.delete(`state:${state}`);
    try {
      await ttTokenRequest(env, { code: url.searchParams.get('code'), grant_type: 'authorization_code', redirect_uri: ttRedirect(request) });
      await env.TIKTOK_KV.delete('latest');
      return page('✓ TikTok bağlandı. Bu sekmeyi kapatabilirsin.');
    } catch (e) {
      return page(`Token alınamadı: ${e.message}`, 500);
    }
  }
  return page('Bulunamadı.', 404);
}

/* ---------- TikTok yedek yol: profil sayfasından id bul → oEmbed ---------- */
async function tiktok(env) {
  try { const a = await tiktokApi(env); if (a) return a; } catch (e) { /* yedeğe düş */ }
  const user = env.TIKTOK_USER || 'generalaegean';
  let url = env.TIKTOK_VIDEO_URL || '';
  if (!url) {
    try {
      const r = await fetch(`https://www.tiktok.com/@${user}`, { headers: { 'User-Agent': UA, 'Accept-Language': 'en-US,en;q=0.9' }, cf: { cacheTtl: 600 } });
      const html = await r.text();
      const ids = [...html.matchAll(/\/video\/(\d{15,20})/g)].map((m) => m[1]);
      if (ids.length) {
        /* sabitlenmiş videolar karışabilir; en yeni (en büyük) id'yi al */
        const newest = ids.reduce((a, b) => (BigInt(a) > BigInt(b) ? a : b));
        url = `https://www.tiktok.com/@${user}/video/${newest}`;
      }
    } catch (e) { /* aşağıda null */ }
  }
  if (!url) return null;
  const idm = url.match(/\/video\/(\d+)/);
  const date = idm ? new Date(Number(BigInt(idm[1]) >> 32n) * 1000).toISOString().slice(0, 10) : '';
  const o = await fetch(`https://www.tiktok.com/oembed?url=${encodeURIComponent(url)}`, { headers: { 'User-Agent': UA } });
  if (!o.ok) return { url, caption: '', cover: '', date };
  const d = await o.json();
  return { url, caption: (d.title || '').slice(0, 200), cover: d.thumbnail_url || '', date };
}

export default {
  async fetch(request, env) {
    const cors = {
      'Access-Control-Allow-Origin': env.ALLOWED_ORIGIN || '*',
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Cache-Control': 'public, max-age=60'
    };
    if (request.method === 'OPTIONS') return new Response(null, { headers: cors });
    const path = new URL(request.url).pathname;
    if (path.startsWith('/tiktok/')) return tiktokRoutes(request, env, path);
    const safe = (p) => p.catch(() => null);
    const [lb, sp, tt] = await Promise.all([safe(letterboxd(env)), safe(spotify(env)), safe(tiktok(env))]);
    return new Response(JSON.stringify({ letterboxd: lb, spotify: sp, tiktok: tt }), {
      headers: { ...cors, 'Content-Type': 'application/json; charset=utf-8' }
    });
  }
};
