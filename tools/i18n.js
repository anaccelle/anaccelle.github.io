// Shared EN/JA output step.
// Source pages are bilingual templates. Text that differs by language is written as
//   {%en%}English{%ja%}日本語{%/%}
// and the switcher spots are marked {%langsw%} (header / corner) and {%langmenu%} (inside a menu).
// English pages live at the site root, Japanese pages under /ja/ with the same paths.
const SITE = 'https://anaccelle.com';

const pairOf = (path) => ({ en: path, ja: path === '/' ? '/ja/' : '/ja' + path });

function out(html, lang, path) {
  const p = pairOf(path);
  const self = p[lang];
  let s = html;

  // 0) template-only lines (e.g. noindex on src/ files)
  s = s.replace(/^.*data-src-only.*\n/gm, '');

  // 1) language tokens
  s = s.replace(/\{%en%\}([\s\S]*?)\{%ja%\}([\s\S]*?)\{%\/%\}/g, (_, en, ja) => (lang === 'en' ? en : ja));

  // 2) switchers
  const link = (l, label) =>
    `<a href="${p[l]}" hreflang="${l}" lang="${l}"${l === lang ? ' aria-current="true"' : ''}>${label}</a>`;
  s = s.replace(/\{%langsw%\}/g,
    `<nav class="langsw" aria-label="Language">${link('en', 'EN')}<i aria-hidden="true"></i>${link('ja', 'JA')}</nav>`);
  s = s.replace(/\{%langmenu%\}/g,
    lang === 'en' ? `<a class="langmenu" href="${p.ja}" hreflang="ja" lang="ja">日本語</a>`
                  : `<a class="langmenu" href="${p.en}" hreflang="en" lang="en">English</a>`);

  // 3) <html lang>, og:locale
  s = s.replace(/<html lang="[a-z-]+"/, `<html lang="${lang}"`);
  s = s.replace(/<meta property="og:locale" content="[^"]*">(\s*<meta property="og:locale:alternate" content="[^"]*">)?/,
    lang === 'en' ? '<meta property="og:locale" content="en_US">\n<meta property="og:locale:alternate" content="ja_JP">'
                  : '<meta property="og:locale" content="ja_JP">\n<meta property="og:locale:alternate" content="en_US">');

  // 4) canonical, og:url and hreflang alternates
  s = s.replace(/<link rel="alternate" hreflang="[^"]*" href="[^"]*">\n?/g, '');
  s = s.replace(/<link rel="canonical" href="[^"]*">/,
    `<link rel="canonical" href="${SITE}${self}">\n` +
    `<link rel="alternate" hreflang="en" href="${SITE}${p.en}">\n` +
    `<link rel="alternate" hreflang="ja" href="${SITE}${p.ja}">\n` +
    `<link rel="alternate" hreflang="x-default" href="${SITE}${p.en}">`);
  s = s.replace(/<meta property="og:url" content="[^"]*">/, `<meta property="og:url" content="${SITE}${self}">`);

  // 5) assets: root-relative so the same markup works at / and /ja/
  s = s.replace(/(?<![\w\/.-])(?:\.\.\/)*images\//g, '/images/');

  // 6) shared switcher styles
  s = s.replace('</style>', SWITCH_CSS + '</style>');
  return s;
}

const SWITCH_CSS = `
  .langsw{display:flex;align-items:center;gap:8px;font-size:11px;letter-spacing:.2em;text-transform:uppercase;line-height:1}
  .langsw a{color:rgba(255,255,255,.45);padding:6px 2px;transition:color .2s}
  .langsw a:hover{color:#fff}
  .langsw a[aria-current]{color:#fff}
  .langsw i{width:1px;height:10px;background:rgba(255,255,255,.3)}
`;

module.exports = { out, pairOf, SITE, SWITCH_CSS };
