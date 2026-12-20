  (function () {
    var box = $("#timeTool"); if (!box) return;
    var REC = [2, 3, 4, 5], BLD = [2, 4, 6, 8], t = 1, rep = 14, msg = "";
    var over = function () { return t === rep; };
    function render() {
      var h = "";
      for (var s = 1; s <= 16; s++) {
        var ic = "";
        if (REC.indexOf(s) >= 0) ic += '<svg style="color:#E3C35A" aria-label="recruit"><use href="#i-recruit"/></svg>'; else ic += "<span></span>";
        if (BLD.indexOf(s) >= 0) ic += '<svg style="color:var(--c-space)" aria-label="build"><use href="#i-build"/></svg>';
        var cls = "cell" + (s > 8 ? " unk" : "") + (s === t ? " now" : "") + (s === t && s === rep ? " both" : "");
        h += '<div class="' + cls + '"' + (s > 8 ? ' style="border-style:dashed"' : "") + '><div class="icons">' + ic + "</div>" + N(s) +
          (s === t ? '<i class="tok time"></i>' : "") + (s === rep ? '<i class="tok rep"></i>' : "") + "</div>";
      }
      $("#tTrack").innerHTML = h;
      var gap = rep - t;
      $("#tmOut").innerHTML = over() ?
        '<div class="verdict ok">' + L("The Rebels win", "شورشیان برنده شدند") + "</div><p>" + L("The reputation marker and the time marker share a space.", "Reputation marker و Time marker در یک خانه‌اند.") + "</p>" :
        '<div class="verdict neutral">' + L("Round " + t, "دور " + N(t)) + "</div><p>" + L("The markers are " + gap + " space(s) apart. Each round closes the gap by 1; each reputation point closes it by 1 more.", "فاصلهٔ دو نشانگر " + N(gap) + " خانه است. هر دور ۱ خانه و هر امتیاز Reputation ۱ خانهٔ دیگر آن را کم می‌کند.") + "</p>" + (msg ? "<p>" + msg + "</p>" : "");
      $("#tAdv").disabled = over(); $("#tGain").disabled = over(); $("#tLose").disabled = over() || rep >= 16;
    }
    $("#tAdv").addEventListener("click", function () {
      t++;
      var parts = [];
      if (REC.indexOf(t) >= 0) parts.push(L("Recruit: each player draws 2 action cards and recruits 1 leader.", "Recruit: هر بازیکن ۲ Action card می‌کشد و ۱ رهبر عضوگیری می‌کند."));
      if (BLD.indexOf(t) >= 0) parts.push(L("Build: one unit per resource icon in your loyal and subjugated systems.", "Build: به ازای هر Resource icon در منظومه‌های وفادار و Subjugated یک یگان."));
      if (t > 8) parts.push(L("Check your board for a recruit or build icon on space " + t + ".", "روی صفحهٔ خودتان ببینید خانهٔ " + N(t) + " نماد Recruit یا Build دارد یا نه."));
      if (!parts.length) parts.push(L("No icons on this space: just deploy (slide the queues).", "این خانه نمادی ندارد: فقط Deploy (لغزاندن صف‌ها)."));
      msg = parts.join(" "); render();
    });
    $("#tGain").addEventListener("click", function () { rep--; msg = L("An objective was scored: reputation moves one space toward the time marker.", "یک Objective امتیاز گرفت: Reputation marker یک خانه به سمت Time marker می‌رود."); render(); });
    $("#tLose").addEventListener("click", function () { if (rep < 16) rep++; msg = L("Reputation lost: the marker moves one space away from the time marker.", "Reputation از دست رفت: نشانگر یک خانه از Time marker دور می‌شود."); render(); });
    $("#tReset").addEventListener("click", function () { t = 1; rep = 14; msg = ""; render(); });
    renderers.push(render); render();
  })();

