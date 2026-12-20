/* Star Wars: Rebellion Manual — shared shell: settings, navigation, icons, bilingual helpers, quick reference. */
(function () {
  "use strict";
  var D = window.SWR_DATA || {}, G = D.G || {};
  var root = document.documentElement;
  var IMG = "assets/img/";
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) { /* storage unavailable */ } },
    del: function (k) { try { localStorage.removeItem(k); } catch (e) { /* ignore */ } },
    json: function (k, def) { try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? def : v; } catch (e) { return def; } },
    setJson: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* ignore */ } }
  };
  var lang = function () { return root.getAttribute("data-lang") === "fa" ? "fa" : "en"; };
  var L = function (en, fa) { return lang() === "fa" ? fa : en; };
  var FA_DIGITS = "۰۱۲۳۴۵۶۷۸۹";
  var N = function (n) { return lang() === "fa" ? String(n).replace(/\d/g, function (d) { return FA_DIGITS[d]; }) : String(n); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var bi = function (en, fa) { return '<span class="en">' + en + '</span><span class="fa">' + fa + "</span>"; };

  /* ---------- events ---------- */
  var subs = {};
  var on = function (ev, fn) { (subs[ev] = subs[ev] || []).push(fn); };
  var emit = function (ev, arg) { (subs[ev] || []).forEach(function (fn) { try { fn(arg); } catch (e) { console.error(e); } }); };

  /* ---------- profile (seat) ---------- */
  var PROFILE_DEF = { side: "both", players: 2, role: "both", mode: "first" };
  var profile = function () { var p = store.json("swr.profile", {}); var o = {}; for (var k in PROFILE_DEF) o[k] = p[k] == null ? PROFILE_DEF[k] : p[k]; return o; };
  var applyProfile = function () {
    var p = profile();
    root.setAttribute("data-side", p.side);
    if (p.players > 2) root.setAttribute("data-team", String(p.players)); else root.removeAttribute("data-team");
    root.setAttribute("data-mode", p.mode === "adv" ? "adv" : "first");
    root.setAttribute("data-role", p.role);
  };
  var setProfile = function (patch) { var p = profile(); for (var k in patch) p[k] = patch[k]; store.setJson("swr.profile", p); applyProfile(); renderSeat(); emit("profile", p); };
  var isMine = function (who) { var s = profile().side; return who === "both" || s === "both" || s === who; };

  /* ---------- game state shared by the play tools ---------- */
  var GAME_DEF = { round: 1, rep: 14, phase: 0, turn: 0, passed: {}, checks: {}, over: "", adv: false };
  var game = function () { var g = store.json("swr.game", {}); var o = {}; for (var k in GAME_DEF) o[k] = g[k] == null ? JSON.parse(JSON.stringify(GAME_DEF[k])) : g[k]; return o; };
  var setGame = function (patch) { var g = game(); for (var k in patch) g[k] = patch[k]; store.setJson("swr.game", g); emit("game", g); return g; };
  var resetGame = function () { store.setJson("swr.game", GAME_DEF); store.del("swr.battle"); emit("game", game()); };

  /* ---------- icons ---------- */
  var UI = {
    menu: '<path d="M4 7h16M4 12h16M4 17h16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
    close: '<path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
    search: '<circle cx="10.5" cy="10.5" r="6.5" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M15.5 15.5l5 5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>',
    up: '<path d="M6 14l6-6 6 6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',
    next: '<path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',
    prev: '<path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',
    sun: '<circle cx="12" cy="12" r="4.2" fill="currentColor"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    moon: '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z" fill="currentColor"/>',
    ref: '<path d="M5 3h11l3 3v15H5z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M8.5 9h7M8.5 13h7M8.5 17h4.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
    round: '<path d="M20 12a8 8 0 1 1-2.6-5.9" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M20.5 3.5v4.2h-4.2" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>',
    map: '<circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="2"/><ellipse cx="12" cy="12" rx="3.6" ry="8.5" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M3.5 12h17" stroke="currentColor" stroke-width="1.8"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>',
    x: '<path d="M4 4l16 16M20 4L4 20"/>'
  };
  var GLYPH = { hit: "hit", direct: "direct", special: "special", dip: "diplomacy", intel: "intel", spec: "specops", log: "logistics" };
  var SHAPE = { sq: "square", tri: "triangle", circ: "circle" };
  var buildSprite = function () {
    var I = window.SWR_ICONS || {}, s = '<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>';
    var g = function (id, name) { var d = I[name]; if (d) s += '<symbol id="' + id + '" viewBox="' + d.vb + '"><path transform="scale(1 -1)" d="' + d.d + '"/></symbol>'; };
    Object.keys(GLYPH).forEach(function (k) { g("i-" + k, GLYPH[k]); });
    Object.keys(SHAPE).forEach(function (k) { g("r-" + k, SHAPE[k]); });
    Object.keys(UI).forEach(function (k) { s += '<symbol id="u-' + k + '" viewBox="0 0 24 24">' + UI[k] + "</symbol>"; });
    return s + "</defs></svg>";
  };
  var ic = function (id, cls) { return '<svg class="' + (cls || "ic") + '" aria-hidden="true"><use href="#' + id + '"/></svg>'; };
  var die = function (color, face, size) {
    var id = { hit: "i-hit", dir: "i-direct", direct: "i-direct", spe: "i-special", special: "i-special" }[face];
    return '<span class="die ' + color + (size ? " " + size : "") + (id ? "" : " blank") + '">' + (id ? '<svg aria-hidden="true"><use href="#' + id + '"/></svg>' : "") + "</span>";
  };
  var skill = function (k, size) { return '<span class="sk ' + k + (size ? " " + size : "") + '"><svg aria-hidden="true"><use href="#i-' + k + '"/></svg></span>'; };
  var RESN = { bt: "blue-triangle", bc: "blue-circle", bs: "blue-square", ot: "orange-triangle", oc: "orange-circle", os: "orange-square", sp: "special" };
  var res = function (code, size) { return '<img class="res' + (size ? " " + size : "") + '" src="' + IMG + "res-" + RESN[code] + '.png" alt="' + RESN[code].replace("-", " ") + '">'; };
  var img = function (name, cls, alt) { return '<img class="' + (cls || "") + '" src="' + IMG + name + '" alt="' + esc(alt || "") + '" loading="lazy">'; };
  /* The printed attack and health boxes of a unit, shown by cropping its faction-sheet row picture.
     Crop = [x0, y0, x1, y1] as fractions of the row picture, then the picture's width / height. */
  var ROWCROP = {
    def: [0.243, 0.22, 0.745, 0.95, 4.24],
    "Death Star Under Construction": [0.246, 0.36, 0.745, 0.975, 3.62],
    "Shield Generator": [0.58, 0.175, 0.75, 0.63, 2.767],
    "Ion Cannon": [0.58, 0.185, 0.75, 0.635, 2.73]
  };
  var ustat = function (u, cls) {
    var c = ROWCROP[u.n] || ROWCROP.def, w = c[2] - c[0], h = c[3] - c[1];
    var label = (u.b ? u.b + " black" : "no black") + ", " + (u.r ? u.r + " red" : "no red") + " attack; " + (u.hp ? "health " + u.hp + (u.hc === "b" ? " black" : " red") : "no health");
    return '<span class="ustat' + (cls ? " " + cls : "") + '" role="img" aria-label="' + label + '" style="aspect-ratio:' + (w / h * c[4]).toFixed(3) + '"><img src="' + IMG + "unit-" + u.slug + '.png" alt="" style="width:' + (100 / w).toFixed(2) + "%;left:" + (-c[0] / w * 100).toFixed(2) + "%;top:" + (-c[1] / h * 100).toFixed(2) + '%"></span>';
  };

  /* ---------- English terms inside Farsi text ---------- */
  var NORM = {};
  var norm = function (s) { return s.toLowerCase().replace(/[’']/g, "'").replace(/[^a-z0-9' \-]/g, " ").replace(/\s+/g, " ").trim(); };
  Object.keys(G).forEach(function (k) { NORM[norm(k)] = k; });
  var findKey = function (words) {
    var s = norm(words.join(" "));
    if (!s) return null;
    if (NORM[s]) return NORM[s];
    if (/s$/.test(s) && NORM[s.slice(0, -1)]) return NORM[s.slice(0, -1)];
    if (/es$/.test(s) && NORM[s.slice(0, -2)]) return NORM[s.slice(0, -2)];
    return null;
  };
  var term = function (key, text) { return '<bdi class="t" data-k="' + esc(key) + '">' + esc(text || key) + "</bdi>"; };
  var RUN = /[A-Za-z][A-Za-z0-9'’\-]*(?:[ :][A-Za-z0-9][A-Za-z0-9'’\-]*)*/g;
  var SKIP = "bdi,script,style,code,kbd,svg,select,option,textarea,input,.en,.ltr,[data-noterm]";
  var NOLINK = "a,button,summary,label,h1";
  var termifyNode = function (node) {
    var text = node.nodeValue;
    if (!/[A-Za-z]/.test(text)) return;
    var linkable = !node.parentNode.closest(NOLINK);
    var out = "", last = 0, m, any = false;
    RUN.lastIndex = 0;
    while ((m = RUN.exec(text))) {
      var run = m[0], words = run.split(" "), html = "", i = 0;
      while (i < words.length) {
        var hit = null, len = 0;
        if (linkable) for (var n = Math.min(5, words.length - i); n >= 1; n--) { var k = findKey(words.slice(i, i + n)); if (k) { hit = k; len = n; break; } }
        if (hit) { html += (html ? " " : "") + term(hit, words.slice(i, i + len).join(" ")); i += len; }
        else { html += (html ? " " : "") + esc(words[i]); i++; }
      }
      out += esc(text.slice(last, m.index)) + '<bdi class="l">' + html + "</bdi>";
      last = m.index + run.length; any = true;
    }
    if (!any) return;
    out += esc(text.slice(last));
    var span = document.createElement("span");
    span.innerHTML = out;
    var frag = document.createDocumentFragment();
    while (span.firstChild) frag.appendChild(span.firstChild);
    node.parentNode.replaceChild(frag, node);
  };
  var termify = function (el) {
    if (!el) return;
    var w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, { acceptNode: function (n) { return n.parentNode.closest(SKIP) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT; } });
    var nodes = [], n;
    while ((n = w.nextNode())) nodes.push(n);
    nodes.forEach(termifyNode);
  };
  var SCOPE = "[data-scope],section,.topic,.stage,.console,.qr-body,.symcard,.card,details,.syspanel";
  var seen = new WeakMap();
  var gloss = function (el) {
    $$("bdi.t", el || document).forEach(function (b) {
      var k = b.getAttribute("data-k"), g = G[k];
      if (!g || b.hasAttribute("data-g")) return;
      b.setAttribute("data-g", "1");
      if (b.closest(NOLINK + ",.sysname,.nogloss,th")) return;
      var scope = b.closest(SCOPE) || document.body, s = seen.get(scope);
      if (!s) { s = {}; seen.set(scope, s); }
      if (s[k]) return;
      s[k] = 1;
      var holder = b.parentNode.classList && b.parentNode.classList.contains("l") ? b.parentNode : b;
      var nx = holder.nextSibling;
      if (nx && nx.nodeType === 3 && /^\s*\(/.test(nx.nodeValue)) return;
      var sp = document.createElement("span");
      sp.className = "gl"; sp.textContent = "(" + g[0].replace(/ \((.*)\)$/, "، $1") + ")";
      holder.parentNode.insertBefore(sp, holder.nextSibling);
    });
  };
  /* call after rendering dynamic content */
  var fx = function (el) { if (lang() === "fa") termify(el); gloss(el); };

  var tip;
  var hideTip = function () { if (tip) tip.hidden = true; };
  document.addEventListener("click", function (e) {
    var b = e.target.closest ? e.target.closest("bdi.t") : null;
    if (b && (lang() !== "fa" || b.closest("button,a,summary,label"))) b = null;
    if (!b) { if (!e.target.closest || !e.target.closest("#tipPop")) hideTip(); return; }
    var k = b.getAttribute("data-k"), g = G[k];
    if (!g || !tip) return;
    tip.innerHTML = '<b class="tp-en">' + esc(k) + '</b><span class="tp-fa">' + esc(g[0]) + '</span><span class="tp-x">' + esc(lang() === "fa" ? g[1] : g[2]) + "</span>";
    tip.hidden = false;
    var r = b.getBoundingClientRect(), w = tip.offsetWidth, x = Math.min(Math.max(8, r.left + r.width / 2 - w / 2), window.innerWidth - w - 8);
    tip.style.left = (x + window.scrollX) + "px";
    tip.style.top = (r.bottom + window.scrollY + 6) + "px";
  });
  window.addEventListener("resize", hideTip);

  /* ---------- language / theme ---------- */
  var setLang = function (l) {
    root.setAttribute("data-lang", l); root.setAttribute("lang", l); root.setAttribute("dir", l === "fa" ? "rtl" : "ltr");
    store.set("swr.lang", l);
    $$("[data-setlang]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-setlang") === l)); });
    hideTip(); emit("lang", l);
  };
  var isDark = function () { var t = root.getAttribute("data-theme"); return t ? t === "dark" : window.matchMedia("(prefers-color-scheme: dark)").matches; };
  var setTheme = function (t) { root.setAttribute("data-theme", t); store.set("swr.theme", t); renderTheme(); };
  var renderTheme = function () { var b = $("#themeBtn"); if (b) b.innerHTML = ic(isDark() ? "u-sun" : "u-moon", ""); };

  /* ---------- chrome ---------- */
  /* items: [page, English, short Farsi for the top bar, longer Farsi for the menu sheet] */
  var NAV = [
    { t: ["At the table", "سر میز بازی"], items: [["setup.html", "Setup", "چیدمان"], ["play.html", "Round", "دور بازی"], ["mission.html", "Mission", "Mission"], ["combat.html", "Battle", "نبرد"], ["galaxy.html", "Galaxy", "کهکشان", "نقشهٔ کهکشان"]] },
    { t: ["Learn and look up", "یادگیری و مرجع"], items: [["rules.html", "Rules", "قوانین"], ["pieces.html", "Pieces", "قطعات", "قطعات و نمادها"], ["units.html", "Units", "یگان‌ها"], ["lookup.html", "Lookup", "جست‌وجو"]] },
    { t: ["Records", "ثبت بازی‌ها"], items: [["logbook.html", "Logbook", "دفتر بازی"]] }
  ];
  var here = (location.pathname.split("/").pop() || "index.html").toLowerCase() || "index.html";
  if (!/\.html$/.test(here)) here = "index.html";
  var navLink = function (it, long) { return '<a href="' + it[0] + '"' + (it[0] === here ? ' aria-current="page"' : "") + ">" + bi(it[1], long && it[3] ? it[3] : it[2]) + "</a>"; };
  var navLinks = function (sep) {
    return NAV.map(function (g, gi) {
      return (sep && gi ? '<span class="sep"></span>' : "") + g.items.map(function (it) { return navLink(it, false); }).join("");
    }).join("");
  };
  /* When the links do not fit beside the tools (long Farsi labels, mid-size windows), fold them into the menu button. */
  var fitNav = function () {
    var bar = $(".topbar"), nav = $(".mainnav");
    if (!bar || !nav) return;
    bar.classList.remove("compact");
    if (nav.offsetParent === null) return;
    if (nav.scrollWidth > nav.clientWidth + 1) bar.classList.add("compact");
  };
  var SIDES = { both: ["Both sides", "هر دو طرف"], reb: ["Rebel Alliance", "Rebel Alliance"], emp: ["Galactic Empire", "Galactic Empire"] };
  var renderSeat = function () {
    var b = $("#seatBtn"); if (!b) return;
    var s = profile().side;
    var pics = s === "both" ? img("mk-rebel-loyalty.png") + img("mk-imperial-loyalty.png") : img(s === "reb" ? "mk-rebel-loyalty.png" : "mk-imperial-loyalty.png");
    b.innerHTML = pics + "<span>" + bi(SIDES[s][0], SIDES[s][1]) + "</span>";
    b.setAttribute("title", L("Your seat: " + SIDES[s][0] + " (click to change)", "جایگاه شما: " + SIDES[s][1] + " (برای تغییر بزنید)"));
  };
  var header = function () {
    return '<a class="skip" href="#main">' + bi("Skip to content", "پرش به محتوا") + "</a>" +
      '<header class="topbar"><div class="topbar-in">' +
      '<a class="brand" href="index.html"><img class="brandmark" src="' + IMG + 'brand-vader.png" alt="" width="34" height="34">' + '<b><small class="pre">Star Wars</small>Rebellion<small>' + bi("Manual", "راهنما") + "</small></b></a>" +
      '<nav class="mainnav" aria-label="Main">' + navLinks(true) + "</nav>" +
      '<div class="tb-tools">' +
      '<button class="seat" id="seatBtn" type="button"></button>' +
      '<div class="seg" role="group" aria-label="Language"><button type="button" data-setlang="en">EN</button><button type="button" data-setlang="fa"><span style="font-family:var(--fa)">فا</span></button></div>' +
      '<button class="iconbtn" id="themeBtn" type="button" aria-label="Light / dark"></button>' +
      '<button class="iconbtn wide" id="qrBtn" type="button">' + ic("u-ref", "") + "<span>" + bi("Quick ref", "مرجع سریع") + "</span></button>" +
      '<button class="iconbtn menu-toggle" id="menuBtn" type="button" aria-expanded="false" aria-label="Menu">' + ic("u-menu", "") + "</button>" +
      "</div></div></header>" +
      '<div class="sheet" id="sheet" hidden>' + NAV.map(function (g) {
        return "<h3>" + bi(g.t[0], g.t[1]) + '</h3><div class="links">' + g.items.map(function (it) { return navLink(it, true); }).join("") + "</div>";
      }).join("") + "</div>";
  };
  var dock = function () {
    var a = function (href, icon, en, fa) { return '<a href="' + href + '"' + (href === here ? ' aria-current="page"' : "") + ">" + icon + "<span>" + bi(en, fa) + "</span></a>"; };
    return '<nav class="dock" aria-label="Play tools">' + a("play.html", ic("u-round", ""), "Round", "دور") + a("mission.html", ic("i-intel", ""), "Mission", "Mission") +
      a("combat.html", ic("i-hit", ""), "Battle", "نبرد") + a("galaxy.html", ic("u-map", ""), "Galaxy", "کهکشان") +
      '<button type="button" id="qrDock">' + ic("u-ref", "") + "<span>" + bi("Quick ref", "مرجع") + "</span></button></nav>";
  };

  /* ---------- quick reference ---------- */
  var QR_TABS = [["dice", "Dice", "تاس"], ["round", "Round", "دور"], ["combat", "Combat", "نبرد"], ["units", "Units", "یگان‌ها"], ["find", "Find", "جست‌وجو"]];
  var face = function (d1, d2, en, fa, cen, cfa, men, mfa) {
    return '<div class="qr-face"><span style="display:inline-flex;gap:.3rem">' + d1 + d2 + "</span><div><b>" + bi(en, fa) + '</b><span class="s">' + bi("Combat: " + cen, "در نبرد: " + cfa) + '</span><br><span class="s">' + bi("Mission: " + men, "در Mission: " + mfa) + "</span></div></div>";
  };
  var qrPane = function (k) {
    if (k === "dice") return "<h3>" + bi("Die faces", "روهای تاس") + "</h3>" +
      face(die("b", "hit"), die("r", "hit"), "Hit", "Hit", "1 damage to a unit whose health colour matches the die.", "۱ آسیب به یگانی که رنگ Health آن با رنگ تاس یکی است.", "1 success", "۱ موفقیت") +
      face(die("b", "dir"), die("r", "dir"), "Direct Hit", "Direct Hit", "1 damage to any unit (black or red health).", "۱ آسیب به هر یگان (Health مشکی یا قرمز).", "1 success", "۱ موفقیت") +
      face(die("b", "spe"), die("r", "spe"), "Special", "Special", "Spend to draw 1 tactic card, or to play a tactic card that shows this icon.", "خرج کنید تا ۱ Tactic card بکشید یا کارتی را بازی کنید که این نماد را دارد.", "2 successes", "۲ موفقیت") +
      face(die("b", ""), die("r", ""), "Blank", "Blank", "Nothing.", "هیچ.", "0", "۰") +
      "<p>" + bi("Each attack rolls at most 5 black and 5 red dice. A mission roll uses at most 10 dice of any colour.", "هر حمله حداکثر ۵ تاس مشکی و ۵ تاس قرمز دارد. در Mission حداکثر ۱۰ تاس با هر رنگی.") + "</p>" +
      "<h3>" + bi("Skills", "مهارت‌ها") + "</h3><p style=\"display:flex;flex-wrap:wrap;gap:.5rem 1rem;align-items:center\">" +
      skill("dip") + " Diplomacy " + skill("intel") + " Intel " + skill("spec") + " Spec Ops " + skill("log") + " Logistics</p>";
    if (k === "round") return "<h3>" + bi("One game round", "یک دور بازی") + "</h3><ol>" +
      "<li>" + bi("<b>Assignment Phase</b>: Rebels, then Empire, put leaders on facedown missions (1 or 2 per card).", "<b>Assignment Phase</b>: اول شورشیان و سپس امپراتوری رهبران را روی Mission cardهای رو به پایین می‌گذارند (۱ یا ۲ رهبر روی هر کارت).") + "</li>" +
      "<li>" + bi("<b>Command Phase</b>: alternate turns, Rebels first: activate a system, reveal a mission, or pass.", "<b>Command Phase</b>: نوبت‌های متناوب، اول شورشیان: فعال‌سازی منظومه، آشکار کردن Mission یا پاس.") + "</li>" +
      "<li>" + bi("<b>Refresh Phase</b>:", "<b>Refresh Phase</b>:") + "<ol><li>" + bi("Retrieve leaders", "برگرداندن رهبران") + "</li><li>" + bi("Draw 2 missions, discard down to 10", "کشیدن ۲ Mission card، دور انداختن تا ۱۰") + "</li><li>" +
      bi("Empire draws 2 probe cards", "امپراتوری ۲ Probe card می‌کشد") + "</li><li>" + bi("Rebels draw 1 objective", "شورشیان ۱ Objective card می‌کشند") + "</li><li>" +
      bi("Advance the time marker, then recruit and/or build if the new space shows the icon", "جلو بردن Time marker؛ سپس اگر خانهٔ جدید نماد دارد، Recruit و/یا Build") + "</li><li>" +
      bi("Deploy: slide the build queue; max 2 new units per system", "Deploy: لغزاندن Build queue؛ حداکثر ۲ یگان جدید در هر منظومه") + "</li></ol></li></ol>" +
      "<h3>" + bi("Time track", "Time track") + "</h3>" + img("track.jpg", "", "Time track") +
      "<p>" + img("icon-recruit.png", "gi round") + " " + bi("Recruit: spaces 2, 3, 4, 5.", "Recruit: خانه‌های ۲، ۳، ۴ و ۵.") + "<br>" + img("icon-build.png", "gi round") + " " + bi("Build: spaces 2, 4, 6, 8, 10, 12, 14.", "Build: خانه‌های ۲، ۴، ۶، ۸، ۱۰، ۱۲ و ۱۴.") + "</p>" +
      '<p><a href="play.html">' + bi("Open the round companion", "باز کردن همراه دور بازی") + "</a></p>";
    if (k === "combat") return "<h3>" + bi("Combat", "نبرد") + "</h3><ol>" +
      "<li>" + bi("<b>Add leader</b> if you have none with tactic values there (current player first).", "<b>افزودن رهبر</b> اگر رهبرِ دارای Tactic value آنجا ندارید (اول Current player).") + "</li>" +
      "<li>" + bi("<b>Draw tactic cards</b>: highest space (blue) and ground (orange) value among your leaders.", "<b>کشیدن Tactic card</b>: بالاترین ارزش فضایی (آبی) و زمینی (نارنجی) بین رهبرانتان.") + "</li>" +
      "<li>" + bi("<b>Combat round</b>: space battle, ground battle, retreat, then another round if both sides still share a theater.", "<b>Combat round</b>: نبرد فضایی، نبرد زمینی، Retreat؛ سپس اگر هر دو طرف هنوز در یک Theater هستند، دور بعد.") + "</li></ol>" +
      "<h3>" + bi("Each attack", "هر حمله") + "</h3><ol><li>" + bi("Roll dice equal to your units' attack values (max 5 black, 5 red).", "به اندازهٔ ارزش حملهٔ یگان‌ها تاس بیندازید (حداکثر ۵ مشکی و ۵ قرمز).") + "</li><li>" +
      bi("Combat actions: spend a Special to draw a tactic card, or play tactic cards.", "Combat actions: با خرج Special یک Tactic card بکشید یا Tactic card بازی کنید.") + "</li><li>" +
      bi("Assign damage: Hit only to matching health colour; Direct Hit to anything.", "تخصیص آسیب: Hit فقط به Health هم‌رنگ؛ Direct Hit به هر یگان.") + "</li><li>" +
      bi("Opponent may block with tactic cards.", "حریف می‌تواند با Tactic card آسیب را Block کند.") + "</li><li>" +
      bi("Units with damage equal to health are destroyed at the end of the step (they still attack this round).", "یگان‌هایی که آسیبشان به Health رسیده در پایان مرحله نابود می‌شوند (در این دور هنوز حمله می‌کنند).") + "</li></ol>" +
      "<h3>" + bi("Retreat", "Retreat") + "</h3><ul><li>" + bi("Needs a leader; move to an adjacent system with your units or loyalty if there is one.", "رهبر لازم است؛ اگر منظومهٔ مجاوری با یگان یا Loyalty خودتان هست، به آنجا.") + "</li><li>" +
      bi("All ships must leave; ground units and TIE Fighters may stay.", "همهٔ ناوها باید بروند؛ یگان‌های زمینی و TIE Fighter می‌توانند بمانند.") + "</li><li>" +
      bi("No Imperial retreat while a Death Star is in the combat.", "تا وقتی Death Star در نبرد است امپراتوری نمی‌تواند Retreat کند.") + "</li></ul>" +
      '<p><a href="combat.html">' + bi("Open the battle helper", "باز کردن دستیار نبرد") + "</a></p>";
    if (k === "units") return "<h3>" + bi("Galactic Empire", "Galactic Empire") + '</h3><div class="qr-units">' + (D.UNITS || []).filter(function (u) { return u.f === "emp"; }).map(function (u) { return img("unit-" + u.slug + ".png", "", u.n); }).join("") + "</div>" +
      "<h3>" + bi("Rebel Alliance", "Rebel Alliance") + '</h3><div class="qr-units">' + (D.UNITS || []).filter(function (u) { return u.f === "reb"; }).map(function (u) { return img("unit-" + u.slug + ".png", "", u.n); }).join("") + "</div>" +
      "<p>" + bi("Each row: resource icon, black attack, red attack, health, picture. Small box = transport capacity.", "هر ردیف: Resource icon، حملهٔ مشکی، حملهٔ قرمز، Health و تصویر. کادر کوچک = Transport capacity.") + ' <a href="units.html">' + bi("Details", "جزئیات") + "</a></p>";
    return '<label class="qr-search">' + ic("u-search", "ic") + '<input id="qrFind" type="search" autocomplete="off" placeholder="Loyalty, Probe, Hit…"></label><div id="qrFound" class="stack" style="gap:.35rem"></div>' +
      '<p><a href="lookup.html">' + bi("Search the rulings", "جست‌وجو در احکام") + "</a></p>";
  };
  var qrEl, qrBack, qrTab = store.get("swr.qr") || "dice";
  var qrFind = function () {
    var q = ($("#qrFind").value || "").trim().toLowerCase(), box = $("#qrFound");
    var keys = Object.keys(G).filter(function (k) { return !q || (k + " " + G[k][0]).toLowerCase().indexOf(q) >= 0; }).sort(function (a, b) { return a.toLowerCase() < b.toLowerCase() ? -1 : 1; }).slice(0, q ? 40 : 12);
    box.innerHTML = keys.map(function (k) { return '<div class="qr-term"><b>' + esc(k) + "</b><i>" + esc(G[k][0]) + "</i><p>" + esc(lang() === "fa" ? G[k][1] : G[k][2]) + "</p></div>"; }).join("") || '<p class="muted">' + L("Nothing found.", "چیزی پیدا نشد.") + "</p>";
  };
  var qrRender = function () {
    if (!qrEl) return;
    $$(".qr-tabs button", qrEl).forEach(function (b) { b.setAttribute("aria-selected", String(b.getAttribute("data-tab") === qrTab)); });
    var body = $(".qr-body", qrEl);
    body.innerHTML = qrPane(qrTab);
    fx(body);
    if (qrTab === "find") { $("#qrFind").addEventListener("input", qrFind); qrFind(); }
  };
  var qrOpen = function (tab) {
    if (tab) qrTab = tab;
    if (!qrEl) {
      qrBack = document.createElement("div"); qrBack.className = "qr-back"; qrBack.addEventListener("click", qrClose);
      qrEl = document.createElement("aside"); qrEl.className = "qr"; qrEl.setAttribute("aria-label", "Quick reference");
      qrEl.innerHTML = '<div class="qr-head"><h2>' + bi("Quick reference", "مرجع سریع") + '</h2><button class="iconbtn" type="button" id="qrClose" aria-label="Close">' + ic("u-close", "") + "</button></div>" +
        '<div class="qr-tabs" role="tablist">' + QR_TABS.map(function (t) { return '<button type="button" role="tab" data-tab="' + t[0] + '">' + bi(t[1], t[2]) + "</button>"; }).join("") + '</div><div class="qr-body"></div>';
      document.body.appendChild(qrBack); document.body.appendChild(qrEl);
      qrEl.addEventListener("click", function (e) {
        var b = e.target.closest("[data-tab]"); if (b) { qrTab = b.getAttribute("data-tab"); store.set("swr.qr", qrTab); qrRender(); }
        if (e.target.closest("#qrClose")) qrClose();
      });
    }
    qrBack.hidden = false; qrEl.hidden = false; qrRender();
    var c = $("#qrClose"); if (c) c.focus();
  };
  var qrClose = function () { if (qrEl) { qrEl.hidden = true; qrBack.hidden = true; } };

  /* ---------- small UI helpers ---------- */
  var toastEl, toastTimer;
  var toast = function (msg) {
    if (!toastEl) { toastEl = document.createElement("div"); toastEl.className = "toast"; toastEl.setAttribute("aria-live", "polite"); document.body.appendChild(toastEl); }
    toastEl.innerHTML = "<span>" + esc(msg) + "</span>";
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { toastEl.innerHTML = ""; }, 2400);
  };
  var lightbox = function (src, alt) {
    var lb = document.createElement("div"); lb.className = "lightbox fit"; lb.setAttribute("role", "dialog");
    lb.innerHTML = '<img src="' + src + '" alt="' + esc(alt || "") + '">';
    lb.addEventListener("click", function (e) { if (e.target.tagName === "IMG" && lb.classList.contains("fit")) { lb.classList.remove("fit"); return; } lb.remove(); });
    document.body.appendChild(lb);
  };
  document.addEventListener("click", function (e) {
    var z = e.target.closest ? e.target.closest("img.zoomable") : null;
    if (z) lightbox(z.getAttribute("data-full") || z.src, z.alt);
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") { hideTip(); qrClose(); var lb = $(".lightbox"); if (lb) lb.remove(); var sh = $("#sheet"); if (sh && !sh.hidden) { sh.hidden = true; $("#menuBtn").setAttribute("aria-expanded", "false"); } }
    if ((e.key === "?" || (e.key === "/" && !e.ctrlKey && !e.metaKey)) && !/^(input|textarea|select)$/i.test(e.target.tagName)) { e.preventDefault(); qrOpen(); }
  });

  /* ---------- boot ---------- */
  applyProfile();
  document.body.insertAdjacentHTML("afterbegin", buildSprite() + header());
  renderSeat(); renderTheme();
  setLang(lang());
  document.addEventListener("click", function (e) {
    var b = e.target.closest ? e.target.closest("[data-setlang],#themeBtn,#qrBtn,#qrDock,#menuBtn,#seatBtn,[data-qr]") : null;
    if (!b) return;
    if (b.hasAttribute("data-setlang")) setLang(b.getAttribute("data-setlang"));
    else if (b.id === "themeBtn") setTheme(isDark() ? "light" : "dark");
    else if (b.id === "qrBtn" || b.id === "qrDock") qrOpen();
    else if (b.hasAttribute("data-qr")) qrOpen(b.getAttribute("data-qr"));
    else if (b.id === "menuBtn") { var sh = $("#sheet"); sh.hidden = !sh.hidden; b.setAttribute("aria-expanded", String(!sh.hidden)); }
    else if (b.id === "seatBtn") {
      var order = ["both", "reb", "emp"], s = order[(order.indexOf(profile().side) + 1) % 3];
      setProfile({ side: s }); toast(L("Viewing as: " + SIDES[s][0], "نمایش برای: " + SIDES[s][1]));
    }
  });
  on("lang", function () { renderSeat(); fitNav(); if (qrEl && !qrEl.hidden) qrRender(); });
  on("profile", fitNav);
  fitNav();
  var fitQueued = false;
  window.addEventListener("resize", function () { if (fitQueued) return; fitQueued = true; requestAnimationFrame(function () { fitQueued = false; fitNav(); }); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitNav);
  document.addEventListener("DOMContentLoaded", function () {
    document.body.insertAdjacentHTML("beforeend", dock() +
      '<footer class="site"><p>' + bi("Unofficial fan-made play aid for Star Wars: Rebellion, written from the <a href=\"rulebooks/learn-to-play.pdf\" target=\"_blank\" rel=\"noopener\">Learn to Play booklet</a> and the <a href=\"rulebooks/rules-reference.pdf\" target=\"_blank\" rel=\"noopener\">Rules Reference</a> (PDF). If anything here disagrees with your rulebooks, the Rules Reference wins. Pictures come from the rulebooks, photos of the game and Star Wars artwork, © &amp; ™ Lucasfilm Ltd. and Fantasy Flight Games; they are included for personal use at your own table.",
        "راهنمای غیررسمی هواداری برای <bdi>Star Wars: Rebellion</bdi>، نوشته‌شده از روی <a href=\"rulebooks/learn-to-play.pdf\" target=\"_blank\" rel=\"noopener\">دفترچهٔ Learn to Play</a> و <a href=\"rulebooks/rules-reference.pdf\" target=\"_blank\" rel=\"noopener\">Rules Reference</a> (PDF). اگر چیزی در اینجا با دفترچه‌های شما تناقض داشت، Rules Reference ملاک است. تصاویر از دفترچه‌های بازی، عکس‌های قطعات بازی و آثار هنری Star Wars آمده‌اند و © و ™ متعلق به Lucasfilm Ltd. و Fantasy Flight Games هستند و فقط برای استفادهٔ شخصی سر میز بازی آمده‌اند.") + "</p></footer>" +
      '<a class="backtop" href="#top" aria-label="Back to top">' + ic("u-up", "ic") + '</a><div class="tip-pop" id="tipPop" role="tooltip" hidden></div>');
    tip = $("#tipPop");
    var backtop = document.querySelector(".backtop");
    var backtopCheck = function () { backtop.classList.toggle("show", window.scrollY > window.innerHeight * 1.2); };
    window.addEventListener("scroll", backtopCheck, { passive: true });
    backtopCheck();
    /* Static Farsi text gets its English terms linked and glossed once. Everything else (tool output)
       is handled whenever Farsi is active: at load, on switching language, and as page scripts render. */
    $$(".fa").forEach(termify);
    gloss(document);
    var watch = { childList: true, subtree: true };
    var mo = new MutationObserver(function (list) {
      if (lang() !== "fa") return;
      var touched = [];
      list.forEach(function (m) {
        for (var i = 0; i < m.addedNodes.length; i++) {
          var n = m.addedNodes[i], el = n.nodeType === 1 ? n : (n.nodeType === 3 ? n.parentNode : null);
          if (el && el.closest && !el.closest("#tipPop,.lightbox,.toast")) touched.push(el);
        }
      });
      if (!touched.length) return;
      mo.disconnect();
      touched.forEach(function (n) { if (n.isConnected) termify(n); });
      mo.observe(document.body, watch);
    });
    var sweep = function () { mo.disconnect(); termify(document.body); mo.observe(document.body, watch); };
    if (lang() === "fa") sweep(); else mo.observe(document.body, watch);
    on("lang", function (l) { if (l === "fa") sweep(); });
    emit("ready");
  });

  window.SWR = {
    $: $, $$: $$, store: store, lang: lang, L: L, N: N, esc: esc, bi: bi, on: on, emit: emit, IMG: IMG,
    profile: profile, setProfile: setProfile, isMine: isMine, game: game, setGame: setGame, resetGame: resetGame,
    ic: ic, die: die, skill: skill, res: res, img: img, ustat: ustat, term: term, termify: termify, gloss: gloss, fx: fx,
    toast: toast, qr: qrOpen, lightbox: lightbox, setLang: setLang, D: D, G: G,
    renderers: { push: function (fn) { on("lang", fn); } }
  };
})();
