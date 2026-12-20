// usage: node cut.mjs <pdf> <page> <scale> <x0> <y0> <x1> <y1> <out.png|.jpg> [opts]
//   rect in page points (top-left origin).
//   opts (comma separated): alpha      -> transparent background (PNG)
//                           nobg       -> skip page-background images (drawn area covers most of the page)
//                           noclip     -> ignore clip paths (reveals content that the page crops away)
//                           notext     -> skip all text
//                           skip=a-b+c -> skip call indexes (as listed by calls.mjs)
//                           only=a-b   -> forward only these call indexes (plus balanced clips/masks)
//                           q=85       -> jpeg quality
import * as mupdf from "mupdf";
import fs from "fs";
const [, , file, pnum, scaleArg, ax0, ay0, ax1, ay1, out, optStr] = process.argv;
const opts = {};
for (const o of (optStr || "").split(",").filter(Boolean)) { const [k, v] = o.split("="); opts[k] = v === undefined ? true : v; }
const ranges = (s) => !s ? null : String(s).split("+").map(r => { const [a, b] = r.split("-").map(Number); return [a, b === undefined ? a : b]; });
const inR = (rs, i) => rs && rs.some(([a, b]) => i >= a && i <= b);
const skipR = ranges(opts.skip), onlyR = ranges(opts.only);
const doc = mupdf.Document.openDocument(fs.readFileSync(file), "application/pdf");
const page = doc.loadPage(+pnum - 1);
const [bx0, by0, bx1, by1] = page.getBounds();
const PW = bx1 - bx0, PH = by1 - by0;
const s = parseFloat(scaleArg);
const R = [+ax0, +ay0, +ax1, +ay1];
const pix = new mupdf.Pixmap(mupdf.ColorSpace.DeviceRGB, [Math.round(R[0] * s), Math.round(R[1] * s), Math.round(R[2] * s), Math.round(R[3] * s)], !!opts.alpha);
if (opts.alpha) pix.clear(); else pix.clear(255);
const d = new mupdf.DrawDevice(mupdf.Matrix.scale(s, s), pix);
const quad = (m) => { const xs = [m[4], m[4] + m[0], m[4] + m[2], m[4] + m[0] + m[2]], ys = [m[5], m[5] + m[1], m[5] + m[3], m[5] + m[1] + m[3]]; return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; };
const isBg = (ctm) => { const b = quad(ctm); const w = Math.min(b[2], PW) - Math.max(b[0], 0), h = Math.min(b[3], PH) - Math.max(b[1], 0); return w > PW * 0.9 && h > PH * 0.9; };
const big = new mupdf.Path(); big.rect(-20000, -20000, 20000, 20000);
let idx = 0;
const KEEP = [];
const G = mupdf.ColorSpace.DeviceGray;
const fix = (cs, color) => (!cs || cs.pointer === 0 || !color || !color.length) ? [G, [0]] : [cs, color];
const draw = (i) => !inR(skipR, i) && (!onlyR || inR(onlyR, i));
// clip stack: remember whether each pushed clip was forwarded as a real clip or replaced by a "pass-through" clip
let inMask = 0;
const wrap = (o) => { for (const k of Object.keys(o)) { const f = o[k]; o[k] = (...a) => { KEEP.push(a); if (opts.nomask) { if (k === "beginMask") { idx++; inMask++; return; } if (k === "endMask") { idx++; inMask--; if (inMask === 0) d.clipPath(big, false, mupdf.Matrix.identity); return; } if (inMask > 0) { idx++; return k === "beginTile" ? 0 : undefined; } } return f(...a); }; } return o; };
const dev = new mupdf.Device(wrap({
  fillPath(p, eo, ctm, cs, color, a) { const i = idx++; if (draw(i)) { const [c2, k2] = fix(cs, color); d.fillPath(p, eo, ctm, c2, k2, a); } },
  strokePath(p, st, ctm, cs, color, a) { const i = idx++; if (draw(i)) { const [c2, k2] = fix(cs, color); d.strokePath(p, st, ctm, c2, k2, a); } },
  clipPath(p, eo, ctm) { idx++; if (opts.noclip) d.clipPath(big, false, mupdf.Matrix.identity); else d.clipPath(p, eo, ctm); },
  clipStrokePath(p, st, ctm) { idx++; if (opts.noclip) d.clipPath(big, false, mupdf.Matrix.identity); else d.clipStrokePath(p, st, ctm); },
  fillText(t, ctm, cs, color, a) { const i = idx++; if (draw(i) && !opts.notext) { const [c2, k2] = fix(cs, color); d.fillText(t, ctm, c2, k2, a); } },
  strokeText(t, st, ctm, cs, color, a) { const i = idx++; if (draw(i) && !opts.notext) { const [c2, k2] = fix(cs, color); d.strokeText(t, st, ctm, c2, k2, a); } },
  clipText(t, ctm) { idx++; if (opts.noclip) d.clipPath(big, false, mupdf.Matrix.identity); else d.clipText(t, ctm); },
  clipStrokeText(t, st, ctm) { idx++; if (opts.noclip) d.clipPath(big, false, mupdf.Matrix.identity); else d.clipStrokeText(t, st, ctm); },
  ignoreText(t, ctm) { idx++; },
  fillShade(sh, ctm, a) { const i = idx++; if (draw(i)) d.fillShade(sh, ctm, a); },
  fillImage(im, ctm, a) { const i = idx++; if (!draw(i)) return; if (opts.nobg && isBg(ctm)) return; d.fillImage(im, ctm, a); },
  fillImageMask(im, ctm, cs, color, a) { const i = idx++; if (draw(i)) { const [c2, k2] = fix(cs, color); d.fillImageMask(im, ctm, c2, k2, a); } },
  clipImageMask(im, ctm) { idx++; if (opts.nobg && isBg(ctm)) d.clipPath(big, false, mupdf.Matrix.identity); else d.clipImageMask(im, ctm); },
  popClip() { idx++; d.popClip(); },
  beginMask(bbox, lum, cs, color) { idx++; const [c2, k2] = fix(cs, color); d.beginMask(bbox, lum, c2, k2); },
  endMask() { idx++; d.endMask(); },
  beginGroup(bbox, cs, iso, ko, bm, a) { idx++; if (opts.noclip) bbox = [-20000, -20000, 20000, 20000]; d.beginGroup(bbox, (!cs || cs.pointer === 0) ? mupdf.ColorSpace.DeviceRGB : cs, iso, ko, bm, a); },
  endGroup() { idx++; d.endGroup(); },
  beginTile(area, view, xs, ys, ctm, id) { idx++; return d.beginTile(area, view, xs, ys, ctm, id); },
  endTile() { idx++; d.endTile(); },
  beginLayer(name) { idx++; d.beginLayer(name); },
  endLayer() { idx++; d.endLayer(); },
}));
page.run(dev, mupdf.Matrix.identity);
d.close();
const isJpg = out.toLowerCase().endsWith(".jpg");
fs.writeFileSync(out, isJpg ? pix.asJPEG(+(opts.q || 85), false) : pix.asPNG());
console.log("ok", out, pix.getWidth() + "x" + pix.getHeight(), "calls", idx);
