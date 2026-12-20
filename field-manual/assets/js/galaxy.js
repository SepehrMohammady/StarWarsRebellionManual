/* Galaxy map: system lookup with neighbours, Imperial base search sheet, control tracker and build list. */
(function () {
  "use strict";
  var S = window.SWR, $ = S.$, $$ = S.$$, L = S.L, N = S.N, D = S.D, I = S.IMG;
  var SYS = D.SYSTEMS, byId = {}; SYS.forEach(function (s) { byId[s.id] = s; });
  var FIRST_IMP = ["corellia", "mandalore", "saleucami", "sullust", "mustafar"];
  /* base search marks: probe = probe card in hand, imp = Imperial loyalty marker, subj = subjugation marker or
     Imperial ground units (remote systems never get markers), clue = Rebels moved to/from the base there */
  var def = function () { return { mode: "info", sel: "", brush: "probe", probe: {}, imp: {}, subj: {}, clue: {}, ctrl: {}, baseOff: false, zoom: false, view: "" }; };
  var st = S.store.json("swr.galaxy", null) || def();
  ["probe", "imp", "subj", "clue", "ctrl"].forEach(function (k) { if (!st[k]) st[k] = {}; });
  var held = function (id) { return st.imp[id] || st.subj[id]; };
  var count = function (o) { return Object.keys(o).filter(function (k) { return o[k]; }).length; };
  if (location.hash === "#probes") st.mode = "search"; else if (location.hash === "#build") st.mode = "ctrl";
  var save = function () { S.store.setJson("swr.galaxy", st); };
  var ctrl = function (id) { return st.ctrl[id] || (id === "coruscant" ? { l: "imp" } : {}); };
  var nameTag = function (s) { return '<span class="sysname">' + s.n + "</span>"; };
  var resIcons = function (s) { return s.r.map(function (c) { return S.res(c); }).join(""); };
  var img = function (f, cls) { return '<img class="' + (cls || "mk sm") + '" src="' + I + f + '" alt="">'; };

  /* ---------- first-game preset ---------- */
  function loadFirst() {
    st.ctrl = {};
    D.FIRST.forEach(function (f) { if (!byId[f.sys]) return; st.ctrl[f.sys] = { l: f.loy === "reb" ? "reb" : f.loy === "imp" ? "imp" : "", s: f.loy === "subj" }; });
    st.ctrl.coruscant = { l: "imp" };
  }
  if (S.store.json("swr.galaxy.preset", "") === "first") { S.store.del("swr.galaxy.preset"); loadFirst(); save(); }

  /* ---------- base search ---------- */
  function candidates() {
    var clues = Object.keys(st.clue).filter(function (k) { return st.clue[k]; });
    return SYS.filter(function (s) {
      if (s.id === "coruscant" || st.probe[s.id] || held(s.id)) return false;
      return clues.every(function (c) { return c === s.id || byId[c].adj.indexOf(s.id) >= 0; });
    });
  }

  /* ---------- build list ---------- */
  function canUse(s, f) {
    var c = ctrl(s.id);
    if (!s.pop || c.dest) return { ok: false };
    var mine = f === "emp" ? (c.l === "imp" || c.s) : (c.l === "reb" && !c.s);
    if (!mine) return { ok: false };
    if (c.sab) return { ok: false, why: L("sabotage marker", "Sabotage marker") };
    if (c.foe) return { ok: false, why: L("enemy units there", "یگان دشمن آنجاست") };
    return { ok: true, icons: f === "emp" && c.l !== "imp" ? [s.r[0]] : s.r };
  }
  function buildList(f) {
    var q = { 1: [], 2: [], 3: [] }, blocked = [], deploy = [];
    SYS.forEach(function (s) {
      var u = canUse(s, f);
      if (u.ok) { deploy.push(s); u.icons.forEach(function (ic) { q[s.q].push({ ic: ic, from: s.n, units: D.BUILDS[ic][f] }); }); }
      else if (u.why) blocked.push(s.n + " (" + u.why + ")");
    });
    if (f === "reb" && !st.baseOff) D.BASE.r.forEach(function (ic) { q[1].push({ ic: ic, from: "Rebel Base", units: D.BUILDS[ic].reb }); });
    return { q: q, blocked: blocked, deploy: deploy };
  }

  /* ---------- map ---------- */
  function drawMap() {
    var map = $("#gxMap");
    $$(".hs,.mpin", map).forEach(function (n) { n.remove(); });
    map.classList.toggle("zoom", !!st.zoom);
    var h = "", sel = byId[st.sel], cand = st.mode === "search" ? candidates() : [], candIds = {};
    cand.forEach(function (s) { candIds[s.id] = 1; });
    var hasClue = Object.keys(st.clue).some(function (k) { return st.clue[k]; });
    SYS.forEach(function (s) {
      var cls = "hs", inner = "", pressed = st.sel === s.id;
      if (st.mode === "info" && sel && sel.id !== s.id && sel.adj.indexOf(s.id) < 0) cls += " dim";
      if (st.mode === "search") {
        var out = s.id === "coruscant" || st.probe[s.id] || held(s.id) || (hasClue && !candIds[s.id]);
        if (out) { cls += " dim"; inner = '<span class="x"><svg viewBox="0 0 24 24" aria-hidden="true"><use href="#u-x"/></svg></span>'; }
        else if (hasClue || count(st.probe) + count(st.imp) + count(st.subj) > 0) cls += " ok";
      }
      h += '<button type="button" class="' + cls + '" data-sys="' + s.id + '" aria-pressed="' + pressed + '" aria-label="' + s.n + '" style="left:' + s.x + "%;top:" + s.y + '%">' + inner + "</button>";
      /* markers: x in % of the board width, y in % of its height (the board is twice as wide as it is tall) */
      var pin = function (cls, x, y, pic) { return '<span class="mpin ' + cls + '" style="left:' + x + "%;top:" + y + '%">' + img(pic, "pinimg") + "</span>"; };
      /* labels sit above the planet. The sabotage marker goes straight above it; the enemy-units label starts at the
         planet's centre line and runs right (past the sabotage marker when both are shown), which keeps it clear of
         the neighbouring systems' loyalty markers. */
      var badge = function (cls, text, dx) { return '<span class="mpin badge ' + cls + '" style="left:' + (s.x + (dx || 0)) + "%;top:" + (s.y - 8.4) + '%">' + text + "</span>"; };
      if (st.mode === "search") {
        if (st.probe[s.id]) h += pin("probe", s.x - 3.3, s.y + 5.6, "mk-probe-back.png");
        if (st.imp[s.id]) h += pin("imp held", s.x + 3.3, s.y + 5.6, "mk-imperial-loyalty.png");
        else if (st.subj[s.id]) h += pin("subj held", s.x + 3.3, s.y + 5.6, "mk-subjugation.png");
        if (st.clue[s.id]) h += badge("clue", L("base contact", "تماس پایگاه"));
      }
      if (st.mode === "ctrl") {
        var c = ctrl(s.id), lx = s.hx + 0.9, ly = s.hy + 0.8;
        if (s.pop && c.l && s.id !== "coruscant") h += pin(c.l === "reb" ? "reb" : "imp", lx, ly, c.l === "reb" ? "mk-rebel-loyalty.png" : "mk-imperial-loyalty.png");
        if (s.pop && c.s) h += pin("subj", lx + (c.l ? 2.6 : 0), ly - (c.l ? 3.8 : 0), "mk-subjugation.png");
        if (c.sab) h += pin("sab", s.x, s.y - 7.6, "mk-sabotage.png");
        if (c.foe) h += badge("foe", L("enemy units", "یگان دشمن"), c.sab ? 2.6 : -1.5);
        if (c.dest) h += pin("dest", s.x, s.y, "mk-destroyed.png");
      }
    });
    map.insertAdjacentHTML("beforeend", h);
  }

  /* ---------- tools row ---------- */
  function drawTools() {
    var h = '<button class="button sm" type="button" id="gxZoom">' + (st.zoom ? L("Fit map to screen", "جا دادن نقشه در صفحه") : L("Zoom in", "بزرگ‌نمایی")) + "</button>";
    if (st.mode === "search") {
      var tg = function (v, pic, en, fa) { return '<button class="tg" type="button" data-brush="' + v + '" aria-pressed="' + (st.brush === v) + '">' + pic + L(en, fa) + "</button>"; };
      h += '<span class="ctrl-label" style="color:var(--muted)">' + L("A tap marks:", "هر ضربه علامت می‌زند:") + "</span>" +
        tg("probe", img("mk-probe-back.png", ""), "Probe card in my hand", "Probe card در دست من") +
        tg("imp", img("mk-imperial-loyalty.png", ""), "Imperial loyalty there", "Imperial loyalty آنجاست") +
        tg("subj", img("mk-subjugation.png", ""), "Subjugated, or my ground units there", "Subjugated یا یگان زمینی من آنجاست") +
        tg("clue", img("mk-rebel-loyalty.png", ""), "Rebels moved to/from the base here", "شورشیان اینجا به پایگاه رفت‌وآمد کردند");
    }
    if (st.mode === "ctrl") h += '<button class="button sm" type="button" id="gxFirst">' + L("Load first-game setup", "بارگذاری چیدمان بازی اول") + '</button><button class="button sm ghost" type="button" id="gxCtrlClear">' + L("Clear control", "پاک کردن کنترل") + "</button>";
    $("#gxTools").innerHTML = h;
  }

  /* ---------- panels ---------- */
  function infoPanel() {
    var s = byId[st.sel];
    if (!s) return '<div class="syspanel"><p class="muted">' + L("Tap a planet to see what it builds and which systems border it.", "روی یک سیاره بزنید تا ببینید چه می‌سازد و با کدام منظومه‌ها مرز دارد.") + '</p></div><div class="sec-title"><h2>' + L("All 32 systems", "هر ۳۲ منظومه") + '</h2></div><div class="syslist">' +
      SYS.map(function (x) { return '<button class="sysitem" type="button" data-sys="' + x.id + '">' + nameTag(x) + '<span class="tailicons">' + (x.pop ? '<span class="qn">' + x.q + "</span>" + resIcons(x) : '<span class="muted small">' + L("remote", "Remote") + "</span>") + "</span></button>"; }).join("") + "</div>";
    var reg = SYS.filter(function (x) { return x.reg === s.reg && x.id !== s.id; });
    var builds = s.r.map(function (ic) { return '<tr><td style="white-space:nowrap"><span class="qn">' + s.q + "</span> " + S.res(ic) + "</td><td>" + D.BUILDS[ic].emp.join(" / ") + "</td><td>" + D.BUILDS[ic].reb.join(" / ") + "</td></tr>"; }).join("");
    var first = D.FIRST.filter(function (f) { return f.sys === s.id; })[0];
    return '<div class="syspanel"><h3>' + nameTag(s) + ' <span class="fa" style="font-family:var(--fa);font-size:1rem;color:var(--muted)">' + s.fa + "</span>" +
      '<span class="tag ' + (s.pop ? "both" : "gr") + '">' + (s.pop ? L("Populous system", "Populous system") : L("Remote system", "Remote system")) + "</span>" +
      (s.id === "coruscant" ? '<span class="tag emp">' + L("always Imperial", "همیشه امپراتوری") + "</span>" : "") + '<button class="button sm ghost" type="button" data-sys="" style="margin-inline-start:auto">' + L("Close", "بستن") + "</button></h3>" +
      (s.id === "moncalamari" ? '<p class="small muted">' + L("Printed as MON CALA on the board and MON CALAMARI on its probe card.", "روی صفحه MON CALA و روی Probe card آن MON CALAMARI چاپ شده است.") + "</p>" : "") +
      "<p><strong>" + L("Borders (adjacent systems): ", "مرزها (منظومه‌های Adjacent): ") + "</strong> " + s.adj.map(function (a) { return '<button class="sysitem" type="button" data-sys="' + a + '" style="display:inline-flex;margin:.15rem">' + nameTag(byId[a]) + "</button>"; }).join("") + "</p>" +
      "<p><strong>" + L("Same region: ", "هم‌ناحیه (Region): ") + "</strong> " + reg.map(nameTag).join(" ") + "</p>" +
      (s.pop ? '<div class="tbl"><table><thead><tr><th>' + L("Icon", "نماد") + "</th><th>Empire " + L("builds", "می‌سازد") + "</th><th>Rebels " + L("build (choose one)", "می‌سازند (یکی)") + "</th></tr></thead><tbody>" + builds + '</tbody></table></div><p class="small muted">' + L("The yellow number is the build-queue space the new units go to. A subjugated system gives the Empire only its left-most icon.", "عدد زرد، خانه‌ای از Build queue است که یگان‌های جدید روی آن می‌روند. منظومهٔ Subjugated فقط چپ‌ترین نمادش را به امپراتوری می‌دهد.") + "</p>"
        : "<p>" + L("No loyalty space and no resource icons: it can't be loyal or subjugated, nothing is built here and nothing can be deployed here. Units can still move and fight here.", "خانهٔ Loyalty و Resource icon ندارد: وفادار یا Subjugated نمی‌شود، چیزی در آن ساخته یا مستقر نمی‌شود. یگان‌ها همچنان می‌توانند اینجا حرکت کنند و بجنگند.") + "</p>") +
      (first ? '<p class="small"><strong>' + L("First-game setup: ", "چیدمان بازی اول: ") + "</strong>" + (first.units.length ? first.units.map(function (u) { return N(u[0]) + " " + u[1]; }).join(", ") : "") + (first.loy ? (first.units.length ? ", " : "") + { reb: "Rebel loyalty", imp: "Imperial loyalty", subj: "subjugation" }[first.loy] : "") + "</p>" : "") + "</div>";
  }

  function searchPanel() {
    var cand = candidates(), probes = count(st.probe), imps = count(st.imp), subjs = count(st.subj);
    var clues = Object.keys(st.clue).filter(function (k) { return st.clue[k]; });
    var h = '<div class="console"><div class="console-title"><span class="console-kind">' + L("Imperial search sheet", "برگهٔ جست‌وجوی امپراتوری") + "</span><h4>" + L("Where can the base still be?", "پایگاه هنوز کجا می‌تواند باشد؟") + '</h4><span class="grow"></span><button class="button sm" type="button" id="gxFirstProbe">' + L("First game: cross off the 5 starting Imperial systems", "بازی اول: خط زدن ۵ منظومهٔ آغازین امپراتوری") + '</button><button class="button sm" type="button" id="gxMoved">' + L("The base moved", "پایگاه جابه‌جا شد") + '</button><button class="button sm ghost" type="button" id="gxSearchClear">' + L("Clear sheet", "پاک کردن برگه") + "</button></div>";
    h += '<div class="meter four"><div><div class="l">' + L("Possible systems", "منظومه‌های ممکن") + '</div><div class="v">' + N(cand.length) + '<span class="small muted" style="font-family:var(--body);font-weight:400"> / ' + N(31) + "</span></div></div>" +
      '<div><div class="l">' + L("Probe cards marked", "Probe cardهای علامت‌خورده") + '</div><div class="v">' + img("mk-probe-back.png", "mk") + N(probes) + "</div></div>" +
      '<div><div class="l">' + L("Imperial loyalty", "Imperial loyalty") + '</div><div class="v">' + img("mk-imperial-loyalty.png", "mk") + N(imps) + "</div></div>" +
      '<div><div class="l">' + L("Subjugated or ground units", "Subjugated یا یگان زمینی") + '</div><div class="v">' + img("mk-subjugation.png", "mk") + N(subjs) + "</div></div></div>";
    if (clues.length) h += '<div class="alert"><b class="tagx">' + L("Clue", "سرنخ") + "</b><span>" + L("Rebel units moved between the base and ", "یگان‌های شورشی بین پایگاه و این منظومه‌ها جابه‌جا شدند: ") + clues.map(function (c) { return nameTag(byId[c]); }).join(" ") + L(", so the base is in one of those systems or next to it.", "؛ پس پایگاه در یکی از همین‌ها یا کنارشان است.") + "</span></div>";
    h += '<h4 class="sub">' + L("Still possible", "هنوز ممکن") + "</h4>" + (cand.length ? '<div class="syslist">' + cand.map(function (s) { return '<button class="sysitem" type="button" data-sys="' + s.id + '" style="background:var(--c-raised);border-color:var(--c-line);color:var(--c-fg)">' + nameTag(s) + '<span class="tailicons">' + (s.pop ? resIcons(s) : '<span class="small" style="color:var(--c-muted)">Remote</span>') + "</span></button>"; }).join("") + "</div>"
      : '<p class="verdict bad">' + L("No system fits. Check your marks: a clue may be out of date if the base moved.", "هیچ منظومه‌ای جور نیست. علامت‌ها را بررسی کنید: اگر پایگاه جابه‌جا شده باشد ممکن است سرنخی قدیمی باشد.") + "</p>");
    h += '<ul class="small"><li>' + L("A probe card in your hand is a system where the base is <strong>not</strong>. You draw 2 each Refresh Phase.", "هر Probe card در دست شما منظومه‌ای است که پایگاه آنجا <strong>نیست</strong>. در هر Refresh Phase دو کارت می‌کشید.") + "</li><li>" +
      L("Your <strong>loyalty</strong> or <strong>ground units</strong> in a system would reveal the base there, so it is not in a system with your Imperial loyalty marker or a subjugation marker (a subjugation marker means your ground units are there). Remote systems never get markers: for your ground units in one, use the subjugation mark. Ships alone prove nothing.", "<strong>Loyalty</strong> یا <strong>یگان زمینی</strong> شما در یک منظومه پایگاه را آنجا آشکار می‌کند؛ پس پایگاه در منظومه‌ای که Imperial loyalty marker یا Subjugation marker دارد نیست (Subjugation marker یعنی یگان زمینی شما آنجاست). Remote systemها هرگز marker نمی‌گیرند: برای یگان زمینی شما در یکی از آن‌ها از علامت Subjugated استفاده کنید. ناو به تنهایی چیزی را ثابت نمی‌کند.") + "</li><li>" +
      L("Rebel units can only move between the “Rebel Base” space and the base's system or a system next to it, unless a mission says otherwise.", "یگان‌های شورشی فقط بین Rebel Base space و منظومهٔ پایگاه یا منظومهٔ کنار آن جابه‌جا می‌شوند، مگر Mission چیز دیگری بگوید.") + "</li><li>" +
      L("Coruscant has no probe card, so the base is never there.", "Coruscant هیچ Probe card ندارد، پس پایگاه هرگز آنجا نیست.") + "</li><li>" +
      L("These marks are secret. Keep this screen away from the Rebel player.", "این علامت‌ها محرمانه‌اند. این صفحه را از بازیکن شورشی دور نگه دارید.") + "</li></ul></div>";
    return h;
  }

  function ctrlPanel() {
    var s = byId[st.sel], h = "";
    if (s) {
      var c = ctrl(s.id), isCor = s.id === "coruscant";
      var opt = function (v, pic, en, fa) { var cur = (c.s ? "s" : "") + (c.l || ""); return '<button class="tg" type="button" data-loy="' + v + '" aria-pressed="' + (cur === v) + '">' + pic + L(en, fa) + "</button>"; };
      var flag = function (k, pic, en, fa) { return '<button class="tg" type="button" data-flag="' + k + '" aria-pressed="' + !!c[k] + '">' + pic + L(en, fa) + "</button>"; };
      h += '<div class="syspanel"><h3>' + nameTag(s) + '<button class="button sm ghost" type="button" data-sys="" style="margin-inline-start:auto">' + L("Close", "بستن") + "</button></h3>";
      if (!s.pop) h += "<p>" + L("A remote system: it never has loyalty or subjugation.", "یک Remote system: هرگز Loyalty یا Subjugation ندارد.") + '</p><div class="toggles">' + flag("dest", img("mk-destroyed.png", ""), "Destroyed", "Destroyed") + "</div>";
      else if (isCor) h += "<p>" + L("Coruscant is always loyal to the Empire.", "Coruscant همیشه وفادار به امپراتوری است.") + '</p><div class="toggles">' + flag("sab", img("mk-sabotage.png", ""), "Sabotage marker", "Sabotage marker") + flag("foe", "", "Rebel units there", "یگان شورشی آنجاست") + "</div>";
      else h += '<div class="toggles">' + opt("", "", "Neutral", "Neutral") + opt("reb", img("mk-rebel-loyalty.png", ""), "Rebel loyalty", "Rebel loyalty") + opt("imp", img("mk-imperial-loyalty.png", ""), "Imperial loyalty", "Imperial loyalty") +
        opt("s", img("mk-subjugation.png", ""), "Subjugated (neutral under it)", "Subjugated (زیرش Neutral)") + opt("sreb", img("mk-subjugation.png", ""), "Subjugated (Rebel loyalty under it)", "Subjugated (زیرش Rebel loyalty)") + '</div><div class="toggles">' +
        flag("sab", img("mk-sabotage.png", ""), "Sabotage marker", "Sabotage marker") + flag("foe", "", "Enemy units there (blocks building)", "یگان دشمن آنجاست (مانع ساخت)") + flag("dest", img("mk-destroyed.png", ""), "Destroyed", "Destroyed") + "</div>";
      h += "</div>";
    } else h += '<div class="syspanel"><p class="muted">' + L("Tap a planet and set who controls it. The build list below updates as you go.", "روی یک سیاره بزنید و مشخص کنید چه کسی آن را کنترل می‌کند. فهرست ساخت زیر همان لحظه به‌روز می‌شود.") + "</p></div>";

    var side = S.profile().side, sides = st.view ? [st.view] : side === "both" ? ["emp", "reb"] : [side];
    h += '<div class="console" id="build"><div class="console-title"><span class="console-kind">Build</span><h4>' + L("Build list for the next build icon", "فهرست ساخت برای Build icon بعدی") + '</h4><span class="grow"></span><div class="seg" role="group"><button type="button" data-view="" aria-pressed="' + (!st.view) + '">' + L("My seat", "جایگاه من") + '</button><button type="button" data-view="emp" aria-pressed="' + (st.view === "emp") + '">Empire</button><button type="button" data-view="reb" aria-pressed="' + (st.view === "reb") + '">Rebels</button></div></div>';
    h += '<p class="small muted">' + img("icon-build.png", "gi round") + " " + L("Build icons are on time-track spaces 2, 4, 6, 8, 10, 12 and 14. Take each unit from the supply and put it on the queue space shown.", "Build iconها روی خانه‌های ۲، ۴، ۶، ۸، ۱۰، ۱۲ و ۱۴ از Time track هستند. هر یگان را از Supply بردارید و روی خانهٔ نشان‌داده‌شده از صف بگذارید.") + "</p>";
    sides.forEach(function (f) {
      var b = buildList(f), tot = b.q[1].length + b.q[2].length + b.q[3].length;
      h += '<h4 class="sub">' + img(f === "reb" ? "mk-rebel-loyalty.png" : "mk-imperial-loyalty.png") + " " + (f === "reb" ? "Rebel Alliance" : "Galactic Empire") + " · " + N(tot) + L(" units", " یگان") + "</h4>";
      if (f === "reb") h += '<label class="check" style="margin-bottom:.5rem"><input type="checkbox" id="gxBaseOff"' + (st.baseOff ? " checked" : "") + "><span>" + L("The base is revealed and the Empire has a unit or loyalty in its system (the “Rebel Base” space can't build)", "پایگاه آشکار شده و امپراتوری در منظومه‌اش یگان یا Loyalty دارد (Rebel Base space نمی‌تواند بسازد)") + "</span></label>";
      h += '<div class="buildlist">' + [3, 2, 1].map(function (n) {
        return '<div class="qcol"><h5><span>' + L("Queue space ", "خانهٔ صف ") + N(n) + "</span><span>" + N(b.q[n].length) + "</span></h5>" + (b.q[n].length ? b.q[n].map(function (x) {
          return '<div class="qline">' + S.res(x.ic) + "<span>" + x.units.join(" / ") + '</span><span class="from">' + x.from + "</span></div>";
        }).join("") : '<p class="small muted">—</p>') + "</div>";
      }).join("") + "</div>";
      if (b.blocked.length) h += '<p class="small muted">' + L("Not building: ", "بدون ساخت: ") + b.blocked.join(", ") + "</p>";
      h += '<p class="small">' + L("<strong>Deploy</strong> (max 2 new units per system) in: ", "<strong>Deploy</strong> (حداکثر ۲ یگان جدید در هر منظومه) در: ") + (b.deploy.length ? b.deploy.map(nameTag).join(" ") : "—") + (f === "reb" ? " " + L("and the “Rebel Base” space while the base is hidden.", "و Rebel Base space تا وقتی پایگاه پنهان است.") : "") + "</p>";
    });
    return h + "</div>";
  }

  function render() {
    $$("#gxModes button").forEach(function (b) { b.setAttribute("aria-selected", String(b.getAttribute("data-mode") === st.mode)); });
    drawTools(); drawMap();
    $("#gxPanel").innerHTML = st.mode === "info" ? infoPanel() : st.mode === "search" ? searchPanel() : ctrlPanel();
  }

  document.addEventListener("click", function (e) {
    var b = e.target.closest ? e.target.closest("button") : null;
    if (!b) return;
    if (b.hasAttribute("data-mode")) { st.mode = b.getAttribute("data-mode"); st.sel = ""; }
    else if (b.hasAttribute("data-sys")) {
      var id = b.getAttribute("data-sys");
      if (st.mode === "search" && id) {
        if (id === "coruscant") { S.toast(L("Coruscant has no probe card.", "Coruscant هیچ Probe card ندارد.")); return; }
        if (st.brush === "imp" && !byId[id].pop) { S.toast(L("A remote system never has loyalty. For your ground units there, use the subjugation mark.", "Remote system هرگز Loyalty ندارد. برای یگان زمینی شما آنجا از علامت Subjugated استفاده کنید.")); return; }
        st[st.brush][id] = !st[st.brush][id];
        /* a system has either an Imperial loyalty marker or a subjugation marker (its reverse side), never both */
        if (st[st.brush][id] && st.brush === "imp") st.subj[id] = false;
        if (st[st.brush][id] && st.brush === "subj") st.imp[id] = false;
      } else st.sel = st.sel === id ? "" : id;
    }
    else if (b.hasAttribute("data-brush")) st.brush = b.getAttribute("data-brush");
    else if (b.id === "gxZoom") st.zoom = !st.zoom;
    else if (b.id === "gxFirstProbe") { FIRST_IMP.forEach(function (id) { st.probe[id] = true; }); S.toast(L("5 systems crossed off.", "۵ منظومه خط خورد.")); }
    else if (b.id === "gxMoved") { st.clue = {}; S.toast(L("Clues cleared. Mark the old base's probe card, which the Rebel player hands you.", "سرنخ‌ها پاک شد. Probe card پایگاه قدیم را که بازیکن شورشی به شما می‌دهد علامت بزنید.")); }
    else if (b.id === "gxSearchClear") { st.probe = {}; st.imp = {}; st.subj = {}; st.clue = {}; }
    else if (b.id === "gxFirst") { loadFirst(); S.toast(L("First-game setup loaded.", "چیدمان بازی اول بارگذاری شد.")); }
    else if (b.id === "gxCtrlClear") { st.ctrl = {}; }
    else if (b.hasAttribute("data-loy")) { var v = b.getAttribute("data-loy"), c = Object.assign({}, ctrl(st.sel)); c.s = v[0] === "s"; c.l = v.replace(/^s/, ""); st.ctrl[st.sel] = c; }
    else if (b.hasAttribute("data-flag")) { var k = b.getAttribute("data-flag"), c2 = Object.assign({}, ctrl(st.sel)); c2[k] = !c2[k]; st.ctrl[st.sel] = c2; }
    else if (b.hasAttribute("data-view")) st.view = b.getAttribute("data-view");
    else return;
    save(); render();
  });
  document.addEventListener("change", function (e) { if (e.target.id === "gxBaseOff") { st.baseOff = e.target.checked; save(); render(); } });
  S.on("lang", render); S.on("profile", render);
  render();
})();
