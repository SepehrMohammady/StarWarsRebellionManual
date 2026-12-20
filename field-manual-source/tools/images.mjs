// usage: node images.mjs <pdf> <outDir> <prefix> [minSize]
// Extracts every embedded image at native resolution (with transparency), de-duplicated, plus an index.json
import * as mupdf from "mupdf";
import fs from "fs";
import crypto from "crypto";
const [, , file, outDir, prefix, minArg] = process.argv;
const min = +(minArg || 20);
fs.mkdirSync(outDir, { recursive: true });
const doc = mupdf.Document.openDocument(fs.readFileSync(file), "application/pdf");
const n = doc.countPages();
const seen = new Map();
const index = [];
for (let i = 0; i < n; i++) {
  const page = doc.loadPage(i);
  let k = 0;
  const handle = (image, ctm, kind) => {
    const w = image.getWidth(), h = image.getHeight();
    k++;
    if (w < min || h < min) return;
    let png;
    try {
      const pix = new mupdf.Pixmap(mupdf.ColorSpace.DeviceRGB, [0, 0, w, h], true);
      pix.clear();
      const dev = new mupdf.DrawDevice(mupdf.Matrix.identity, pix);
      if (kind === "mask") dev.fillImageMask(image, [w, 0, 0, h, 0, 0], mupdf.ColorSpace.DeviceRGB, [0, 0, 0], 1);
      else dev.fillImage(image, [w, 0, 0, h, 0, 0], 1);
      dev.close();
      png = pix.asPNG();
      pix.destroy && pix.destroy();
    } catch (e) { console.log("fail", i + 1, k, w, h, String(e).slice(0, 80)); return; }
    const hash = crypto.createHash("md5").update(png).digest("hex").slice(0, 10);
    const place = { page: i + 1, x: Math.round(ctm[4]), y: Math.round(ctm[5]), w: Math.round(Math.hypot(ctm[0], ctm[1])), h: Math.round(Math.hypot(ctm[2], ctm[3])) };
    if (seen.has(hash)) { seen.get(hash).uses.push(place); return; }
    const name = `${prefix}-p${String(i + 1).padStart(2, "0")}-${String(k).padStart(3, "0")}-${w}x${h}.png`;
    fs.writeFileSync(outDir + "/" + name, png);
    const rec = { name, w, h, kind, uses: [place] };
    seen.set(hash, rec); index.push(rec);
  };
  const dev = new mupdf.Device({
    fillImage(image, ctm) { handle(image, ctm, "image"); },
    fillImageMask(image, ctm) { handle(image, ctm, "mask"); },
    clipImageMask(image, ctm) { handle(image, ctm, "mask"); },
  });
  try { page.run(dev, mupdf.Matrix.identity); } catch (e) { console.log("page fail", i + 1, String(e).slice(0, 100)); }
}
fs.writeFileSync(outDir + "/" + prefix + "-index.json", JSON.stringify(index, null, 1));
console.log(file, "unique images:", index.length);
