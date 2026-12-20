/* Round companion: time track, phases, turn order and the Refresh steps. */
(function () {
  "use strict";
  var S = window.SWR, $ = S.$, $$ = S.$$, L = S.L, N = S.N, D = S.D, I = S.IMG;
  /* centres of the 16 spaces on track.jpg (1201 x 289) */
  var POS = [[70, 180], [158, 70], [213, 180], [285, 70], [355, 180], [427, 70], [497, 180], [568, 70], [640, 180], [711, 70], [780, 180], [852, 70], [922, 180], [995, 70], [1063, 180], [1140, 70]];
  var TW = 1201, TH = 289;
  var openHelp = "";

  var slots = function () {
    if (S.profile().players > 2) return [
      { id: "r1", side: "reb", t: ["Rebel role with initiative 1", "نقش شورشی با Initiative 1"] },
      { id: "e2", side: "emp", t: ["Imperial Admiral (initiative 2)", "Admiral امپراتوری (Initiative 2)"] },
      { id: "e3", side: "emp", t: ["Imperial General (initiative 3)", "General امپراتوری (Initiative 3)"] },
      { id: "r4", side: "reb", t: ["Rebel role with initiative 4", "نقش شورشی با Initiative 4"] }];
    return [{ id: "reb", side: "reb", t: ["Rebel player", "بازیکن شورشی"] }, { id: "emp", side: "emp", t: ["Imperial player", "بازیکن امپراتوری"] }];
  };
  var has = function (arr, n) { return arr.indexOf(n) >= 0; };
  var pic = function (side) { return '<img src="' + I + (side === "reb" ? "mk-rebel-loyalty.png" : "mk-imperial-loyalty.png") + '" alt="">'; };
  var who = function (w) {
    if (w === "both") return '<span class="who both">' + L("Everyone", "همه") + "</span>";
    var mine = S.profile().side === w;
    return '<span class="who ' + w + (mine ? " me" : "") + '">' + pic(w) + (w === "reb" ? "Rebels" : "Empire") + "</span>";
  };
  var roundNo = function (g) { return g.adv ? g.round - 1 : g.round; };
  var key = function (g, id) { return "p" + g.phase + "." + id; };

  function task(g, id, w, html, opt) {
    var side = S.profile().side, cls = side === "both" || w === "both" ? "" : (w === side ? " mine" : " theirs");
    var k = key(g, id), done = !!g.checks[k];
    return '<div class="task' + cls + '">' + who(w) + '<label class="chk"><input type="checkbox" data-check="' + k + '"' + (done ? " checked" : "") + "><span>" + html + (opt ? ' <em class="muted">' + L("(optional)", "(اختیاری)") + "</em>" : "") + "</span></label></div>";
  }
  var note = function (kind, lab, html) { return '<div class="note ' + kind + '"><span class="lab">' + lab + "</span><p>" + html + "</p></div>"; };
  var teamNote = function (en, fa) { return S.profile().players > 2 ? note("team", L("Team game", "بازی تیمی"), L(en, fa)) : ""; };

  function renderTrack(g) {
    var el = $("#plTrack");
    $$(".tok,.sp", el).forEach(function (n) { n.remove(); });
    var at = function (n, dx) { var p = POS[Math.max(1, Math.min(16, n)) - 1]; return "left:" + ((p[0] + (dx || 0)) / TW * 100) + "%;top:" + (p[1] / TH * 100) + "%"; };
    var same = g.round === g.rep;
    el.insertAdjacentHTML("beforeend",
      '<span class="tok rep" style="' + at(g.rep, same ? 22 : 0) + '"><img src="' + I + 'mk-reputation.png" alt="Reputation marker"></span>' +
      '<span class="tok" style="' + at(g.round, same ? -22 : 0) + '"><img src="' + I + 'mk-time.png" alt="Time marker"></span>');
  }

  function iconsAt(n) {
    var out = [];
    if (has(D.TRACK.recruit, n)) out.push('<img class="gi round" src="' + I + 'icon-recruit.png" alt=""> Recruit');
    if (has(D.TRACK.build, n)) out.push('<img class="gi round" src="' + I + 'icon-build.png" alt=""> Build');
    return out;
  }

  function assignment(g) {
    return "<p>" + L("Both players secretly commit leaders to missions for this round. Cards stay facedown.", "هر دو بازیکن مخفیانه رهبران را برای این دور به Mission اختصاص می‌دهند. کارت‌ها رو به پایین می‌مانند.") + "</p>" +
      '<figure class="fig"><img src="' + I + 'fig-assign.png" alt="" class="zoomable" style="max-height:300px;width:auto"></figure>' +
      task(g, "a1", "reb", L("<strong>First.</strong> For each mission you want this round: put the mission card facedown near your faction sheet and place <strong>one or two</strong> leaders from your leader pool on it.", "<strong>اول.</strong> برای هر Mission که این دور می‌خواهید: Mission card را رو به پایین کنار Faction sheet بگذارید و <strong>یک یا دو</strong> رهبر از Leader Pool روی آن قرار دهید.")) +
      task(g, "a2", "emp", L("<strong>Second</strong>, after the Rebel player has finished: assign your leaders the same way.", "<strong>دوم</strong>، پس از تمام شدن کار بازیکن شورشی: رهبران خود را به همان شکل اختصاص دهید.")) +
      "<ul><li>" + L("The leaders on a card must together show at least as many matching skill icons as the number in the card's top-left corner, or the card can't be revealed later.", "رهبران روی هر کارت باید روی هم دست‌کم به اندازهٔ عدد گوشهٔ بالا-چپ کارت نماد مهارتِ جور داشته باشند، وگرنه بعداً نمی‌شود کارت را آشکار کرد.") + "</li><li>" +
      L("Leaders you keep in the pool are the ones that can activate systems, oppose enemy missions and join combats in the Command Phase.", "رهبرانی که در Leader Pool نگه می‌دارید همان‌هایی هستند که در Command Phase می‌توانند منظومه فعال کنند، با Mission دشمن مقابله کنند و به نبرد بپیوندند.") + "</li>" +
      (S.profile().mode === "adv" ? "<li>" + L("Advanced rules: instead of assigning a leader, you may flip and use an action card marked <strong>Assignment</strong>.", "قوانین پیشرفته: به‌جای تخصیص یک رهبر، می‌توانید Action cardی با عنوان <strong>Assignment</strong> را رو کنید و استفاده کنید.") + "</li>" : "") + "</ul>" +
      teamNote("Both Rebel players assign before the Imperial team. At most two leaders per mission, whoever owns them. The General holds the mission hand and may refuse the Admiral's assignment.", "هر دو بازیکن شورشی پیش از تیم امپراتوری تخصیص می‌دهند. حداکثر دو رهبر برای هر Mission، صرف‌نظر از مالک. General دست Mission را نگه می‌دارد و می‌تواند تخصیص Admiral را رد کند.");
  }

  function command(g) {
    var sl = slots(), allPassed = sl.every(function (s) { return g.passed[s.id]; });
    var cur = sl[g.turn % sl.length];
    var h = "<p>" + L("Players take turns, Rebels first. On your turn do <strong>one</strong> thing, then end your turn. When everyone has passed, the phase ends.", "بازیکنان به نوبت بازی می‌کنند، اول شورشیان. در نوبت خود <strong>یک</strong> کار انجام دهید و نوبت را تمام کنید. وقتی همه پاس دادند، فاز تمام می‌شود.") + "</p>";
    h += '<div class="turnbox" style="grid-template-columns:repeat(' + (sl.length > 2 ? 2 : 2) + ',minmax(0,1fr))">' + sl.map(function (s, i) {
      var active = !allPassed && i === g.turn % sl.length, passed = !!g.passed[s.id];
      return '<div class="turn' + (active ? " active" : "") + (passed ? " passed" : "") + '"><h4>' + '<span class="who ' + s.side + '">' + pic(s.side) + "</span>" + L(s.t[0], s.t[1]) + "</h4>" +
        (passed ? '<span class="muted">' + L("Passed. Can still oppose missions and add a leader to a combat.", "پاس داده. هنوز می‌تواند با Mission مقابله کند و به نبرد رهبر اضافه کند.") + '</span><div class="row"><button class="button sm ghost" type="button" data-unpass="' + s.id + '">' + L("Undo pass", "لغو پاس") + "</button></div>" :
          active ? '<span class="you">' + L("Your turn", "نوبت شما") + '</span><div class="row"><button class="button sm primary" type="button" data-act="done">' + L("Turn taken, next player", "نوبت انجام شد، نفر بعد") + '</button><button class="button sm" type="button" data-act="pass">' + L("Pass", "پاس") + "</button></div>" :
            '<span class="muted">' + L("Waiting", "در انتظار") + "</span>") + "</div>";
    }).join("") + "</div>";
    if (allPassed) h += '<div class="banner alert"><img class="mk" src="' + I + 'mk-time.png" alt=""><p>' + L("Everyone has passed. Leaders still on mission cards return to the leader pool and those cards return to hand unrevealed. A revealed <strong>Rapid Mobilization</strong> is resolved now.", "همه پاس داده‌اند. رهبرانی که هنوز روی Mission card هستند به Leader Pool برمی‌گردند و آن کارت‌ها آشکارنشده به دست برمی‌گردند. اگر <strong>Rapid Mobilization</strong> آشکار شده، همین حالا اجرا می‌شود.") + '</p><button class="button primary" type="button" data-go="2">' + L("Go to Refresh Phase", "رفتن به Refresh Phase") + "</button></div>";
    h += '<h4 class="sub" style="margin-top:1.2rem">' + L("On your turn, choose one", "در نوبت خود یکی را انتخاب کنید") + '</h4><div class="qa">';
    var det = function (id, title, body) { return '<details data-help="' + id + '"' + (openHelp === id ? " open" : "") + "><summary><span>" + title + '</span></summary><div class="ans">' + body + "</div></details>"; };
    h += det("act", L("Activate a system: move units, start a battle", "فعال‌سازی منظومه: جابه‌جایی یگان‌ها و شروع نبرد"),
      '<figure class="fig"><img src="' + I + 'fig-activate.jpg" alt="" class="zoomable" style="max-height:260px;width:auto"></figure><ol><li>' +
      L("Take a leader <strong>with tactic values</strong> from your leader pool and place it in any system.", "رهبری <strong>دارای Tactic value</strong> را از Leader Pool بردارید و در هر منظومه‌ای بگذارید.") + "</li><li>" +
      L("Move any of your units into it from <strong>adjacent</strong> systems. Ground units and TIE Fighters need a ship with transport capacity leaving the same system. Units can't leave a system that holds one of your leaders.", "یگان‌هایتان را از منظومه‌های <strong>مجاور</strong> به آن بیاورید. یگان‌های زمینی و TIE Fighterها به ناوی با Transport capacity نیاز دارند که از همان منظومه خارج شود. یگان‌ها از منظومه‌ای که یکی از رهبران شما در آن است خارج نمی‌شوند.") + "</li><li>" +
      L("If Imperial <strong>ground units</strong> moved in, the Rebel player must say whether the base is there. If it is, the base is revealed.", "اگر <strong>یگان زمینی</strong> امپراتوری وارد شد، بازیکن شورشی باید بگوید پایگاه آنجاست یا نه. اگر هست، پایگاه آشکار می‌شود.") + "</li><li>" +
      L("If both sides now have units in the same theater there, resolve a combat.", "اگر اکنون هر دو طرف در یک Theater آنجا یگان دارند، نبرد حل می‌شود.") + ' <a href="combat.html">' + L("Open the battle helper", "باز کردن دستیار نبرد") + "</a></li><li>" +
      L("If an Imperial ground unit is there and the system has no Imperial loyalty, place a subjugation marker.", "اگر یگان زمینی امپراتوری آنجاست و منظومه Imperial loyalty ندارد، Subjugation marker بگذارید.") + '</li></ol><p><a href="galaxy.html">' + L("Check borders on the galaxy map", "بررسی مرزها روی نقشهٔ کهکشان") + "</a></p>");
    h += det("mis", L("Reveal a mission", "آشکار کردن یک Mission"),
      "<ol><li>" + L("Flip one of your facedown missions and read it aloud.", "یکی از Missionهای رو به پایین را رو کنید و بلند بخوانید.") + "</li><li>" +
      L("Declare the system and move the card's leaders there.", "منظومه را اعلام کنید و رهبران روی کارت را به آنجا ببرید.") + "</li><li>" +
      L("“Resolve”: it just happens. “Attempt”: the opponent may send one leader to oppose; if any enemy leader is there, both sides roll.", "Resolve: فقط اتفاق می‌افتد. Attempt: حریف می‌تواند یک رهبر برای مقابله بفرستد؛ اگر رهبر دشمن آنجا باشد، هر دو طرف تاس می‌اندازند.") + '</li></ol><div class="row"><a class="button primary" href="mission.html">' + L("Open the mission helper", "باز کردن دستیار Mission") + "</a></div>");
    h += det("pass", L("Pass", "پاس"), "<p>" + L("You take no more turns this phase. You can still send leaders from your pool to oppose missions and to join a combat. Missions you did not reveal go back to your hand at the end of the phase.", "تا آخر این فاز نوبتی ندارید. هنوز می‌توانید رهبران Leader Pool را برای مقابله با Mission و پیوستن به نبرد بفرستید. Missionهایی که آشکار نکرده‌اید در پایان فاز به دستتان برمی‌گردند.") + "</p>");
    h += "</div>" + teamNote("Turns follow the initiative numbers printed beside each role on the faction sheets, 1 to 4. The Imperial sheet shows Admiral 2 and General 3; read the Rebel numbers on the Rebel sheet. With 3 players the Rebel player takes both Rebel turns, using blue and orange leaders separately.", "نوبت‌ها طبق عدد Initiative چاپ‌شده کنار هر نقش روی برگه‌های جناح است، از ۱ تا ۴. برگهٔ امپراتوری Admiral را ۲ و General را ۳ نشان می‌دهد؛ اعداد شورشیان را از روی برگهٔ شورشیان بخوانید. در بازی ۳ نفره بازیکن شورشی هر دو نوبت شورشی را بازی می‌کند و رهبران آبی و نارنجی را جداگانه به کار می‌برد.");
    return h;
  }

  function refresh(g) {
    var h = "<p>" + L("Clean up and prepare the next round. Do the steps in order.", "جمع‌وجور کردن و آماده شدن برای دور بعد. مراحل را به ترتیب انجام دهید.") + "</p>";
    h += task(g, "r0", "reb", L("Before step 1: you may play one objective card marked <strong>Start of Refresh Phase</strong>.", "پیش از مرحلهٔ ۱: می‌توانید یک Objective card با عنوان <strong>Start of Refresh Phase</strong> بازی کنید."), true);
    h += task(g, "r1", "both", L("<strong>1 · Retrieve leaders.</strong> Return all your leaders from the board to your leader pool.", "<strong>۱ · برگرداندن رهبران.</strong> همهٔ رهبران خود را از صفحه به Leader Pool برگردانید."));
    h += task(g, "r2", "both", L("<strong>2 · Draw missions.</strong> Draw 2 mission cards, then discard down to 10. Starting missions can't be discarded; projects count toward the limit.", "<strong>۲ · کشیدن Mission.</strong> دو Mission card بکشید و سپس تا ۱۰ کارت دور بیندازید. Starting missionها دور انداخته نمی‌شوند؛ Projectها جزو این سقف‌اند."));
    h += task(g, "r3", "emp", L("<strong>3 · Launch probe droids.</strong> Draw 2 probe cards and keep them secret: the base is not in those systems.", "<strong>۳ · Launch Probe Droids.</strong> دو Probe card بکشید و مخفی نگه دارید: پایگاه در آن منظومه‌ها نیست.") + ' <a href="galaxy.html#probes">' + L("Mark them on the map", "علامت زدن روی نقشه") + "</a>");
    h += task(g, "r4", "reb", L("<strong>4 · Draw objective.</strong> Draw 1 objective card.", "<strong>۴ · کشیدن Objective.</strong> یک Objective card بکشید."));
    if (!g.adv) {
      var nx = g.round + 1, ic = iconsAt(nx);
      h += '<div class="task"><span class="who both">' + L("Everyone", "همه") + "</span><div><p>" + L("<strong>5 · Advance the time marker</strong> to space ", "<strong>۵ · جلو بردن Time marker</strong> به خانهٔ ") + N(nx) + ".</p>" +
        '<div class="row"><button class="button primary" type="button" id="plAdvance"><img class="mk sm" src="' + I + 'mk-time.png" alt="">' + L("Advance time marker", "جلو بردن Time marker") + '</button><span class="muted">' + (ic.length ? L("That space has: ", "آن خانه دارد: ") + ic.join(" + ") : L("That space has no icons.", "آن خانه نمادی ندارد.")) + "</span></div></div></div>";
    } else {
      var icons = iconsAt(g.round);
      h += '<div class="task"><span class="who both">' + L("Everyone", "همه") + "</span><div><p>" + L("<strong>5 · Time marker advanced</strong> to space ", "<strong>۵ · Time marker جلو رفت</strong> به خانهٔ ") + N(g.round) + ". " + (icons.length ? L("This space shows: ", "این خانه دارد: ") + icons.join(" + ") : L("No icons on this space: nothing to recruit or build.", "این خانه نمادی ندارد: Recruit و Build ندارید.")) + "</p></div></div>";
      if (has(D.TRACK.recruit, g.round)) h += task(g, "r5a", "both", '<img class="gi round" src="' + I + 'icon-recruit.png" alt=""> ' + L("<strong>Recruit.</strong> Draw 2 action cards, keep one and put one leader shown on it into your leader pool. The Rebel player announces the leader first.", "<strong>Recruit.</strong> دو Action card بکشید، یکی را نگه دارید و یکی از رهبرانِ روی آن را به Leader Pool ببرید. بازیکن شورشی رهبرش را اول اعلام می‌کند.") + " " +
        (S.profile().mode === "adv" ? L("Keep the chosen card facedown for its ability; put the other at the bottom of your action deck.", "کارت انتخابی را برای توانایی‌اش رو به پایین نگه دارید و کارت دیگر را زیر Action deck بگذارید.") : L("First game: ignore the card abilities and return both cards to the box.", "بازی اول: توانایی کارت‌ها را نادیده بگیرید و هر دو کارت را به جعبه برگردانید.")));
      if (has(D.TRACK.build, g.round)) h += task(g, "r5b", "both", '<img class="gi round" src="' + I + 'icon-build.png" alt=""> ' + L("<strong>Build.</strong> Place one unit on your build queue for each resource icon in your loyal and subjugated systems (subjugated: left-most icon only).", "<strong>Build.</strong> به ازای هر Resource icon در منظومه‌های وفادار و Subjugated خود یک یگان روی Build queue بگذارید (Subjugated: فقط چپ‌ترین نماد).") + ' <a href="galaxy.html#build">' + L("Get your build list", "گرفتن فهرست ساخت") + "</a>");
      h += task(g, "r6", "both", L("<strong>6 · Deploy units.</strong> Rebels first: slide every unit one space down your build queue. Units that leave space 1 are deployed in your loyal or subjugated systems, at most 2 per system, never where there are enemy units or a sabotage marker.", "<strong>۶ · Deploy.</strong> اول شورشیان: هر یگان را یک خانه در Build queue پایین بلغزانید. یگان‌هایی که از خانهٔ ۱ خارج می‌شوند در منظومه‌های وفادار یا Subjugated شما مستقر می‌شوند؛ حداکثر ۲ در هر منظومه و نه جایی که یگان دشمن یا Sabotage marker هست."));
      h += '<figure class="fig"><img src="' + I + 'fig-build-queue.jpg" alt="" style="max-height:220px;width:auto"></figure>';
      h += '<div class="row end"><button class="button primary" type="button" id="plNextRound">' + L("Start round ", "شروع دور ") + N(g.round) + S.ic("u-next", "flip") + "</button></div>";
    }
    return h + teamNote("The Generals draw mission cards, probe cards and objectives. The Admirals recruit, build and deploy.", "Generalها Mission card، Probe card و Objective می‌کشند. Admiralها Recruit، Build و Deploy را انجام می‌دهند.");
  }

  function render() {
    var g = S.game(), sl = slots();
    if (g.turn >= sl.length || g.turn < 0 || typeof g.turn !== "number") g.turn = 0;
    renderTrack(g);
    $("#plRound").textContent = N(g.round); $("#plRep").textContent = N(g.rep);
    $("#plGap").textContent = N(Math.max(0, g.rep - g.round));
    var names = ["Assignment Phase", "Command Phase", "Refresh Phase"];
    $("#plTitle").textContent = L("Round ", "دور ") + N(roundNo(g)) + " · " + names[g.phase];
    var nx = g.adv ? g.round : g.round + 1, ic = iconsAt(nx);
    $("#plNext").innerHTML = (g.adv ? L("This Refresh Phase: ", "این Refresh Phase: ") : L("At the end of this round the time marker moves to space ", "در پایان این دور Time marker به خانهٔ ") + N(nx) + (S.lang() === "fa" ? " می‌رود: " : ": ")) + (ic.length ? ic.join(" + ") : L("no recruiting and no building.", "بدون Recruit و Build."));
    $$("#plPhases button").forEach(function (b) { var p = +b.getAttribute("data-phase"); b.setAttribute("aria-selected", String(p === g.phase)); b.classList.toggle("done", p < g.phase); });
    var over = $("#plOver");
    if (g.over) {
      var reb = g.over === "reb";
      over.innerHTML = '<div class="banner win"><img class="mk lg" src="' + I + (reb ? "mk-rebel-loyalty.png" : "mk-imperial-loyalty.png") + '" alt=""><p><strong>' + (reb ? L("The Rebel Alliance wins.", "Rebel Alliance برنده شد.") : L("The Galactic Empire wins.", "Galactic Empire برنده شد.")) + "</strong> " +
        (reb ? L("The reputation marker and the time marker are in the same space.", "Reputation marker و Time marker در یک خانه‌اند.") : L("Imperial units hold the Rebel base's system with no Rebel units left there.", "یگان‌های امپراتوری منظومهٔ پایگاه را در اختیار دارند و هیچ یگان شورشی آنجا نمانده است.")) +
        '</p><span class="row"><a class="button primary" href="logbook.html#new">' + L("Record this game", "ثبت این بازی") + '</a><button class="button" type="button" id="plUndoOver">' + L("Undo", "بازگردانی") + "</button></span></div>";
    } else over.innerHTML = "";
    var body = g.phase === 0 ? assignment(g) : g.phase === 1 ? command(g) : refresh(g);
    var foot = "";
    if (g.phase === 0) foot = '<span></span><button class="button primary" type="button" data-go="1">' + L("Both done: go to Command Phase", "هر دو آماده: رفتن به Command Phase") + S.ic("u-next", "flip") + "</button>";
    else if (g.phase === 1) foot = '<button class="button" type="button" data-go="0">' + S.ic("u-prev", "flip") + L("Back to Assignment", "بازگشت به Assignment") + '</button><button class="button" type="button" data-go="2">' + L("Skip to Refresh Phase", "رفتن به Refresh Phase") + "</button>";
    else foot = '<button class="button" type="button" data-go="1"' + (g.adv ? " disabled" : "") + ">" + S.ic("u-prev", "flip") + L("Back to Command", "بازگشت به Command") + "</button><span></span>";
    $("#plStage").innerHTML = '<div class="stage-head"><span class="num">' + L("ROUND ", "دور ") + N(roundNo(g)) + "</span><h2>" + names[g.phase] + '</h2></div><div class="stage-body">' + body + '</div><div class="stage-foot">' + foot + "</div>";
  }

  function checkWin(g) { if (!g.over && g.rep <= g.round) g.over = "reb"; return g; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  document.addEventListener("click", function (e) {
    var b = e.target.closest ? e.target.closest("button") : null;
    if (!b) return;
    var g = S.game(), sl = slots();
    if (typeof g.turn !== "number") g.turn = 0;
    if (b.hasAttribute("data-phase")) S.setGame({ phase: +b.getAttribute("data-phase") });
    else if (b.hasAttribute("data-go")) { var p = +b.getAttribute("data-go"); S.setGame({ phase: p, turn: p === 1 && g.phase !== 1 ? 0 : g.turn }); window.scrollTo(0, $("#plPhases").getBoundingClientRect().top + window.scrollY - 70); }
    else if (b.hasAttribute("data-adj")) {
      var k = b.getAttribute("data-adj"), d = +b.getAttribute("data-d");
      if (k === "round") g.round = clamp(g.round + d, 1, 16); else g.rep = clamp(g.rep + d, 1, 16);
      S.setGame({ round: g.round, rep: g.rep });
    }
    else if (b.id === "plGain") { g.rep = clamp(g.rep - 1, 1, 16); checkWin(g); S.setGame({ rep: g.rep, over: g.over }); if (g.over) S.toast(L("Rebels win!", "شورشیان برنده شدند!")); }
    else if (b.id === "plLose") S.setGame({ rep: clamp(g.rep + 1, 1, 16) });
    else if (b.id === "plEmpWin") S.setGame({ over: "emp" });
    else if (b.id === "plUndoOver") S.setGame({ over: "" });
    else if (b.id === "plAdvance") { g.round = clamp(g.round + 1, 1, 16); g.adv = true; checkWin(g); S.setGame({ round: g.round, adv: true, over: g.over }); }
    else if (b.id === "plNextRound") { S.setGame({ phase: 0, turn: 0, passed: {}, checks: {}, adv: false }); window.scrollTo(0, 0); S.toast(L("Round ", "دور ") + N(g.round) + L(" begins.", " شروع شد.")); }
    else if (b.hasAttribute("data-act")) {
      var cur = sl[g.turn % sl.length];
      if (b.getAttribute("data-act") === "pass") g.passed[cur.id] = true;
      var n = g.turn;
      for (var i = 1; i <= sl.length; i++) { var j = (g.turn + i) % sl.length; if (!g.passed[sl[j].id]) { n = j; break; } }
      S.setGame({ turn: n, passed: g.passed });
    }
    else if (b.hasAttribute("data-unpass")) { g.passed[b.getAttribute("data-unpass")] = false; S.setGame({ passed: g.passed }); }
  });
  document.addEventListener("change", function (e) {
    var t = e.target;
    if (t.hasAttribute && t.hasAttribute("data-check")) { var g = S.game(); g.checks[t.getAttribute("data-check")] = t.checked; S.store.setJson("swr.game", g); }
  });
  document.addEventListener("toggle", function (e) { var d = e.target; if (d.hasAttribute && d.hasAttribute("data-help")) { if (d.open) openHelp = d.getAttribute("data-help"); else if (openHelp === d.getAttribute("data-help")) openHelp = ""; } }, true);
  S.on("game", render); S.on("lang", render); S.on("profile", render);
  render();
})();
