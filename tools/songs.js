// Generate one static page per release in English (songs/<slug>.html) and Japanese (ja/songs/<slug>.html).
// Data source = releases[] in src/index.html. Run from repo root: node tools/songs.js
const fs = require('fs');
const { out, SITE } = require('./i18n');
const T = (a, b) => `{%en%}${a}{%ja%}${b}{%/%}`;
const s = fs.readFileSync('src/index.html', 'utf8');
const src = s.slice(s.indexOf('const IMG ='), s.indexOf('];', s.indexOf('const releases')) + 2);
const releases = new Function(src + ';return releases;')();

const IMG = h => 'https://i.scdn.co/image/ab67616d0000b273' + h; // 640px cover
const IMGs = h => 'https://i.scdn.co/image/ab67616d00001e02' + h;
const AL = id => 'https://open.spotify.com/album/' + id;
const esc = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const slug = t => t.toLowerCase().replace(/!/g, 'i').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const en = d => { const [y,m,dd] = d.split('.').map(Number); return `${MONTHS[m-1]} ${dd}, ${y}`; };
const ja = d => { const [y,m,dd] = d.split('.').map(Number); return `${y}年${m}月${dd}日`; };
const iso = d => d.replace(/\./g, '-');
const display = t => t === '4am' ? '4AM' : t;

const SPOTIFY_ARTIST = 'https://open.spotify.com/artist/3wBMm9BsmztlM4bzcWuP7U';
const APPLE_ARTIST = 'https://music.apple.com/artist/1825533931';
const YT = 'https://www.youtube.com/@anaccelle';
const IG = 'https://www.instagram.com/anaccelle/';


