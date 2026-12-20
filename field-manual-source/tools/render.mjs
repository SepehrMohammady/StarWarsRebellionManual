// usage: node render.mjs <pdf> <outPrefix> [scale] [firstPage] [lastPage]
import * as mupdf from "mupdf";
import fs from "fs";
const [, , file, outPrefix, scaleArg, first, last] = process.argv;
const scale = parseFloat(scaleArg || "1.2");
const doc = mupdf.Document.openDocument(fs.readFileSync(file), "application/pdf");
const n = doc.countPages();
const a = first ? +first : 1, b = last ? +last : n;
for (let i = a - 1; i < Math.min(b, n); i++) {
  const page = doc.loadPage(i);
  const pix = page.toPixmap(mupdf.Matrix.scale(scale, scale), mupdf.ColorSpace.DeviceRGB, false, true);
  fs.writeFileSync(`${outPrefix}-${String(i + 1).padStart(2, "0")}.png`, pix.asPNG());
}
console.log(file, n, "pages; rendered", a, "to", Math.min(b, n));
