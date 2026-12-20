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

