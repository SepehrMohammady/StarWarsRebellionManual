// usage: node imgview.mjs <imageFile> <out.png|out.jpg> [scale] [fx0 fy0 fx1 fy1] [jpegQuality]
// Opens a raster image (jpg/png) and writes a scaled (optionally cropped) copy.
import * as mupdf from "mupdf";
import fs from "fs";
const [, , file, out, scaleArg, fx0, fy0, fx1, fy1, q] = process.argv;
const image = new mupdf.Image(fs.readFileSync(file));
const W = image.getWidth(), H = image.getHeight(), s = parseFloat(scaleArg || "0.3");
const a = fx0 !== undefined ? [+fx0, +fy0, +fx1, +fy1] : [0, 0, 1, 1];
const x0 = Math.round(W * a[0] * s), y0 = Math.round(H * a[1] * s), x1 = Math.round(W * a[2] * s), y1 = Math.round(H * a[3] * s);
const pix = new mupdf.Pixmap(mupdf.ColorSpace.DeviceRGB, [x0, y0, x1, y1], false);
pix.clear(255);
const dev = new mupdf.DrawDevice(mupdf.Matrix.identity, pix);
dev.fillImage(image, [W * s, 0, 0, H * s, 0, 0], 1);
dev.close();
fs.writeFileSync(out, out.toLowerCase().endsWith(".jpg") ? pix.asJPEG(q ? +q : 85, false) : pix.asPNG());
console.log("source", W, "x", H, "-> out", x1 - x0, "x", y1 - y0);
