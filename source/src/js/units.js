/* Units: the printed faction-sheet row for every unit, with a plain-language reading of it. */
(function () {
  "use strict";
  var S = window.SWR, $ = S.$, $$ = S.$$, L = S.L, N = S.N, D = S.D, I = S.IMG, G = S.G;
  var side = S.profile().side, ff = side === "both" ? "all" : side, tf = "all";
  var CLS = { fighter: ["Fighter", "Fighter"], capital: ["Capital ship", "Capital ship"], station: ["Space station", "Space station"], ground: ["Ground unit", "Ground unit"], structure: ["Structure", "Structure"] };
  var sysWith = function (code) { return D.SYSTEMS.filter(function (s) { return s.r.indexOf(code) >= 0; }); };
  var names = function (list) { return list.map(function (s) { return '<span class="sysname">' + s.n + "</span>"; }).join(" "); };

  function lines(u) {
    var out = [], col = function (c) { return c === "b" ? L("black", "مشکی") : L("red", "قرمز"); };
    if (u.b || u.r) out.push(L("Rolls ", "می‌اندازد: ") + [u.b ? N(u.b) + " " + S.die("b", "", "sm") : "", u.r ? N(u.r) + " " + S.die("r", "", "sm") : ""].filter(Boolean).join(" + "));
    else out.push(L("Rolls no dice.", "تاس نمی‌اندازد."));
    if (u.hp) out.push(L("Health " + u.hp + " (" + col(u.hc) + "): damaged by a " + col(u.hc) + " Hit or any Direct Hit.", "Health " + N(u.hp) + " (" + col(u.hc) + "): با Hit " + col(u.hc) + " یا هر Direct Hit آسیب می‌بیند."));
    else out.push(L("No health: it can never be damaged.", "Health ندارد: هرگز آسیب نمی‌بیند."));
    if (u.cap) out.push(L("Carries up to " + u.cap + " ground units or TIE Fighters.", "تا " + N(u.cap) + " یگان زمینی یا TIE Fighter حمل می‌کند."));
    if (u.tr) out.push(L("Moves only with a ship that has transport capacity leaving the same system.", "فقط همراه ناوی با Transport capacity که از همان منظومه خارج می‌شود حرکت می‌کند."));
    if (u.im) out.push(L("Immobile: never moves.", "Immobile: هرگز حرکت نمی‌کند."));
    if (u.note) out.push(L(u.note[0], u.note[1]));
    if (u.nb) out.push(L("Not built from systems: it only arrives through card abilities.", "از منظومه‌ها ساخته نمی‌شود: فقط با توانایی کارت‌ها وارد می‌شود."));
    else { var sy = sysWith(u.rc); out.push(S.res(u.rc, "sm") + " " + L("Built in: ", "ساخته می‌شود در: ") + names(sy) + (u.f === "reb" && (u.rc === "bt" || u.rc === "ot") ? ' <span class="sysname">Rebel Base</span>' : "")); }
    return out;
  }
  function render() {
    $$("#unF button").forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-v") === ff)); });
    $$("#unT button").forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-v") === tf)); });
    $$("#unSheets figure").forEach(function (f) { f.hidden = ff !== "all" && f.getAttribute("data-f") !== ff; });
    $("#unGrid").innerHTML = D.UNITS.filter(function (u) { return (ff === "all" || u.f === ff) && (tf === "all" || u.th === tf); }).map(function (u) {
      var g = G[u.n];
      return '<div class="unit"><img class="unitrow" src="' + I + "unit-" + u.slug + '.png" alt="' + u.n + ' row on the faction sheet" loading="lazy">' +
        '<div class="unit-top"><div class="unit-name">' + u.n + (S.lang() === "fa" && g ? "<small>" + g[0] + "</small>" : "") + '</div><span class="tag ' + u.f + '">' + (u.f === "emp" ? "Empire" : "Rebels") + "</span></div>" +
        '<div class="props"><span>' + L(u.th === "space" ? "Space" : "Ground", u.th === "space" ? "فضا" : "زمین") + "</span><span>" + CLS[u.c][0] + "</span><span>" + L("×" + u.ct + " in the box", N(u.ct) + " عدد در جعبه") + "</span></div>" +
        '<ul class="small" style="margin:0;padding-inline-start:1.1rem;max-width:none">' + lines(u).map(function (x) { return "<li>" + x + "</li>"; }).join("") + "</ul></div>";
    }).join("");
    $("#unBuilds").innerHTML = ["bt", "bc", "bs", "ot", "oc", "os"].map(function (c) {
      return "<tr><td>" + S.res(c, "lg") + "</td><td>" + D.BUILDS[c].emp.join(" / ") + "</td><td>" + D.BUILDS[c].reb.join(" / ") + "</td><td>" + names(sysWith(c)) + (c === "bt" || c === "ot" ? ' <span class="sysname">Rebel Base</span>' : "") + "</td></tr>";
    }).join("");
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest ? e.target.closest("#unF button,#unT button") : null;
    if (!b) return;
    if (b.parentNode.id === "unF") ff = b.getAttribute("data-v"); else tf = b.getAttribute("data-v");
    render();
  });
  S.on("lang", render);
  S.on("profile", function (p) { ff = p.side === "both" ? "all" : p.side; render(); });
  render();
})();
