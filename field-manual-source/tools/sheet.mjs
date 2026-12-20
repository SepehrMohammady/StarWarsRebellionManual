// usage: node sheet.mjs <imgDir> <prefix> <outDir> [perSheet] [thumb]
// Builds HTML contact sheets (sheet-<prefix>-N.html) listing the extracted images with short ids.
import fs from "fs";
const [, , dir, prefix, outDir, perArg, thumbArg] = process.argv;
const per = +(perArg || 140), thumb = +(thumbArg || 104);
const index = JSON.parse(fs.readFileSync(`${dir}/${prefix}-index.json`, "utf8"));
index.forEach((r, i) => { r.id = i; });
fs.writeFileSync(`${dir}/${prefix}-ids.json`, JSON.stringify(index.map(r => [r.id, r.name, r.uses.length, r.uses[0].page]), null, 0));
const sheets = Math.ceil(index.length / per);
for (let s = 0; s < sheets; s++) {
  const items = index.slice(s * per, (s + 1) * per);
  const html = `<!doctype html><meta charset="utf-8"><style>
body{margin:0;background:#8b8f96;font:11px/1.2 Consolas,monospace;color:#000}
.g{display:flex;flex-wrap:wrap;gap:6px;padding:8px}
.c{width:${thumb + 8}px;background:#b9bcc2;padding:4px;box-sizing:border-box}
.c.d{background:#3a3f48;color:#fff}
.t{width:${thumb}px;height:${thumb}px;display:flex;align-items:center;justify-content:center}
.t img{max-width:${thumb}px;max-height:${thumb}px}
b{font-size:13px}
</style><div class="g">${items.map((r, j) => `<div class="c${j % 2 ? " d" : ""}"><div class="t"><img src="file:///${dir.replace(/\\/g, "/")}/${r.name}"></div><b>#${r.id}</b> p${r.uses[0].page}<br>${r.w}x${r.h}${r.uses.length > 1 ? " ×" + r.uses.length : ""}</div>`).join("")}</div>`;
  fs.writeFileSync(`${outDir}/sheet-${prefix}-${s + 1}.html`, html);
}
console.log("sheets:", sheets, "images:", index.length);
