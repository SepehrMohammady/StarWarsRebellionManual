// usage: node batch.mjs <manifest.json> <outDir> [nameFilterRegex]
// manifest: [{ name, pdf, page, rect:[x0,y0,x1,y1] (pt), scale, opts:"alpha,nobg,...", fmt:"png"|"jpg" }]
//   pdf: a path relative to the manifest file (for example ../rulebooks/learn-to-play.pdf)
// opts: alpha, nobg, noclip, nomask, notext, capoff, skiptext=<regex>, only=a-b+c, skip=a-b, q=NN
import * as mupdf from "mupdf";
import fs from "fs";
import path from "path";
const [, , manifestFile, outDir, filter] = process.argv;
const items = JSON.parse(fs.readFileSync(manifestFile, "utf8")).filter(it => !filter || new RegExp(filter).test(it.name));
fs.mkdirSync(outDir, { recursive: true });
const KEEP = [];
const docs = {};
const base = path.dirname(path.resolve(manifestFile));
const getDoc = (f) => docs[f] || (docs[f] = mupdf.Document.openDocument(fs.readFileSync(path.resolve(base, f)), "application/pdf"));
const G = mupdf.ColorSpace.DeviceGray;
const fix = (cs, color) => (!cs || cs.pointer === 0 || !color || !color.length) ? [G, [0]] : [cs, color];
const big = new mupdf.Path(); big.rect(-20000, -20000, 20000, 20000);
const quad = (m) => { const xs = [m[4], m[4] + m[0], m[4] + m[2], m[4] + m[0] + m[2]], ys = [m[5], m[5] + m[1], m[5] + m[3], m[5] + m[1] + m[3]]; return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; };
const ranges = (s) => !s ? null : String(s).split("+").map(r => { const [a, b] = r.split("-").map(Number); return [a, b === undefined ? a : b]; });
const inR = (rs, i) => rs && rs.some(([a, b]) => i >= a && i <= b);
const CAP = /ITCSymbolStd-(Medium|MediumItali|Bold|BoldItalic|Bold-SC700)$|Elektra/;

function textInfo(t) {
  let s = "", f = "";
  t.walk({ showGlyph(font, trm, gid, uni) { KEEP.push(font); if (!f) f = font.getName().replace(/^[A-Z]+\+/, ""); if (s.length < 60) s += uni > 31 && uni < 0xE000 ? String.fromCodePoint(uni) : "?"; } });
  return [f, s];
}

