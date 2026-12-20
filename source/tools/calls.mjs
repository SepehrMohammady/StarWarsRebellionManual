// usage: node calls.mjs <pdf> <page> [x0 y0 x1 y1]   (page points, top-left origin)
// Lists drawing calls (index, clip depth, type, details, bbox) — optionally only those touching the given rect.
import * as mupdf from "mupdf";
import fs from "fs";
const [, , file, pnum, rx0, ry0, rx1, ry1] = process.argv;
const R = rx0 !== undefined ? [+rx0, +ry0, +rx1, +ry1] : null;
const doc = mupdf.Document.openDocument(fs.readFileSync(file), "application/pdf");
const page = doc.loadPage(+pnum - 1);
let idx = 0, depth = 0;
const rows = [];
const quad = (m) => { const xs = [m[4], m[4] + m[0], m[4] + m[2], m[4] + m[0] + m[2]], ys = [m[5], m[5] + m[1], m[5] + m[3], m[5] + m[1] + m[3]]; return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; };
const hit = (b) => !R || !b || (b[0] < R[2] && b[2] > R[0] && b[1] < R[3] && b[3] > R[1]);
const fmt = (b) => b ? `[${b.map(v => Math.round(v)).join(",")}]` : "";
const pb = (path, ctm) => { try { return path.getBounds(null, ctm); } catch (e) { try { return path.getBounds(new mupdf.StrokeState(), ctm); } catch (e2) { return null; } } };
const tb = (text, ctm) => { try { return text.getBounds(null, ctm); } catch (e) { try { return text.getBounds(new mupdf.StrokeState(), ctm); } catch (e2) { return null; } } };
const add = (type, info, b) => { const i = idx++; if (hit(b)) rows.push(`${String(i).padStart(4)} d${depth} ${type.padEnd(11)} ${info} ${fmt(b)}`); };
const tinfo = (text) => { let s = "", f = ""; text.walk({ showGlyph(font, trm, gid, uni) { KEEP.push(font); if (!f) f = font.getName().replace(/^[A-Z]+\+/, ""); if (s.length < 28) s += uni > 31 && uni < 0xE000 ? String.fromCodePoint(uni) : "•"; } }); return `${f} "${s}"`; };
const KEEP = []; const wrapK = (o) => { for (const k of Object.keys(o)) { const f = o[k]; o[k] = (...a) => { KEEP.push(a); return f(...a); }; } return o; };
const dev = new mupdf.Device(wrapK({
  fillPath(p, eo, ctm, cs, color) { add("fillPath", color ? "c=" + [...color].map(v => v.toFixed(2)).join("/") : "", pb(p, ctm)); },
  strokePath(p, st, ctm) { add("strokePath", "", pb(p, ctm)); },
  clipPath(p, eo, ctm) { add("clipPath", "", pb(p, ctm)); depth++; },
  clipStrokePath(p, st, ctm) { add("clipStroke", "", pb(p, ctm)); depth++; },
  fillText(t, ctm) { add("fillText", tinfo(t), tb(t, ctm)); },
  strokeText(t, st, ctm) { add("strokeText", tinfo(t), tb(t, ctm)); },
  clipText(t, ctm) { add("clipText", tinfo(t), tb(t, ctm)); depth++; },
  clipStrokeText(t, st, ctm) { add("clipSText", "", tb(t, ctm)); depth++; },
  ignoreText(t, ctm) { add("ignoreText", tinfo(t), tb(t, ctm)); },
  fillShade(s, ctm) { add("fillShade", "", null); },
  fillImage(im, ctm) { add("fillImage", im.getWidth() + "x" + im.getHeight(), quad(ctm)); },
  fillImageMask(im, ctm) { add("fillImgMask", im.getWidth() + "x" + im.getHeight(), quad(ctm)); },
  clipImageMask(im, ctm) { add("clipImgMask", im.getWidth() + "x" + im.getHeight(), quad(ctm)); depth++; },
  popClip() { depth--; add("popClip", "", null); },
  beginMask(area) { add("beginMask", "", area); },
  endMask() { add("endMask", "", null); depth++; },
  beginGroup(area) { add("beginGroup", "", area); },
  endGroup() { add("endGroup", "", null); },
  beginLayer(name) { add("beginLayer", name, null); },
  endLayer() { add("endLayer", "", null); },
}));
page.run(dev, mupdf.Matrix.identity);
console.log(rows.join("\n"));
console.log("total calls:", idx);
