// usage: node masks.mjs <pdf> <page> [from] [to]
// Lists every soft-mask definition on the page: call index range, nesting, and the bounds of what it contains.
import * as mupdf from "mupdf";
import fs from "fs";
const [, , file, pnum, from, to] = process.argv;
const doc = mupdf.Document.openDocument(fs.readFileSync(file), "application/pdf");
const page = doc.loadPage(+pnum - 1);
const KEEP = [];
let idx = 0;
const stack = [];
const quad = (m) => { const xs = [m[4], m[4] + m[0], m[4] + m[2], m[4] + m[0] + m[2]], ys = [m[5], m[5] + m[1], m[5] + m[3], m[5] + m[1] + m[3]]; return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; };
const r = (b) => b ? "[" + b.map(v => Math.abs(v) > 1e8 ? "inf" : Math.round(v)).join(",") + "]" : "";
const note = (kind, b) => { for (const m of stack) if (m.items.length < 6) m.items.push(kind + r(b)); };
const fns = {
  fillPath(p, eo, ctm) { let b = null; try { b = p.getBounds(null, ctm); } catch (e) { /* ignore */ } note("path", b); idx++; },
  strokePath() { note("stroke"); idx++; },
  clipPath(p, eo, ctm) { let b = null; try { b = p.getBounds(null, ctm); } catch (e) { /* ignore */ } note("clip", b); idx++; },
  clipStrokePath() { idx++; }, fillText() { note("text"); idx++; }, strokeText() { idx++; }, clipText() { idx++; }, clipStrokeText() { idx++; }, ignoreText() { idx++; },
  fillShade() { note("shade"); idx++; },
  fillImage(im, ctm) { note("img" + im.getWidth() + "x" + im.getHeight(), quad(ctm)); idx++; },
  fillImageMask(im, ctm) { note("imgmask", quad(ctm)); idx++; },
  clipImageMask(im, ctm) { note("clipimg" + im.getWidth() + "x" + im.getHeight(), quad(ctm)); idx++; },
  popClip() { idx++; },
  beginMask(bbox, lum) { stack.push({ start: idx, depth: stack.length, lum, bbox, items: [] }); idx++; },
  endMask() { const m = stack.pop(); if ((!from || m.start >= +from) && (!to || m.start <= +to)) console.log(`${String(m.start).padStart(5)}-${String(idx).padEnd(5)} d${m.depth} ${m.lum ? "lum" : "alpha"} bbox${r(m.bbox)} :: ${m.items.join(" ")}`); idx++; },
  beginGroup(bbox) { note("group", bbox); idx++; }, endGroup() { idx++; },
  beginTile() { idx++; return 0; }, endTile() { idx++; }, beginLayer() { idx++; }, endLayer() { idx++; },
};
for (const k of Object.keys(fns)) { const f = fns[k]; fns[k] = (...a) => { KEEP.push(a); return f(...a); }; }
page.run(new mupdf.Device(fns), mupdf.Matrix.identity);
console.log("calls:", idx);
