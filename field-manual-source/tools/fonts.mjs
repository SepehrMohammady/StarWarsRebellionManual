// usage: node fonts.mjs <pdf> [fontNameFilter]
// Lists fonts used in the PDF with the number of distinct glyphs; with a filter, lists every glyph of matching fonts
// (glyph id, unicode, uses, first page + position + size).
import * as mupdf from "mupdf";
import fs from "fs";
const [, , file, filter] = process.argv;
const doc = mupdf.Document.openDocument(fs.readFileSync(file), "application/pdf");
const n = doc.countPages();
const fonts = new Map();
for (let i = 0; i < n; i++) {
  const page = doc.loadPage(i);
  const onText = (text) => {
    text.walk({
      showGlyph(font, trm, gid, uni) {
        const name = font.getName();
        if (!fonts.has(name)) fonts.set(name, new Map());
        const m = fonts.get(name);
        if (!m.has(gid)) m.set(gid, { uni, n: 0, page: i + 1, x: Math.round(trm[4]), y: Math.round(trm[5]), size: +Math.hypot(trm[0], trm[1]).toFixed(1) });
        m.get(gid).n++;
      },
    });
  };
  const dev = new mupdf.Device({ fillText: onText, strokeText: onText, clipText: onText, clipStrokeText: onText, ignoreText: onText });
  try { page.run(dev, mupdf.Matrix.identity); } catch (e) { console.log("page fail", i + 1, String(e).slice(0, 80)); }
}
for (const [name, m] of fonts) {
  const total = [...m.values()].reduce((s, g) => s + g.n, 0);
  console.log(name, "glyphs:", m.size, "uses:", total);
  if (filter && name.toLowerCase().includes(filter.toLowerCase())) {
    for (const [gid, g] of [...m].sort((a, b) => a[0] - b[0])) console.log(`   gid ${gid} U+${g.uni.toString(16).toUpperCase()} ×${g.n} p${g.page} (${g.x},${g.y}) size ${g.size}`);
  }
}
