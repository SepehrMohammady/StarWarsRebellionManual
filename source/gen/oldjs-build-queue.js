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

