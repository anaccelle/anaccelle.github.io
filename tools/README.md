# How the site is built

English pages live at the site root, Japanese pages under `/ja/` (same paths).

- Edit **`src/index.html`, `src/about.html`, `src/news.html`, `src/visuals.html`**. Never edit the generated root or `ja/` copies.
- Text that differs by language: `{%en%}English{%ja%}日本語{%/%}`. Switcher spots: `{%langsw%}`, `{%langmenu%}`.
- Song pages come from `tools/songs.js` (data: `releases` in `src/index.html`, plus `features` and `VIDEOS` in the script).

Rebuild everything (run from the repo root):

```
node tools/songs.js && node tools/prerender.js
```

`prerender.js` writes the news list and song list into `src/`, then runs `build.js`, which writes the EN and JA pages.
