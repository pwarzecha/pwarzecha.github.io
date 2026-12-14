// Fetches live store stats (rating, rating count, downloads) for the games on the page
// and writes stats.json, which index.html reads. Run daily by .github/workflows/stats.yml.
// No dependencies: Node 20+ (built-in fetch).
import { writeFileSync } from 'node:fs';

// Google Play shows a different average rating in every country (the rating count is global).
// COUNTRY picks which one the page shows: pl = what Play shows in Poland.
const COUNTRY = 'pl';
const PLAY = { frostworld: 'com.winter.breaker' };

async function play(id) {
  const res = await fetch(`https://play.google.com/store/apps/details?id=${id}&hl=en&gl=${COUNTRY}`, { headers: { 'user-agent': 'Mozilla/5.0' } });
  if (!res.ok) throw new Error(`${id}: HTTP ${res.status}`);
  const html = await res.text();
  const rating = Number(html.match(/"ratingValue":"([\d.]+)"/)?.[1]);
  const ratings = Number(html.match(/"ratingCount":"(\d+)"/)?.[1]);
  const downloads = html.match(/>([\d.,]+[KMB]?\+)<\/div><div[^>]*>Downloads/)?.[1] || null;
  if (!rating || !ratings) throw new Error(`${id}: rating not found`);
  return { rating: Math.round(rating * 10) / 10, ratings, downloads };
}

const out = {};
for (const [key, id] of Object.entries(PLAY)) out[key] = await play(id);
writeFileSync(new URL('../stats.json', import.meta.url), JSON.stringify(out, null, 2) + '\n');
console.log(out);
