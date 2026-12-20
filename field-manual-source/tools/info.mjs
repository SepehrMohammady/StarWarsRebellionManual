// usage: node info.mjs <pdf> [pageNum]
// Lists page sizes and the embedded images drawn on each page (native pixel size + placement on the page).
import * as mupdf from "mupdf";
import fs from "fs";
const [, , file, only] = process.argv;
const doc = mupdf.Document.openDocument(fs.readFileSync(file), "application/pdf");
const n = doc.countPages();
console.log(file, "pages:", n);
for (let i = 0; i < n; i++) {
  if (only && +only !== i + 1) continue;
  const page = doc.loadPage(i);
  const [x0, y0, x1, y1] = page.getBounds();
  const imgs = [];
  const dev = new mupdf.Device({
    fillImage(image, ctm) {
      imgs.push([image.getWidth(), image.getHeight(), Math.round(ctm[4]), Math.round(ctm[5]), Math.round(Math.hypot(ctm[0], ctm[1])), Math.round(Math.hypot(ctm[2], ctm[3]))]);
    },
  });
  page.run(dev, mupdf.Matrix.identity);
  console.log(`p${i + 1} ${Math.round(x1 - x0)}x${Math.round(y1 - y0)}pt images:${imgs.length}`);
  if (only) for (const im of imgs) console.log("   native " + im[0] + "x" + im[1] + "  at (" + im[2] + "," + im[3] + ") drawn " + im[4] + "x" + im[5] + "pt  => " + (im[0] / Math.max(1, im[4]) * 72).toFixed(0) + " dpi");
}
