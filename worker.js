/* my_space.exe — canlı veri Worker'ı (Cloudflare Workers, ücretsiz)
   GET → { tiktok, letterboxd, spotify }  (her biri bağımsız; hata olanı null döner)

   Ayarlar (Worker > Settings > Variables and Secrets):
     TIKTOK_USER          generalaegean
     LETTERBOXD_USER      generalaegean
     SPOTIFY_CLIENT_ID    (secret)
     SPOTIFY_CLIENT_SECRET(secret)
     SPOTIFY_REFRESH_TOKEN(secret)
     TIKTOK_VIDEO_URL     (opsiyonel) sabitlenmiş videonun adresi; otomatik bulma çalışmazsa en güvenilir yol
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
  const items = xml.split('<item>').slice(1).filter((i) => i.includes('<letterboxd:filmTitle>')).slice(0, 10);
  if (!items.length) return null;
  const reviews = items.map((it) => {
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
      excerpt: excerpt.slice(0, 280),
      date: tag(it, 'letterboxd:watchedDate') || ''
    };
  });
  return { ...reviews[0], reviews };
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

/* ---------- TikTok: sabitlenmiş video, yoksa son video (profil sayfası → oEmbed) ---------- */
async function tiktok(env) {
  const user = env.TIKTOK_USER || 'generalaegean';
  let url = env.TIKTOK_VIDEO_URL || '';   /* elle verilen adres = sabitlenmiş video */
  let pinned = !!url;
  if (!url) {
    try {
      const r = await fetch(`https://www.tiktok.com/@${user}`, { headers: { 'User-Agent': UA, 'Accept-Language': 'en-US,en;q=0.9' }, cf: { cacheTtl: 600 } });
      const html = await r.text();
      const items = [];
      const sc = html.match(/<script id="__UNIVERSAL_DATA_FOR_REHYDRATION__"[^>]*>([\s\S]*?)<\/script>/);
      if (sc) {
        try {
          (function walk(o) {
            if (!o || typeof o !== 'object') return;
            if (Array.isArray(o)) { o.forEach(walk); return; }
            if (o.id && /^\d{15,20}$/.test(String(o.id)) && ('video' in o || 'desc' in o)) {
              items.push({ id: String(o.id), pinned: !!(o.isPinnedItem || o.isPinned || o.pinned) });
            }
            Object.values(o).forEach(walk);
          })(JSON.parse(sc[1]));
        } catch (e) { /* regex'e düş */ }
      }
      if (!items.length) {
        [...html.matchAll(/\/video\/(\d{15,20})/g)].forEach((m) => items.push({ id: m[1], pinned: false }));
      }
      const big = (a, b) => (BigInt(a) > BigInt(b) ? a : b);
      const pins = items.filter((i) => i.pinned).map((i) => i.id);
      if (pins.length) { url = `https://www.tiktok.com/@${user}/video/${pins.reduce(big)}`; pinned = true; }
      else if (items.length) { url = `https://www.tiktok.com/@${user}/video/${items.map((i) => i.id).reduce(big)}`; }
    } catch (e) { /* aşağıda null */ }
  }
  if (!url) return null;
  const idm = url.match(/\/video\/(\d+)/);
  const date = idm ? new Date(Number(BigInt(idm[1]) >> 32n) * 1000).toISOString().slice(0, 10) : '';
  const o = await fetch(`https://www.tiktok.com/oembed?url=${encodeURIComponent(url)}`, { headers: { 'User-Agent': UA } });
  if (!o.ok) return { url, caption: '', cover: '', date, pinned };
  const d = await o.json();
  return { url, caption: (d.title || '').slice(0, 200), cover: d.thumbnail_url || '', date, pinned };
}

export default {
  async fetch(request, env) {
    const cors = {
      'Access-Control-Allow-Origin': env.ALLOWED_ORIGIN || '*',
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Cache-Control': 'public, max-age=60'
    };
    if (request.method === 'OPTIONS') return new Response(null, { headers: cors });
    const safe = (p) => p.catch(() => null);
    const [lb, sp, tt] = await Promise.all([safe(letterboxd(env)), safe(spotify(env)), safe(tiktok(env))]);
    return new Response(JSON.stringify({ letterboxd: lb, spotify: sp, tiktok: tt }), {
      headers: { ...cors, 'Content-Type': 'application/json; charset=utf-8' }
    });
  }
};
