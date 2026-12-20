/* Battle helper: from the units in a system, work out battles, dice, tactic cards, targets and special cases. */
(function () {
  "use strict";
  var S = window.SWR, $ = S.$, L = S.L, N = S.N, esc = S.esc, D = S.D, I = S.IMG;
  var U = D.UNITS;
  var fresh = function () { return { cur: "emp", u: {}, tv: { reb: { s: 0, g: 0 }, emp: { s: 0, g: 0 } }, lead: { reb: false, emp: true }, round: 1 }; };
  var st = S.store.json("swr.battle", null) || fresh();
  if (!st.u) st.u = {}; if (!st.tv) st.tv = fresh().tv; if (!st.lead) st.lead = fresh().lead;
  var save = function () { S.store.setJson("swr.battle", st); };
  var cnt = function (n) { return st.u[n] || 0; };
  var of = function (f, th) { return U.filter(function (u) { return u.f === f && u.th === th; }); };
  var total = function (f, th, pred) { return of(f, th).reduce(function (s, u) { return s + (!pred || pred(u) ? cnt(u.n) : 0); }, 0); };
  var sideName = function (f) { return f === "reb" ? "Rebels" : "Empire"; };
  var pic = function (f) { return '<img class="mk sm" src="' + I + (f === "reb" ? "mk-rebel-loyalty.png" : "mk-imperial-loyalty.png") + '" alt="">'; };
  var chips = function (u) { return S.ustat(u); };
  var stepper = function (attr, key, val) { return '<span class="stepper"><button type="button" ' + attr + '="' + esc(key) + '" data-d="-1" aria-label="minus">−</button><output>' + N(val) + '</output><button type="button" ' + attr + '="' + esc(key) + '" data-d="1" aria-label="plus">+</button></span>'; };
  var dice = function (b, r) {
    var out = [];
    if (b) out.push(S.die("b", "", "sm") + ' <span class="x">×' + N(b) + "</span>");
    if (r) out.push(S.die("r", "", "sm") + ' <span class="x">×' + N(r) + "</span>");
    return out.length ? out.join(" ") : '<span class="muted">' + L("no dice", "بدون تاس") + "</span>";
  };

  function attack(f, th) {
    var b = 0, r = 0, notes = [];
    of(f, th).forEach(function (u) { b += cnt(u.n) * u.b; r += cnt(u.n) * u.r; });
    if (f === "emp" && th === "space") {
      var ic = cnt("Ion Cannon");
      if (ic && r) { var cut = Math.min(r, 2 * ic); r -= cut; notes.push(L("Ion Cannon: " + cut + " fewer red dice", "Ion Cannon: " + N(cut) + " تاس قرمز کمتر")); }
    }
    if (b > 5) { notes.push(L("black capped at 5 (was " + b + ")", "سقف ۵ تاس مشکی (بود " + N(b) + ")")); b = 5; }
    if (r > 5) { notes.push(L("red capped at 5 (was " + r + ")", "سقف ۵ تاس قرمز (بود " + N(r) + ")")); r = 5; }
    return { b: b, r: r, notes: notes };
  }
  function targets(def, th) {
    var list = of(def, th).filter(function (u) { return cnt(u.n) > 0; });
    var nm = function (arr) { return arr.map(function (u) { return u.n; }).join(", "); };
    return { black: list.filter(function (u) { return u.hp && u.hc === "b"; }), red: list.filter(function (u) { return u.hp && u.hc === "r"; }), none: list.filter(function (u) { return !u.hp; }), nm: nm };
  }
  function attackBox(f, th) {
    var def = f === "reb" ? "emp" : "reb", a = attack(f, th), t = targets(def, th);
    var lines = [];
    if (a.b || a.r) {
      lines.push(S.die("b", "hit", "sm") + " " + (t.black.length ? L("black Hit can damage: ", "Hit مشکی آسیب می‌زند به: ") + t.nm(t.black) : L("black Hit: no legal target", "Hit مشکی: هدف مجاز ندارد")));
      lines.push(S.die("r", "hit", "sm") + " " + (t.red.length ? L("red Hit can damage: ", "Hit قرمز آسیب می‌زند به: ") + t.nm(t.red) : L("red Hit: no legal target", "Hit قرمز: هدف مجاز ندارد")));
      lines.push(S.die("b", "dir", "sm") + S.die("r", "dir", "sm") + " " + L("Direct Hit can damage any of them", "Direct Hit به هر کدام آسیب می‌زند") + (t.none.length ? L(" except ", " به‌جز ") + t.nm(t.none) : ""));
    }
    return '<div class="poolbox"><h5>' + pic(f) + sideName(f) + " · " + L("rolls", "می‌اندازد") + '</h5><div class="pool">' + dice(a.b, a.r) + "</div>" +
      (a.notes.length ? '<p class="small muted">' + a.notes.join(" · ") + "</p>" : "") + (lines.length ? '<p class="small">' + lines.join("<br>") + "</p>" : "") + "</div>";
  }
  function capacity(f) { return of(f, "space").reduce(function (s, u) { return s + (u.im ? 0 : cnt(u.n) * u.cap); }, 0); }
  function riders(f) { return U.filter(function (u) { return u.f === f && u.tr; }).reduce(function (s, u) { return s + cnt(u.n); }, 0); }

  function render() {
    var cur = st.cur, opp = cur === "reb" ? "emp" : "reb";
    var ships = { reb: total("reb", "space"), emp: total("emp", "space") }, grd = { reb: total("reb", "ground"), emp: total("emp", "ground") };
    var space = ships.reb > 0 && ships.emp > 0, ground = grd.reb > 0 && grd.emp > 0, any = space || ground;
    var ds = cnt("Death Star"), dsuc = cnt("Death Star Under Construction");
    var h = '<div class="console-title"><span class="console-kind">' + L("Combat round ", "دور نبرد ") + N(st.round) + "</span><h4>" + L("Units in the system", "یگان‌های منظومه") + '</h4><span class="grow"></span><button class="button sm" type="button" id="cbClear">' + L("Clear", "پاک کردن") + "</button></div>";
    h += '<div class="ctrl-row"><span class="ctrl-label">' + L("Current player (moved units in)", "بازیکن نوبت‌دار (Current player)") + '</span><div class="seg" role="group"><button type="button" data-cur="reb" aria-pressed="' + (cur === "reb") + '">Rebels</button><button type="button" data-cur="emp" aria-pressed="' + (cur === "emp") + '">Empire</button></div></div>';
    h += '<div class="sides2">' + ["emp", "reb"].map(function (f) {
      var grp = function (th, label, icon) {
        return '<div class="th">' + icon + label + "</div>" + of(f, th).map(function (u) {
          return '<div class="ucount"><span class="nm">' + chips(u) + "<span>" + u.n + (u.cap ? ' <small>' + L("carries ", "ظرفیت ") + N(u.cap) + "</small>" : "") + "</span></span>" + stepper("data-unit", u.n, cnt(u.n)) + "</div>";
        }).join("");
      };
      return '<div class="army ' + f + '"><h5>' + pic(f) + (f === "reb" ? "Rebel Alliance" : "Galactic Empire") + "</h5>" +
        '<div class="ucount"><span class="nm">' + L("Leader in the system", "رهبر در منظومه") + '</span><label class="check"><input type="checkbox" data-lead="' + f + '"' + (st.lead[f] ? " checked" : "") + "><span>" + L("yes", "بله") + "</span></label></div>" +
        '<div class="ucount"><span class="nm"><span class="sq" style="background:#2A64A6;color:#fff">S</span>' + L("Highest space tactic value", "بالاترین Space tactic value") + "</span>" + stepper("data-tv", f + ".s", st.tv[f].s) + "</div>" +
        '<div class="ucount"><span class="nm"><span class="sq" style="background:#B0650C;color:#fff">G</span>' + L("Highest ground tactic value", "بالاترین Ground tactic value") + "</span>" + stepper("data-tv", f + ".g", st.tv[f].g) + "</div>" +
        grp("space", L("Space", "فضا"), "") + grp("ground", L("Ground", "زمین"), "") + "</div>";
    }).join("") + "</div>";

    /* ---- verdict ---- */
    h += '<div class="out">';
    if (!ships.reb && !ships.emp && !grd.reb && !grd.emp) {
      h += '<div class="verdict neutral">' + L("Add the units", "یگان‌ها را وارد کنید") + "</div><p>" + L("Use the + buttons to count every unit in the system, for both sides.", "با دکمه‌های + همهٔ یگان‌های منظومه را برای هر دو طرف بشمارید.") + "</p></div>";
      $("#cbHost").innerHTML = h; return;
    }
    if (!any) h += '<div class="verdict neutral">' + L("No combat", "نبردی نیست") + "</div><p>" + L("A combat needs both sides to have units in the same theater: ships against ships, or ground units against ground units.", "برای نبرد باید هر دو طرف در یک Theater یگان داشته باشند: ناو در برابر ناو، یا یگان زمینی در برابر یگان زمینی.") + "</p>";
    else h += '<div class="verdict ok">' + (space && ground ? L("Space battle and ground battle", "نبرد فضایی و نبرد زمینی") : space ? L("Space battle only", "فقط نبرد فضایی") : L("Ground battle only", "فقط نبرد زمینی")) + "</div>";

    /* ---- alerts ---- */
    var al = [], A = function (tag, html, bad) { al.push('<div class="alert' + (bad ? " bad" : "") + '"><b class="tagx">' + tag + "</b><span>" + html + "</span></div>"); };
    if (grd.emp) A(L("Base", "پایگاه"), L("If Imperial ground units just moved in, the Rebel player must say whether the base is here <strong>before</strong> the combat. If it is, reveal it and bring every unit from the Rebel Base space into this system.", "اگر یگان زمینی امپراتوری تازه وارد شده، بازیکن شورشی باید <strong>پیش از</strong> نبرد بگوید پایگاه اینجاست یا نه. اگر هست، آشکارش کنید و همهٔ یگان‌های Rebel Base space را به این منظومه بیاورید."));
    if (any && (ds || dsuc)) A("Death Star", L("No Imperial unit may retreat while a Death Star or Death Star Under Construction is in the combat.", "تا وقتی Death Star یا Death Star Under Construction در نبرد است، هیچ یگان امپراتوری نمی‌تواند Retreat کند."), true);
    if (space && ds) {
      var fighters = cnt("X-wing") + cnt("Y-wing");
      A("Death Star", L("It has no health: no damage can be assigned to it. ", "Health ندارد: هیچ آسیبی به آن تخصیص داده نمی‌شود. ") + (fighters ? L("The Rebels have a fighter here, so after both sides attack in the space battle step they may reveal <strong>Death Star Plans</strong>: roll 3 dice, any Direct Hit destroys it. One try per combat round.", "شورشیان اینجا Fighter دارند، پس پس از حملهٔ هر دو طرف در مرحلهٔ نبرد فضایی می‌توانند <strong>Death Star Plans</strong> را رو کنند: ۳ تاس، هر Direct Hit آن را نابود می‌کند. در هر دور نبرد یک تلاش.") : L("The Rebels have no fighter here, so Death Star Plans can't be rolled.", "شورشیان اینجا Fighter ندارند، پس نمی‌توانند برای Death Star Plans تاس بیندازند.")));
    }
    if (space && cnt("Ion Cannon")) A("Ion Cannon", L("During each space battle step the Empire rolls 2 fewer red dice per Ion Cannon (applied before the limit of 5).", "در هر مرحلهٔ نبرد فضایی امپراتوری به ازای هر Ion Cannon دو تاس قرمز کمتر می‌اندازد (پیش از سقف ۵ اعمال می‌شود)."));
    if (ground && cnt("Shield Generator")) A("Shield Generator", L("At the start of each ground battle step the Rebels draw " + cnt("Shield Generator") + " ground tactic card(s).", "در شروع هر مرحلهٔ نبرد زمینی شورشیان " + N(cnt("Shield Generator")) + " Tactic card زمینی می‌کشند."));
    if (ships.emp && ships.reb && ships.reb === cnt("Rebel Transport")) A("Rebel Transport", L("The only Rebel ships are Rebel Transports: at the retreat step they must retreat or they are destroyed.", "تنها ناوهای شورشی Rebel Transport هستند: در مرحلهٔ Retreat باید عقب‌نشینی کنند وگرنه نابود می‌شوند."), true);
    if (grd.emp && grd.reb && grd.reb === cnt("Shield Generator") + cnt("Ion Cannon")) A(L("Structures", "Structureها"), L("Only structures are left on the Rebel side of the ground: if Imperial ground units are still here at the end of the round, the structures are destroyed.", "در زمین فقط Structureهای شورشی مانده‌اند: اگر در پایان دور هنوز یگان زمینی امپراتوری اینجا باشد، Structureها نابود می‌شوند."), true);
    if (ships.reb && dsuc && ships.emp === dsuc) A("Death Star", L("The Death Star Under Construction is the Empire's only ship here: if Rebel ships remain at the end of the round, it is destroyed (and the Death Star on the build queue with it).", "Death Star Under Construction تنها ناو امپراتوری در اینجاست: اگر در پایان دور ناو شورشی بماند، نابود می‌شود (و Death Star روی Build queue هم همراهش)."), true);
    ["emp", "reb"].forEach(function (f) {
      var o = f === "reb" ? "emp" : "reb", can = true, why = "";
      if (!any) return;
      if (!st.lead[f]) { can = false; why = L("no leader in the system", "رهبری در منظومه ندارد"); }
      else if (f === "emp" && (ds || dsuc)) { can = false; why = L("Death Star in the combat", "Death Star در نبرد است"); }
      var cap = capacity(f), need = riders(f), extra = "";
      if (can && need > cap) extra = " " + L("Only " + cap + " of the " + need + " ground units / TIE Fighters can leave with the ships; the rest stay.", "فقط " + N(cap) + " از " + N(need) + " یگان زمینی / TIE Fighter می‌توانند با ناوها بروند؛ بقیه می‌مانند.");
      if (can && !of(f, "space").some(function (u) { return cnt(u.n) && !u.im; }) && need) extra = " " + L("With no ships, ground units can't leave.", "بدون ناو، یگان‌های زمینی نمی‌توانند خارج شوند.");
      A(sideName(f) + " · Retreat", can ? L("May retreat at step III to an adjacent system with their own units or loyalty (if there is one): all ships must go, ground units and TIE Fighters may stay.", "در مرحلهٔ III می‌تواند به منظومهٔ مجاوری با یگان یا Loyalty خودش (اگر هست) Retreat کند: همهٔ ناوها باید بروند؛ یگان‌های زمینی و TIE Fighterها می‌توانند بمانند.") + extra : L("Cannot retreat: ", "نمی‌تواند Retreat کند: ") + why + ".", !can);
    });
    if (any) A("Objectives", L("The Rebel player may play one objective card marked “Combat” during this combat, as soon as its requirement is met.", "بازیکن شورشی می‌تواند در این نبرد یک Objective card با عنوان Combat را به محض برآورده شدن شرطش بازی کند."));
    h += '<div class="alerts">' + al.join("") + "</div></div>";

    /* ---- sequence ---- */
    if (any) {
      var tc = function (f) { return L(sideName(f) + ": ", sideName(f) + ": ") + N(space ? st.tv[f].s : 0) + L(" space, ", " فضایی، ") + N(ground ? st.tv[f].g : 0) + L(" ground", " زمینی"); };
      h += '<h4 class="sub">' + L("Do this, in order", "به این ترتیب انجام دهید") + '</h4><ol class="bsteps">';
      h += "<li><h5>" + L("Add leader", "افزودن رهبر") + "</h5><p>" + L("A side with no leader that has tactic values here may add one from its leader pool. " + sideName(cur) + " (current player) decides first.", "طرفی که اینجا رهبرِ دارای Tactic value ندارد می‌تواند یکی از Leader Pool اضافه کند. اول " + sideName(cur) + " (Current player) تصمیم می‌گیرد.") + (S.profile().mode === "adv" ? " " + L("Then “Start of Combat” action cards may be used, current player first.", "سپس Action cardهای Start of Combat قابل استفاده‌اند، اول Current player.") : "") + "</p></li>";
      h += "<li><h5>" + L("Draw tactic cards", "کشیدن Tactic card") + "</h5><p>" + tc(cur) + "<br>" + tc(opp) + '</p><p class="muted">' + L("Cards are drawn only for a theater where both sides have units. " + sideName(cur) + " draws first.", "کارت فقط برای Theaterی کشیده می‌شود که هر دو طرف در آن یگان دارند. اول " + sideName(cur) + " می‌کشد.") + "</p></li>";
      h += '<li class="' + (space ? "" : "off") + '"><h5>' + L("Space battle", "نبرد فضایی") + "</h5>" + (space ? '<div class="sides2">' + attackBox(cur, "space") + attackBox(opp, "space") + "</div><p>" + L(sideName(cur) + " attacks first, then " + sideName(opp) + ". Destroyed ships still fire this round and leave at the end of the step.", "اول " + sideName(cur) + " حمله می‌کند و سپس " + sideName(opp) + ". ناوهای نابودشده در این دور هنوز شلیک می‌کنند و در پایان مرحله برداشته می‌شوند.") + "</p>" : "<p>" + L("Skipped: both sides need ships here.", "انجام نمی‌شود: هر دو طرف باید اینجا ناو داشته باشند.") + "</p>") + "</li>";
      h += '<li class="' + (ground ? "" : "off") + '"><h5>' + L("Ground battle", "نبرد زمینی") + "</h5>" + (ground ? '<div class="sides2">' + attackBox(cur, "ground") + attackBox(opp, "ground") + "</div>" : "<p>" + L("Skipped: both sides need ground units here.", "انجام نمی‌شود: هر دو طرف باید اینجا یگان زمینی داشته باشند.") + "</p>") + "</li>";
      h += "<li><h5>Retreat</h5><p>" + L(sideName(cur) + " decides first, then " + sideName(opp) + ". Each side may retreat once per combat.", "اول " + sideName(cur) + " تصمیم می‌گیرد و سپس " + sideName(opp) + ". هر طرف در هر نبرد یک بار می‌تواند Retreat کند.") + "</p></li>";
      h += "<li><h5>" + L("Next round?", "دور بعد؟") + "</h5><p>" + L("Lower the counts above for destroyed units. If both sides still have units in the same theater, fight another round.", "تعداد یگان‌های نابودشده را در بالا کم کنید. اگر هر دو طرف هنوز در یک Theater یگان دارند، یک دور دیگر بجنگید.") + '</p><div class="row"><button class="button primary" type="button" id="cbNext">' + L("Next combat round", "دور بعدی نبرد") + '</button><button class="button" type="button" id="cbEnd">' + L("Combat is over", "نبرد تمام شد") + "</button></div></li></ol>";
    }
    $("#cbHost").innerHTML = h;
  }
  function endNotes() {
    var grd = total("emp", "ground");
    return L("Combat over: discard all tactic cards and reshuffle both decks, remove all damage markers. ", "نبرد تمام شد: همهٔ Tactic cardها را دور بریزید و هر دو دسته را بُر بزنید، همهٔ Damage markerها را بردارید. ") +
      (grd ? L("Imperial ground units remain: place a subjugation marker unless the system has Imperial loyalty.", "یگان زمینی امپراتوری مانده: اگر منظومه Imperial loyalty ندارد Subjugation marker بگذارید.") : L("No Imperial ground units remain: remove any subjugation marker; a captured leader here with no Imperial units is rescued.", "یگان زمینی امپراتوری نمانده: Subjugation marker را بردارید؛ رهبر Captured در اینجا اگر یگان امپراتوری نباشد نجات پیدا می‌کند."));
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest ? e.target.closest("button") : null;
    if (!b || !b.closest("#cbHost")) return;
    if (b.hasAttribute("data-unit")) { var n = b.getAttribute("data-unit"), u = U.filter(function (x) { return x.n === n; })[0]; st.u[n] = Math.max(0, Math.min(u ? u.ct : 30, cnt(n) + +b.getAttribute("data-d"))); }
    else if (b.hasAttribute("data-tv")) { var p = b.getAttribute("data-tv").split("."); st.tv[p[0]][p[1]] = Math.max(0, Math.min(3, st.tv[p[0]][p[1]] + +b.getAttribute("data-d"))); if (st.tv[p[0]][p[1]] > 0) st.lead[p[0]] = true; }
    else if (b.hasAttribute("data-cur")) st.cur = b.getAttribute("data-cur");
    else if (b.id === "cbNext") { st.round++; S.toast(L("Combat round ", "دور نبرد ") + N(st.round)); }
    else if (b.id === "cbEnd") { var msg = endNotes(); st.round = 1; save(); render(); $("#cbHost").insertAdjacentHTML("beforeend", '<div class="note tip" style="background:var(--c-raised);border-color:var(--c-line);max-width:none"><span class="lab">' + L("After combat", "پس از نبرد") + "</span><p>" + msg + "</p></div>"); return; }
    else if (b.id === "cbClear") { var keep = st.cur; st = fresh(); st.cur = keep; }
    else return;
    save(); render();
  });
  document.addEventListener("change", function (e) { var t = e.target; if (t.hasAttribute && t.hasAttribute("data-lead")) { st.lead[t.getAttribute("data-lead")] = t.checked; save(); render(); } });
  S.on("lang", render); S.on("profile", render);
  render();
})();
