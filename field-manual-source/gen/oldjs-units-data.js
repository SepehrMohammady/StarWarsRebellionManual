  var U = [
    { f: "emp", n: "TIE Fighter", th: "space", c: "fighter", b: 1, r: 0, hp: 1, hc: "b", cap: 0, res: "tri", tr: 1, ct: 24 },
    { f: "emp", n: "Assault Carrier", th: "space", c: "capital", b: 1, r: 1, hp: 2, hc: "r", cap: 4, res: "circ", ct: 8 },
    { f: "emp", n: "Star Destroyer", th: "space", c: "capital", b: 1, r: 2, hp: 4, hc: "r", cap: 6, res: "sq", ct: 8 },
    { f: "emp", n: "Super Star Destroyer", th: "space", c: "capital", b: 2, r: 3, hp: 6, hc: "r", cap: 8, res: "spec", ct: 2, nb: 1 },
    { f: "emp", n: "Death Star", th: "space", c: "station", b: 0, r: 4, hp: 0, hc: "", cap: 8, res: "spec", ct: 2, nb: 1,
      note: ["Can never be damaged. While it is in a combat, no Imperial unit may retreat. Destroyed only by Death Star Plans.", "هرگز آسیب نمی‌بیند. وقتی در نبرد است هیچ یگان امپراتوری Retreat نمی‌کند. فقط با Death Star Plans نابود می‌شود."] },
    { f: "emp", n: "Death Star Under Construction", th: "space", c: "station", b: 0, r: 0, hp: 4, hc: "b", cap: 0, res: "spec", im: 1, ct: 1, nb: 1,
      note: ["Rolls no dice. Destroyed if it is the Empire's last ship facing Rebel ships; the Death Star on the queue is destroyed with it.", "تاس نمی‌اندازد. اگر آخرین ناو امپراتوری در برابر ناوهای شورشی باشد نابود می‌شود و Death Star روی صف هم با آن نابود می‌شود."] },
    { f: "emp", n: "Stormtrooper", th: "ground", c: "ground", b: 1, r: 0, hp: 1, hc: "b", cap: 0, res: "tri", tr: 1, ct: 30 },
    { f: "emp", n: "AT-ST", th: "ground", c: "ground", b: 1, r: 1, hp: 2, hc: "r", cap: 0, res: "circ", tr: 1, ct: 10 },
    { f: "emp", n: "AT-AT", th: "ground", c: "ground", b: 1, r: 2, hp: 3, hc: "r", cap: 0, res: "sq", tr: 1, ct: 4 },
    { f: "reb", n: "X-wing", th: "space", c: "fighter", b: 1, r: 0, hp: 1, hc: "b", cap: 0, res: "tri", ct: 8 },
    { f: "reb", n: "Y-wing", th: "space", c: "fighter", b: 0, r: 1, hp: 1, hc: "b", cap: 0, res: "tri", ct: 12 },
    { f: "reb", n: "Rebel Transport", th: "space", c: "capital", b: 0, r: 0, hp: 2, hc: "r", cap: 4, res: "tri", ct: 4,
      note: ["No attack. If Rebel Transports are the only Rebel ships left at the retreat step, they must retreat or are destroyed.", "حمله ندارد. اگر در مرحلهٔ Retreat تنها ناوهای شورشیِ باقی‌مانده Rebel Transport باشند، باید عقب‌نشینی کنند وگرنه نابود می‌شوند."] },
    { f: "reb", n: "Corellian Corvette", th: "space", c: "capital", b: 1, r: 1, hp: 2, hc: "r", cap: 2, res: "circ", ct: 4 },
    { f: "reb", n: "Mon Calamari Cruiser", th: "space", c: "capital", b: 1, r: 2, hp: 4, hc: "r", cap: 4, res: "sq", ct: 3 },
    { f: "reb", n: "Rebel Trooper", th: "ground", c: "ground", b: 1, r: 0, hp: 1, hc: "b", cap: 0, res: "tri", tr: 1, ct: 21 },
    { f: "reb", n: "Airspeeder", th: "ground", c: "ground", b: 1, r: 1, hp: 2, hc: "r", cap: 0, res: "circ", tr: 1, ct: 6 },
    { f: "reb", n: "Shield Generator", th: "ground", c: "structure", b: 0, r: 0, hp: 3, hc: "r", cap: 0, res: "sq", im: 1, ct: 3,
      note: ["At the start of each ground battle step, draw 1 ground tactic card.", "در شروع هر مرحلهٔ Ground battle، ۱ کارت تاکتیک زمینی بکشید."] },
    { f: "reb", n: "Ion Cannon", th: "ground", c: "structure", b: 0, r: 0, hp: 3, hc: "r", cap: 0, res: "sq", im: 1, ct: 3,
      note: ["During each space battle step, your opponent rolls 2 fewer red dice.", "در هر مرحلهٔ Space battle، حریف شما ۲ تاس قرمز کمتر می‌اندازد."] }
  ];
  var CLS = { fighter: ["Fighter", "Fighter (جنگنده)"], capital: ["Capital ship", "Capital ship (ناو سنگین)"], station: ["Space station", "Space station (ایستگاه فضایی)"], ground: ["Ground unit", "Ground unit (یگان زمینی)"], structure: ["Structure", "Structure (سازه)"] };
  function resIcon(u) {
    var col = u.res === "spec" ? "#3E9C93" : (u.th === "space" ? "var(--space)" : "var(--ground)");
    var id = u.res === "spec" ? "r-spec" : "r-" + u.res;
    return '<svg class="res" style="color:' + col + '" aria-hidden="true"><use href="#' + id + '"/></svg>';
  }
  function statChips(u) {
    var sq = function (v, c) { return v ? '<span class="sq ' + c + '">' + v + "</span>" : '<span class="sq none">–</span>'; };
    var hp = u.hp ? '<span class="hp ' + u.hc + '">' + u.hp + "</span>" : '<span class="hp none">–</span>';
    var cap = u.cap ? '<span class="cap" title="transport">' + u.cap + "</span>" : "";
    return '<span class="stats">' + resIcon(u) + sq(u.b, "b") + sq(u.r, "r") + hp + cap + "</span>";
  }

  /* units grid */
  (function () {
    var grid = $("#unitGrid"); if (!grid) return;
    var ff = "all", tf = "all";
    function render() {
      grid.innerHTML = U.filter(function (u) { return (ff === "all" || u.f === ff) && (tf === "all" || u.th === tf); }).map(function (u) {
        var props = [];
        props.push(L(u.th === "space" ? "Space" : "Ground", u.th === "space" ? "Space (فضا)" : "Ground (زمین)"));
        props.push(L(CLS[u.c][0], CLS[u.c][1]));
        if (u.tr) props.push(L("Needs transport", "Transport restriction (نیازمند حمل)"));
        if (u.im) props.push(L("Immobile", "Immobile (غیرمتحرک)"));
        if (u.nb) props.push(L("Card only", "فقط با کارت"));
        props.push(L("×" + u.ct + " in box", N(u.ct) + " عدد در جعبه"));
        var g = G[u.n];
        return '<div class="unit"><div class="unit-top"><div class="unit-name">' + esc(u.n) +
          (lang() === "fa" && g ? "<small>" + esc(g[0]) + "</small>" : "") +
          '</div><span class="tag ' + u.f + '">' + L(u.f === "emp" ? "Empire" : "Rebel", u.f === "emp" ? "امپراتوری" : "شورشی") + "</span></div>" +
          statChips(u) + '<div class="props">' + props.map(function (p) { return "<span>" + esc(p) + "</span>"; }).join("") + "</div>" +
          (u.note ? '<p class="ability">' + esc(L(u.note[0], u.note[1])) + "</p>" : "") + "</div>";
      }).join("");
    }
    $$("[data-uf]").forEach(function (b) { b.addEventListener("click", function () { ff = b.getAttribute("data-uf"); $$("[data-uf]").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); }); render(); }); });
    $$("[data-ut]").forEach(function (b) { b.addEventListener("click", function () { tf = b.getAttribute("data-ut"); $$("[data-ut]").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); }); render(); }); });
    renderers.push(render); render();
  })();

