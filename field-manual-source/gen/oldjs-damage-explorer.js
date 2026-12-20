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
        return '<div class="target ' + (yes ? "yes" : "no") + '"><span class="hp ' + (u.hp ? u.hc : "none") + '">' + (u.hp || "–") + "</span><span>" + esc(u.n) + (why ? ' <span class="muted">(' + why + ")</span>" : "") + '</span><span class="mk">' + (yes ? "✓" : "✗") + "</span></div>";
      }).join("");
    }
    box.addEventListener("click", function (e) {
      var b = e.target.closest("[data-dx]"); if (!b) return;
      S[b.getAttribute("data-dx")] = b.getAttribute("data-v"); render();
    });
    renderers.push(render); render();
  })();

