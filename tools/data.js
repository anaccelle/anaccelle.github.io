// Writes the site content in data/*.json into the page templates in src/.
// data/ is what the admin page (/admin) edits. Run from the repo root before songs.js and prerender.js:
//   node tools/data.js && node tools/songs.js && node tools/prerender.js
const fs = require('fs');
const read = f => JSON.parse(fs.readFileSync(`data/${f}.json`, 'utf8'));
const releases = read('releases'), news = read('news'), videos = read('videos'), clips = read('visuals'), photos = read('photos');

const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const slug = t => t.toLowerCase().replace(/!/g, 'i').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const T = (a, b) => `{%en%}${a}{%ja%}${b}{%/%}`;
const js = v => JSON.stringify(v);

// ---- checks, so a bad save from the admin page fails the build instead of breaking the site
const DATE = /^\d{4}\.\d{2}\.\d{2}$/;
releases.forEach(r => { if (!r.title || !DATE.test(r.date) || !r.spotify || !r.cover) throw new Error(`release needs title, date (YYYY.MM.DD), spotify and cover: ${js(r)}`); });
news.forEach(n => { if (!DATE.test(n.date) || !n.title || !n.img || !Array.isArray(n.links) || !n.links.length) throw new Error(`news item needs date, title, img and a link: ${js(n)}`); });
const rel = Object.fromEntries(releases.map(r => [slug(r.title), r]));
videos.forEach(v => { if (!rel[slug(v.song)]) throw new Error(`video for unknown song "${v.song}"`); if (!v.file && !v.vimeo) throw new Error(`video "${v.song}" needs a file or a vimeo id`); });

function put(path, key, body) {
  const s = fs.readFileSync(path, 'utf8');
  const re = new RegExp(`(/\\*@data ${key}\\*/|<!--@data ${key}-->)[\\s\\S]*?(/\\*@end\\*/|<!--@end-->)`);
  if (!re.test(s)) throw new Error(`marker ${key} missing in ${path}`);
  fs.writeFileSync(path, s.replace(re, (m, a, b) => a + body + b));
}

// ---- releases (index): the song list, song pages and the "new single" line all read this
const w = Math.max(...releases.map(r => r.title.length)) + 3;
put('src/index.html', 'releases', `const releases = [\n${releases.map(r =>
  `  [${(js(r.title) + ',').padEnd(w)} ${js(r.date)}, ${js(r.spotify)}, ${js(r.cover)}, ${js(r.apple || '')}],`).join('\n')}\n];`);

// ---- news
put('src/news.html', 'news', `const news = [\n${news.map(n => '  ' + js(n)).join(',\n')}\n];`);

// ---- music videos
const dated = videos.map(v => ({ ...v, r: rel[slug(v.song)], sl: slug(v.song) }));
const byNewest = [...dated].sort((a, b) => b.r.date.localeCompare(a.r.date));
const byOldest = [...byNewest].reverse();
const vimeoPlayer = id => `https://player.vimeo.com/video/${id}`;
// cube "music videos" face: oldest first, as on the menu
put('src/index.html', 'mvs', `const MVS = [\n${byOldest.map(v => '  ' + js(v.vimeo
  ? { t: v.sl === '4am' ? '4am' : v.name, vimeo: v.vimeo, poster: v.poster, page: `songs/${v.sl}` }
  : { t: v.sl === '4am' ? '4am' : v.name, file: v.file, poster: v.poster, page: `songs/${v.sl}` })).join(',\n')}\n];\n` +
  `// the background montage (images/mv-montage.mp4) shows these videos, 5 s each; it is a fixed file, so a new video is not in it\nconst MONTAGE = ${js(byOldest.map((v, i) => v.montage ? i : -1).filter(i => i >= 0))};`);
// menu link, montage and buttons: left out while there are no music videos
const has = videos.length > 0;
put('src/index.html', 'mvlink', has ? '<a href="videos">music videos</a>' : '');
put('src/index.html', 'mvword', `<a class="word" id="musicWord" href="#music">${has ? 'music videos' : 'music'}</a>`);
put('src/index.html', 'mvface', !has ? '' : `<video class="facevid" id="musicVid" autoplay muted loop playsinline preload="auto" poster="images/mv-montage.jpg?v=4" aria-hidden="true"></video><nav class="mvmenu" aria-label="music videos"><span class="mvl">${T('watch the videos', 'タップして再生')}</span><div class="mvb">${byOldest.map((v, i) => `<button type="button" data-mv="${i}"><i class="pl"></i>${esc(v.sl === '4am' ? '4am' : v.name)}</button>`).join('')}</div><a class="mvall" href="videos">${T('all music videos →', 'ミュージックビデオ一覧 →')}</a></nav>`);
// with no videos, /videos sends visitors to the home page
put('src/videos.html', 'videos-head', has ? '' : '<meta http-equiv="refresh" content="0; url=./"><meta name="robots" content="noindex">');

