  (function () {
    var box = $("#walk"); if (!box) return;
    var D = function (c, f, used) { return { c: c, f: f, u: !!used }; };
    var steps = [
      { e: [[0, ""], [0, ""]], r: [[0, ""], [0, ""]], dice: [],
        t: ["The Empire activates Yavin with Darth Vader and moves in 1 TIE Fighter and 1 Star Destroyer. The Rebels have an X-wing and a Y-wing there, so a combat starts.", "امپراتوری Yavin را با Darth Vader فعال می‌کند و ۱ TIE Fighter و ۱ Star Destroyer وارد می‌کند. شورشیان آنجا یک X-wing و یک Y-wing دارند، پس نبرد شروع می‌شود."] },
      { e: [[0, ""], [0, ""]], r: [[0, ""], [0, ""]], dice: [],
        t: ["Step 1, Add leader: the Rebels add Jan Dodonna from their pool. Step 2: both leaders have space tactic value 2, so each side draws 2 space tactic cards. Nobody has ground units, so no ground cards.", "مرحلهٔ ۱، افزودن رهبر: شورشیان Jan Dodonna را از Leader Pool اضافه می‌کنند. مرحلهٔ ۲: ارزش تاکتیکی فضایی هر دو رهبر ۲ است، پس هر طرف ۲ کارت تاکتیک فضایی می‌کشد. هیچ‌کس یگان زمینی ندارد، پس کارت زمینی نه."] },
      { e: [[0, ""], [0, ""]], r: [[0, ""], [0, ""]], dice: [D("b", "hit"), D("b", "blank"), D("r", "spe"), D("r", "hit")],
        t: ["Space battle, the Empire attacks first (current player). TIE (1 black) + Star Destroyer (1 black, 2 red) = 2 black and 2 red dice.", "Space battle؛ اول امپراتوری (Current player) حمله می‌کند. TIE (۱ مشکی) + Star Destroyer (۱ مشکی، ۲ قرمز) = ۲ تاس مشکی و ۲ تاس قرمز."] },
      { e: [[0, ""], [0, ""]], r: [[1, ""], [1, ""]], dice: [D("b", "hit"), D("b", "blank"), D("r", "spe", 1), D("r", "hit"), { card: "Onslaught" }],
        t: ["Combat action: the Empire spends the red Special to play the tactic card “Onslaught” (it has the special icon): deal 1 damage to up to 2 different ships. One damage goes on the X-wing and one on the Y-wing.", "Combat action: امپراتوری Special قرمز را خرج می‌کند تا کارت تاکتیک «Onslaught» را بازی کند (نماد Special دارد): ۱ آسیب به حداکثر ۲ ناو متفاوت. یک آسیب به X-wing و یکی به Y-wing."] },
      { e: [[0, ""], [0, ""]], r: [[1, ""], [2, ""]], dice: [D("b", "hit", 1), D("b", "blank"), D("r", "spe", 1), D("r", "hit"), { card: "Onslaught" }],
        t: ["Assign damage: the black Hit goes on the Y-wing (black health). The red Hit can't be assigned: both Rebel ships are fighters with black health.", "تخصیص آسیب: Hit مشکی به Y-wing (Health مشکی) می‌رسد. Hit قرمز قابل تخصیص نیست: هر دو ناو شورشی Fighter با Health مشکی‌اند."] },
      { e: [[0, ""], [0, ""]], r: [[1, "blk"], [2, "doom"]], dice: [D("b", "hit", 1), D("b", "blank"), D("r", "spe", 1), D("r", "hit"), { card: "Defensive Formation" }],
        t: ["Block: the Rebels play “Defensive Formation” and block the 1 damage on the X-wing. The Y-wing has lethal damage: it goes on the faction sheet and will be destroyed at the end of this step, but it still attacks this round.", "Block: شورشیان «Defensive Formation» را بازی می‌کنند و ۱ آسیبِ X-wing را دفع می‌کنند. آسیب Y-wing کشنده است: روی Faction sheet می‌رود و در پایان همین مرحله نابود می‌شود، اما در این دور هنوز حمله می‌کند."] },
      { e: [[0, ""], [0, ""]], r: [[0, ""], [2, "doom"]], dice: [D("b", "dir"), D("r", "blank")],
        t: ["Now the Rebels attack with their ships: X-wing (1 black) + Y-wing (1 red). They roll a black Direct Hit and a red blank and take no combat actions.", "حالا شورشیان با ناوهایشان حمله می‌کنند: X-wing (۱ مشکی) + Y-wing (۱ قرمز). یک Direct Hit مشکی و یک خالی قرمز می‌آورند و Combat action انجام نمی‌دهند."] },
      { e: [[1, "doom"], [0, ""]], r: [[0, ""], [2, "doom"]], dice: [D("b", "dir", 1), D("r", "blank")],
        t: ["The black Direct Hit goes on the TIE Fighter. The Empire doesn't block, so the TIE has lethal damage.", "Direct Hit مشکی به TIE Fighter می‌رسد. امپراتوری دفع نمی‌کند، پس آسیب TIE کشنده است."] },
      { e: [[1, "dead"], [0, ""]], r: [[0, ""], [2, "dead"]], dice: [],
        t: ["End of the space battle step: the Y-wing and the TIE Fighter are destroyed and go back to the supply. There are no ground units, so on to the retreat step. If nobody retreats, the Star Destroyer and the X-wing fight another round.", "پایان مرحلهٔ Space battle: Y-wing و TIE Fighter نابود می‌شوند و به Supply برمی‌گردند. یگان زمینی نیست، پس سراغ مرحلهٔ Retreat. اگر کسی عقب ننشیند، Star Destroyer و X-wing یک دور دیگر می‌جنگند."] }
    ];
    var EMP = [{ n: "TIE Fighter", hp: 1, hc: "b" }, { n: "Star Destroyer", hp: 4, hc: "r" }];
    var REB = [{ n: "X-wing", hp: 1, hc: "b" }, { n: "Y-wing", hp: 1, hc: "b" }];
    var i = 0;
    function fleet(list, st) {
      return list.map(function (u, k) {
        var d = st[k][0], s = st[k][1];
        var cls = s === "dead" ? "dead" : s === "doom" ? "doomed" : "";
        var marks = ""; for (var j = 0; j < d; j++) marks += "<i></i>";
        if (s === "blk") marks = '<i class="blk" title="blocked"></i>';
        return '<div class="ship ' + cls + '"><span class="hp ' + u.hc + '">' + u.hp + '</span><span class="nm">' + u.n + '</span><span class="dmg">' + marks + "</span></div>";
      }).join("");
    }
    function render() {
      var s = steps[i];
      $("#wtEmp").innerHTML = fleet(EMP, s.e);
      $("#wtReb").innerHTML = fleet(REB, s.r);
      $("#wtDice").innerHTML = s.dice.length ? s.dice.map(function (d) {
        if (d.card) return '<span class="tag both" style="font-size:.72rem">' + esc(d.card) + "</span>";
        var ic = { hit: "i-hit", dir: "i-direct", spe: "i-special", blank: "i-blank" }[d.f];
        return '<span class="die sm ' + d.c + (d.u ? " used" : "") + '"><svg aria-hidden="true"><use href="#' + ic + '"/></svg></span>';
      }).join("") : '<span class="muted small">—</span>';
      $("#wtNum").textContent = L("STEP " + (i + 1) + " / " + steps.length, "مرحلهٔ " + N(i + 1) + " از " + N(steps.length));
      $("#wtTxt").textContent = L(s.t[0], s.t[1]);
      $("#wtPrev").disabled = i === 0; $("#wtNext").disabled = i === steps.length - 1;
      $("#wtPips").innerHTML = steps.map(function (_, k) { return "<i" + (k <= i ? ' class="on"' : "") + "></i>"; }).join("");
    }
    $("#wtPrev").addEventListener("click", function () { if (i > 0) { i--; render(); } });
    $("#wtNext").addEventListener("click", function () { if (i < steps.length - 1) { i++; render(); } });
    renderers.push(render); render();
  })();

