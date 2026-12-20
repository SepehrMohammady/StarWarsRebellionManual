// Splits the previous single-file guide into reusable fragments (sections, CSS, data, tool scripts).
// usage: node migrate.mjs <oldHtml> <outDir>
import fs from "fs";
const [, , oldFile, outDir] = process.argv;
fs.mkdirSync(outDir, { recursive: true });
const html = fs.readFileSync(oldFile, "utf8").replace(/\r\n/g, "\n");

// CSS
const css = html.match(/<style>([\s\S]*?)<\/style>/g).map(s => s.replace(/<\/?style>/g, "")).sort((a, b) => b.length - a.length)[0];
fs.writeFileSync(outDir + "/old.css", css);

// sections
const ids = [...html.matchAll(/<section class="chapter" id="([a-z]+)">/g)].map(m => m[1]);
for (const id of ids) {
  const start = html.indexOf(`<section class="chapter" id="${id}">`);
  const end = html.indexOf("</section>", start);
  let body = html.slice(start, end).replace(/^<section[^>]*>/, "");
  // split head
  const hm = body.match(/<div class="ch-head">([\s\S]*?)<\/div>\n/);
  let title = "", lead = "";
  if (hm) {
    title = (hm[1].match(/<h2>([\s\S]*?)<\/h2>/) || [])[1] || "";
    lead = (hm[1].match(/<p>([\s\S]*?)<\/p>/) || [])[1] || "";
    body = body.replace(hm[0], "");
  }
  fs.writeFileSync(`${outDir}/sec-${id}.html`, body.trim() + "\n");
  fs.writeFileSync(`${outDir}/sec-${id}.head.json`, JSON.stringify({ title, lead }));
}

// script blocks
const script = html.slice(html.lastIndexOf("<script>") + 8, html.lastIndexOf("</script>"));
fs.writeFileSync(outDir + "/old.js", script);
const grab = (startMark, endMark) => { const a = script.indexOf(startMark); const b = script.indexOf(endMark, a + 10); if (a < 0 || b < 0) throw new Error("marker not found: " + startMark); return script.slice(a, b); };
const G = grab("  var G = {", "\n  /* ------------------------------------------------------------------ language");
fs.writeFileSync(outDir + "/G.js", G.trim() + "\n");
const U = grab("  var U = [", "\n  var CLS = ");
fs.writeFileSync(outDir + "/U.js", U.trim() + "\n");
const marks = ["units data", "transport check", "mission resolver", "damage explorer", "combat walkthrough", "loyalty simulator", "base adjacency map", "build queue", "time track", "rulings search", "glossary table", "boot"];
for (let i = 0; i < marks.length - 1; i++) {
  const a = script.indexOf("------ " + marks[i] + " */"), b = script.indexOf("  /* ---", a + 10);
  fs.writeFileSync(`${outDir}/oldjs-${marks[i].replace(/ /g, "-")}.js`, script.slice(script.indexOf("\n", a) + 1, b));
}
console.log("sections:", ids.join(", "));
console.log("css", css.length, "G", G.length, "U", U.length);
