# Star Wars: Rebellion Manual — source

Everything needed to change and rebuild the site, whose pages and `assets` folder sit at the top of the project (`..`).

## What is here

| Path | Contents |
| --- | --- |
| `src/pages/*.html` | Body of each hand-written page (home, setup, play, mission, combat, galaxy, pieces, units, logbook). The first line is a JSON header: title and the page scripts to load. |
| `src/js/*.js` | One script per page. |
| `src/app.js` | Shared shell: top bar, seat (side, players, game type), language, quick reference, and the handling of English game terms inside Farsi text. |
| `src/data-extra.js` | Game data read from the board: the 32 systems with their resource icons and queue numbers, which systems share a border, what each icon builds, the first-game layout. |
| `src/app-head.css`, `src/app-tail.css` | Colours, fonts and all new styles. |
| `gen/` | The rules: one file per topic (`sec-<topic>.html`, its final HTML, and `sec-<topic>.head.json`, its title and lead), the situations and glossary sections, the glossary data (`G.js`), unit numbers (`U.js`), the older styles (`old.css`) and the learning tools from the first guide (`oldjs-*.js`). Edit these files directly. |
| `build/build.mjs` | Assembles the site: the pages, `assets/app.css` and the scripts. It does not touch pictures or fonts. |
| `manifest.json` | Every picture cut from the rulebook: page, rectangle in points, options. |
| `art/` | Masters the site does not show directly: the black Star Wars logo that `tools\logoicons.ps1` turns into the site's logo pictures. |
| `iconset.json` | Outlines of the rulebook's own icon font (dice faces, skill icons). |
| `tools/` | Rebuild and test scripts, and the tools that extract artwork from the PDFs. |

## Rebuild

Needs Node.js.

```powershell
.\tools\rebuild.ps1
```

This rewrites the pages (`..\*.html`), `..\assets\app.css` and the scripts in `..\assets`. The pictures and fonts in `..\assets\img` and `..\assets\fonts` are left as they are.

## Test

Needs Microsoft Edge.

```powershell
.\tools\runtest.ps1
```

Runs `tools\zz-test.html`, a click-through of every tool in English and Farsi, and prints the checks that fail.

## Changing a picture

Only needed when a picture has to be cut differently.

1. In `tools`, run `npm install mupdf@1.3.0`.
2. Fix one bug in `tools\node_modules\mupdf\dist\mupdf-wasm.js`: two callbacks that take seven arguments both call `$libmupdf_device.begin_mask`. The one without `return` must call `begin_group`; the one with `return` must call `begin_tile`.
3. Edit the entry in `manifest.json`, then run `node batch.mjs ../manifest.json <output folder> "^name$"` and copy the result into `..\assets\img`. The `pdf` of each entry is relative to `manifest.json` (`../rulebooks/learn-to-play.pdf`).

Helpers: `grid.mjs` draws a page with a coordinate grid for choosing rectangles; `calls.mjs` and `masks.mjs` list what a page draws, for the `only=` and `nomask` options.

Four pictures are crops of `board.jpg`, made with `rotcrop.mjs`:

```
node rotcrop.mjs board.jpg track.jpg       0.0   0.325 0.0535 0.768 1.6 1 90
node rotcrop.mjs board.jpg board-queue.jpg 0.905 0.0   1.0    1.0   0.8 0 88
node rotcrop.mjs board.jpg board-base.jpg  0.0   0.0   0.105  0.33  1.3 0 88
node rotcrop.mjs board.jpg board-decks.jpg 0.0   0.765 0.105  1.0   1.3 0 88
```

The AT-AT art is a crop of the cover art extracted from the Learn to Play booklet with `node images.mjs ../../rulebooks/learn-to-play.pdf <folder> ltp` (`ltp-p01-004-1313x1687.png`):

```
node rotcrop.mjs ltp-p01-004-1313x1687.png art-walkers.jpg 0.0 0.47 1.0 0.865 1 0 84
```

