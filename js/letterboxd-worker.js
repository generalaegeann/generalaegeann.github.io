/* my_space.exe — Letterboxd günlüğü Worker'ı (son 5 film)
   Ayrı, küçük bir Cloudflare Worker. Hiçbir değişken/secret gerekmez.
   Kullanıcı adını değiştirmek istersen aşağıdaki USER satırını düzenle. */

const USER = 'generalaegean';
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36';

const strip = (h) => h.replace(/<[^>]*>/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;|&#x27;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\s+/g, ' ').trim();
const tag = (x, name) => { const m = x.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`)); return m ? m[1].replace(/^<!\[CDATA\[|\]\]>$/g, '').trim() : ''; };

export default {
  async fetch(request, env) {
    const cors = {
      'Access-Control-Allow-Origin': (env && env.ALLOWED_ORIGIN) || '*',
      'Access-Control-Allow-Methods': 'GET, OPTIONS',
      'Cache-Control': 'public, max-age=120',
      'Content-Type': 'application/json; charset=utf-8'
    };
    if (request.method === 'OPTIONS') return new Response(null, { headers: cors });
    try {
      const user = (env && env.LETTERBOXD_USER) || USER;
      const r = await fetch(`https://letterboxd.com/${user}/rss/`, { headers: { 'User-Agent': UA }, cf: { cacheTtl: 300 } });
      if (!r.ok) return new Response(JSON.stringify({ error: 'letterboxd ' + r.status }), { status: 502, headers: cors });
      const xml = await r.text();
      const items = xml.split('<item>').slice(1).filter((i) => i.includes('<letterboxd:filmTitle>')).slice(0, 5);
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
      return new Response(JSON.stringify(reviews.length ? { ...reviews[0], reviews } : { reviews: [] }), { headers: cors });
    } catch (e) {
      return new Response(JSON.stringify({ error: 'hata' }), { status: 500, headers: cors });
    }
  }
};
