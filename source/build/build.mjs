// Assembles the static site.  usage: node build.mjs <sourceDir> <outDir>
import fs from "fs";
import path from "path";

const [, , S, OUT] = process.argv;
const SRC = S + "/src", GEN = S + "/gen";
const rd = (f) => fs.readFileSync(f, "utf8").replace(/\r\n/g, "\n");
const wr = (f, s) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, s); };
const bi = (en, fa) => `<span class="en">${en}</span><span class="fa">${fa}</span>`;
// balanced block finder: returns [start, end) of the element opening at `start`
const block = (html, start, tag = "div") => {
  const re = new RegExp(`<(/?)${tag}\\b[^>]*>`, "g");
  re.lastIndex = start;
  let depth = 0, m;
  while ((m = re.exec(html))) {
    if (m[1]) { depth--; if (depth === 0) return [start, m.index + m[0].length]; }
    else depth++;
  }
  throw new Error("unbalanced block at " + start);
};

/* ---------- assets ---------- */
// Pictures (assets/img) and fonts (assets/fonts) exist only in the built site; the build leaves them alone.
fs.mkdirSync(OUT + "/assets/js", { recursive: true });
const nImg = fs.readdirSync(OUT + "/assets/img").length;

/* ---------- css ---------- */
wr(OUT + "/assets/app.css", rd(SRC + "/app-head.css") + "\n" + rd(GEN + "/old.css") + rd(SRC + "/app-tail.css"));

/* ---------- data + icons ---------- */
const Gsrc = rd(GEN + "/G.js"), Usrc = rd(GEN + "/U.js");
wr(OUT + "/assets/data.js", "/* Game data: glossary, units, systems (read from the rulebooks and the board). */\nwindow.SWR_DATA = (function () {\n  \"use strict\";\n" + Gsrc + "\n" + Usrc + "\n" + rd(SRC + "/data-extra.js") + "\n})();\n");
wr(OUT + "/assets/icons.js", "/* Icon outlines taken from the rulebooks' own icon font. */\nwindow.SWR_ICONS = " + rd(S + "/iconset.json") + ";\n");
wr(OUT + "/assets/app.js", rd(SRC + "/app.js"));

/* ---------- legacy tools (the learning tools from the first guide) ---------- */
const legacyBlocks = ["transport-check", "damage-explorer", "combat-walkthrough", "loyalty-simulator", "build-queue", "rulings-search", "glossary-table"].map(n => rd(`${GEN}/oldjs-${n}.js`)).join("\n");
let legacy = `/* Learning tools carried over from the first guide. Each block only runs if its panel is on the page. */
(function () {
  "use strict";
  var S0 = window.SWR, $ = S0.$, $$ = S0.$$, store = S0.store, lang = S0.lang, L = S0.L, N = S0.N, esc = S0.esc, renderers = S0.renderers, G = S0.G, U = S0.D.UNITS;
  function resIcon(u) { return S0.res(u.rc); }
${legacyBlocks}
})();
`;
wr(OUT + "/assets/js/tools-legacy.js", legacy);

/* ---------- page shell ---------- */
const shell = ({ title, cls = "", body, scripts = [], desc = "" }) => `<!doctype html>
<html lang="en" dir="ltr" data-lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${title} · Star Wars: Rebellion Manual</title>
<meta name="description" content="${desc || "Bilingual (English / Farsi) play aid for the Star Wars: Rebellion board game."}">
<link rel="icon" type="image/png" sizes="32x32" href="assets/img/favicon-sw-32.png">
<link rel="icon" type="image/png" sizes="64x64" href="assets/img/favicon-sw-64.png">
<link rel="apple-touch-icon" href="assets/img/apple-touch-icon-sw.png">
<script>(function(){try{var r=document.documentElement;r.classList.add("js");var l=localStorage.getItem("swr.lang");if(l==="fa"){r.setAttribute("data-lang","fa");r.setAttribute("dir","rtl");r.setAttribute("lang","fa")}var t=localStorage.getItem("swr.theme");if(t==="dark"||t==="light")r.setAttribute("data-theme",t)}catch(e){}})();</script>
<link rel="stylesheet" href="assets/app.css">
</head>
<body id="top">
<script src="assets/icons.js"></script>
<script src="assets/data.js"></script>
<script src="assets/app.js"></script>
<main class="page ${cls}" id="main">
${body.trim()}
</main>
${scripts.map(s => `<script src="assets/js/${s}.js"></script>`).join("\n")}
</body>
</html>
`;

/* ---------- rule sections (gen/sec-*.html: each topic's final HTML) ---------- */
const TOPICS = ["overview", "components", "setup", "round", "leaders", "assignment", "command", "missions", "combat", "units", "systems", "base", "refresh", "victory", "deathstar", "captured", "action", "team", "reference"];
const sec = {};
for (const id of [...TOPICS, "situations", "glossary"]) sec[id] = { h: rd(`${GEN}/sec-${id}.html`), head: JSON.parse(rd(`${GEN}/sec-${id}.head.json`)) };
// tool panels from the rules that the battle helper page shows too ({{old:id}} in src/pages)
const oldBlock = (id, marker) => { const h = sec[id].h; const i = h.indexOf(marker); if (i < 0) throw new Error("old block missing: " + marker); const [a, b] = block(h, i); return h.slice(a, b); };
const OLD = {
  dmgTool: oldBlock("combat", '<div class="console" id="dmgTool">'),
  transportTool: oldBlock("command", '<div class="console" id="transportTool">'),
};

