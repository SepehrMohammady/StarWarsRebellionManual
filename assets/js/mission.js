/* Mission helper: requirement check, opposition, dice and the result. */
(function () {
  "use strict";
  var S = window.SWR, $ = S.$, L = S.L, N = S.N, I = S.IMG;
  var fresh = function () {
    var side = S.profile().side;
    return { who: side === "emp" ? "emp" : "reb", skill: "intel", req: 1, icons: 2, type: "attempt", portrait: false, starting: false,
      opp: "yes", oicons: 1, a: { hit: 0, dir: 0, spe: 0 }, d: { hit: 0, dir: 0, spe: 0 } };
  };
  var st = S.store.json("swr.mission", null) || fresh();
  var save = function () { S.store.setJson("swr.mission", st); };
  var SK = { dip: "Diplomacy", intel: "Intel", spec: "Spec Ops", log: "Logistics" };
  var seg = function (name, opts, val) {
    return '<div class="seg" role="group">' + opts.map(function (o) { return '<button type="button" data-set="' + name + '" data-v="' + o[0] + '" aria-pressed="' + (String(val) === String(o[0])) + '">' + o[1] + "</button>"; }).join("") + "</div>";
  };
  var stepper = function (path, val) { return '<span class="stepper"><button type="button" data-inc="' + path + '" data-d="-1" aria-label="minus">−</button><output>' + N(val) + '</output><button type="button" data-inc="' + path + '" data-d="1" aria-label="plus">+</button></span>'; };
  var box = function (n, title, body, off) { return '<div class="poolbox"' + (off ? ' style="opacity:.45"' : "") + "><h5><span class=\"console-kind\">" + N(n) + "</span>" + title + "</h5>" + body + "</div>"; };
  var row = function (label, ctrl, wide) { return '<div class="ucount' + (wide ? " wide" : "") + '"><span class="nm" style="flex-wrap:wrap">' + label + "</span>" + ctrl + "</div>"; };
  var faces = function (side, o) {
    return row(S.die("b", "hit", "sm") + " Hit", stepper(side + ".hit", o.hit)) + row(S.die("r", "dir", "sm") + " Direct Hit", stepper(side + ".dir", o.dir)) + row(S.die("b", "spe", "sm") + " Special", stepper(side + ".spe", o.spe));
  };

  function render() {
    var other = st.who === "reb" ? "emp" : "reb";
    var name = function (w) { return w === "reb" ? L("Rebel player", "بازیکن شورشی") : L("Imperial player", "بازیکن امپراتوری"); };
    var canReveal = st.icons >= st.req;
    var h = '<div class="console" style="margin:0">';
    h += box(1, L("The card", "کارت"),
      row(L("Who reveals it?", "چه کسی آشکار می‌کند؟"), seg("who", [["reb", "Rebels"], ["emp", "Empire"]], st.who)) +
      row(L("Skill on the card", "مهارت روی کارت"), '<div class="toggles" style="margin:0">' + Object.keys(SK).map(function (k) { return '<button class="tg" type="button" data-set="skill" data-v="' + k + '" aria-pressed="' + (st.skill === k) + '">' + S.skill(k, "sm") + SK[k] + "</button>"; }).join("") + "</div>", true) +
      row(L("Icons required (number on the card)", "تعداد نماد لازم (عدد روی کارت)"), stepper("req", st.req)) +
      row(L("Matching icons on the assigned leaders", "نمادهای جور روی رهبران تخصیص‌یافته"), stepper("icons", st.icons)) +
      row(L("The card says", "کارت می‌گوید"), seg("type", [["attempt", "Attempt"], ["resolve", "Resolve"]], st.type)) +
      '<label class="check" style="display:flex;margin-top:.5rem"><input type="checkbox" data-flag="portrait"' + (st.portrait ? " checked" : "") + "><span>" + L("The card shows a leader's image and that leader is on this mission", "کارت تصویر یک رهبر را دارد و همان رهبر روی این Mission است") + "</span></label>" +
      '<label class="check" style="display:flex;margin-top:.5rem"><input type="checkbox" data-flag="starting"' + (st.starting ? " checked" : "") + '><span><img class="gi" src="' + I + 'icon-starting.png" alt=""> ' + L("It is a starting mission", "این یک Starting mission است") + "</span></label>");

    var verdict = "", cls = "neutral", detail = "", after = "";
    if (!canReveal) {
      verdict = L("Cannot be revealed", "قابل آشکار شدن نیست"); cls = "bad";
      detail = L("The leaders show " + st.icons + " matching icon(s) but the card needs " + st.req + ". Leave it facedown and take another action: activate a system, reveal a different mission, or pass.", "رهبران " + N(st.icons) + " نماد جور دارند اما کارت " + N(st.req) + " نماد می‌خواهد. کارت را رو به پایین بگذارید و کار دیگری انجام دهید: فعال‌سازی منظومه، آشکار کردن Mission دیگر یا پاس.");
      h += box(2, L("Opposition", "مقابله"), "", true) + box(3, L("Dice", "تاس‌ها"), "", true);
    } else if (st.type === "resolve") {
      verdict = L("It resolves", "اجرا می‌شود (Resolve)"); cls = "ok";
      detail = L("Declare the system and move the leaders there. A “Resolve” mission can't be opposed: carry out the card's ability now.", "منظومه را اعلام کنید و رهبران را به آنجا ببرید. با Mission از نوع Resolve نمی‌شود مقابله کرد: توانایی کارت را همین حالا اجرا کنید.") +
        (st.portrait ? " " + L("Because the pictured leader resolves it, also apply the extra effect listed on the card.", "چون رهبرِ تصویر آن را اجرا می‌کند، اثر اضافهٔ نوشته‌شده روی کارت را هم اعمال کنید.") : "");
      h += box(2, L("Opposition", "مقابله"), '<p class="muted">' + L("Not used for “Resolve”.", "برای Resolve کاربرد ندارد.") + "</p>", true) + box(3, L("Dice", "تاس‌ها"), "", true);
    } else {
      h += box(2, L("Opposition", "مقابله"),
        "<p>" + L("Declare the system and move the leaders there. The " + (other === "reb" ? "Rebel" : "Imperial") + " player may now send <strong>one</strong> leader from the leader pool to that system.", "منظومه را اعلام کنید و رهبران را به آنجا ببرید. اکنون " + name(other) + " می‌تواند <strong>یک</strong> رهبر از Leader Pool به آن منظومه بفرستد.") + "</p>" +
        row(L("Any enemy leader in the system?", "رهبر دشمن در منظومه هست؟"), seg("opp", [["yes", L("Yes", "بله")], ["no", L("No", "خیر")]], st.opp)) +
        (st.opp === "yes" ? row(S.skill(st.skill, "sm") + " " + L("Their matching icons (all their leaders there)", "نمادهای جور آن‌ها (همهٔ رهبرانشان در آنجا)"), stepper("oicons", st.oicons)) : ""));
      if (st.opp === "no") {
        verdict = L("Success", "موفق"); cls = "ok";
        detail = L("No enemy leader is in the system, so the mission succeeds automatically. No dice are rolled. Carry out “If successful”.", "هیچ رهبر دشمنی در منظومه نیست، پس Mission خودبه‌خود موفق است و تاسی انداخته نمی‌شود. بخش «If successful» را اجرا کنید.");
        h += box(3, L("Dice", "تاس‌ها"), "", true);
      } else {
        var ad = Math.min(10, st.icons), dd = Math.min(10, st.oicons);
        var as = st.a.hit + st.a.dir + 2 * st.a.spe + (st.portrait ? 2 : 0), ds = st.d.hit + st.d.dir + 2 * st.d.spe;
        h += box(3, L("Dice", "تاس‌ها"),
          '<p class="small muted">' + L("Dice colour doesn't matter for missions. The revealing player rolls first.", "در Mission رنگ تاس مهم نیست. اول بازیکنی که آشکار کرده تاس می‌اندازد.") + '</p><div class="sides2">' +
          '<div class="army ' + st.who + '"><h5>' + name(st.who) + " · " + L("rolls ", "") + N(ad) + L(" dice", " تاس") + "</h5>" + faces("a", st.a) + (st.portrait ? '<p class="small">' + L("+2 successes for the pictured leader", "۲ موفقیت اضافه برای رهبرِ تصویر") + "</p>" : "") + '<p><strong>' + L("Successes: ", "موفقیت‌ها: ") + N(as) + "</strong></p></div>" +
          '<div class="army ' + other + '"><h5>' + name(other) + " · " + L("rolls ", "") + N(dd) + L(" dice", " تاس") + "</h5>" + (dd ? faces("d", st.d) : '<p class="small">' + L("No matching icons, so no dice. The revealing player still needs at least 1 success.", "نماد جور ندارد، پس تاسی نمی‌اندازد. بازیکن آشکارکننده همچنان دست‌کم ۱ موفقیت لازم دارد.") + "</p>") + '<p><strong>' + L("Successes: ", "موفقیت‌ها: ") + N(ds) + "</strong></p></div></div>");
        var ok = as > ds, entered = st.a.hit + st.a.dir + st.a.spe + st.d.hit + st.d.dir + st.d.spe > 0;
        verdict = ok ? L("Success", "موفق") : entered ? L("Failed", "ناموفق") : L("Roll the dice", "تاس بیندازید"); cls = ok ? "ok" : entered ? "bad" : "neutral";
        detail = !ok && !entered ? L("Enter what each side rolled. If nobody rolls a success, the mission fails: a tie is a failure.", "نتیجهٔ تاس هر طرف را وارد کنید. اگر هیچ‌کس موفقیتی نیاورد Mission ناموفق است: تساوی یعنی شکست.") : ok ? L(as + " against " + ds + ": more successes than the opponent. Carry out “If successful”.", N(as) + " در برابر " + N(ds) + ": موفقیت بیشتر از حریف. بخش «If successful» را اجرا کنید.") :
          (as === ds ? L(as + " against " + ds + ": a tie fails. The ability is not performed.", N(as) + " در برابر " + N(ds) + ": تساوی یعنی شکست. توانایی اجرا نمی‌شود.") : L(as + " against " + ds + ": fewer successes. The ability is not performed.", N(as) + " در برابر " + N(ds) + ": موفقیت کمتر. توانایی اجرا نمی‌شود."));
        var warn = [];
        if (st.a.hit + st.a.dir + st.a.spe > ad) warn.push(L("More results entered than dice rolled for the revealing player.", "تعداد نتایج واردشده برای بازیکن آشکارکننده از تاس‌هایش بیشتر است."));
        if (st.d.hit + st.d.dir + st.d.spe > dd) warn.push(L("More results entered than dice rolled for the opposing player.", "تعداد نتایج واردشده برای بازیکن مقابل از تاس‌هایش بیشتر است."));
        if (warn.length) detail += ' <span class="muted">' + warn.join(" ") + "</span>";
      }
    }
    if (canReveal) after = st.starting ? L("Then return this starting mission to your hand.", "سپس این Starting mission را به دستتان برگردانید.") : L("Then discard the card (projects too).", "سپس کارت را دور بیندازید (Projectها هم همین‌طور).");
    h += '<div class="out"><div class="verdict ' + cls + '">' + verdict + "</div><p>" + detail + " " + after + '</p><div class="row"><button class="button" type="button" id="msNew">' + L("Next mission", "Mission بعدی") + "</button></div></div></div>";
    $("#msHost").innerHTML = h;
  }
  var setPath = function (path, fn) { var p = path.split("."); if (p.length === 1) st[p[0]] = fn(st[p[0]]); else st[p[0]][p[1]] = fn(st[p[0]][p[1]]); };
  document.addEventListener("click", function (e) {
    var b = e.target.closest ? e.target.closest("button") : null;
    if (!b || !b.closest("#msHost")) return;
    if (b.hasAttribute("data-set")) st[b.getAttribute("data-set")] = b.getAttribute("data-v");
    else if (b.hasAttribute("data-inc")) { var d = +b.getAttribute("data-d"), path = b.getAttribute("data-inc"); setPath(path, function (v) { return Math.max(path === "req" ? 1 : 0, Math.min(10, v + d)); }); }
    else if (b.id === "msNew") { var keep = st.who; st = fresh(); st.who = keep; }
    else return;
    save(); render();
  });
  document.addEventListener("change", function (e) { var t = e.target; if (t.hasAttribute && t.hasAttribute("data-flag")) { st[t.getAttribute("data-flag")] = t.checked; save(); render(); } });
  S.on("lang", render);
  render();
})();
