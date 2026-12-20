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