/* ---------- rules.html ---------- */
{
  const nav = TOPICS.map((id, i) => `<li><a href="#${id}"><span class="n">${String(i + 1).padStart(2, "0")}</span><span>${sec[id].head.title}</span></a></li>`).join("\n");
  const arts = TOPICS.map((id, i) => {
    const hd = sec[id].head;
    const prev = TOPICS[i - 1], next = TOPICS[i + 1];
    return `<article class="topic chapter" id="${id}">
<div class="ch-head"><span class="ch-num">${String(i + 1).padStart(2, "0")}</span><h2>${hd.title}</h2><p>${hd.lead}</p></div>
${sec[id].h}
<div class="topic-nav">${prev ? `<a class="button" href="#${prev}"><svg class="flip" aria-hidden="true"><use href="#u-prev"/></svg>${sec[prev].head.title}</a>` : "<span></span>"}${next ? `<a class="button primary" href="#${next}">${sec[next].head.title}<svg class="flip" aria-hidden="true"><use href="#u-next"/></svg></a>` : ""}</div>
</article>`;
  }).join("\n");
  const body = `<div class="page-head">
  <div class="eyebrow">${bi("Rules by topic", "قوانین به تفکیک موضوع")}</div>
  <h1>${bi("Rules", "قوانین")}</h1>
  <p class="lede">${bi("Everything from the Learn to Play booklet and the Rules Reference, one topic at a time, with the original figures.", "همهٔ مطالب دفترچهٔ Learn to Play و Rules Reference، هر بار یک موضوع، همراه با تصاویر اصلی.")}</p>
  <div class="row rulebook-links"><a class="button sm" href="rulebooks/learn-to-play.pdf" target="_blank" rel="noopener"><svg class="ic" aria-hidden="true"><use href="#u-ref"/></svg>${bi("Learn to Play booklet (PDF)", "دفترچهٔ Learn to Play (PDF)")}</a><a class="button sm" href="rulebooks/rules-reference.pdf" target="_blank" rel="noopener"><svg class="ic" aria-hidden="true"><use href="#u-ref"/></svg>${bi("Rules Reference (PDF)", "Rules Reference (PDF)")}</a></div>
</div>
<div class="rules">
<ol class="topics" id="topics">
${nav}
</ol>
<div id="topicHost">
${arts}
</div>
</div>`;
  wr(OUT + "/rules.html", shell({ title: "Rules", body, scripts: ["tools-legacy", "rules"] }));
}

/* ---------- lookup.html (rulings + glossary) ---------- */
{
  const body = `<div class="page-head">
  <div class="eyebrow">${bi("Look it up", "جست‌وجو")}</div>
  <h1>${bi("Rulings &amp; glossary", "احکام و واژه‌نامه")}</h1>
  <p class="lede">${bi("Answers to the questions that come up mid-game, and every game term with its Farsi meaning.", "پاسخ سؤال‌هایی که وسط بازی پیش می‌آید، و همهٔ اصطلاحات بازی با معنی فارسی.")}</p>
  <div class="crumbs"><a class="chip" href="#rulings">${bi("Situations &amp; rulings", "موقعیت‌ها و احکام")}</a><a class="chip" href="#glossary">${bi("Glossary", "واژه‌نامه")}</a></div>
</div>
<section id="rulings">
<div class="sec-title"><h2>${bi("Situations &amp; rulings", "موقعیت‌ها و احکام")}</h2></div>
${sec.situations.h}
</section>
<section id="glossary">
<div class="sec-title"><h2>${bi("Glossary", "واژه‌نامهٔ انگلیسی به فارسی")}</h2></div>
<p>${sec.glossary.head.lead}</p>
${sec.glossary.h}
</section>`;
  wr(OUT + "/lookup.html", shell({ title: "Rulings & glossary", body, scripts: ["tools-legacy"] }));
}

/* ---------- hand-written pages ---------- */
const pagesDir = SRC + "/pages";
let nPages = 2;
for (const f of fs.readdirSync(pagesDir).filter(f => f.endsWith(".html"))) {
  let src = rd(pagesDir + "/" + f);
  const m = src.match(/^<!--(\{[\s\S]*?\})-->\n/);
  if (!m) throw new Error("missing page header in " + f);
  const meta = JSON.parse(m[1]);
  src = src.slice(m[0].length).replace(/\{\{old:(\w+)\}\}/g, (x, k) => { if (!OLD[k]) throw new Error("unknown old block " + k); return OLD[k]; });
  wr(OUT + "/" + f, shell({ ...meta, body: src }));
  nPages++;
}
for (const f of fs.readdirSync(SRC + "/js").filter(f => f.endsWith(".js"))) fs.copyFileSync(SRC + "/js/" + f, OUT + "/assets/js/" + f);
console.log("built", nPages, "pages,", nImg, "images →", OUT);
