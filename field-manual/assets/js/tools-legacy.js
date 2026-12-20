/* Learning tools carried over from the first guide. Each block only runs if its panel is on the page. */
(function () {
  "use strict";
  var S0 = window.SWR, $ = S0.$, $$ = S0.$$, store = S0.store, lang = S0.lang, L = S0.L, N = S0.N, esc = S0.esc, renderers = S0.renderers, G = S0.G, U = S0.D.UNITS;
  function resIcon(u) { return S0.res(u.rc); }
  (function () {
    var box = $("#transportTool"); if (!box) return;
    var fac = "emp", need = 0, ships = {};
    function carriers() { return U.filter(function (u) { return u.f === fac && u.th === "space" && u.cap > 0 && !u.im; }); }
    function render() {
      $("#tShips").innerHTML = carriers().map(function (u) {
        var v = ships[u.n] || 0;
        return '<div class="face-row"><span class="fl">' + esc(u.n) + ' <span class="cap">' + u.cap + '</span></span><span class="counter"><button type="button" data-ts="' + esc(u.n) + '" data-d="-1" aria-label="minus">−</button><output>' + N(v) + '</output><button type="button" data-ts="' + esc(u.n) + '" data-d="1" aria-label="plus">+</button></span></div>';
      }).join("");
      $("#tNeed").textContent = N(need);
      var cap = carriers().reduce(function (s, u) { return s + (ships[u.n] || 0) * u.cap; }, 0);
      var ok = need <= cap;
      $("#tOut").innerHTML = '<div class="verdict ' + (ok ? "ok" : "bad") + '">' + (ok ? L("Fits", "جا می‌شود") : L("Too many", "ظرفیت کافی نیست")) + "</div>" +
        "<p>" + L("Capacity " + cap + ", needed " + need + ".", "ظرفیت " + N(cap) + "، نیاز " + N(need) + ".") + " " +
        (ok ? L("All of them can move with these ships.", "همه می‌توانند با این ناوها حرکت کنند.") : L("Leave " + (need - cap) + " behind, or bring more carriers from the same system.", N(need - cap) + " یگان را جا بگذارید یا ناو حامل بیشتری از همان منظومه بیاورید.")) +
        (fac === "emp" ? " " + L("TIE Fighters count as needing transport.", "TIE Fighterها هم به حمل نیاز دارند.") : "") + "</p>";
    }
    box.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      if (b.hasAttribute("data-tf")) { fac = b.getAttribute("data-tf"); ships = {}; $$("[data-tf]", box).forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); }); }
      else if (b.hasAttribute("data-ts")) { var k = b.getAttribute("data-ts"); ships[k] = Math.max(0, Math.min(9, (ships[k] || 0) + +b.getAttribute("data-d"))); }
      else if (b.getAttribute("data-tc") === "need") { need = Math.max(0, Math.min(40, need + +b.getAttribute("data-d"))); }
      else return;
      render();
    });
    ships = { "Star Destroyer": 1 }; need = 1;
    renderers.push(render); render();
  })();


  (function () {
    var box = $("#missionTool"); if (!box) return;
    var init = function () { return { type: "attempt", opp: "yes", a: { icons: 2, hit: 0, dir: 0, spe: 1 }, d: { icons: 2, hit: 1, dir: 0, spe: 0 } }; };
    var S = init();
    function render() {
      $$("[data-mv]", box).forEach(function (o) { var p = o.getAttribute("data-mv").split("."); o.textContent = N(S[p[0]][p[1]]); });
      $$("[data-mt]", box).forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-mt") === S.type)); });
      $$("[data-mo]", box).forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-mo") === S.opp)); });
      $("#mSides").style.opacity = (S.type === "resolve" || S.opp === "no") ? ".45" : "1";
      var out = $("#mOut"), por = $("#mPortrait").checked ? 2 : 0;
      if (S.type === "resolve") { out.innerHTML = '<div class="verdict ok">' + L("Resolves", "Resolve: اجرا می‌شود") + "</div>" + "<p>" + L("“Resolve” missions can't be opposed. The ability simply happens; no dice.", "مأموریت‌های Resolve قابل مقابله نیستند. توانایی بدون تاس اجرا می‌شود.") + (por ? " " + L("If the portrait leader resolves it, apply the card's extra effect.", "اگر رهبرِ تصویر آن را اجرا کند، اثر اضافهٔ کارت را اعمال کنید.") : "") + "</p>"; return; }
      if (S.opp === "no") { out.innerHTML = '<div class="verdict ok">' + L("Success", "موفق") + "</div><p>" + L("No opposing leader in the system, so the mission succeeds automatically. No dice are rolled.", "هیچ رهبر مقابلی در منظومه نیست؛ مأموریت خودبه‌خود موفق است و تاسی انداخته نمی‌شود.") + "</p>"; return; }
      var ad = Math.min(10, S.a.icons), dd = Math.min(10, S.d.icons);
      var as = S.a.hit + S.a.dir + 2 * S.a.spe + por, ds = S.d.hit + S.d.dir + 2 * S.d.spe;
      var warn = [];
      if (S.a.hit + S.a.dir + S.a.spe > ad) warn.push(L("The attempting player entered more results than dice (" + ad + ").", "تعداد نتایج تلاش‌کننده از تاس‌هایش (" + N(ad) + ") بیشتر است."));
      if (S.d.hit + S.d.dir + S.d.spe > dd) warn.push(L("The opposing player entered more results than dice (" + dd + ").", "تعداد نتایج مقابل از تاس‌هایش (" + N(dd) + ") بیشتر است."));
      var ok = as > ds;
      out.innerHTML = '<div class="verdict ' + (ok ? "ok" : "bad") + '">' + (ok ? L("Success", "موفق") : L("Failed", "ناموفق")) + "</div>" +
        "<p>" + L("Attempting: " + ad + " dice → " + as + " successes" + (por ? " (incl. +2 portrait)" : "") + ". Opposing: " + dd + " dice → " + ds + " successes.",
          "تلاش‌کننده: " + N(ad) + " تاس ← " + N(as) + " موفقیت" + (por ? " (با ۲+ تصویر)" : "") + ". مقابل: " + N(dd) + " تاس ← " + N(ds) + " موفقیت.") + " " +
        (ok ? L("More successes than the opponent: carry out “If successful”.", "موفقیت بیشتر از حریف: بخش «If successful» را اجرا کنید.") :
          (as === ds ? L("A tie fails: you need more successes than the opponent.", "تساوی یعنی شکست: باید از حریف بیشتر باشد.") : L("Fewer successes: the ability is not performed.", "موفقیت کمتر: توانایی اجرا نمی‌شود."))) +
        (dd === 0 ? " " + L("The opposing leader has no matching icons, so you need at least 1 success.", "رهبر مقابل نماد جور ندارد، پس دست‌کم ۱ موفقیت لازم دارید.") : "") + "</p>" +
        (warn.length ? '<p class="muted">' + warn.join(" ") + "</p>" : "");
    }
    box.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      if (b.hasAttribute("data-mt")) S.type = b.getAttribute("data-mt");
      else if (b.hasAttribute("data-mo")) S.opp = b.getAttribute("data-mo");
      else if (b.hasAttribute("data-mc")) { var p = b.getAttribute("data-mc").split("."); S[p[0]][p[1]] = Math.max(0, Math.min(10, S[p[0]][p[1]] + +b.getAttribute("data-d"))); }
      else if (b.id === "mReset") { S = init(); $("#mPortrait").checked = false; }
      else return;
      render();
    });
    $("#mPortrait").addEventListener("change", render);
    renderers.push(render); render();
  })();


  (function () {
    var box = $("#dmgTool"); if (!box) return;
    var S = { att: "emp", th: "space", col: "b", face: "hit" };
    var faceName = { hit: ["Hit", "Hit (اصابت)"], dir: ["Direct Hit", "Direct Hit (اصابت مستقیم)"], spe: ["Special", "Special (ویژه)"] };
    function render() {
      $$("[data-dx]", box).forEach(function (b) { b.setAttribute("aria-pressed", String(S[b.getAttribute("data-dx")] === b.getAttribute("data-v"))); });
      var icon = S.face === "hit" ? "i-hit" : S.face === "dir" ? "i-direct" : "i-special";
      var colName = S.col === "b" ? L("black", "مشکی") : L("red", "قرمز");
      var head = '<span class="die ' + S.col + '"><svg aria-hidden="true"><use href="#' + icon + '"/></svg></span><span>';
      if (S.face === "spe") head += L("A special result deals no damage. Spend it to draw a tactic card of this theater, or to pay for a tactic card that shows the special icon.", "نتیجهٔ Special آسیب نمی‌زند. آن را خرج کنید تا یک کارت تاکتیک همین جبهه بکشید، یا هزینهٔ کارتی را بدهید که نماد Special دارد.");
      else if (S.face === "hit") head += L("A " + colName + " Hit can only damage units whose health circle is " + colName + ".", "یک " + faceName.hit[1] + " " + colName + " فقط به یگان‌هایی آسیب می‌زند که دایرهٔ Health آن‌ها " + colName + " است.");
      else head += L("A Direct Hit of either colour can damage any unit that has a health value.", "Direct Hit با هر رنگی به هر یگانی که Health دارد آسیب می‌زند.");
      $("#dHead").innerHTML = head + "</span>";
      var def = S.att === "emp" ? "reb" : "emp";
      $("#dTargets").innerHTML = U.filter(function (u) { return u.f === def && u.th === S.th; }).map(function (u) {
        var yes = S.face !== "spe" && u.hp > 0 && (S.face === "dir" || u.hc === S.col);
        var why = !u.hp ? L("no health", "بدون Health") : "";
        return '<div class="target ' + (yes ? "yes" : "no") + '">' + S0.ustat(u) + "<span>" + esc(u.n) + (why ? ' <span class="muted">(' + why + ")</span>" : "") + '</span><span class="mk">' + (yes ? "✓" : "✗") + "</span></div>";
      }).join("");
    }
    box.addEventListener("click", function (e) {
      var b = e.target.closest("[data-dx]"); if (!b) return;
      S[b.getAttribute("data-dx")] = b.getAttribute("data-v"); render();
    });
    renderers.push(render); render();
  })();


  (function () {
    var box = $("#walk"); if (!box) return;
    var D = function (c, f, used) { return { c: c, f: f, u: !!used }; };
    var steps = [
      { e: [[0, ""], [0, ""]], r: [[0, ""], [0, ""]], dice: [],
        t: ["The Empire activates Yavin with Darth Vader and moves in 1 TIE Fighter and 1 Star Destroyer. The Rebels have an X-wing and a Y-wing there, so a combat starts.", "امپراتوری Yavin را با Darth Vader فعال می‌کند و ۱ TIE Fighter و ۱ Star Destroyer وارد می‌کند. شورشیان آنجا یک X-wing و یک Y-wing دارند، پس نبرد شروع می‌شود."] },
      { e: [[0, ""], [0, ""]], r: [[0, ""], [0, ""]], dice: [],
        t: ["Step 1, Add leader: the Rebels add Jan Dodonna from their pool. Step 2: both leaders have space tactic value 2, so each side draws 2 space tactic cards. Nobody has ground units, so no ground cards.", "مرحلهٔ ۱، افزودن رهبر: شورشیان Jan Dodonna را از Leader Pool اضافه می‌کنند. مرحلهٔ ۲: ارزش تاکتیکی فضایی هر دو رهبر ۲ است، پس هر طرف ۲ کارت تاکتیک فضایی می‌کشد. هیچ‌کس یگان زمینی ندارد، پس کارت زمینی نه."] },
      { e: [[0, ""], [0, ""]], r: [[0, ""], [0, ""]], dice: [D("b", "hit"), D("b", "blank"), D("r", "spe"), D("r", "hit")],
        t: ["Space battle, the Empire attacks first (current player). TIE (1 black) + Star Destroyer (1 black, 2 red) = 2 black and 2 red dice.", "Space battle؛ اول امپراتوری (Current player) حمله می‌کند. TIE (۱ مشکی) + Star Destroyer (۱ مشکی، ۲ قرمز) = ۲ تاس مشکی و ۲ تاس قرمز."] },
      { e: [[0, ""], [0, ""]], r: [[1, ""], [1, ""]], dice: [D("b", "hit"), D("b", "blank"), D("r", "spe", 1), D("r", "hit"), { card: "Onslaught" }],
        t: ["Combat action: the Empire spends the red Special to play the tactic card “Onslaught” (it has the special icon): deal 1 damage to up to 2 different ships. One damage goes on the X-wing and one on the Y-wing.", "Combat action: امپراتوری Special قرمز را خرج می‌کند تا کارت تاکتیک «Onslaught» را بازی کند (نماد Special دارد): ۱ آسیب به حداکثر ۲ ناو متفاوت. یک آسیب به X-wing و یکی به Y-wing."] },
      { e: [[0, ""], [0, ""]], r: [[1, ""], [2, ""]], dice: [D("b", "hit", 1), D("b", "blank"), D("r", "spe", 1), D("r", "hit"), { card: "Onslaught" }],
        t: ["Assign damage: the black Hit goes on the Y-wing (black health). The red Hit can't be assigned: both Rebel ships are fighters with black health.", "تخصیص آسیب: Hit مشکی به Y-wing (Health مشکی) می‌رسد. Hit قرمز قابل تخصیص نیست: هر دو ناو شورشی Fighter با Health مشکی‌اند."] },
      { e: [[0, ""], [0, ""]], r: [[1, "blk"], [2, "doom"]], dice: [D("b", "hit", 1), D("b", "blank"), D("r", "spe", 1), D("r", "hit"), { card: "Defensive Formation" }],
        t: ["Block: the Rebels play “Defensive Formation” and block the 1 damage on the X-wing. The Y-wing has lethal damage: it goes on the faction sheet and will be destroyed at the end of this step, but it still attacks this round.", "Block: شورشیان «Defensive Formation» را بازی می‌کنند و ۱ آسیبِ X-wing را دفع می‌کنند. آسیب Y-wing کشنده است: روی Faction sheet می‌رود و در پایان همین مرحله نابود می‌شود، اما در این دور هنوز حمله می‌کند."] },
      { e: [[0, ""], [0, ""]], r: [[0, ""], [2, "doom"]], dice: [D("b", "dir"), D("r", "blank")],
        t: ["Now the Rebels attack with their ships: X-wing (1 black) + Y-wing (1 red). They roll a black Direct Hit and a red blank and take no combat actions.", "حالا شورشیان با ناوهایشان حمله می‌کنند: X-wing (۱ مشکی) + Y-wing (۱ قرمز). یک Direct Hit مشکی و یک خالی قرمز می‌آورند و Combat action انجام نمی‌دهند."] },
      { e: [[1, "doom"], [0, ""]], r: [[0, ""], [2, "doom"]], dice: [D("b", "dir", 1), D("r", "blank")],
        t: ["The black Direct Hit goes on the TIE Fighter. The Empire doesn't block, so the TIE has lethal damage.", "Direct Hit مشکی به TIE Fighter می‌رسد. امپراتوری دفع نمی‌کند، پس آسیب TIE کشنده است."] },
      { e: [[1, "dead"], [0, ""]], r: [[0, ""], [2, "dead"]], dice: [],
        t: ["End of the space battle step: the Y-wing and the TIE Fighter are destroyed and go back to the supply. There are no ground units, so on to the retreat step. If nobody retreats, the Star Destroyer and the X-wing fight another round.", "پایان مرحلهٔ Space battle: Y-wing و TIE Fighter نابود می‌شوند و به Supply برمی‌گردند. یگان زمینی نیست، پس سراغ مرحلهٔ Retreat. اگر کسی عقب ننشیند، Star Destroyer و X-wing یک دور دیگر می‌جنگند."] }
    ];
    var EMP = [{ n: "TIE Fighter", hp: 1, hc: "b" }, { n: "Star Destroyer", hp: 4, hc: "r" }];
    var REB = [{ n: "X-wing", hp: 1, hc: "b" }, { n: "Y-wing", hp: 1, hc: "b" }];
    var i = 0;
    function fleet(list, st) {
      return list.map(function (u, k) {
        var d = st[k][0], s = st[k][1];
        var cls = s === "dead" ? "dead" : s === "doom" ? "doomed" : "";
        var marks = ""; for (var j = 0; j < d; j++) marks += "<i></i>";
        if (s === "blk") marks = '<i class="blk" title="blocked"></i>';
        return '<div class="ship ' + cls + '"><span class="hp ' + u.hc + '">' + u.hp + '</span><span class="nm">' + u.n + '</span><span class="dmg">' + marks + "</span></div>";
      }).join("");
    }
    function render() {
      var s = steps[i];
      $("#wtEmp").innerHTML = fleet(EMP, s.e);
      $("#wtReb").innerHTML = fleet(REB, s.r);
      $("#wtDice").innerHTML = s.dice.length ? s.dice.map(function (d) {
        if (d.card) return '<span class="tag both" style="font-size:.72rem">' + esc(d.card) + "</span>";
        var ic = { hit: "i-hit", dir: "i-direct", spe: "i-special", blank: "i-blank" }[d.f];
        return '<span class="die sm ' + d.c + (d.u ? " used" : "") + '"><svg aria-hidden="true"><use href="#' + ic + '"/></svg></span>';
      }).join("") : '<span class="muted small">—</span>';
      $("#wtNum").textContent = L("STEP " + (i + 1) + " / " + steps.length, "مرحلهٔ " + N(i + 1) + " از " + N(steps.length));
      $("#wtTxt").textContent = L(s.t[0], s.t[1]);
      $("#wtPrev").disabled = i === 0; $("#wtNext").disabled = i === steps.length - 1;
      $("#wtPips").innerHTML = steps.map(function (_, k) { return "<i" + (k <= i ? ' class="on"' : "") + "></i>"; }).join("");
    }
    $("#wtPrev").addEventListener("click", function () { if (i > 0) { i--; render(); } });
    $("#wtNext").addEventListener("click", function () { if (i < steps.length - 1) { i++; render(); } });
    renderers.push(render); render();
  })();


  (function () {
    var box = $("#loyTool"); if (!box) return;
    var S, msg = "";
    function reset() { S = { type: "pop", loy: "none", subj: false }; $("#lyImpG").checked = false; $("#lyImpS").checked = false; $("#lyReb").checked = false; $("#lySab").checked = false; msg = ""; }
    function flags() { return { g: $("#lyImpG").checked, s: $("#lyImpS").checked, r: $("#lyReb").checked, sab: $("#lySab").checked }; }
    function auto(notes) {
      var f = flags();
      if (S.type === "cor") { S.loy = "imp"; S.subj = false; return; }
      if (S.type !== "pop") { S.loy = "none"; S.subj = false; return; }
      if (f.g && S.loy !== "imp" && !S.subj) { S.subj = true; notes.push(L("An Imperial ground unit is here without Imperial loyalty: the system is subjugated.", "یک یگان زمینی امپراتوری بدون وفاداری امپراتوری اینجاست: منظومه Subjugated می‌شود.")); }
      if (!f.g && S.subj) { S.subj = false; notes.push(L("No Imperial ground units remain: the subjugation marker is removed.", "هیچ یگان زمینی امپراتوری نمانده: Subjugation marker برداشته می‌شود.")); }
      if (S.loy === "imp" && S.subj) S.subj = false;
    }
    function ev(code) {
      var notes = [];
      if (code === "reset") { reset(); render(); return; }
      if (S.type === "cor") { msg = L("Coruscant is always loyal to the Empire and can never gain or lose loyalty.", "Coruscant همیشه وفادار به امپراتوری است و هرگز Loyalty کسب یا از دست نمی‌دهد."); render(); return; }
      if (S.type === "remote") { msg = L("A remote system has no loyalty space: it is always neutral.", "Remote system خانهٔ وفاداری ندارد و همیشه بی‌طرف است."); render(); return; }
      if (S.type === "dest") { msg = L("Destroyed systems have no loyalty and can't be subjugated.", "Destroyed system وفاداری ندارد و Subjugated نمی‌شود."); render(); return; }
      var reb = code[0] === "r", amt = code === "rg2" || code === "ig2" ? 2 : 1, lose = code === "rl" || code === "il";
      var me = reb ? "reb" : "imp", them = reb ? "imp" : "reb";
      if (lose) {
        if (S.loy === me) { S.loy = "none"; notes.push(L("Loyalty marker removed: the system is now neutral.", "Loyalty marker برداشته شد: منظومه اکنون بی‌طرف است.")); }
        else notes.push(L("Nothing happens: you can only lose loyalty where you have it.", "اتفاقی نمی‌افتد: فقط جایی که وفاداری دارید می‌توانید آن را از دست بدهید."));
      } else if (S.loy === me) {
        notes.push(L("Already loyal to this side: nothing changes.", "از قبل وفادار به همین طرف است: تغییری نمی‌کند."));
      } else if (S.loy === them) {
        S.loy = amt === 2 ? me : "none";
        notes.push(amt === 2 ? L("Gain 2: the opponent's marker is removed and yours is placed.", "کسب ۲: نشانگر حریف برداشته و نشانگر شما گذاشته می‌شود.") : L("Gain 1: the opponent's marker is removed. The system is neutral.", "کسب ۱: نشانگر حریف برداشته می‌شود. منظومه بی‌طرف است."));
      } else {
        S.loy = me;
        if (me === "imp" && S.subj) { S.subj = false; notes.push(L("The subjugation marker is flipped to its Imperial loyalty side.", "Subjugation marker به روی Imperial loyalty برگردانده می‌شود.")); }
        else if (me === "reb" && S.subj) notes.push(L("The Rebel marker is placed beneath the subjugation marker. The Rebels still can't build or deploy here.", "Rebel loyalty marker زیر Subjugation marker گذاشته می‌شود. شورشیان همچنان اینجا نمی‌سازند و مستقر نمی‌کنند."));
        else notes.push(L("A loyalty marker is placed.", "Loyalty marker گذاشته می‌شود."));
      }
      auto(notes); msg = notes.join(" "); render();
    }
    function render() {
      $$("[data-ly]", box).forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-v") === S.type)); });
      var f = flags(), planet = $("#lyPlanet"), m1 = $("#lyMk1"), m2 = $("#lyMk2");
      planet.className = "planet" + (S.type === "dest" ? " destroyed" : S.type === "cor" ? " coruscant" : "");
      m1.hidden = S.loy === "none"; m2.hidden = !S.subj;
      m1.className = "mk1 real"; m1.innerHTML = '<img src="assets/img/' + (S.loy === "reb" ? "mk-rebel-loyalty" : "mk-imperial-loyalty") + '.png" alt="">';
      m2.className = "mk2 real"; m2.innerHTML = '<img src="assets/img/mk-subjugation.png" alt="">';
      var impSys = S.loy === "imp" || S.subj, rebSys = S.loy === "reb" && !S.subj;
      var pill = impSys ? ['st-imp', L("Imperial system", "Imperial system (منظومهٔ امپراتوری)")] : rebSys ? ['st-reb', L("Rebel system", "Rebel system (منظومهٔ شورشی)")] : ['st-neu', L("Neutral", "Neutral (بی‌طرف)")];
      var sub = S.subj ? (S.loy === "reb" ? L("Subjugated · Rebel loyalty underneath", "Subjugated · Rebel loyalty زیر آن") : L("Subjugated · neutral underneath", "Subjugated · زیرش بی‌طرف")) : "";
      if (S.type === "remote") sub = L("Remote: always neutral", "Remote: همیشه بی‌طرف");
      if (S.type === "dest") sub = L("Destroyed: no loyalty, no ground battles", "Destroyed: بدون وفاداری و نبرد زمینی");
      if (S.type === "cor") sub = L("Always Imperial", "همیشه امپراتوری");
      $("#lyStatus").innerHTML = '<span class="status-pill ' + pill[0] + '">' + pill[1] + "</span> " + (sub ? '<span class="muted small">' + sub + "</span>" : "");
      var placeable = S.type === "pop" || S.type === "cor";
      var eB = placeable && impSys && !f.r && !f.sab, eD = eB;
      var rB = placeable && rebSys && !f.g && !f.s && !f.sab, rD = rB;
      var why = function (side) {
        if (!placeable) return S.type === "remote" ? L("remote system", "Remote system") : L("destroyed system", "Destroyed system");
        if (f.sab) return L("sabotage marker", "Sabotage marker");
        if (side === "imp") { if (!impSys) return L("no Imperial loyalty or subjugation", "بدون Imperial loyalty یا Subjugation"); if (f.r) return L("Rebel units here", "یگان شورشی اینجاست"); }
        else { if (!rebSys) return S.subj ? L("system is subjugated", "منظومه Subjugated است") : L("no Rebel loyalty", "بدون Rebel loyalty"); if (f.g || f.s) return L("Imperial units here", "یگان امپراتوری اینجاست"); }
        return "";
      };
      var line = function (ok, en, fa, side, extra) { return '<div class="capline ' + (ok ? "y" : "n") + '"><b>' + (ok ? "✓" : "✗") + "</b><span>" + L(en, fa) + (ok ? (extra ? ' <span class="muted">' + extra + "</span>" : "") : ' <span class="muted">(' + why(side) + ")</span>") + "</span></div>"; };
      var icons = S.loy === "imp" ? L("all resource icons", "همهٔ Resource iconها") : L("left-most icon only", "فقط چپ‌ترین نماد");
      $("#lyCaps").innerHTML = line(eB, "Empire can build", "امپراتوری می‌سازد", "imp", icons) + line(eD, "Empire can deploy", "امپراتوری مستقر می‌کند", "imp") + line(rB, "Rebels can build", "شورشیان می‌سازند", "reb") + line(rD, "Rebels can deploy", "شورشیان مستقر می‌کنند", "reb");
      $("#lyLog").textContent = msg;
    }
    box.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      if (b.hasAttribute("data-ly")) { S.type = b.getAttribute("data-v"); var n = []; auto(n); msg = n.join(" "); render(); }
      else if (b.hasAttribute("data-lev")) ev(b.getAttribute("data-lev"));
    });
    ["#lyImpG", "#lyImpS", "#lyReb", "#lySab"].forEach(function (id) { $(id).addEventListener("change", function () { var n = []; auto(n); msg = n.join(" "); render(); }); });
    reset(); $("#lyImpG").checked = true; S.loy = "reb"; var n0 = []; auto(n0); msg = L("Example: a Rebel-loyal system that Stormtroopers just landed on. Try “Empire gains 1”, or untick the ground units.", "مثال: منظومه‌ای وفادار به شورشیان که Stormtrooperها تازه در آن پیاده شده‌اند. «امپراتوری ۱+» را امتحان کنید یا تیک یگان زمینی را بردارید.");
    renderers.push(render); render();
  })();


  (function () {
    var box = $("#queueTool"); if (!box) return;
    var sel = $("#qUnit"), space = 1, Q, ready, msg;
    function reset() { Q = { 1: ["X-wing", "Rebel Trooper"], 2: [], 3: [] }; ready = []; msg = L("Ryloth built a Rebel Trooper on space 1. Press “slide queue” to run Refresh step 6.", "Ryloth یک Rebel Trooper روی خانهٔ ۱ ساخت. «لغزاندن صف» را بزنید تا مرحلهٔ ۶ Refresh اجرا شود."); }
    function fillSel() {
      var cur = sel.value;
      sel.innerHTML = ["reb", "emp"].map(function (f) {
        return '<optgroup label="' + (f === "reb" ? L("Rebels", "شورشیان") : L("Empire", "امپراتوری")) + '">' + U.filter(function (u) { return u.f === f && !u.nb; }).map(function (u) { return "<option>" + u.n + "</option>"; }).join("") + "</optgroup>";
      }).join("");
      if (cur) sel.value = cur;
    }
    function chip(n) { var u = U.filter(function (x) { return x.n === n; })[0]; return '<span class="qunit">' + (u ? resIcon(u) : "") + esc(n) + "</span>"; }
    function render() {
      fillSel();
      $$("[data-qs]", box).forEach(function (b) { b.setAttribute("aria-pressed", String(+b.getAttribute("data-qs") === space)); });
      var col = function (title, list, cls) { return '<div class="qslot ' + (cls || "") + '"><div class="qh"><span>' + title + "</span><span>" + N(list.length) + "</span></div>" + list.map(chip).join("") + "</div>"; };
      $("#qView").innerHTML = col(L("Space 3", "خانهٔ ۳"), Q[3]) + col(L("Space 2", "خانهٔ ۲"), Q[2]) + col(L("Space 1", "خانهٔ ۱"), Q[1]) + col(L("Ready to deploy →", "آمادهٔ استقرار ←"), ready, "ready");
      $("#qLog").textContent = msg;
    }
    box.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      if (b.hasAttribute("data-qs")) { space = +b.getAttribute("data-qs"); }
      else if (b.id === "qAdd") { Q[space].push(sel.value); msg = L(sel.value + " placed on space " + space + " (from the supply).", sel.value + " روی خانهٔ " + N(space) + " گذاشته شد (از Supply)."); }
      else if (b.id === "qSlide") {
        var off = Q[1].slice(); ready = ready.concat(off); Q[1] = Q[2]; Q[2] = Q[3]; Q[3] = [];
        msg = off.length ? L(off.join(" and ") + " slid off space 1 and are ready to deploy. Everything else moved one space closer.", off.join(" و ") + " از خانهٔ ۱ بیرون لغزیدند و آمادهٔ استقرارند. بقیه یک خانه نزدیک‌تر شدند.") : L("Everything moved one space closer; nothing left the queue this time.", "همه یک خانه نزدیک‌تر شدند؛ این بار چیزی از صف خارج نشد.");
      }
      else if (b.id === "qDeploy") {
        if (!ready.length) msg = L("Nothing is ready to deploy.", "چیزی آمادهٔ استقرار نیست.");
        else { var sys = Math.ceil(ready.length / 2); msg = L("Deployed " + ready.length + " unit(s): you need at least " + sys + " loyal or subjugated system(s) (or the Rebel Base space), max 2 per system, none with enemy units or sabotage.", N(ready.length) + " یگان مستقر شد: دست‌کم " + N(sys) + " منظومهٔ وفادار یا Subjugated (یا Rebel Base space) لازم است؛ حداکثر ۲ در هر منظومه و بدون یگان دشمن یا Sabotage."); ready = []; }
      }
      else if (b.id === "qBack") {
        if (!ready.length) msg = L("Nothing is waiting.", "چیزی منتظر نیست.");
        else { Q[1] = Q[1].concat(ready); msg = L("Units you couldn't or didn't deploy go back on space 1.", "یگان‌هایی که مستقر نشدند به خانهٔ ۱ برمی‌گردند."); ready = []; }
      }
      else if (b.id === "qReset") reset();
      else return;
      render();
    });
    reset(); renderers.push(render); render();
  })();


  (function () {
    var list = $("#qaList"); if (!list) return;
    var items = $$("details", list), cat = "all", input = $("#qaSearch");
    var norm = function (s) { return s.toLowerCase().replace(/[ً-ٰٟ]/g, "").replace(/‌/g, " "); };
    items.forEach(function (d) { d._t = norm(d.textContent); });
    function run() {
      var q = norm(input.value.trim()), n = 0;
      items.forEach(function (d) {
        var show = (cat === "all" || d.getAttribute("data-cat") === cat) && (!q || q.split(/\s+/).every(function (w) { return d._t.indexOf(w) >= 0; }));
        d.hidden = !show; if (show) n++;
        if (q && show) d.open = true;
      });
      $("#qaEmpty").hidden = n > 0;
      $("#qaCount").textContent = L(n + " of " + items.length, N(n) + " از " + N(items.length));
    }
    input.addEventListener("input", run);
    $$("#qaCats button").forEach(function (b) { b.addEventListener("click", function () { cat = b.getAttribute("data-cat"); $$("#qaCats button").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); }); run(); }); });
    renderers.push(run); run();
  })();


  (function () {
    var body = $("#glBody"); if (!body) return;
    var input = $("#glSearch");
    var keys = Object.keys(G).sort(function (a, b) { return a.toLowerCase() < b.toLowerCase() ? -1 : 1; });
    function render() {
      var q = (input.value || "").trim().toLowerCase();
      body.innerHTML = keys.filter(function (k) { var g = G[k]; return !q || (k + " " + g.join(" ")).toLowerCase().indexOf(q) >= 0; }).map(function (k) {
        var g = G[k];
        return '<tr><td dir="ltr" style="white-space:nowrap"><strong>' + esc(k) + "</strong></td><td>" + esc(g[0]) + "</td><td>" + esc(L(g[2], g[1])) + "</td></tr>";
      }).join("");
    }
    input.addEventListener("input", render);
    renderers.push(render); render();
  })();


})();