// Plain, specific song blurbs: which single it is in her catalog and when it came out.
const ORD = ['first','second','third','fourth','fifth','sixth','seventh','eighth','ninth','tenth','eleventh','twelfth','thirteenth','fourteenth','fifteenth','sixteenth','seventeenth','eighteenth','nineteenth','twentieth'];
const AB = '<a href="../about">anaccelle</a>';
function songTxtEn(name, d, i) {
  const n = releases.length - i, latest = i === 0;
  if (n === 1) return `“${esc(name)}” is ${AB}’s debut single, released ${en(d)}.`;
  return `“${esc(name)}” is ${AB}’s ${ORD[n - 1] || n + 'th'} single${latest ? ' and her latest release' : ''}, out ${en(d)}.`;
}
function songTxtJa(name, d, i) {
  const n = releases.length - i, latest = i === 0;
  if (n === 1) return `「${esc(name)}」は${AB}のデビューシングル。${ja(d)}リリース。`;
  return `「${esc(name)}」は${AB}の${n}枚目のシングル${latest ? 'で、最新作' : ''}。${ja(d)}リリース。`;
}
fs.mkdirSync('songs', { recursive: true });
fs.mkdirSync('ja/songs', { recursive: true });
const pages = [];
// Features / collaborations (text written in our own words; facts from the linked press release)
const features = [{
  t: 'Red Umbrella', d: '2026.09.16', id: '182jQ8weyy3VqLsFsTQ3A8', img: '419875076dc22a51878c0cad',
  artist: 'Stellartree feat. anaccelle', kindEn: 'feature', kindJa: '参加作品',
  descEn: '“Red Umbrella” by Stellartree feat. anaccelle, released September 16, 2026: the first digital single by the MINT SOUNDS LINK unit Stellartree, with anaccelle on vocals and vocal arrangement.',
  desc: '「Red Umbrella」Stellartree feat. anaccelle（2026年9月16日配信）。MINT SOUNDS LINKの新ユニットStellartreeの1stデジタルシングルに、anaccelleがボーカルとボーカルアレンジで参加。',
  en: '“Red Umbrella” is the first digital single by Stellartree, a new unit on the MINT SOUNDS LINK label, featuring <a href="../about">anaccelle</a> on vocals and vocal arrangement. Released September 16, 2026. It is an alternative pop song built on guitar and ambient sounds, with English lyrics. The story starts with a broken red umbrella and follows two people who keep walking anyway. An instrumental version is included.',
  jaTxt: '「Red Umbrella」は、MINT SOUNDS LINKの新ユニットStellartreeの1stデジタルシングルです。<a href="../about">anaccelle</a>がボーカルとボーカルアレンジで参加しています。2026年9月16日配信開始。ギターとアンビエントな音に英語詞をのせたオルタナティブ・ポップで、壊れた赤い傘をきっかけに、それでも歩き続ける二人を描いた曲です。インストゥルメンタル版も収録。',
  links: [['all platforms', 'https://linkco.re/uxNVnHxG'], ['stellartree on x', 'https://x.com/stellartree_x']],
  press: [['PR TIMES', 'https://prtimes.jp/main/html/rd/p/000000024.000168503.html'], ['livedoor news', 'https://news.livedoor.com/article/detail/32353760/'], ['Dtimes', 'https://dtimes.jp/post-1381874/'], ['entame rush', 'https://entamerush.jp/715355/']]
}];
// Music videos / visual teasers shown on a song page (self-hosted file + Vimeo link)
const VIDEOS = {
  haven: { file: '../images/haven-mv.mp4?v=2', poster: '../images/haven-mv.jpg?v=2', w: 1280, h: 630, label: 'official visual teaser',
    title: 'anaccelle – haven (Official Visual Teaser)', date: '2026-12-18T00:00:00-05:00', dur: 'PT30S',
    vimeo: 'https://vimeo.com/1256408611', embed: 'https://player.vimeo.com/video/1256408611' },
  honeycrisp: { file: '../images/honeycrisp-mv.mp4?v=2', poster: '../images/honeycrisp-mv.jpg?v=2', w: 1280, h: 630, label: 'official visual',
    title: 'anaccelle – honeycrisp (Official Visual)', date: '2026-12-20T00:00:00-05:00', dur: 'PT21S' },
  stay: { iframe: 'https://player.vimeo.com/video/1257587664?title=0&byline=0&portrait=0&dnt=1', poster: 'https://i.vimeocdn.com/video/2241195913-4570edf4f6c06828c3052c701eb997f148af444daeca2db4be14f6cd7c377297-d_1280x720?region=us', label: 'official music video',
    title: 'STAY by anaccelle (Official Music Video)', date: '2026-12-23T00:00:00-05:00', dur: 'PT2M17S',
    vimeo: 'https://vimeo.com/1257587664', embed: 'https://player.vimeo.com/video/1257587664',
    credits: ['Lyrics, music: anaccelle · Producer: LYNN · Music video: Silver Fox Production ATL, Inc. · Director: HIRO EDWARD SATO', '作詞・作曲：anaccelle ・ プロデューサー：LYNN ・ MV制作：Silver Fox Production ATL, Inc. ・ 監督：HIRO EDWARD SATO'] },
  '4am': { file: '../images/4am-mv.mp4?v=2', poster: '../images/4am-mv.jpg?v=2', w: 1280, h: 720, label: 'official visual',
    title: 'anaccelle – 4AM (Official Visual)', date: '2026-12-21T00:00:00-05:00', dur: 'PT40S' },
  'my-side': { file: '../images/my-side-mv.mp4?v=2', poster: '../images/my-side-mv.jpg?v=2', w: 1280, h: 630, label: 'official visual',
    title: 'anaccelle – my side (Official Visual)', date: '2026-12-20T00:00:00-05:00', dur: 'PT24S' }
};
const items = releases.map(([t, d, id, img, ap], i) => ({ t, d, id, img, ap, i }));
function render(o) {
  const { t, d, id, img } = o, i = o.i;
  const name = display(t), sl = slug(t), url = `https://anaccelle.com/songs/${sl}`;
  const debut = i === releases.length - 1;
  const kindEn = o.kindEn || (debut ? 'debut single' : 'single'), kindJa = o.kindJa || (debut ? 'デビューシングル' : 'シングル');
  const newer = i === undefined ? null : releases[i - 1], older = i === undefined ? null : releases[i + 1];
  const artist = o.artist || 'anaccelle';
  const title = T(`${name} | ${artist}`, `${name}（${kindJa}）| ${artist}`);
  const desc = T(o.descEn || `“${name}” is ${debut ? 'the' : 'a'} ${kindEn} by Japanese American singer-songwriter anaccelle, released ${en(d)}.`,
                 o.desc || `anaccelle（アナシーシェル）の${kindJa}「${name}」（${ja(d)}リリース）。ニュージャージー州生まれ・アトランタ育ちの日系アメリカ人シンガーソングライター。`);
  const ld = {
    '@context': 'https://schema.org', '@type': 'MusicAlbum', name, url,
    albumReleaseType: 'https://schema.org/SingleRelease', datePublished: iso(d), image: IMG(img),
    byArtist: o.artist ? { '@type': 'MusicGroup', name: artist } : { '@type': 'MusicGroup', name: 'anaccelle', url: 'https://anaccelle.com/', sameAs: [SPOTIFY_ARTIST, APPLE_ARTIST, IG, YT] },
    sameAs: [AL(id)]
  };
  const crumbs = { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'anaccelle', item: 'https://anaccelle.com/' },
    { '@type': 'ListItem', position: 2, name: 'news', item: 'https://anaccelle.com/news' },
    { '@type': 'ListItem', position: 3, name, item: url } ] };
  const nav = (r, label) => r ? `<a href="${slug(r[0])}"><img src="${IMGs(r[3])}" alt="" width="56" height="56" loading="lazy"><span><small>${label}</small>${esc(display(r[0]))}</span></a>` : '<span></span>';
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<script>try{if(/\\.html$/.test(location.pathname))history.replaceState(null,"",location.pathname.slice(0,-5)+location.search+location.hash)}catch(e){}</script>