// videos page: newest song first
const abs = p => /^https?:/.test(p) ? p : 'https://anaccelle.com/' + p.replace(/\?.*$/, '');
const ld = { '@context': 'https://schema.org', '@type': 'ItemList', name: 'anaccelle music videos', itemListElement: byNewest.map((v, i) => ({
  '@type': 'ListItem', position: i + 1, item: {
    '@type': 'VideoObject', name: v.title,
    description: v.description || `${v.label[0].toUpperCase() + v.label.slice(1)} for “${v.name}” by anaccelle.`,
    thumbnailUrl: abs(v.poster), uploadDate: `${v.uploaded}T00:00:00-05:00`, duration: v.dur || undefined,
    contentUrl: v.file ? abs(v.file) : undefined, embedUrl: v.vimeo ? vimeoPlayer(v.vimeo) : undefined,
    url: `https://anaccelle.com/videos#${v.sl}`,
    isPartOf: { '@type': 'MusicRecording', name: v.name, byArtist: { '@type': 'MusicGroup', name: 'anaccelle', url: 'https://anaccelle.com/' } } } })) };
put('src/videos.html', 'videos-ld', `<script type="application/ld+json">${js(ld)}</script>`);
const card = (v, i) => {
  const r = v.r, name = esc(v.name), iso = r.date.replace(/\./g, '-');
  const vimeoUrl = v.vimeo || v.vimeoLink;
  const player = v.vimeo
    ? `<iframe class="vif" data-src="${vimeoPlayer(v.vimeo)}?autoplay=1&amp;title=0&amp;byline=0&amp;portrait=0&amp;dnt=1" title="${esc(v.title)}" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe>`
    : `<video controls playsinline preload="none" poster="${v.poster}" src="${v.file}"></video>`;
  const tag = i === 0 ? `<span class="new">${T('latest', '最新')}</span>` : v.label === 'official music video' ? `<span>${T('official music video', 'オフィシャルMV')}</span>` : '';
  return `
      <li class="vc" tabindex="0" role="button" id="${v.sl}">
        <div class="vt"><img src="${v.poster}" alt="${name} music video" loading="lazy" width="${v.w || 1280}" height="${v.h || 720}"><span class="play" aria-hidden="true"></span>${v.isNew ? `<span class="mvnew">${T('new', '新着')}</span>` : ''}</div>
        <div class="vi"><h2>${name}</h2><p class="vmeta"><time datetime="${iso}">${r.date}</time>${tag}</p></div>
        <template>${player}
          <div class="cb"><p class="vmeta"><time>${r.date}</time></p><h3>${name}</h3>${v.creditsEn ? `
          <p class="credits">${T(esc(v.creditsEn), esc(v.creditsJa || v.creditsEn))}</p>` : ''}
          <div class="links"><a class="sp" href="https://open.spotify.com/album/${r.spotify}" target="_blank" rel="noopener">spotify</a>${r.apple ? `<a href="https://music.apple.com/us/album/${r.apple}" target="_blank" rel="noopener">apple music</a>` : ''}<a href="https://music.youtube.com/search?q=anaccelle%20${encodeURIComponent(v.name)}" target="_blank" rel="noopener">youtube</a>${vimeoUrl ? `<a href="https://vimeo.com/${vimeoUrl}" target="_blank" rel="noopener">vimeo</a>` : ''}</div>
          <a class="more" href="songs/${v.sl}">${T(`more about “${name}” →`, `「${name}」について詳しく →`)}</a></div></template>
      </li>`;
};
put('src/videos.html', 'videos-list', `<ul class="vgrid">${byNewest.map(card).join('')}\n    </ul>`);

// ---- visuals (animation clips, rows of 2 or 3)
put('src/visuals.html', 'clips', `const CLIPS = ${js(clips)};`);

// ---- photos: replacing a file bumps its version so browsers fetch the new one
for (const name of ['index', 'about', 'news', 'visuals', 'videos', 'press']) {
  const path = `src/${name}.html`;
  let s = fs.readFileSync(path, 'utf8');
  for (const p of Object.values(photos)) for (const f of [p.file, p.fileSm]) {
    const re = new RegExp(`(?<![/\\w])${f.replace(/[.]/g, '\\.')}(\\?v=\\d+)?(?=["')\\s])`, 'g');
    s = s.replace(re, `${f}?v=${p.v}`);
  }
  fs.writeFileSync(path, s);
}

// song pages read the video details from here
fs.writeFileSync('tools/videos.gen.json', js(Object.fromEntries(dated.map(v => [v.sl, {
  file: v.file ? '../' + v.file : undefined, iframe: v.vimeo ? `${vimeoPlayer(v.vimeo)}?title=0&byline=0&portrait=0&dnt=1` : undefined,
  poster: /^https?:/.test(v.poster) ? v.poster : '../' + v.poster, w: v.w, h: v.h, label: v.label, title: v.title,
  date: `${v.uploaded}T00:00:00-05:00`, dur: v.dur, vimeo: (v.vimeo || v.vimeoLink) ? `https://vimeo.com/${v.vimeo || v.vimeoLink}` : undefined,
  embed: (v.vimeo || v.vimeoLink) ? vimeoPlayer(v.vimeo || v.vimeoLink) : undefined,
  credits: v.creditsEn ? [v.creditsEn, v.creditsJa || v.creditsEn] : undefined }])), null, 1) + '\n');
console.log('data:', releases.length, 'releases,', news.length, 'news,', videos.length, 'videos,', clips.flat().length, 'clips');
