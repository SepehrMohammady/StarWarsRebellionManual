// usage: node grid.mjs <pdf> <page> <scale> <out.png> [x0 y0 x1 y1 (pt)] [step]
// Renders a page (or a region given in points) with a labelled coordinate grid in points, for picking crop rectangles.
import * as mupdf from "mupdf";
import fs from "fs";
const [, , file, pnum, scaleArg, out, ax0, ay0, ax1, ay1, stepArg] = process.argv;
const doc = mupdf.Document.openDocument(fs.readFileSync(file), "application/pdf");
const page = doc.loadPage(+pnum - 1);
const [bx0, by0, bx1, by1] = page.getBounds();
const s = parseFloat(scaleArg);
const R = ax0 !== undefined ? [+ax0, +ay0, +ax1, +ay1] : [0, 0, bx1 - bx0, by1 - by0];
const step = +(stepArg || (R[2] - R[0] > 300 ? 50 : R[2] - R[0] > 120 ? 20 : 10));
const pix = new mupdf.Pixmap(mupdf.ColorSpace.DeviceRGB, [Math.round(R[0] * s), Math.round(R[1] * s), Math.round(R[2] * s), Math.round(R[3] * s)], false);
pix.clear(255);
const dev = new mupdf.DrawDevice(mupdf.Matrix.scale(s, s), pix);
page.run(dev, mupdf.Matrix.identity);
const font = new mupdf.Font("Helvetica-Bold");
const st = new mupdf.StrokeState();
const line = (x0, y0, x1, y1, col, a) => { const p = new mupdf.Path(); p.moveTo(x0, y0); p.lineTo(x1, y1); dev.strokePath(p, st, mupdf.Matrix.identity, mupdf.ColorSpace.DeviceRGB, col, a); };
const label = (txt, x, y) => {
  const size = 11 / s * 1.0;
  const bg = new mupdf.Path(); bg.rect(x, y - size, x + txt.length * size * 0.62 + 2 / s, y + size * 0.3);
  dev.fillPath(bg, false, mupdf.Matrix.identity, mupdf.ColorSpace.DeviceRGB, [1, 1, 0], 0.85);
  const t = new mupdf.Text(); t.showString(font, [size, 0, 0, -size, x + 1 / s, y], txt, 0);
  dev.fillText(t, mupdf.Matrix.identity, mupdf.ColorSpace.DeviceRGB, [0, 0, 0], 1);
};
for (let x = Math.ceil(R[0] / step) * step; x <= R[2]; x += step) { line(x, R[1], x, R[3], [0, 0.8, 1], 0.55); label(String(x), x, R[1] + 12 / s); }
for (let y = Math.ceil(R[1] / step) * step; y <= R[3]; y += step) { line(R[0], y, R[2], y, [1, 0, 0.8], 0.55); label(String(y), R[0], y); }
dev.close();
fs.writeFileSync(out, pix.asPNG());
console.log("ok", out, "region", R.join(","), "step", step);