<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">
<title>${title}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${url}">
<meta property="og:site_name" content="anaccelle">
<meta property="og:type" content="music.album">
<meta property="og:locale" content="en_US">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${IMG(img)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="${IMG(img)}">
<link rel="icon" href="/favicon.ico" sizes="any">
<link rel="icon" type="image/png" href="/favicon.png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<meta name="theme-color" content="#000000">
<script type="application/ld+json">${JSON.stringify(ld)}</script>
<script type="application/ld+json">${JSON.stringify(crumbs)}</script>${VIDEOS[sl] ? `
<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'VideoObject', name: VIDEOS[sl].title, description: `${VIDEOS[sl].label.replace(/^o/, "O")} for “${name}” by anaccelle.`, thumbnailUrl: /^https?:/.test(VIDEOS[sl].poster) ? VIDEOS[sl].poster : 'https://anaccelle.com/' + VIDEOS[sl].poster.replace('../', '').replace(/\?.*$/, ''), uploadDate: VIDEOS[sl].date, duration: VIDEOS[sl].dur, contentUrl: VIDEOS[sl].file ? 'https://anaccelle.com/' + VIDEOS[sl].file.replace('../', '').replace(/\?.*$/, '') : undefined, embedUrl: VIDEOS[sl].embed, sameAs: VIDEOS[sl].vimeo ? [VIDEOS[sl].vimeo] : undefined })}</script>` : ''}
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@300;400;500&family=Noto+Sans+JP:wght@300;400&display=swap" rel="stylesheet">
<style>
  :root{--fg:#ececec;--muted:#8a8a8a;--line:#232323;--font:"Barlow Condensed","Noto Sans JP",system-ui,-apple-system,sans-serif}
  *{box-sizing:border-box;margin:0;padding:0}
  body{background:#000;color:var(--fg);font-family:var(--font);-webkit-font-smoothing:antialiased;line-height:1.5}
  a{color:inherit;text-decoration:none}
  .bg{position:fixed;inset:0;z-index:-1;background:radial-gradient(ellipse 80% 75% at 50% 50%,rgba(0,0,0,.35) 0%,rgba(0,0,0,.7) 70%,rgba(0,0,0,.88) 100%),#000 url(../images/bg.jpg?v=1) 50% 62%/cover no-repeat}
  header{position:fixed;top:0;left:0;right:0;z-index:10;display:flex;justify-content:space-between;align-items:center;padding:22px 30px;text-transform:lowercase;background:linear-gradient(180deg,rgba(0,0,0,.7),rgba(0,0,0,0))}
  .mark{font-size:20px;font-weight:500}
  .back{font-size:15px;letter-spacing:.12em;color:var(--muted);transition:color .2s}
  .back:hover{color:var(--fg)}
  header .mark{margin-right:auto}
  header .langsw{margin-right:26px}
  @media(max-width:760px){header .langsw{margin-right:16px}}
  main{max-width:980px;margin:0 auto;padding:110px 24px 80px}
  .panel{background:#000;box-shadow:0 40px 90px -20px rgba(0,0,0,.75);padding:clamp(28px,5vw,64px)}
  .crumb{font-size:13px;letter-spacing:.14em;color:var(--muted);text-transform:lowercase}
  .crumb a:hover{color:var(--fg)}
  .song{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.1fr);gap:clamp(24px,4vw,56px);align-items:center;margin-top:24px}
  .cover{display:block;aspect-ratio:1;overflow:hidden;border-radius:3px;background:#111}
  .cover img{width:100%;height:100%;object-fit:cover;display:block}
  .kind{font-size:13px;letter-spacing:.22em;text-transform:uppercase;color:var(--muted)}
  h1{font-weight:400;font-size:clamp(48px,6.4vw,92px);line-height:.9;margin:10px 0 14px;overflow-wrap:anywhere;text-transform:lowercase}
  .by{font-size:20px;letter-spacing:.06em;text-transform:lowercase}
  .date{margin-top:6px;color:var(--muted);font-size:15px;letter-spacing:.1em}
  .txt{margin-top:22px;font-size:17px;color:#cfcfcf;max-width:34em}
  .ja{font-family:"Noto Sans JP",system-ui,sans-serif;font-weight:300;font-size:14px;color:#bdbdbd;line-height:1.9;margin-top:8px}
  .acts{display:flex;flex-wrap:wrap;gap:10px;margin-top:26px}
  .acts a{border:1px solid #444;border-radius:999px;padding:8px 18px;font-size:15px;letter-spacing:.06em;text-transform:lowercase;transition:background .2s,color .2s}
  .acts a:hover{background:var(--fg);color:#000}
  .acts a.sp{background:#1DB954;border-color:#1DB954;color:#000}
  .player{margin-top:clamp(28px,4vw,44px)}
  .player iframe{width:100%;height:152px;border:0;border-radius:12px;display:block}
  .pn{display:flex;justify-content:space-between;gap:16px;margin-top:clamp(28px,4vw,44px);padding-top:22px;border-top:1px solid var(--line)}
  .pn a{display:flex;align-items:center;gap:12px;font-size:20px;text-transform:lowercase}
  .pn a:last-child{flex-direction:row-reverse;text-align:right}
  .pn img{width:56px;height:56px;border-radius:3px;object-fit:cover}
  .pn small{display:block;font-size:11px;letter-spacing:.2em;text-transform:uppercase;color:var(--muted)}
  .mv{margin-top:clamp(28px,4vw,44px)}
  .mv h2{font-weight:400;font-size:14px;letter-spacing:.22em;text-transform:uppercase;color:var(--muted);margin-bottom:12px}
  .mv video{display:block;width:100%;height:auto;border-radius:12px;background:#000}
  .mv .mvif{display:block;width:100%;aspect-ratio:16/9;border:0;border-radius:12px;background:#000}
  .mv .mvcred{margin-top:10px;font-size:13px;line-height:1.7;color:var(--muted)}
  .mv .vm{display:inline-block;margin-top:10px;font-size:14px;border-bottom:1px solid #444}
  .mv .vm:hover{border-color:var(--fg)}
  .press{margin-top:clamp(28px,4vw,44px)}
  .press h2{font-weight:400;font-size:14px;letter-spacing:.22em;text-transform:uppercase;color:var(--muted)}
  .press ul{list-style:none;display:flex;flex-wrap:wrap;gap:8px 22px;margin-top:10px;font-size:17px}
  .press a{border-bottom:1px solid #444}
  .press a:hover{border-color:var(--fg)}
  footer{text-align:center;color:#5f5f5f;font-size:13px;margin-top:40px;letter-spacing:.06em}
  footer a{margin:0 8px}
  @media(max-width:700px){
    header{padding:18px 20px}
    main{padding:80px 12px 60px}
    .panel{padding:26px 18px}
    .song{grid-template-columns:1fr}
    .pn a{font-size:17px}
  }
  .credit{display:block;margin-top:6px;font-size:11px;letter-spacing:.04em;color:#8a8a8a;text-transform:none}.credit a{color:inherit;border-bottom:1px solid #555;transition:color .2s}.credit a:hover{color:#bbb}
</style>
<!-- Google Analytics 4 -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-TBYZGP9JXG"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag("js",new Date());gtag("config","G-TBYZGP9JXG");</script>
</head>
<body>
<div class="bg"></div>
<header>
  <a class="mark" href="../">anaccelle</a>
  {%langsw%}
  <a class="back" href="../news">${T('← all releases', '← リリース一覧')}</a>
</header>
<main>
  <article class="panel">
    <nav class="crumb"><a href="../">anaccelle</a> / <a href="../news">news</a> / ${esc(name)}</nav>
    <div class="song">
      <a class="cover" href="${AL(id)}" target="_blank" rel="noopener"><img src="${IMG(img)}" alt="anaccelle - ${esc(name)} cover" width="640" height="640"></a>
      <div>
        <p class="kind">${T(kindEn, kindJa)}</p>
        <h1>${esc(name)}</h1>
        <p class="by">${esc(artist)}</p>
        <p class="date"><time datetime="${iso(d)}">${d}</time></p>
        <p class="txt">${T(o.en || songTxtEn(name, d, i), o.jaTxt || songTxtJa(name, d, i))}</p>
        <div class="acts">
          <a class="sp" href="${AL(id)}" target="_blank" rel="noopener">listen on spotify ↗</a>
          ${(o.links || [['apple music', o.ap ? 'https://music.apple.com/us/album/' + o.ap : APPLE_ARTIST], ['youtube', 'https://music.youtube.com/search?q=' + encodeURIComponent('anaccelle ' + o.t)]]).map(([l, u]) => `<a href="${u}" target="_blank" rel="noopener">${l} ↗</a>`).join('\n          ')}
        </div>
      </div>
    </div>
    ${VIDEOS[sl] ? `<section class="mv"><h2>${VIDEOS[sl].label}</h2>${VIDEOS[sl].iframe ? `<iframe class="mvif" src="${VIDEOS[sl].iframe}" title="${VIDEOS[sl].title}" loading="lazy" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe>` : `<video controls playsinline preload="metadata" poster="${VIDEOS[sl].poster}" width="${VIDEOS[sl].w}" height="${VIDEOS[sl].h}"><source src="${VIDEOS[sl].file}" type="video/mp4"></video>`}${VIDEOS[sl].credits ? `<p class="mvcred">${T(VIDEOS[sl].credits[0], VIDEOS[sl].credits[1])}</p>` : ''}${VIDEOS[sl].vimeo ? `<a class="vm" href="${VIDEOS[sl].vimeo}" target="_blank" rel="noopener">watch on vimeo ↗</a>` : ''}</section>` : ''}
    <div class="player"><iframe src="https://open.spotify.com/embed/album/${id}?utm_source=generator&theme=0" loading="lazy" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" title="${esc(name)} on Spotify"></iframe></div>
    ${o.press ? `<section class="press"><h2>press</h2><ul>${o.press.map(([l, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${l} ↗</a></li>`).join('')}</ul></section>` : ''}
    ${o.i === undefined ? '' : `<nav class="pn">${nav(older, T('previous', '前の曲'))}${nav(newer, T('next', '次の曲'))}</nav>`}
  </article>
  <footer><a href="../">home</a><a href="../about">about</a><a href="../news">news</a><br>© 2026 anaccelle<span class="credit">Website designed &amp; developed by <a href="https://silverfoxpro.com/" target="_blank" rel="noopener">Silver Fox Production ATL, Inc.</a></span></footer>
</main>
</body>
</html>
`;
  for (const lang of ['en', 'ja']) {
    const page = out(html, lang, `/songs/${sl}`);
    if (/\{%(en|ja|\/|langsw)%\}/.test(page)) throw new Error('unresolved token in ' + lang + ' ' + sl);
    fs.writeFileSync(lang === 'en' ? `songs/${sl}.html` : `ja/songs/${sl}.html`, page);
  }
  pages.push(sl);
}
items.forEach(render);
features.forEach(render);

// sitemap
const today = new Date().toISOString().slice(0, 10);
const base = [['', '1.0'], ['about', '0.8'], ['news', '0.8'], ['visuals', '0.7'], ['videos', '0.8'], ['press', '0.6']];
const all = base.map(([p, pr]) => ['/' + p, pr]).concat(pages.map(p => ['/songs/' + p, '0.6']));
const alt = path => { const enU = SITE + path, jaU = SITE + (path === '/' ? '/ja/' : '/ja' + path);
  return `<xhtml:link rel="alternate" hreflang="en" href="${enU}"/><xhtml:link rel="alternate" hreflang="ja" href="${jaU}"/><xhtml:link rel="alternate" hreflang="x-default" href="${enU}"/>`; };
const urls = [];
for (const [path, pr] of all) {
  const jaPath = path === '/' ? '/ja/' : '/ja' + path;
  urls.push(`  <url><loc>${SITE}${path}</loc><lastmod>${today}</lastmod><priority>${pr}</priority>${alt(path)}</url>`);
  urls.push(`  <url><loc>${SITE}${jaPath}</loc><lastmod>${today}</lastmod><priority>${pr}</priority>${alt(path)}</url>`);
}
fs.writeFileSync('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>\n`);
console.log('songs:', pages.join(', '));
