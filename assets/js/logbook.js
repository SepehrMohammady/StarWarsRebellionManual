/* Logbook: a digital copy of the paper game log. Entries live in this browser; they can be saved to a file. */
(function () {
  "use strict";
  var S = window.SWR, $ = S.$, $$ = S.$$, L = S.L, N = S.N, esc = S.esc, D = S.D, I = S.IMG;
  var SYS = D.SYSTEMS.filter(function (s) { return s.id !== "coruscant"; }).slice().sort(function (a, b) { return a.n < b.n ? -1 : 1; });
  var COLS = [["s", "mk-subjugation.png", "Subjugated", "Subjugated"], ["i", "mk-imperial-loyalty.png", "Imperial loyalty", "Imperial loyalty"], ["d", "mk-destroyed.png", "Destroyed", "Destroyed"], ["r", "mk-rebel-loyalty.png", "Rebel loyalty", "Rebel loyalty"], ["b", "mk-reputation.png", "Rebel base", "Rebel base"]];
  var KEYS = [["", "—"], ["x", "Recruited"], ["C", "C · Captured"], ["R", "R · Rescued"], ["CN", "CN · Carbonite"], ["DS", "DS · Dark Side"], ["E", "E · Eliminated"]];
  var games = S.store.json("swr.logbook", []);
  var draft = null, confirmDel = "";
  var save = function () { S.store.setJson("swr.logbook", games); };
  var today = function () { var d = new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };

  function blank() {
    var g = S.game(), ctrl = (S.store.json("swr.galaxy", {}) || {}).ctrl || {}, sys = {};
    Object.keys(ctrl).forEach(function (id) { var c = ctrl[id]; if (id === "coruscant") return; sys[id] = { s: !!c.s, i: c.l === "imp", r: c.l === "reb", d: !!c.dest, b: false }; });
    return { id: "g" + Date.now(), date: today(), num: games.length + 1, impA: "", impG: "", rebA: "", rebG: "", winner: g.over || "", time: g.round, rep: g.rep, sys: sys, dsA: false, dsB: false, leaders: {}, notes: "" };
  }
  var fld = function (id, label, val, type, extra) { return '<div class="fld"><label for="' + id + '">' + label + '</label><input id="' + id + '" data-f="' + id.slice(2) + '" type="' + (type || "text") + '" value="' + esc(val == null ? "" : val) + '" ' + (extra || "") + "></div>"; };

  function form() {
    var host = $("#lgForm");
    if (!draft) { host.innerHTML = ""; return; }
    var d = draft, team = S.profile().players > 2;
    var half = Math.ceil(SYS.length / 2);
    var grid = function (list) {
      return '<div class="tbl" style="margin:0"><table><thead><tr><th>' + L("System", "منظومه") + "</th>" + COLS.map(function (c) { return '<th style="text-align:center" title="' + c[2] + '"><img class="mk sm" src="' + I + c[1] + '" alt="' + c[2] + '">' + (c[0] === "b" ? "<br>RB" : "") + "</th>"; }).join("") + "</tr></thead><tbody>" +
        list.map(function (s) { var v = d.sys[s.id] || {}; return "<tr><td><span class=\"sysname\">" + s.n + "</span></td>" + COLS.map(function (c) { return '<td style="text-align:center"><input type="checkbox" aria-label="' + s.n + " " + c[2] + '" data-sys="' + s.id + '" data-col="' + c[0] + '"' + (v[c[0]] ? " checked" : "") + ' style="width:1.15rem;height:1.15rem;accent-color:var(--accent)"></td>'; }).join("") + "</tr>"; }).join("") + "</tbody></table></div>";
    };
    var leaders = function (side) {
      return '<div class="leadergrid">' + D.LEADERS[side].rec.map(function (n) { return "<label><span>" + n + '</span><select data-leader="' + esc(n) + '">' + KEYS.map(function (k) { return '<option value="' + k[0] + '"' + ((d.leaders[n] || "") === k[0] ? " selected" : "") + ">" + k[1] + "</option>"; }).join("") + "</select></label>"; }).join("") + "</div>";
    };
    host.innerHTML = '<section class="stage" id="new" style="margin-bottom:1.5rem"><div class="stage-head"><span class="num">' + L("GAME ", "بازی ") + N(d.num) + "</span><h2>" + L("Game record", "ثبت بازی") + '</h2></div><div class="stage-body">' +
      '<div class="form">' + fld("lgdate", L("Date", "تاریخ"), d.date, "date") + fld("lgnum", L("Game number", "شمارهٔ بازی"), d.num, "number", 'min="1"') +
      fld("lgtime", L("End time # (time marker)", "End Time # (خانهٔ Time marker)"), d.time, "number", 'min="1" max="16"') + fld("lgrep", L("Reputation # (reputation marker)", "Reputation # (خانهٔ Reputation marker)"), d.rep, "number", 'min="1" max="16"') + "</div>" +
      '<div class="form" style="margin-top:.8rem">' + fld("lgimpA", '<img class="mk sm" src="' + I + 'mk-imperial-loyalty.png" alt=""> ' + (team ? "Empire · Admiral" : L("Imperial player", "بازیکن امپراتوری")), d.impA) + (team ? fld("lgimpG", "Empire · General", d.impG) : "") +
      fld("lgrebA", '<img class="mk sm" src="' + I + 'mk-rebel-loyalty.png" alt=""> ' + (team ? "Rebels · Admiral" : L("Rebel player", "بازیکن شورشی")), d.rebA) + (team ? fld("lgrebG", "Rebels · General", d.rebG) : "") + "</div>" +
      '<div class="optrow"><span>' + L("Victorious side", "طرف پیروز") + '</span><div class="toggles" style="margin:0"><button class="tg" type="button" data-win="emp" aria-pressed="' + (d.winner === "emp") + '"><img src="' + I + 'mk-imperial-loyalty.png" alt="">Galactic Empire</button><button class="tg" type="button" data-win="reb" aria-pressed="' + (d.winner === "reb") + '"><img src="' + I + 'mk-rebel-loyalty.png" alt="">Rebel Alliance</button></div>' +
      "<span>" + L("Destroyed Death Stars", "Death Starهای نابودشده") + '</span><div class="toggles" style="margin:0"><button class="tg" type="button" data-ds="dsA" aria-pressed="' + !!d.dsA + '">A</button><button class="tg" type="button" data-ds="dsB" aria-pressed="' + !!d.dsB + '">B</button></div></div>' +
      '<h4 class="sub" style="color:var(--accent);margin-top:1.2rem">' + L("The galaxy at the end", "وضعیت کهکشان در پایان") + '</h4><div class="g2">' + grid(SYS.slice(0, half)) + grid(SYS.slice(half)) + "</div>" +
      '<h4 class="sub" style="color:var(--accent);margin-top:1.2rem">' + L("Empire leaders recruited", "رهبران Recruit شدهٔ امپراتوری") + "</h4>" + leaders("emp") +
      '<h4 class="sub" style="color:var(--accent);margin-top:1.2rem">' + L("Rebel leaders recruited", "رهبران Recruit شدهٔ شورشیان") + "</h4>" + leaders("reb") +
      '<p class="small muted">' + L("Leader key: C = Captured, R = Rescued, CN = Carbonite, DS = Dark Side, E = Eliminated.", "راهنما: C = Captured، R = Rescued، CN = Carbonite، DS = Dark Side، E = Eliminated.") + "</p>" +
      '<div class="fld wide" style="margin-top:.6rem"><label for="lgnotes">' + L("Game highlights", "لحظه‌های مهم بازی") + '</label><textarea id="lgnotes" data-f="notes" rows="4">' + esc(d.notes) + "</textarea></div>" +
      '</div><div class="stage-foot"><button class="button" type="button" id="lgCancel">' + L("Cancel", "انصراف") + '</button><button class="button primary" type="button" id="lgSave">' + L("Save this game", "ذخیرهٔ این بازی") + "</button></div></section>";
  }

  function list() {
    $("#lgCount").textContent = games.length ? L(games.length + " game(s)", N(games.length) + " بازی") : "";
    var reb = games.filter(function (g) { return g.winner === "reb"; }).length, emp = games.filter(function (g) { return g.winner === "emp"; }).length;
    $("#lgList").innerHTML = (games.length ? '<div class="statusbar"><div><span class="lbl">Rebel Alliance</span><span class="big">' + N(reb) + '</span></div><div><span class="lbl">Galactic Empire</span><span class="big">' + N(emp) + "</span></div></div>" : "") +
      (games.length ? games.slice().sort(function (a, b) { return (b.num || 0) - (a.num || 0); }).map(function (g) {
        var base = Object.keys(g.sys || {}).filter(function (k) { return g.sys[k].b; }).map(function (k) { var s = D.SYSTEMS.filter(function (x) { return x.id === k; })[0]; return s ? s.n : k; });
        var rec = Object.keys(g.leaders || {}).filter(function (k) { return g.leaders[k]; });
        var w = g.winner === "reb" ? "mk-rebel-loyalty.png" : g.winner === "emp" ? "mk-imperial-loyalty.png" : "mk-time.png";
        return '<div class="game"><img class="w" src="' + I + w + '" alt=""><div><h4>' + L("Game ", "بازی ") + N(g.num) + " · " + esc(g.date || "") + " · " + (g.winner === "reb" ? L("Rebel Alliance won", "Rebel Alliance برد") : g.winner === "emp" ? L("Galactic Empire won", "Galactic Empire برد") : L("no winner recorded", "برنده ثبت نشده")) + "</h4><p>" +
          [g.impA || g.impG ? "Empire: " + esc([g.impA, g.impG].filter(Boolean).join(", ")) : "", g.rebA || g.rebG ? "Rebels: " + esc([g.rebA, g.rebG].filter(Boolean).join(", ")) : "",
            L("time ", "زمان ") + N(g.time) + L(", reputation ", "، Reputation ") + N(g.rep), base.length ? L("base: ", "پایگاه: ") + base.join(", ") : "", rec.length ? N(rec.length) + L(" leaders recruited", " رهبر Recruit شده") : ""].filter(Boolean).join(" · ") +
          (g.notes ? "<br>" + esc(g.notes) : "") + "</p></div>" +
          '<div class="acts row">' + (confirmDel === g.id ? '<span class="confirm">' + L("Delete this record?", "این مورد حذف شود؟") + '<button class="button sm primary" type="button" data-del="' + g.id + '">' + L("Delete", "حذف") + '</button><button class="button sm" type="button" data-delno="1">' + L("Keep", "نگه‌دار") + "</button></span>" :
            '<button class="button sm" type="button" data-edit="' + g.id + '">' + L("Open", "باز کردن") + '</button><button class="button sm ghost" type="button" data-askdel="' + g.id + '">' + L("Delete", "حذف") + "</button>") + "</div></div>";
      }).join("") : '<div class="empty">' + L("No games recorded yet. After a game, press “New entry”: the end time and reputation are filled in from the round companion, and the galaxy from the map.", "هنوز بازی‌ای ثبت نشده. پس از بازی «ثبت بازی جدید» را بزنید: زمان پایان و Reputation از همراه دور بازی و وضعیت کهکشان از نقشه پر می‌شود.") + "</div>");
  }
  function render() { form(); list(); }

  document.addEventListener("click", function (e) {
    var b = e.target.closest ? e.target.closest("button") : null;
    if (!b) return;
    if (b.id === "lgNew") { draft = blank(); render(); $("#lgForm").scrollIntoView(); }
    else if (b.id === "lgCancel") { draft = null; render(); }
    else if (b.id === "lgSave") {
      var i = games.findIndex(function (g) { return g.id === draft.id; });
      if (i >= 0) games[i] = draft; else games.push(draft);
      save(); draft = null; render(); S.toast(L("Game saved.", "بازی ذخیره شد."));
    }
    else if (b.hasAttribute("data-win")) { draft.winner = draft.winner === b.getAttribute("data-win") ? "" : b.getAttribute("data-win"); form(); }
    else if (b.hasAttribute("data-ds")) { var k = b.getAttribute("data-ds"); draft[k] = !draft[k]; form(); }
    else if (b.hasAttribute("data-edit")) { var g = games.filter(function (x) { return x.id === b.getAttribute("data-edit"); })[0]; draft = JSON.parse(JSON.stringify(g)); render(); $("#lgForm").scrollIntoView(); }
    else if (b.hasAttribute("data-askdel")) { confirmDel = b.getAttribute("data-askdel"); list(); }
    else if (b.hasAttribute("data-delno")) { confirmDel = ""; list(); }
    else if (b.hasAttribute("data-del")) { games = games.filter(function (x) { return x.id !== b.getAttribute("data-del"); }); confirmDel = ""; save(); list(); S.toast(L("Record deleted.", "مورد حذف شد.")); }
    else if (b.id === "lgExport") {
      if (!games.length) { S.toast(L("Nothing to save yet.", "هنوز چیزی برای ذخیره نیست.")); return; }
      var a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([JSON.stringify({ app: "star-wars-rebellion-manual", games: games }, null, 1)], { type: "application/json" }));
      a.download = "rebellion-logbook.json"; document.body.appendChild(a); a.click(); a.remove();
    }
  });
  document.addEventListener("input", function (e) {
    var t = e.target; if (!draft || !t.closest || !t.closest("#lgForm")) return;
    if (t.hasAttribute("data-f")) { var k = t.getAttribute("data-f"); draft[k] = t.type === "number" ? +t.value : t.value; }
  });
  document.addEventListener("change", function (e) {
    var t = e.target;
    if (t.id === "lgImport" && t.files && t.files[0]) {
      var r = new FileReader();
      r.onload = function () {
        try {
          var data = JSON.parse(r.result), arr = Array.isArray(data) ? data : data.games;
          if (!Array.isArray(arr)) throw new Error("no games");
          var have = {}; games.forEach(function (g) { have[g.id] = 1; });
          var added = 0; arr.forEach(function (g) { if (g && g.id && !have[g.id]) { games.push(g); added++; } });
          save(); render(); S.toast(L(added + " game(s) added.", N(added) + " بازی افزوده شد."));
        } catch (err) { S.toast(L("That file is not a logbook file.", "این فایل، فایل دفتر بازی نیست.")); }
        t.value = "";
      };
      r.readAsText(t.files[0]);
      return;
    }
    if (!draft || !t.closest || !t.closest("#lgForm")) return;
    if (t.hasAttribute("data-sys")) { var id = t.getAttribute("data-sys"); draft.sys[id] = draft.sys[id] || {}; draft.sys[id][t.getAttribute("data-col")] = t.checked; }
    else if (t.hasAttribute("data-leader")) draft.leaders[t.getAttribute("data-leader")] = t.value;
  });
  /* the "Load from a file" control is a label; make it work from the keyboard too */
  document.addEventListener("keydown", function (e) {
    if ((e.key === "Enter" || e.key === " ") && e.target.matches && e.target.matches('label[for="lgImport"]')) { e.preventDefault(); $("#lgImport").click(); }
  });
  S.on("lang", render); S.on("profile", form);
  if (location.hash === "#new") draft = blank();
  render();
})();
