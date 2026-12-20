// usage: node crop.mjs <pdf> <pageNum> <scale> <fx0> <fy0> <fx1> <fy1> <out.png>
// Renders only the requested region (fractions 0..1 of the page as rendered) at the given scale.
import * as mupdf from "mupdf";
import fs from "fs";
const [, , file, pnum, scaleArg, fx0, fy0, fx1, fy1, out] = process.argv;
const doc = mupdf.Document.openDocument(fs.readFileSync(file), "application/pdf");
const page = doc.loadPage(parseInt(pnum) - 1);
const [bx0, by0, bx1, by1] = page.getBounds();
const W = bx1 - bx0, H = by1 - by0, s = parseFloat(scaleArg);
const x0 = Math.round(W * fx0 * s), y0 = Math.round(H * fy0 * s), x1 = Math.round(W * fx1 * s), y1 = Math.round(H * fy1 * s);
const pix = new mupdf.Pixmap(mupdf.ColorSpace.DeviceRGB, [x0, y0, x1, y1], false);
pix.clear(255);
const dev = new mupdf.DrawDevice(mupdf.Matrix.scale(s, s), pix);
page.run(dev, mupdf.Matrix.identity);
dev.close();
fs.writeFileSync(out, pix.asPNG());
console.log("ok", x1 - x0, y1 - y0, out);
