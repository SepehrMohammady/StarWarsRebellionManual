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

