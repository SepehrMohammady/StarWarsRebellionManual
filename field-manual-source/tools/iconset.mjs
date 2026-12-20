// usage: node iconset.mjs <iconsDir> <out.json>
// Reads the glyph SVGs exported by glyphs.mjs and writes { name: { vb:"x y w h", d:"path" } } with y flipped via viewBox.
import fs from "fs";
const [, , dir, out] = process.argv;
const MAP = { f2150: "hit", f2151: "special", f2152: "direct", f2153: "specops", f2154: "diplomacy", f2155: "intel", f2159: "logistics", f215a: "square", f215b: "triangle", f215c: "circle" };
const res = {};
for (const f of fs.readdirSync(dir).filter(f => f.endsWith(".svg"))) {
  const code = f.match(/-u([0-9a-f]+)\.svg$/)?.[1];
  if (!code || !MAP[code]) continue;
  const svg = fs.readFileSync(dir + "/" + f, "utf8");
  const d = svg.match(/<path id="[^"]+" d="([^"]+)"/)?.[1];
  if (!d) { console.log("no path in", f); continue; }
  // bbox from all coordinates (absolute commands M L H V C Z as emitted by mupdf)
  const toks = d.match(/[MLHVCZmlhvcz]|-?(?:\d+\.\d*|\.\d+|\d+)(?:e-?\d+)?/g);
  let i = 0, cmd = "", x = 0, y = 0, minx = 1e9, miny = 1e9, maxx = -1e9, maxy = -1e9;
  const pt = (px, py) => { minx = Math.min(minx, px); maxx = Math.max(maxx, px); miny = Math.min(miny, py); maxy = Math.max(maxy, py); };
  const num = () => parseFloat(toks[i++]);
  while (i < toks.length) {
    if (/[A-Za-z]/.test(toks[i])) cmd = toks[i++];
    if (cmd === "Z" || cmd === "z") continue;
    if (cmd === "M" || cmd === "L") { x = num(); y = num(); pt(x, y); if (cmd === "M") cmd = "L"; }
    else if (cmd === "H") { x = num(); pt(x, y); }
    else if (cmd === "V") { y = num(); pt(x, y); }
    else if (cmd === "C") { for (let k = 0; k < 3; k++) { const px = num(), py = num(); pt(px, py); if (k === 2) { x = px; y = py; } } }
    else throw new Error("unsupported command " + cmd + " in " + f);
  }
  const pad = 0.02, w = maxx - minx + 2 * pad, h = maxy - miny + 2 * pad;
  // flipped y: after scale(1,-1) the box spans y from -maxy to -miny
  res[MAP[code]] = { vb: [minx - pad, -maxy - pad, w, h].map(v => +v.toFixed(4)).join(" "), d, w: +w.toFixed(3), h: +h.toFixed(3) };
  console.log(MAP[code].padEnd(10), "bbox", [minx, miny, maxx, maxy].map(v => v.toFixed(3)).join(" "), "len", d.length);
}
fs.writeFileSync(out, JSON.stringify(res));
console.log("icons:", Object.keys(res).length, "bytes:", JSON.stringify(res).length);
