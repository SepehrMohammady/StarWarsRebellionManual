// usage: node glyphs.mjs <outDir> <fontNameFilter> <pdf> [pdf...]
// Exports every glyph of the matching font as an SVG (outlines) and a PNG preview.
import * as mupdf from "mupdf";
import fs from "fs";
const [, , outDir, filter, ...files] = process.argv;
fs.mkdirSync(outDir, { recursive: true });
const done = new Set();
const EM = 1000, PAD = 150, SIZE = EM + 2 * PAD;
for (const file of files) {
  const doc = mupdf.Document.openDocument(fs.readFileSync(file), "application/pdf");
  const n = doc.countPages();
  for (let i = 0; i < n; i++) {
    const page = doc.loadPage(i);
    const onText = (text) => {
      text.walk({
        showGlyph(font, trm, gid, uni) {
          const name = font.getName();
          if (!name.toLowerCase().includes(filter.toLowerCase())) return;
          const key = name.replace(/^[A-Z]+\+/, "") + "-" + (uni > 32 ? "u" + uni.toString(16) : "g" + gid);
          if (done.has(key)) return;
          done.add(key);
          const t = new mupdf.Text();
          t.showGlyph(font, [EM, 0, 0, -EM, PAD, PAD + EM * 0.8], gid, uni, 0);
          // SVG outline
          const buf = new mupdf.Buffer();
          const w = new mupdf.DocumentWriter(buf, "svg", "text=path");
          const dev = w.beginPage([0, 0, SIZE, SIZE]);
          dev.fillText(t, mupdf.Matrix.identity, mupdf.ColorSpace.DeviceRGB, [0, 0, 0], 1);
          w.endPage(); w.close();
          fs.writeFileSync(`${outDir}/${key}.svg`, buf.asString());
          // PNG preview
          const s = 0.4;
          const pix = new mupdf.Pixmap(mupdf.ColorSpace.DeviceRGB, [0, 0, Math.round(SIZE * s), Math.round(SIZE * s)], false);
          pix.clear(255);
          const dd = new mupdf.DrawDevice(mupdf.Matrix.scale(s, s), pix);
          dd.fillText(t, mupdf.Matrix.identity, mupdf.ColorSpace.DeviceRGB, [0, 0, 0], 1);
          dd.close();
          fs.writeFileSync(`${outDir}/${key}.png`, pix.asPNG());
          console.log(key, "gid", gid, "adv", font.advanceGlyph(gid, 0).toFixed(3), "from p" + (i + 1), file.split("/").pop());
        },
      });
    };
    const dev = new mupdf.Device({ fillText: onText, strokeText: onText, clipText: onText });
    try { page.run(dev, mupdf.Matrix.identity); } catch (e) { console.log("page fail", i + 1, String(e).slice(0, 80)); }
  }
}
console.log("glyphs exported:", done.size);
