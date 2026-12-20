  (function () {
    var list = $("#qaList"); if (!list) return;
    var items = $$("details", list), cat = "all", input = $("#qaSearch");
    var norm = function (s) { return s.toLowerCase().replace(/[ً-ٰٟ]/g, "").replace(/‌/g, " "); };
    items.forEach(function (d) { d._t = norm(d.textContent); });
    function run() {
      var q = norm(input.value.trim()), n = 0;
      items.forEach(function (d) {
        var show = (cat === "all" || d.getAttribute("data-cat") === cat) && (!q || q.split(/\s+/).every(function (w) { return d._t.indexOf(w) >= 0; }));
        d.hidden = !show; if (show) n++;
        if (q && show) d.open = true;
      });
      $("#qaEmpty").hidden = n > 0;
      $("#qaCount").textContent = L(n + " of " + items.length, N(n) + " از " + N(items.length));
    }
    input.addEventListener("input", run);
    $$("#qaCats button").forEach(function (b) { b.addEventListener("click", function () { cat = b.getAttribute("data-cat"); $$("#qaCats button").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); }); run(); }); });
    renderers.push(run); run();
  })();

