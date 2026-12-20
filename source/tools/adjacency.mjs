// usage: node adjacency.mjs <Probe Deck sheet.pdf> <out.json> <debug.png>
// Derives which systems share a border from the line-drawn schematic map (first map on the sheet):
// flood-fills the cells, finds each system's cell from its planet circle, then links cells that meet across a thin line.
import * as mupdf from "mupdf";
import fs from "fs";
const [, , file, outJson, dbg] = process.argv;
const SC = 6, X0 = 8, Y0 = 44, X1 = 307, Y1 = 222, VIEW = 2.2;   // region in pt; seeds were read from a 2.2x render
const SEEDS = { moncalamari: [92, 133], kessel: [253, 129], nalhutta: [328, 136], tatooine: [455, 123], ryloth: [572, 122], geonosis: [530, 175], utapau: [631, 181],
  felucia: [125, 205], saleucami: [220, 190], toydaria: [309, 215], bothawui: [376, 199], rodia: [435, 187], naboo: [486, 246], yavin: [58, 245],
  dathomir: [168, 321], mandalore: [247, 325], kashyyyk: [292, 292], malastare: [385, 285], dagobah: [526, 290], mustafar: [614, 315], dantooine: [50, 327],
  mygeeto: [118, 372], catoneimoidia: [398, 354], sullust: [458, 340], alderaan: [284, 393], bespin: [543, 400], hoth: [627, 384], ordmantell: [231, 417],
  ilum: [147, 438], coruscant: [342, 451], corellia: [441, 438], endor: [582, 448] };

const doc = mupdf.Document.openDocument(fs.readFileSync(file), "application/pdf");
const page = doc.loadPage(0);
const pix = new mupdf.Pixmap(mupdf.ColorSpace.DeviceRGB, [Math.round(X0 * SC), Math.round(Y0 * SC), Math.round(X1 * SC), Math.round(Y1 * SC)], false);
pix.clear(255);
const dev = new mupdf.DrawDevice(mupdf.Matrix.scale(SC, SC), pix);
page.run(dev, mupdf.Matrix.identity);
dev.close();
const W = pix.getWidth(), H = pix.getHeight(), n = pix.getNumberOfComponents(), px = pix.getPixels(), stride = pix.getStride();
const white = new Uint8Array(W * H);
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const o = y * stride + x * n; white[y * W + x] = (px[o] + px[o + 1] + px[o + 2]) / 3 > 200 ? 1 : 0; }

// 1) connected components of white pixels
const lab = new Int32Array(W * H);
const area = [0];
const stack = new Int32Array(W * H);
let next = 0;
for (let i = 0; i < W * H; i++) {
  if (!white[i] || lab[i]) continue;
  const id = ++next; let sp = 0, a = 0;
  stack[sp++] = i; lab[i] = id;
  while (sp) {
    const p = stack[--sp]; a++;
    const x = p % W, y = (p / W) | 0;
    if (x > 0 && white[p - 1] && !lab[p - 1]) { lab[p - 1] = id; stack[sp++] = p - 1; }
    if (x < W - 1 && white[p + 1] && !lab[p + 1]) { lab[p + 1] = id; stack[sp++] = p + 1; }
    if (y > 0 && white[p - W] && !lab[p - W]) { lab[p - W] = id; stack[sp++] = p - W; }
    if (y < H - 1 && white[p + W] && !lab[p + W]) { lab[p + W] = id; stack[sp++] = p + W; }
  }
  area.push(a);
}
// tiny components (letter counters, hatch specks) count as ink
for (let i = 0; i < W * H; i++) if (lab[i] && area[lab[i]] < 500) lab[i] = 0;