function run(it) {
  const opts = {};
  for (const o of (it.opts || "").split(",").filter(Boolean)) { const i = o.indexOf("="); if (i < 0) opts[o] = true; else opts[o.slice(0, i)] = o.slice(i + 1); }
  const skipR = ranges(opts.skip), onlyR = ranges(opts.only);
  const skipText = opts.skiptext ? new RegExp(opts.skiptext) : null;
  const page = getDoc(it.pdf).loadPage(it.page - 1);
  const [bx0, by0, bx1, by1] = page.getBounds();
  const PW = bx1 - bx0, PH = by1 - by0, s = it.scale, R = it.rect;
  const pix = new mupdf.Pixmap(mupdf.ColorSpace.DeviceRGB, [Math.round(R[0] * s), Math.round(R[1] * s), Math.round(R[2] * s), Math.round(R[3] * s)], !!opts.alpha);
  if (opts.alpha) pix.clear(); else pix.clear(255);
  const d = new mupdf.DrawDevice(mupdf.Matrix.scale(s, s), pix);
  const isBg = (ctm) => { const b = quad(ctm); const w = Math.min(b[2], PW) - Math.max(b[0], 0), h = Math.min(b[3], PH) - Math.max(b[1], 0); return w > PW * 0.9 && h > PH * 0.9; };
  let idx = 0, inMask = 0;
  const draw = (i) => !inR(skipR, i) && (!onlyR || inR(onlyR, i));
  const textOk = (t) => {
    if (opts.notext) return false;
    if (!opts.capoff && !skipText) return true;
    const [f, str] = textInfo(t);
    if (opts.capoff && CAP.test(f)) return false;
    if (skipText && skipText.test(str)) return false;
    return true;
  };
  const passClip = () => d.clipPath(big, false, mupdf.Matrix.identity);
  const fns = {
    fillPath(p, eo, ctm, cs, color, a) { const i = idx++; if (draw(i)) { const [c2, k2] = fix(cs, color); d.fillPath(p, eo, ctm, c2, k2, a); } },
    strokePath(p, st, ctm, cs, color, a) { const i = idx++; if (draw(i)) { const [c2, k2] = fix(cs, color); d.strokePath(p, st, ctm, c2, k2, a); } },
    clipPath(p, eo, ctm) { idx++; if (opts.noclip) passClip(); else d.clipPath(p, eo, ctm); },
    clipStrokePath(p, st, ctm) { idx++; if (opts.noclip) passClip(); else d.clipStrokePath(p, st, ctm); },
    fillText(t, ctm, cs, color, a) { const i = idx++; if (draw(i) && textOk(t)) { const [c2, k2] = fix(cs, color); d.fillText(t, ctm, c2, k2, a); } },
    strokeText(t, st, ctm, cs, color, a) { const i = idx++; if (draw(i) && textOk(t)) { const [c2, k2] = fix(cs, color); d.strokeText(t, st, ctm, c2, k2, a); } },
    clipText(t, ctm) { idx++; if (opts.noclip) passClip(); else d.clipText(t, ctm); },
    clipStrokeText(t, st, ctm) { idx++; if (opts.noclip) passClip(); else d.clipStrokeText(t, st, ctm); },
    ignoreText() { idx++; },
    fillShade(sh, ctm, a) { const i = idx++; if (draw(i)) d.fillShade(sh, ctm, a); },
    fillImage(im, ctm, a) { const i = idx++; if (!draw(i)) return; if (opts.nobg && isBg(ctm)) return; d.fillImage(im, ctm, a); },
    fillImageMask(im, ctm, cs, color, a) { const i = idx++; if (draw(i)) { const [c2, k2] = fix(cs, color); d.fillImageMask(im, ctm, c2, k2, a); } },
    clipImageMask(im, ctm) { idx++; if (opts.nobg && isBg(ctm)) passClip(); else d.clipImageMask(im, ctm); },
    popClip() { idx++; d.popClip(); },
    beginMask(bbox, lum, cs, color) { idx++; const [c2, k2] = fix(cs, color); d.beginMask(bbox, lum, c2, k2); },
    endMask() { idx++; d.endMask(); },
    beginGroup(bbox, cs, iso, ko, bm, a) { idx++; if (opts.noclip) bbox = [-20000, -20000, 20000, 20000]; d.beginGroup(bbox, (!cs || cs.pointer === 0) ? mupdf.ColorSpace.DeviceRGB : cs, iso, ko, bm, a); },
    endGroup() { idx++; d.endGroup(); },
    beginTile(area, view, xs, ys, ctm, id) { idx++; return d.beginTile(area, view, xs, ys, ctm, id); },
    endTile() { idx++; d.endTile(); },
    beginLayer(name) { idx++; d.beginLayer(name); },
    endLayer() { idx++; d.endLayer(); },
  };
  for (const k of Object.keys(fns)) {
    const f = fns[k];
    fns[k] = (...a) => {
      KEEP.push(a);
      if (opts.nomask === true) {
        if (k === "beginMask") { idx++; inMask++; return; }
        if (k === "endMask") { idx++; inMask--; if (inMask === 0) passClip(); return; }
        if (inMask > 0) { idx++; return k === "beginTile" ? 0 : undefined; }
      }
      /* nomask=outer: drop only the soft masks that start outside the `only` range (the feathered window a figure
         is shown through on the page) and keep the ones inside it (the soft edges of the icons themselves). */
      if (opts.nomask === "outer") {
        if (dropDepth > 0) {
          if (k === "beginMask") dropDepth++;
          else if (k === "endMask") { dropDepth--; idx++; if (dropDepth === 0) passClip(); return; }
          idx++;
          return k === "beginTile" ? 0 : undefined;
        }
        if (k === "beginMask" && onlyR && !inR(onlyR, idx)) { dropDepth = 1; idx++; return; }
      }
      return f(...a);
    };
  }
  let dropDepth = 0;
  const dev = new mupdf.Device(fns);
  page.run(dev, mupdf.Matrix.identity);
  d.close();
  const fmt = it.fmt || (opts.alpha ? "png" : "jpg");
  const file = `${outDir}/${it.name}.${fmt}`;
  const data = fmt === "jpg" ? pix.asJPEG(+(opts.q || 88), false) : pix.asPNG();
  fs.writeFileSync(file, data);
  return `${it.name}.${fmt} ${pix.getWidth()}x${pix.getHeight()} ${(data.length / 1024).toFixed(0)}KB`;
}

let ok = 0;
for (const it of items) {
  try { console.log(run(it)); ok++; } catch (e) { console.log("FAIL", it.name, String(e).slice(0, 140)); }
}
console.log("done", ok, "of", items.length);