Icons: `node glyphs.mjs <folder> SWRebellionIcons ../../rulebooks/learn-to-play.pdf ../../rulebooks/rules-reference.pdf`, then `node iconset.mjs <folder> ../iconset.json`.

## Pictures from photos

`tools\photo.ps1` (Windows PowerShell, nothing to install) cuts a picture out of a phone photo or any other image: it stands the photo upright, crops, straightens, turns and resizes it, and saves a new file with **no metadata** (no camera details, no GPS location). The site is published, so never copy a phone photo into it as it is.

Photos are handed over in the `Temp` folder next to this one, which git ignores. Run from this folder:

```
.\tools\photo.ps1 -In "..\Temp\photo-faction-sheets-team-side.jpg" -Out "..\assets\img\sheet-rebel-team.jpg" -Crop 0.0788,0.2332,0.4757,0.8289 -Angle -0.16 -Turn 270 -Width 1386 -Gain 1.08
```

The home page's cover (`.cover`, the same design as the GitHub README banner) shows a Darth Vader picture the user supplied as its background: a wide cut for desktop and a tighter one for phones, mirrored in Farsi so the right-to-left text never covers Vader.

```
.\tools\photo.ps1 -In "..\Temp\art-darth-vader-885523.jpg" -Out "..\assets\img\hero-vader.jpg" -Crop 0.18,0,1,0.66 -Width 1800 -Quality 82
.\tools\photo.ps1 -In "..\Temp\art-darth-vader-885523.jpg" -Out "..\assets\img\hero-vader-phone.jpg" -Crop 0.36,0,1,0.711 -Width 900 -Quality 82
```

`art\star-wars-logo.png` is the master of the Star Wars logo the user supplied (`Temp\Star_wars2.svg.webp`), trimmed to its letters and saved as black on transparent, 1200 px wide (converted in Edge, which reads WebP, through a canvas). The site never shows it directly: `.\tools\logoicons.ps1` makes every logo picture from it in Star Wars yellow: the cover logo (`star-wars-logo-yellow.png`), the tab and home-screen icons (`favicon-sw-32.png`, `favicon-sw-64.png`, `apple-touch-icon-sw.png`) and the round mark in the top bar (`brand-sw.png`).

Show pictures as plain images or CSS backgrounds, never as CSS masks (or anything else that needs CORS): browsers refuse those when the site is opened from disk, and the tests cannot catch it because their Edge runs with file access allowed (a test does fail on any mask image).

## Phones

Phone layouts live at the end of `src/app-tail.css` (the PHONES block). A table with long cells picks a phone layout through its wrapper: `<div class="tbl rowhead">` shows the first column as a title above the other two, and `<div class="tbl tailrow">` moves the last column onto its own line (`style="--cols:…"` sets the columns above it). `runtest.ps1` also loads every page 360 px wide, in English and Farsi, and fails if any page scrolls sideways.

To look at pages the way a phone shows them, `tools\phones.ps1` puts several phone-width views side by side in one screenshot (the comment at its top explains the views):

```
.\tools\phones.ps1 -Views "index.html@0","rules.html#team@sel:.topic.on .tbl","index.html@click:#qrBtn" -Out "$env:TEMP\phones.png" -Lang fa
```

## Class names

Keep class names specific. A short name used for two different things breaks one of them: the page button class was once called `b`, the same name as the black-die colour, so black dice looked and behaved like buttons.

The pages also load the styles carried over from the first guide (`gen/old.css`). An Imperial map marker once picked up the rulings search-box style because its class was called `search`. After adding classes, run `node tools/classclash.mjs .` and check what it lists; most hits are scoped old rules (such as `.target .mk`) that do no harm.

Borders: `node adjacency.mjs "../../player-aids/Probe Deck sheet.pdf" adjacency.json debug.png` (from `tools`), then paste the result into `var ADJ` in `src/data-extra.js`; the JSON file itself is not kept.

Fonts are the `woff2` files of Saira, IBM Plex Sans and Vazirmatn from the `@fontsource` packages.
