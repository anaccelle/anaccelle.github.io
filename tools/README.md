# How the site is built

English pages live at the site root, Japanese pages under `/ja/` (same paths).

- Edit **`src/index.html`, `src/about.html`, `src/news.html`, `src/visuals.html`**. Never edit the generated root or `ja/` copies.
- Text that differs by language: `{%en%}English{%ja%}日本語{%/%}`. Switcher spots: `{%langsw%}`, `{%langmenu%}`.
- Song pages come from `tools/songs.js` (data: `data/releases.json` and `data/videos.json`, plus `features` in the script).

Content (songs, news, music videos, visuals clips, photo versions) lives in **`data/*.json`**. The admin page at **anaccelle.com/admin** edits those files and uploads pictures and clips to `images/`; the GitHub Action `.github/workflows/admin-build.yml` then rebuilds the pages and publishes them (about 1–2 minutes).

Rebuild everything by hand (run from the repo root):

```
node tools/data.js && node tools/songs.js && node tools/prerender.js
```

`data.js` writes data/*.json into the marked blocks of src/ (`/*@data …*/ … /*@end*/` and `<!--@data …-->`); edit the data files, not those blocks.

`prerender.js` writes the news list and song list into `src/`, then runs `build.js`, which writes the EN and JA pages.
