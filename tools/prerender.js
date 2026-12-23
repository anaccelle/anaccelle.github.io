// Prerender news list and song list into static HTML (for SEO); JS keeps the data as the single source.
const fs=require('fs');
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
// ---- news.html
let n=fs.readFileSync('src/news.html','utf8');
const T=(en,ja)=>`{%en%}${en}{%ja%}${ja}{%/%}`;
const jaTitle=x=>{ if(x.jaTitle) return x.jaTitle; const m=x.title.match(/“([^”]+)”/); if(m&&x.type==='release') return `ニューシングル「${m[1]}」リリース！`; if(m&&x.type==='debut') return `デビューシングル「${m[1]}」リリース！`; return x.title; };
const coverAlt=x=>{ const m=x.title.match(/“([^”]+)”/); return m?`${m[1]} cover art`:x.title; };
const dataSrc=n.slice(n.indexOf('const SP_ALBUM'), n.indexOf('const imgURL'));
const news=new Function(dataSrc+';return news;')();
const imgURL=v=>v.startsWith('http')?v:'https://i.scdn.co/image/ab67616d00001e02'+v;
const songSlug=t=>t.toLowerCase().replace(/!/g,'i').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const songPage=x=>{const m=x.title.match(/“([^”]+)”/); const f=m&&('songs/'+songSlug(m[1])+'.html'); return (f && fs.existsSync(f)) ? f.slice(0,-5) : null;};
const items=news.map(x=>`
  <li class="item" tabindex="0" role="button">
    <div class="thumb"><img src="${imgURL(x.img)}" alt="${esc(coverAlt(x))}" loading="lazy" width="300" height="300"></div>${(x.video||x.vimeo)?`<span class="vbadge">${T('music video','MV公開中')}</span>`:''}
    <div>
      <div class="meta"><time datetime="${x.date.replace(/\./g,'-')}">${x.date}</time><span class="tag ${x.type}">${x.type}</span></div>
      ${x.video?`<video class="nvid" controls playsinline preload="none" poster="${x.poster}" src="${x.video}"></video>`:''}${x.vimeo?`<iframe class="nvid" data-src="https://player.vimeo.com/video/${x.vimeo}?title=0&amp;byline=0&amp;portrait=0&amp;dnt=1" title="${esc(x.title)}" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen hidden></iframe>`:''}<h2>${T(esc(x.title),esc(jaTitle(x)))}</h2>
      ${T(x.en?`<p class="en">${esc(x.en)}</p>`:'',`<p class="ja">${esc(x.ja)}</p>`)}
      <div class="acts">${songPage(x)?`<a href="${songPage(x)}">${T('song page →','曲ページ →')}</a>`:''}${x.links.map(([t,u])=>`<a href="${u}" target="_blank" rel="noopener">${t} ↗</a>`).join('')}</div>
    </div>
  </li>`).join('');
n=n.replace(/<ul class="list" id="list">[\s\S]*?<\/ul>/, `<ul class="list" id="list">${items}\n    </ul>`);
// remove client-side render line (static now)
n=n.replace(/document\.getElementById\("list"\)\.innerHTML = news\.map[\s\S]*?\.join\(""\);\n/, '');
// JSON-LD: releases
const ld={"@context":"https://schema.org","@type":"ItemList","name":"anaccelle releases","itemListElement":news.map((x,i)=>{
  const name=(x.title.match(/“([^”]+)”/)||[,x.title])[1];
  return {"@type":"ListItem","position":i+1,"item":{"@type":"MusicAlbum","name":name,"albumReleaseType":"https://schema.org/SingleRelease","datePublished":x.date.replace(/\./g,'-'),"image":imgURL(x.img),"url":x.links[0][1],"byArtist":{"@type":"MusicGroup","name":x.type==="press"?"Stellartree feat. anaccelle":"anaccelle","@id":x.type==="press"?undefined:"https://anaccelle.com/#artist"}}};
})};
n=n.replace(/<script type="application\/ld\+json" id="releases-ld">[\s\S]*?<\/script>\n/,'');
n=n.replace('<meta name="theme-color"',`<script type="application/ld+json" id="releases-ld">\n${JSON.stringify(ld)}\n</script>\n<meta name="theme-color"`);
fs.writeFileSync('src/news.html',n);
// ---- index.html song list
let s=fs.readFileSync('src/index.html','utf8');
const rsrc=s.slice(s.indexOf('const IMG ='), s.indexOf('];', s.indexOf('const releases'))+2);
const releases=new Function(rsrc+';return releases;')();
const IMG=h=>'https://i.scdn.co/image/ab67616d00001e02'+h, AL=id=>'https://open.spotify.com/album/'+id;
const slug=t=>t.toLowerCase().replace(/!/g,'i').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const lis=releases.map(([t,d,id,img],i)=>`<li><a href="songs/${slug(t)}"><span class="art"><img src="${IMG(img)}" alt="anaccelle - ${esc(t)} cover" loading="lazy" draggable="false" width="300" height="300">${i===0?'<span class="new">new</span>':''}</span><span class="t">${esc(t)}</span><small>${d}</small></a></li>`).join('');
s=s.replace(/<ul class="list" id="list">[\s\S]*?<\/ul>/, `<ul class="list" id="list">${lis}</ul>`);
s=s.replace(/document\.getElementById\("list"\)\.innerHTML = releases\.map\([\s\S]*?\.join\(""\);\n/, '');
fs.writeFileSync('src/index.html',s);
console.log('news',news.length,'songs',releases.length);

require('./build.js');