// 2) grow every region into the ink, up to D pixels
const D = 11;
const grown = Int32Array.from(lab), dist = new Uint8Array(W * H);
let frontier = [];
for (let i = 0; i < W * H; i++) if (grown[i]) frontier.push(i);
for (let d = 1; d <= D; d++) {
  const nf = [];
  for (const p of frontier) {
    const x = p % W, y = (p / W) | 0, id = grown[p];
    const tryp = (q) => { if (!grown[q]) { grown[q] = id; dist[q] = d; nf.push(q); } };
    if (x > 0) tryp(p - 1); if (x < W - 1) tryp(p + 1); if (y > 0) tryp(p - W); if (y < H - 1) tryp(p + W);
  }
  frontier = nf;
}
// 3) contacts between different regions
const contacts = new Map();
const bump = (a, b) => { if (!a || !b || a === b) return; const k = a < b ? a + "," + b : b + "," + a; contacts.set(k, (contacts.get(k) || 0) + 1); };
for (let y = 0; y < H - 1; y++) for (let x = 0; x < W - 1; x++) { const p = y * W + x; bump(grown[p], grown[p + 1]); bump(grown[p], grown[p + W]); }

// 4) planet circle -> its cell (the region the circle touches most)
const cellOf = {}, circ = {}, problems = [];
for (const [id, [sx, sy]] of Object.entries(SEEDS)) {
  const x = Math.round((sx / VIEW - X0) * SC), y = Math.round((sy / VIEW - Y0) * SC);
  const c = lab[y * W + x];
  if (!c) { problems.push(id + ": seed on ink"); continue; }
  circ[id] = c;
  if (area[c] > 60000) { problems.push(id + ": seed not inside a planet circle (area " + area[c] + ")"); cellOf[id] = c; continue; }
  let best = 0, bestN = 0;
  for (const [k, v] of contacts) { const [a, b] = k.split(",").map(Number); const o = a === c ? b : b === c ? a : 0; if (o && v > bestN) { best = o; bestN = v; } }
  cellOf[id] = best;
}
const byCell = {};
for (const [id, c] of Object.entries(cellOf)) { if (byCell[c]) problems.push(id + " shares a cell with " + byCell[c]); byCell[c] = id; }

// 5) adjacency between system cells
const adj = {}; const pairs = [];
for (const id of Object.keys(SEEDS)) adj[id] = [];
for (const [k, v] of contacts) {
  const [a, b] = k.split(",").map(Number);
  const A = byCell[a], B = byCell[b];
  if (!A || !B) continue;
  pairs.push([A, B, v]);
}
pairs.sort((p, q) => q[2] - p[2]);
const THRESH = 15;
for (const [A, B, v] of pairs) if (v >= THRESH) { adj[A].push(B); adj[B].push(A); }
for (const id of Object.keys(adj)) adj[id].sort();
fs.writeFileSync(outJson, JSON.stringify(adj));
console.log("image", W + "x" + H, "regions", next, "problems:", problems.length ? problems.join("; ") : "none");
console.log("weak contacts (below or near threshold):", pairs.filter(p => p[2] < 140).map(p => p.join(":")).join("  "));
for (const id of Object.keys(adj)) console.log(id.padEnd(15), adj[id].length, adj[id].join(", "));

// debug image: colour each system cell, mark seeds
const out = new mupdf.Pixmap(mupdf.ColorSpace.DeviceRGB, [0, 0, W, H], false);
const op = out.getPixels(), os = out.getStride(), on = out.getNumberOfComponents();
const ids = Object.keys(SEEDS);
const color = (i) => { const h = (i * 47) % 360, s = 0.55, l = 0.62; const f = (k) => { const kk = (k + h / 30) % 12; return Math.round(255 * (l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(kk - 3, 9 - kk, 1)))); }; return [f(0), f(8), f(4)]; };
for (let p = 0; p < W * H; p++) {
  const o = ((p / W) | 0) * os + (p % W) * on;
  let c = [255, 255, 255];
  const sys = byCell[grown[p]];
  if (!white[p] && !(lab[p])) c = dist[p] ? [70, 70, 70] : [0, 0, 0];
  if (lab[p] && sys) c = color(ids.indexOf(sys));
  op[o] = c[0]; op[o + 1] = c[1]; op[o + 2] = c[2];
}
fs.writeFileSync(dbg, out.asPNG());
