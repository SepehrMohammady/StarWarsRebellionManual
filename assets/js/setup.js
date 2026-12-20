/* Setup wizard: the ten setup steps, one screen each, adapted to the side and the game type. */
(function () {
  "use strict";
  var S = window.SWR, $ = S.$, $$ = S.$$, L = S.L, N = S.N, esc = S.esc, D = S.D, I = S.IMG;
  var st = S.store.json("swr.setup", { step: 0, done: {}, placed: {} });
  if (!st.done) st.done = {}; if (!st.placed) st.placed = {};
  var save = function () { S.store.setJson("swr.setup", st); };
  var sysById = {}; D.SYSTEMS.forEach(function (s) { sysById[s.id] = s; });
  var team = function () { return S.profile().players > 2; };
  var adv = function () { return S.profile().mode === "adv"; };

  var who = function (w) {
    var mine = S.profile().side !== "both" && (w === S.profile().side);
    var pic = w === "reb" ? "mk-rebel-loyalty.png" : "mk-imperial-loyalty.png";
    if (w === "both") return '<span class="who both">' + L("Everyone", "همه") + "</span>";
    return '<span class="who ' + w + (mine ? " me" : "") + '"><img src="' + I + pic + '" alt="">' + (w === "reb" ? "Rebels" : "Empire") + "</span>";
  };
  var task = function (w, html) {
    var side = S.profile().side, cls = side === "both" || w === "both" ? "" : (w === side ? " mine" : " theirs");
    return '<div class="task' + cls + '">' + who(w) + "<div>" + html + "</div></div>";
  };
  var teamNote = function (en, fa) { return team() ? '<div class="note team"><span class="lab">' + L("Team game", "بازی تیمی") + "</span><p>" + L(en, fa) + "</p></div>" : ""; };
  var fig = function (file, cap) { return '<figure class="fig"><img src="' + I + file + '" alt="" class="zoomable">' + (cap ? "<figcaption>" + cap + "</figcaption>" : "") + "</figure>"; };
  var unitsText = function (units) { return units.map(function (u) { return N(u[0]) + " " + u[1] + (u[0] > 1 && !/s$/.test(u[1]) ? "s" : ""); }).join(", "); };
  var names = function (ids) { return ids.map(function (id) { return '<span class="sysname">' + sysById[id].n + "</span>"; }).join(" "); };

  /* systems that are neither Imperial nor next to Imperial units in the first-game layout */
  var safeBases = function () {
    var imp = D.FIRST.filter(function (f) { return f.side === "emp"; }).map(function (f) { return f.sys; }), bad = {};
    imp.forEach(function (id) { bad[id] = 1; (D.ADJ[id] || []).forEach(function (a) { bad[a] = 1; }); });
    return D.SYSTEMS.filter(function (s) { return !bad[s.id] && s.id !== "coruscant"; }).map(function (s) { return s.id; });
  };

  var STEPS = [
    { t: ["Choose factions", "انتخاب جناح"], img: "su1.png", body: function () {
      return task("both", L("Decide who plays the Galactic Empire and who plays the Rebel Alliance. If you can't agree, choose randomly.", "تعیین کنید چه کسی Galactic Empire و چه کسی Rebel Alliance را بازی می‌کند. اگر توافق نشد، تصادفی انتخاب کنید.")) +
        task("both", L("Each player takes their faction's plastic miniatures, leaders, loyalty markers, faction sheet, mission cards and action cards.", "هر بازیکن مینیاتورهای پلاستیکی، رهبران، Loyalty markerها، Faction sheet، Mission cardها و Action cardهای جناح خود را برمی‌دارد.")) +
        teamNote("Choose who is the Admiral and who is the General on each team, and use the Team Game side of the faction sheets. With 3 players, the single Rebel player uses the Team Game side and plays both roles.", "در هر تیم مشخص کنید چه کسی Admiral و چه کسی General است و از روی Team Game برگه‌های جناح استفاده کنید. در بازی ۳ نفره، تنها بازیکن شورشی از روی Team Game استفاده می‌کند و هر دو نقش را بازی می‌کند.");
    } },
    { t: ["Starting leaders", "رهبران آغازین"], img: "su2.png", body: function () {
      var list = function (side) { return D.LEADERS[side].start.join(", "); };
      return '<p style="display:flex;gap:.7rem;align-items:center"><img class="gi lg" src="' + I + 'icon-recruit-leader.png" alt="">' + L("Leaders that show this recruit icon are <strong>not</strong> used yet. Put them beside the board.", "رهبرانی که این Recruit icon را دارند فعلاً استفاده <strong>نمی‌شوند</strong>. آن‌ها را کنار صفحه بگذارید.") + "</p>" +
        task("reb", L("Put your four leaders without a recruit icon in the Leader Pool of your faction sheet: ", "چهار رهبر بدون Recruit icon را در Leader Pool برگهٔ جناح بگذارید: ") + "<strong>" + list("reb") + "</strong>.") +
        task("emp", L("Put your four leaders without a recruit icon in the Leader Pool of your faction sheet: ", "چهار رهبر بدون Recruit icon را در Leader Pool برگهٔ جناح بگذارید: ") + "<strong>" + list("emp") + "</strong>.") +
        teamNote("The Admiral and the General each take their own two starting leaders (blue frame for the Admiral, orange frame for the General).", "Admiral و General هر کدام دو رهبر آغازین خودشان را برمی‌دارند (قاب آبی برای Admiral و قاب نارنجی برای General).");
    } },
    { t: ["Board and time track", "صفحه و Time track"], img: "su3.png", body: function () {
      return task("both", L("Put the two halves of the board together in the middle of the table.", "دو نیمهٔ صفحه را وسط میز کنار هم بگذارید.")) +
        task("both", '<span style="display:inline-flex;gap:.5rem;align-items:center;flex-wrap:wrap"><img class="mk" src="' + I + 'mk-time.png" alt="">' + L("Time marker on space <strong>1</strong> of the time track.", "Time marker روی خانهٔ <strong>۱</strong> از Time track.") + "</span>") +
        task("both", '<span style="display:inline-flex;gap:.5rem;align-items:center;flex-wrap:wrap"><img class="mk" src="' + I + 'mk-reputation.png" alt="">' + L("Reputation marker on space <strong>14</strong> (the space marked with the Rebel emblem).", "Reputation marker روی خانهٔ <strong>۱۴</strong> (خانه‌ای که نشان شورشیان دارد).") + "</span>") +
        '<figure class="fig plate"><img src="' + I + 'track.jpg" alt="Time track"></figure>';
    } },
    { t: ["Objective deck", "Objective deck"], img: "su4.png", body: function () {
      return task("both", L("Sort the objective cards into three piles by the number on the back (I, II, III) and shuffle each pile.", "Objective cardها را بر اساس عدد پشتشان (I، II، III) در سه دسته جدا کنید و هر دسته را بُر بزنید.")) +
        task("both", L("Stack them on the Objectives space: pile <strong>III</strong> first, pile <strong>II</strong> on it, pile <strong>I</strong> on top.", "آن‌ها را روی خانهٔ Objectives بچینید: اول دستهٔ <strong>III</strong>، روی آن دستهٔ <strong>II</strong> و در بالا دستهٔ <strong>I</strong>.")) +
        task("reb", L("Draw one objective card and keep it secret.", "یک Objective card بکشید و مخفی نگه دارید.")) +
        teamNote("The Rebel General draws the objective card.", "General شورشی Objective card را می‌کشد.");
    } },
    { t: ["Action decks", "Action deck"], img: "su5.png", body: function () {
      return task("both", L("Take your action cards that <strong>have a recruit icon</strong>, shuffle them and place the deck facedown beside the “Action Deck” side of your faction sheet.", "Action cardهایی را که <strong>Recruit icon دارند</strong> بردارید، بُر بزنید و دسته را رو به پایین کنار ضلع Action Deck برگهٔ جناح بگذارید.")) +
        (adv() ? task("both", L("Keep the action cards <strong>without</strong> a recruit icon aside: they are the starting action cards you will deal in step 8.", "Action cardهای <strong>بدون</strong> Recruit icon را کنار بگذارید: این‌ها Starting action cardها هستند که در مرحلهٔ ۸ پخش می‌شوند."))
          : task("both", L("First game: return the action cards <strong>without</strong> a recruit icon to the box.", "بازی اول: Action cardهای <strong>بدون</strong> Recruit icon را به جعبه برگردانید.")));
    } },
    { t: ["Tactic decks, markers, dice", "Tactic deck، نشانگرها و تاس‌ها"], img: "su6.png", body: function () {
      return task("both", L("Shuffle the space tactic deck and the ground tactic deck separately and put them within reach.", "دستهٔ Tactic card فضایی و زمینی را جداگانه بُر بزنید و در دسترس بگذارید.")) +
        task("both", L("Put the remaining markers (damage, sabotage, destroyed system, attachment rings) and the dice nearby.", "بقیهٔ نشانگرها (Damage، Sabotage، Destroyed system، Attachment ringها) و تاس‌ها را نزدیک بگذارید."));
    } },
    { t: ["Mission cards", "Mission cardها"], img: "su7a.png", img2: "su7b.png", body: function () {
      return task("both", '<span style="display:inline-flex;gap:.5rem;align-items:center;flex-wrap:wrap"><img class="gi lg" src="' + I + 'icon-starting.png" alt="">' + L("<strong>Starting missions</strong> have this curved arrow at the bottom. Take your four and set them aside.", "<strong>Starting missionها</strong> این فلش خمیده را در پایین کارت دارند. چهار کارت خود را بردارید و کنار بگذارید.") + "</span>") +
        task("emp", '<span style="display:inline-flex;gap:.5rem;align-items:center;flex-wrap:wrap"><img class="gi round lg" src="' + I + 'icon-project.png" alt="">' + L("<strong>Projects</strong> have this white star in the bottom-right corner. Shuffle them and put the deck on the Projects space of the board.", "<strong>Projectها</strong> این ستارهٔ سفید را در گوشهٔ پایین‌راست دارند. آن‌ها را بُر بزنید و دسته را روی خانهٔ Projects صفحه بگذارید.") + "</span>") +
        task("both", L("Shuffle your remaining mission cards into a mission deck, facedown beside the “Mission Deck” side of your faction sheet.", "بقیهٔ Mission cardها را بُر بزنید و به‌صورت Mission deck رو به پایین کنار ضلع Mission Deck برگهٔ جناح بگذارید."));
    } },
    { t: ["Starting units and loyalty", "یگان‌ها و Loyalty آغازین"], img: "su8.png", body: function () { return adv() ? step8adv() : step8first(); } },
    { t: ["Rebel base location", "محل Rebel base"], img: "su9.png", body: function () {
      var h = "";
      if (!adv()) h += task("reb", L("Check that every system containing Imperial units has been removed from the probe deck (step 8).", "مطمئن شوید همهٔ منظومه‌هایی که یگان امپراتوری دارند از Probe deck خارج شده‌اند (مرحلهٔ ۸)."));
      h += task("reb", L("Secretly choose one probe card and put it facedown under the “Location” space of the board. This is where your base is hidden.", "مخفیانه یک Probe card انتخاب کنید و رو به پایین زیر خانهٔ Location صفحه بگذارید. پایگاه شما اینجا پنهان است."));
      if (!adv()) h += task("reb", L("First game: choose a system that is <strong>not adjacent to any Imperial units</strong>. These systems qualify: ", "بازی اول: منظومه‌ای را انتخاب کنید که <strong>مجاور هیچ یگان امپراتوری نباشد</strong>. این منظومه‌ها واجد شرایط‌اند: ") + names(safeBases()));
      h += task("reb", L("Shuffle the probe deck and put it on the “Probe Deck” space.", "Probe deck را بُر بزنید و روی خانهٔ Probe Deck بگذارید."));
      h += task("emp", L("Look away while the Rebel player chooses. The base stays hidden until you find it.", "تا وقتی بازیکن شورشی انتخاب می‌کند نگاه نکنید. پایگاه تا وقتی پیدایش نکنید پنهان می‌ماند."));
      return h + teamNote("If the Rebel team can't agree on the location, the General decides.", "اگر تیم شورشی دربارهٔ محل به توافق نرسید، General تصمیم می‌گیرد.");
    } },
    { t: ["Starting hands", "دست آغازین"], img: "su10.png", body: function () {
      return task("both", L("Take your four starting missions and draw the top two cards of your mission deck. Keep your hand secret.", "چهار Starting mission خود را بردارید و دو کارت از بالای Mission deck بکشید. دستتان را مخفی نگه دارید.")) +
        teamNote("Each team's General draws the two mission cards and controls the hand.", "General هر تیم دو Mission card را می‌کشد و دست را کنترل می‌کند.") +
        '<div class="note tip"><span class="lab">' + L("Ready", "آماده") + "</span><p>" + L("You are ready to play. The first round starts with the Assignment Phase.", "آمادهٔ بازی هستید. دور اول با Assignment Phase شروع می‌شود.") + '</p></div><div class="row"><a class="button primary" href="play.html" id="suStart">' + L("Start round 1", "شروع دور ۱") + "</a></div>";
    } }
  ];

  function step8first() {
    var side = S.profile().side;
    var h = "<p>" + L("First game: place units and loyalty markers exactly as shown. The numbers match the official diagram.", "بازی اول: یگان‌ها و Loyalty markerها را دقیقاً مطابق شکل بچینید. شماره‌ها با نمودار رسمی یکی است.") + "</p>" +
      '<figure class="fig plate"><img src="' + I + 'fig-first-setup.jpg" alt="First game setup" class="zoomable"></figure><div class="places">';
    var row = function (k, cls, title, text, w) {
      var done = !!st.placed[k], dim = side !== "both" && w !== "both" && w !== side;
      return '<label class="place ' + cls + (done ? " done" : "") + '"' + (dim ? ' style="opacity:.6"' : "") + '><span class="n">' + N(k) + '</span><span><span class="chk"><input type="checkbox" data-place="' + k + '"' + (done ? " checked" : "") + "><span><b>" + title + "</b> " + text + "</span></span></span></label>";
    };
    h += row(1, "neu", L("Probe deck", "Probe deck"), L("Remove the cards for Corellia, Mandalore, Saleucami, Sullust and Mustafar, then shuffle the deck and return it to its space.", "کارت‌های Corellia، Mandalore، Saleucami، Sullust و Mustafar را خارج کنید، سپس دسته را بُر بزنید و به جایش برگردانید."), "both");
    D.FIRST.forEach(function (f) {
      var nm = f.sys === "rebelbase" ? L("“Rebel Base” space", "Rebel Base space") : sysById[f.sys].n;
      var parts = [];
      if (f.units.length) parts.push(unitsText(f.units));
      if (f.loy === "reb") parts.push(L("1 Rebel loyalty marker", "۱ Rebel loyalty marker"));
      if (f.loy === "imp") parts.push(L("1 Imperial loyalty marker", "۱ Imperial loyalty marker"));
      if (f.loy === "subj") parts.push(L("1 subjugation marker", "۱ Subjugation marker"));
      var mk = f.loy === "reb" ? "mk-rebel-loyalty.png" : f.loy === "imp" ? "mk-imperial-loyalty.png" : f.loy === "subj" ? "mk-subjugation.png" : "";
      h += row(f.k, f.side, nm + ":", parts.join(", ") + "." + (mk ? ' <img class="mk sm" src="' + I + mk + '" alt="">' : ""), f.side);
    });
    return h + "</div>";
  }
  function step8adv() {
    return "<p>" + L("Advanced setup: loyalty comes from the probe deck and each side chooses where its units start.", "چیدمان پیشرفته: Loyalty از Probe deck تعیین می‌شود و هر طرف جای شروع یگان‌هایش را انتخاب می‌کند.") + "</p>" +
      '<figure class="fig"><img src="' + I + 'fig-probe-card.png" alt="Probe card"><figcaption>' + L("A probe card with Rebel loyalty: the icon at the bottom shows which side the system starts with.", "یک Probe card با Rebel loyalty: نماد پایین کارت نشان می‌دهد منظومه با کدام طرف شروع می‌کند.") + "</figcaption></figure>" +
      task("both", L("Shuffle the probe deck and reveal cards until <strong>3 Rebel systems</strong> and <strong>5 Imperial systems</strong> have appeared.", "Probe deck را بُر بزنید و کارت رو کنید تا <strong>۳ منظومهٔ شورشی</strong> و <strong>۵ منظومهٔ امپراتوری</strong> ظاهر شود.")) +
      task("reb", '<img class="mk sm" src="' + I + 'mk-rebel-loyalty.png" alt=""> ' + L("Put a Rebel loyalty marker in each of the three Rebel systems.", "در هر یک از سه منظومهٔ شورشی یک Rebel loyalty marker بگذارید.")) +
      task("emp", '<img class="mk sm" src="' + I + 'mk-subjugation.png" alt=""> ' + L("Put a <strong>subjugation</strong> marker in the <strong>first two</strong> Imperial systems drawn,", "در <strong>دو منظومهٔ اولِ</strong> امپراتوری که کشیده شد <strong>Subjugation marker</strong> بگذارید،") + ' <img class="mk sm" src="' + I + 'mk-imperial-loyalty.png" alt=""> ' + L("and an <strong>Imperial loyalty</strong> marker in the other three.", "و در سه منظومهٔ دیگر <strong>Imperial loyalty marker</strong>.")) +
      task("both", L("Return the five Imperial probe cards to the box. Shuffle all the other probe cards back into the probe deck.", "پنج Probe card امپراتوری را به جعبه برگردانید. بقیهٔ Probe cardها را دوباره در Probe deck بُر بزنید.")) +
      task("emp", L("Place <strong>3 Star Destroyers, 3 Assault Carriers, 12 TIE Fighters, 12 Stormtroopers, 5 AT-STs, 1 AT-AT and 1 Death Star</strong> in any systems that have an Imperial loyalty or subjugation marker. Each Imperial system must get at least one ground unit.", "<strong>۳ Star Destroyer، ۳ Assault Carrier، ۱۲ TIE Fighter، ۱۲ Stormtrooper، ۵ AT-ST، ۱ AT-AT و ۱ Death Star</strong> را در منظومه‌های دارای Imperial loyalty marker یا Subjugation marker بچینید. در هر منظومهٔ امپراتوری باید دست‌کم یک یگان زمینی باشد.")) +
      task("reb", L("Place <strong>1 Corellian Corvette, 1 Rebel Transport, 2 X-wings, 2 Y-wings, 6 Rebel Troopers and 2 Airspeeders</strong> in the “Rebel Base” space and/or in any <strong>one</strong> Rebel or neutral system.", "<strong>۱ Corellian Corvette، ۱ Rebel Transport، ۲ X-wing، ۲ Y-wing، ۶ Rebel Trooper و ۲ Airspeeder</strong> را در Rebel Base space و/یا در <strong>یک</strong> منظومهٔ شورشی یا Neutral بچینید.")) +
      task("both", L("Each player draws <strong>two random starting action cards</strong> (the ones without a recruit icon) and keeps them facedown. The rest go back in the box unseen.", "هر بازیکن <strong>دو Starting action card تصادفی</strong> (کارت‌های بدون Recruit icon) می‌کشد و رو به پایین نگه می‌دارد. بقیه ندیده به جعبه برمی‌گردند.")) +
      teamNote("The Admirals decide where the starting units go. Each team draws two starting action cards and gives each to the player who controls the leader shown on it.", "Admiralها جای یگان‌های آغازین را تعیین می‌کنند. هر تیم دو Starting action card می‌کشد و هر کدام را به بازیکنی می‌دهد که رهبرِ روی کارت را کنترل می‌کند.");
  }

  function render() {
    var p = S.profile(), n = STEPS.length;
    if (st.step < 0) st.step = 0; if (st.step >= n) st.step = n - 1;
    $$("#suMode button").forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-v") === p.mode)); });
    $$("#suSide button").forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-v") === p.side)); });
    var doneN = STEPS.filter(function (_, i) { return st.done[i]; }).length;
    $("#suBar").style.width = (doneN / n * 100) + "%";
    $("#suSteps").innerHTML = STEPS.map(function (s, i) {
      return '<li><button type="button" data-step="' + i + '"' + (i === st.step ? ' aria-current="step"' : "") + ' class="' + (st.done[i] ? "done" : "") + '"><span class="n">' + (st.done[i] ? S.ic("u-check", "ic") : N(i + 1)) + '</span><span class="lbl">' + L(s.t[0], s.t[1]) + "</span></button></li>";
    }).join("");
    var s = STEPS[st.step];
    $("#suStage").innerHTML = '<div class="stage-head"><span class="num">' + L("STEP ", "مرحلهٔ ") + N(st.step + 1) + " / " + N(n) + "</span><h2>" + L(s.t[0], s.t[1]) + "</h2>" +
      '<label class="chk"><input type="checkbox" id="suDone"' + (st.done[st.step] ? " checked" : "") + "><span>" + L("Done", "انجام شد") + "</span></label></div>" +
      '<div class="stage-body">' + (st.step === 7 ? "" : fig(s.img)) + (s.img2 ? fig(s.img2) : "") + s.body() + "</div>" +
      '<div class="stage-foot"><button class="button" type="button" id="suPrev"' + (st.step === 0 ? " disabled" : "") + ">" + S.ic("u-prev", "flip") + L("Back", "قبلی") + "</button>" +
      (st.step < n - 1 ? '<button class="button primary" type="button" id="suNext">' + L("Done, next step", "انجام شد، مرحلهٔ بعد") + S.ic("u-next", "flip") + "</button>" : '<a class="button primary" href="play.html" id="suStart2">' + L("Start round 1", "شروع دور ۱") + "</a>") + "</div>";
  }

  document.addEventListener("click", function (e) {
    var b = e.target.closest ? e.target.closest("button,a") : null;
    if (!b) return;
    if (b.hasAttribute("data-step")) { st.step = +b.getAttribute("data-step"); save(); render(); window.scrollTo(0, $("#suStage").getBoundingClientRect().top + window.scrollY - 80); }
    else if (b.id === "suNext") { st.done[st.step] = true; st.step++; save(); render(); window.scrollTo(0, $("#suStage").getBoundingClientRect().top + window.scrollY - 80); }
    else if (b.id === "suPrev") { st.step--; save(); render(); }
    else if (b.id === "suReset") { st = { step: 0, done: {}, placed: {} }; save(); render(); S.toast(L("Setup cleared.", "چیدمان پاک شد.")); }
    else if (b.id === "suStart" || b.id === "suStart2") { st.done[STEPS.length - 1] = true; save(); S.resetGame(); S.store.del("swr.galaxy"); if (!adv()) S.store.setJson("swr.galaxy.preset", "first"); }
    else if (b.parentNode && b.parentNode.id === "suMode") S.setProfile({ mode: b.getAttribute("data-v") });
    else if (b.parentNode && b.parentNode.id === "suSide") S.setProfile({ side: b.getAttribute("data-v") });
  });
  document.addEventListener("change", function (e) {
    var t = e.target;
    if (t.id === "suDone") { st.done[st.step] = t.checked; save(); render(); }
    else if (t.hasAttribute && t.hasAttribute("data-place")) {
      st.placed[t.getAttribute("data-place")] = t.checked; save();
      var lab = t.closest(".place"); if (lab) lab.classList.toggle("done", t.checked);
      if (D.FIRST.every(function (f) { return st.placed[f.k]; }) && st.placed[1]) { st.done[7] = true; save(); S.toast(L("All starting pieces placed.", "همهٔ قطعات آغازین چیده شد.")); render(); }
    }
  });
  S.on("profile", render); S.on("lang", render);
  render();
})();
