  (function () {
    var body = $("#glBody"); if (!body) return;
    var input = $("#glSearch");
    var keys = Object.keys(G).sort(function (a, b) { return a.toLowerCase() < b.toLowerCase() ? -1 : 1; });
    function render() {
      var q = (input.value || "").trim().toLowerCase();
      body.innerHTML = keys.filter(function (k) { var g = G[k]; return !q || (k + " " + g.join(" ")).toLowerCase().indexOf(q) >= 0; }).map(function (k) {
        var g = G[k];
        return '<tr><td dir="ltr" style="white-space:nowrap"><strong>' + esc(k) + "</strong></td><td>" + esc(g[0]) + "</td><td>" + esc(L(g[2], g[1])) + "</td></tr>";
      }).join("");
    }
    input.addEventListener("input", render);
    renderers.push(render); render();
  })();

