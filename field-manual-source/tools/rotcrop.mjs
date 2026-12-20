// usage: node rotcrop.mjs <image> <out.jpg|png> <fx0> <fy0> <fx1> <fy1> <scale> [rot90cw] [quality]
// Crops a region (fractions of the source image) and optionally rotates it 90 degrees clockwise.
import * as mupdf from "mupdf";
import fs from "fs";
const [, , file, out, fx0, fy0, fx1, fy1, scaleArg, rot, q] = process.argv;
const image = new mupdf.Image(fs.readFileSync(file));
const W = image.getWidth(), H = image.getHeight(), s = +(scaleArg || 1);
const x0 = W * fx0, y0 = H * fy0, x1 = W * fx1, y1 = H * fy1;
const cw = (x1 - x0) * s, ch = (y1 - y0) * s;
let pix, ctm;
if (rot === "1") {
  // source (x,y) -> out (H' - y', x') where x' = (x-x0)*s, y' = (y-y0)*s
  pix = new mupdf.Pixmap(mupdf.ColorSpace.DeviceRGB, [0, 0, Math.round(ch), Math.round(cw)], false);
  // unit square (u,v) -> source px (u*W, v*H) -> out: X = ch - (v*H - y0)*s ; Y = (u*W - x0)*s
  ctm = [0, W * s, -H * s, 0, ch + y0 * s, -x0 * s];
} else {
  pix = new mupdf.Pixmap(mupdf.ColorSpace.DeviceRGB, [0, 0, Math.round(cw), Math.round(ch)], false);
  ctm = [W * s, 0, 0, H * s, -x0 * s, -y0 * s];
}
pix.clear(255);
const dev = new mupdf.DrawDevice(mupdf.Matrix.identity, pix);
dev.fillImage(image, ctm, 1);
dev.close();
fs.writeFileSync(out, out.toLowerCase().endsWith(".jpg") ? pix.asJPEG(+(q || 88), false) : pix.asPNG());
console.log("ok", out, pix.getWidth() + "x" + pix.getHeight());
