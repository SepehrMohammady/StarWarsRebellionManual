/* Pieces and icons: a visual index of every symbol, marker, card and token, using the original artwork. */
(function () {
  "use strict";
  var S = window.SWR, $ = S.$, L = S.L, G = S.G, D = S.D, I = S.IMG, esc = S.esc;
  var pic = function (f, style) { return '<img src="' + I + f + '" alt="" loading="lazy"' + (style ? ' style="' + style + '"' : "") + ">"; };
  /* card: {p: picture html, k: glossary key | n/fa/en/de: custom, tall} */
  var card = function (c) {
    var g = c.k ? G[c.k] : null, name = c.n || c.k, fa = c.fa || (g ? g[0] : ""), desc = c.d ? L(c.d[0], c.d[1]) : (g ? L(g[2], g[1]) : "");
    return '<div class="symcard' + (c.tall ? " tall" : "") + '"><div class="pic">' + c.p + '</div><b class="nogloss">' + esc(name) + "</b>" + (fa ? "<i>" + esc(fa) + "</i>" : "") + "<p>" + desc + "</p></div>";
  };
  var dice2 = function (face) { return '<span style="display:inline-flex;gap:.3rem">' + S.die("b", face, "lg") + S.die("r", face, "lg") + "</span>"; };
  var buildsText = function (ic) { return "Empire: " + D.BUILDS[ic].emp.join(" / ") + " · Rebels: " + D.BUILDS[ic].reb.join(" / "); };

  var SECTIONS = [
    { id: "dice", t: ["Dice", "تاس‌ها"], lead: ["Ten custom dice: five black, five red. All six faces of every die use these symbols.", "ده تاس مخصوص: پنج مشکی و پنج قرمز. روهای همهٔ تاس‌ها همین نمادها را دارند."], cards: [
      { p: dice2("hit"), k: "Hit", d: ["Combat: 1 damage to a unit whose health circle has the same colour as the die. Mission: 1 success.", "در نبرد: ۱ آسیب به یگانی که دایرهٔ Health آن هم‌رنگ تاس است. در Mission: ۱ موفقیت."] },
      { p: dice2("dir"), k: "Direct Hit", d: ["Combat: 1 damage to any unit, black or red health. Mission: 1 success.", "در نبرد: ۱ آسیب به هر یگان با Health مشکی یا قرمز. در Mission: ۱ موفقیت."] },
      { p: dice2("spe"), k: "Special", d: ["Combat: spend the die to draw 1 tactic card, or to play a tactic card that shows this icon. Mission: 2 successes.", "در نبرد: تاس را خرج کنید تا ۱ Tactic card بکشید یا کارتی را بازی کنید که این نماد را دارد. در Mission: ۲ موفقیت."] },
      { p: dice2(""), k: "Blank", d: ["Nothing, in combat and in missions.", "هیچ، هم در نبرد و هم در Mission."] }
    ] },
    { id: "skills", t: ["Skill icons", "نمادهای مهارت"], lead: ["Found on leaders and in the top-left corner of mission cards.", "روی رهبران و در گوشهٔ بالا-چپ Mission cardها دیده می‌شوند."], cards: [
      { p: S.skill("dip", "lg"), k: "Diplomacy" }, { p: S.skill("intel", "lg"), k: "Intel" }, { p: S.skill("spec", "lg"), k: "Spec Ops" }, { p: S.skill("log", "lg"), k: "Logistics" }
    ] },
    { id: "sheet", t: ["On the faction sheet", "روی Faction sheet"], lead: ["Each row of the faction sheet describes one unit.", "هر ردیف از Faction sheet یک یگان را توصیف می‌کند."], pre: function () {
      var dot = function (n, x, y) { return '<span class="dot" style="left:' + x + "%;top:" + y + '%">' + n + "</span>"; };
      return '<div class="split"><div class="anat" style="justify-self:center"><img src="' + I + 'unit-star-destroyer.png" alt="Star Destroyer row" style="width:100%;max-width:520px">' + dot(1, 10.7, 99) + dot(2, 33, 99) + dot(3, 50.7, 99) + dot(4, 67.6, 99) + dot(5, 80.5, 52) + dot(6, 93, 30) + '</div><ol class="keylist">' +
        [["Resource icon: the icon on a loyal system that builds this unit.", "Resource icon: نمادی روی منظومهٔ وفادار که این یگان را می‌سازد."], ["Black attack value: how many black dice the unit rolls.", "ارزش حملهٔ مشکی: تعداد تاس مشکی که یگان می‌اندازد."], ["Red attack value: how many red dice it rolls.", "ارزش حملهٔ قرمز: تعداد تاس قرمزی که می‌اندازد."], ["Health: damage needed to destroy it. The colour decides which Hit results can damage it.", "Health: آسیب لازم برای نابودی. رنگ آن تعیین می‌کند کدام Hit به آن آسیب می‌زند."], ["Transport capacity: how many ground units or TIE Fighters it can carry.", "Transport capacity: تعداد یگان زمینی یا TIE Fighter که می‌تواند حمل کند."], ["Silhouette of the miniature.", "طرح مینیاتور."]].map(function (x, i) { return '<li><b class="k">' + (i + 1) + "</b><span>" + L(x[0], x[1]) + "</span></li>"; }).join("") + "</ol></div>";
    }, cards: [
      { p: pic("stat-black.png"), k: "Attack value", n: "Attack value (black)", fa: "ارزش حملهٔ مشکی", d: ["Roll this many black dice.", "به این تعداد تاس مشکی بیندازید."] },
      { p: pic("stat-red.png"), n: "Attack value (red)", fa: "ارزش حملهٔ قرمز", d: ["Roll this many red dice.", "به این تعداد تاس قرمز بیندازید."] },
      { p: pic("stat-health-black.png"), n: "Health (black)", fa: "سلامت مشکی", d: ["Damaged by a black Hit or by any Direct Hit. Fighters and infantry.", "با Hit مشکی یا هر Direct Hit آسیب می‌بیند. Fighterها و پیاده‌نظام."] },
      { p: pic("stat-health-red.png"), n: "Health (red)", fa: "سلامت قرمز", d: ["Damaged by a red Hit or by any Direct Hit. Capital ships, walkers, structures.", "با Hit قرمز یا هر Direct Hit آسیب می‌بیند. Capital shipها، واکرها و Structureها."] },
      { p: pic("icon-capacity.png"), k: "Transport capacity" },
      { p: pic("icon-restricted.png"), k: "Transport restriction", d: ["This unit can move only together with ships that have transport capacity leaving the same system. All ground units and TIE Fighters.", "این یگان فقط همراه ناوهای دارای Transport capacity که از همان منظومه خارج می‌شوند حرکت می‌کند. همهٔ یگان‌های زمینی و TIE Fighterها."] },
      { p: pic("icon-immobile.png"), k: "Immobile" },
      { p: pic("fig-tactic-values.png"), k: "Tactic value", d: ["On a leader: blue number for space tactic cards, orange number for ground tactic cards.", "روی رهبر: عدد آبی برای Tactic cardهای فضایی و عدد نارنجی برای Tactic cardهای زمینی."] }
    ] },
    { id: "resources", t: ["Resource icons", "Resource iconها"], lead: ["Printed beside populous systems and on the faction sheets. Blue builds ships, orange builds ground units.", "کنار Populous systemها و روی Faction sheetها چاپ شده‌اند. آبی ناو می‌سازد و نارنجی یگان زمینی."], cards: [
      { p: S.res("bt", "lg"), n: "Blue triangle", fa: "مثلث آبی", d: [buildsText("bt"), buildsText("bt")] },
      { p: S.res("bc", "lg"), n: "Blue circle", fa: "دایرهٔ آبی", d: [buildsText("bc"), buildsText("bc")] },
      { p: S.res("bs", "lg"), n: "Blue square", fa: "مربع آبی", d: [buildsText("bs"), buildsText("bs")] },
      { p: S.res("ot", "lg"), n: "Orange triangle", fa: "مثلث نارنجی", d: [buildsText("ot"), buildsText("ot")] },
      { p: S.res("oc", "lg"), n: "Orange circle", fa: "دایرهٔ نارنجی", d: [buildsText("oc"), buildsText("oc")] },
      { p: S.res("os", "lg"), n: "Orange square", fa: "مربع نارنجی", d: [buildsText("os"), buildsText("os")] },
      { p: S.res("sp", "lg"), n: "Card icon", fa: "نماد کارت", d: ["Super Star Destroyer, Death Star and Death Star Under Construction: never built from a system, only brought in by card abilities.", "Super Star Destroyer، Death Star و Death Star Under Construction: هرگز از منظومه ساخته نمی‌شوند و فقط با توانایی کارت‌ها وارد می‌شوند."] },
      { p: pic("fig-resource-number.jpg"), n: "Queue number", fa: "شمارهٔ صف", d: ["The small yellow number beside a system's resource icons: the build-queue space its new units are placed on.", "عدد زرد کوچک کنار Resource iconهای منظومه: خانه‌ای از Build queue که یگان‌های جدیدش روی آن گذاشته می‌شوند."] }
    ] },
    { id: "board", t: ["On the board", "روی صفحهٔ بازی"], cards: [
      { p: pic("fig-systems.jpg"), tall: true, k: "System", d: ["Planet (1), name (2), space area (3), borders (4), loyalty space (5), resource icons (6), impassable area (7).", "سیاره (۱)، نام (۲)، فضای اطراف (۳)، مرزها (۴)، Loyalty space (۵)، Resource iconها (۶) و ناحیهٔ غیرقابل‌عبور (۷)."] },
      { p: pic("track.jpg"), tall: true, k: "Time track" },
      { p: pic("fig-recruit-track.png"), k: "Recruit icon", d: ["On the time track (spaces 2 to 5): each player recruits a leader when the time marker arrives.", "روی Time track (خانه‌های ۲ تا ۵): با رسیدن Time marker هر بازیکن یک رهبر Recruit می‌کند."] },
      { p: pic("fig-build-track.png"), k: "Build icon", d: ["On the time track (even spaces 2 to 14): each player builds units when the time marker arrives.", "روی Time track (خانه‌های زوج ۲ تا ۱۴): با رسیدن Time marker هر بازیکن یگان می‌سازد."] },
      { p: pic("board-queue.jpg", "max-height:230px"), tall: true, k: "Build queue", d: ["Right edge of the board: the Rebel queue at the top, the Imperial queue at the bottom. Units slide one space toward their owner's edge each round.", "لبهٔ راست صفحه: صف شورشیان بالا و صف امپراتوری پایین. یگان‌ها هر دور یک خانه به سمت لبهٔ صاحبشان می‌لغزند."] },
      { p: pic("board-base.jpg", "max-height:230px"), tall: true, k: "Rebel Base space", d: ["Top-left corner: the Objectives deck space, then the “Rebel Base” space with its own resource icons. The base's probe card hides under “Location”.", "گوشهٔ بالا-چپ: جای Objective deck و سپس Rebel Base space با Resource iconهای خودش. Probe card پایگاه زیر Location پنهان می‌شود."] },
      { p: pic("board-decks.jpg", "max-height:230px"), tall: true, n: "Probe Deck and Projects", fa: "جای Probe deck و Projectها", d: ["Bottom-left corner: the Probe Deck space and the Projects space.", "گوشهٔ پایین-چپ: جای Probe deck و جای Projectها."] }
    ] },
    { id: "markers", t: ["Markers and tokens", "نشانگرها و ژتون‌ها"], cards: [
      { p: pic("mk-rebel-loyalty.png"), k: "Rebel loyalty marker" }, { p: pic("mk-imperial-loyalty.png"), k: "Imperial loyalty marker" }, { p: pic("mk-subjugation.png"), k: "Subjugation marker" },
      { p: pic("mk-sabotage.png"), k: "Sabotage marker" }, { p: pic("comp-damage.png"), k: "Damage marker", d: ["Single and double damage markers go under a miniature that is damaged but not destroyed. Removed at the end of the combat.", "Damage markerهای تکی و دوتایی زیر مینیاتوری گذاشته می‌شوند که آسیب دیده اما نابود نشده است. در پایان نبرد برداشته می‌شوند."] },
      { p: pic("mk-destroyed.png"), k: "Destroyed system marker" }, { p: pic("mk-time.png"), k: "Time marker" }, { p: pic("mk-reputation.png"), k: "Reputation marker" },
      { p: pic("mk-captured-ring.png"), k: "Captured leader ring" }, { p: pic("comp-rings.png"), k: "Attachment ring" }, { p: pic("mk-han-carbonite.png"), k: "Carbonite" }
    ] },
    { id: "cards", t: ["Cards", "کارت‌ها"], cards: [
      { p: pic("fig-infiltration.jpg"), tall: true, k: "Mission card" },
      { p: pic("icon-starting.png"), k: "Starting mission" }, { p: pic("icon-project.png"), k: "Project" },
      { p: pic("fig-objective.png"), tall: true, k: "Objective card" }, { p: pic("mk-objective-back.png"), tall: true, k: "Objective deck", d: ["The back shows the stage: I, II or III.", "پشت کارت مرحله را نشان می‌دهد: I، II یا III."] },
      { p: pic("fig-action-card.png"), tall: true, k: "Action card" },
      { p: pic("mk-tactic-space-back.png"), k: "Tactic card", n: "Space tactic card", fa: "Tactic card فضایی", d: ["Drawn by the blue tactic value; used in space battles.", "با ارزش تاکتیکی آبی کشیده می‌شود و در نبرد فضایی به کار می‌رود."] },
      { p: pic("mk-tactic-ground-back.png"), n: "Ground tactic card", fa: "Tactic card زمینی", d: ["Drawn by the orange tactic value; used in ground battles.", "با ارزش تاکتیکی نارنجی کشیده می‌شود و در نبرد زمینی به کار می‌رود."] },
      { p: pic("fig-onslaught.jpg"), tall: true, n: "Tactic card (front)", fa: "روی Tactic card", d: ["The Special icon beside the text means you must spend a die showing Special to play it.", "نماد Special کنار متن یعنی برای بازی کردنش باید یک تاس با نتیجهٔ Special خرج کنید."] },
      { p: pic("fig-probe-card.png"), tall: true, k: "Probe card" }, { p: pic("mk-probe-back.png"), tall: true, k: "Probe deck" }
    ] },
    { id: "leaders", t: ["Leaders", "رهبران"], cards: [
      { p: pic("fig-leia.jpg"), tall: true, k: "Leader", d: ["Name, skill icons, then the blue space tactic value and the orange ground tactic value.", "نام، نمادهای مهارت، سپس Space tactic value آبی و Ground tactic value نارنجی."] },
      { p: pic("icon-recruit-leader.png"), k: "Recruit icon", n: "Recruit icon (on a leader)", d: ["A leader showing this icon starts beside the board and joins when recruited.", "رهبری که این نماد را دارد کنار صفحه شروع می‌کند و با Recruit وارد می‌شود."] },
      { p: pic("fig-leader-colors.png"), tall: true, n: "Leader colours", fa: "رنگ قاب رهبر", d: ["Team game: blue frame for the Admiral's leaders, orange frame for the General's.", "بازی تیمی: قاب آبی برای رهبران Admiral و قاب نارنجی برای رهبران General."] },
      { p: pic("comp-minis.png"), tall: true, k: "Unit", d: ["The plastic miniatures. See the Units page for each one's numbers.", "مینیاتورهای پلاستیکی. برای اعداد هر کدام صفحهٔ یگان‌ها را ببینید."] }
    ] }
  ];

  function render() {
    $("#pcNav").innerHTML = SECTIONS.map(function (s) { return '<a class="chip" href="#' + s.id + '">' + L(s.t[0], s.t[1]) + "</a>"; }).join("");
    $("#pcHost").innerHTML = SECTIONS.map(function (s) {
      return '<section id="' + s.id + '"><div class="sec-title"><h2>' + L(s.t[0], s.t[1]) + "</h2></div>" + (s.lead ? "<p>" + L(s.lead[0], s.lead[1]) + "</p>" : "") + (s.pre ? s.pre() : "") + '<div class="sym">' + s.cards.map(card).join("") + "</div></section>";
    }).join("");
  }
  S.on("lang", render);
  render();
  if (location.hash) { var t = document.getElementById(location.hash.slice(1)); if (t) t.scrollIntoView(); }
})();
