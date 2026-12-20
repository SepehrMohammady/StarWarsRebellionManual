// usage: node classclash.mjs <field-manual-source dir>
// Lists class names used by the new pages/scripts that also have a standalone rule in the carried-over stylesheet.
import fs from "fs";
import path from "path";
const root = process.argv[2];
const old = fs.readFileSync(path.join(root, "gen/old.css"), "utf8");
const standalone = new Set();
for (const m of old.matchAll(/(^|[},\s])\.([a-zA-Z][\w-]*)(?=[\s{:,>+~\[])/g)) standalone.add(m[2]);
const used = new Map();
const note = (c, f) => { if (!used.has(c)) used.set(c, new Set()); used.get(c).add(f); };
const scan = (d) => {
  for (const f of fs.readdirSync(d)) {
    const p = path.join(d, f);
    if (fs.statSync(p).isDirectory() || !/\.(js|html)$/.test(f)) continue;
    const s = fs.readFileSync(p, "utf8");
    for (const m of s.matchAll(/class=\\?"([^"\\]+)/g)) for (const c of m[1].split(/\s+/)) if (/^[a-z][\w-]*$/.test(c)) note(c, f);
    for (const m of s.matchAll(/(?:pin|badge)\("([a-z ]+)"/g)) for (const c of m[1].split(" ")) note(c, f + "(pin)");
  }
};
["src/js", "src/pages", "src"].forEach((d) => scan(path.join(root, d)));
const intentional = new Set(["console", "console-title", "console-kind", "ctrl-row", "ctrl-label", "btn", "out", "verdict", "steps", "step-t", "note", "lab", "g2", "g3", "g4", "tile", "tbl", "tag", "ic", "die", "sq", "hp", "cap", "units", "unit", "unit-top", "unit-name", "props", "ability", "res", "chip", "seg", "muted", "small", "num", "chk", "check", "fa", "en", "ltr", "eyebrow", "face-row", "sidebox", "targets", "target", "dot", "flow", "phase", "t", "l", "gl", "rule", "tip", "team", "emp", "reb", "both", "sp", "gr", "fig"]);
const hits = [...used.keys()].filter((c) => standalone.has(c) && !intentional.has(c));
console.log("old standalone classes:", standalone.size, " new classes used:", used.size);
console.log("possible clashes:", hits.map((c) => c + " [" + [...used.get(c)].join(",") + "]").join("  ") || "none");
