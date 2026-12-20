  (function () {
    var svg = $("#baseMap"); if (!svg) return;
    var P = { A: [60, 60], B: [190, 45], C: [330, 70], D: [80, 170], E: [210, 160], F: [345, 185], G: [60, 280], H: [195, 285], I: [340, 290] };
    var E = ["AB", "BC", "AD", "BE", "CF", "DE", "EF", "DG", "EH", "FI", "GH", "HI", "AE"];
    var base = "E", revealed = false;
    var adj = function (x) { return E.filter(function (e) { return e.indexOf(x) >= 0; }).map(function (e) { return e[0] === x ? e[1] : e[0]; }); };
    function render() {
      var ns = adj(base), h = "";
      E.forEach(function (e) { var a = P[e[0]], b = P[e[1]]; h += '<line class="edge" x1="' + a[0] + '" y1="' + a[1] + '" x2="' + b[0] + '" y2="' + b[1] + '"/>'; });
      if (!revealed) [base].concat(ns).forEach(function (k) { var p = P[k]; h += '<line class="link" x1="490" y1="165" x2="' + p[0] + '" y2="' + p[1] + '"/>'; });
      h += '<rect class="bspace" x="470" y="110" width="140" height="110" rx="4"/>';
      h += '<text class="lbl" x="540" y="140" text-anchor="middle">REBEL BASE</text><text class="lbl" x="540" y="156" text-anchor="middle">space</text>';
      h += '<text class="sub" x="540" y="182" text-anchor="middle">' + (revealed ? "probe card faceup: " + base : "hidden under Location") + "</text>";
      h += '<text class="sub" x="540" y="200" text-anchor="middle">' + (revealed ? "no moving / deploying here" : "links: " + [base].concat(ns).join(", ")) + "</text>";
      Object.keys(P).forEach(function (k) {
        var p = P[k], cls = "node" + (k === base ? " base" : ns.indexOf(k) >= 0 && !revealed ? " adj" : "");
        h += '<g class="' + cls + '" data-node="' + k + '" tabindex="0" role="button" aria-label="System ' + k + '"><circle cx="' + p[0] + '" cy="' + p[1] + '" r="24"/><text x="' + p[0] + '" y="' + (p[1] + 5) + '" text-anchor="middle">' + k + "</text></g>";
      });
      svg.innerHTML = h;
      $("#bLog").textContent = revealed ?
        L("Revealed: the base's probe card is flipped faceup and every unit and leader in the Rebel Base space moves to system " + base + ". Nothing can now move or be deployed into the Rebel Base space. If Imperial units stand in " + base + " with no Rebel units, the Empire wins.",
          "آشکار شد: Probe card پایگاه رو می‌شود و همهٔ یگان‌ها و رهبران Rebel Base space به منظومهٔ " + base + " می‌روند. دیگر هیچ چیز به Rebel Base space منتقل یا در آن مستقر نمی‌شود. اگر یگان‌های امپراتوری در " + base + " باشند و یگان شورشی نباشد، امپراتوری برنده است.") :
        L("Base hidden in " + base + ". Units in the Rebel Base space can move to " + [base].concat(ns).join(", ") + " (the base system and its neighbours), and come back from any of them. Each such move tells the Empire the base is in or next to that system.",
          "پایگاه در " + base + " پنهان است. یگان‌های Rebel Base space می‌توانند به " + [base].concat(ns).join("، ") + " (منظومهٔ پایگاه و همسایه‌هایش) بروند و از هر کدام برگردند. هر چنین حرکتی به امپراتوری می‌گوید پایگاه در آن منظومه یا کنار آن است.");
    }
    svg.addEventListener("click", function (e) { var g = e.target.closest("[data-node]"); if (g) { base = g.getAttribute("data-node"); revealed = false; render(); } });
    svg.addEventListener("keydown", function (e) { var g = e.target.closest("[data-node]"); if (g && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); base = g.getAttribute("data-node"); revealed = false; render(); } });
    $("#bReveal").addEventListener("click", function () { revealed = true; render(); });
    $("#bHide").addEventListener("click", function () { revealed = false; render(); });
    renderers.push(render); render();
  })();

