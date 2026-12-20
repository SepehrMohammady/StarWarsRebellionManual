/* Home: seat chooser and game status. */
(function () {
  "use strict";
  var S = window.SWR, $ = S.$, $$ = S.$$, L = S.L, N = S.N;
  var confirmReset = false;

  function renderSeat() {
    var p = S.profile();
    $$("#seats .seatcard").forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-side") === p.side)); });
    $$("#optPlayers button").forEach(function (b) { b.setAttribute("aria-pressed", String(+b.getAttribute("data-v") === p.players)); });
    $$("#optRole button").forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-v") === p.role)); });
    $$("#optMode button").forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-v") === p.mode)); });
    var note = "";
    if (p.players === 3) note = L("Three players: one player is the Rebels and plays both roles; the other two split the Empire as Admiral and General.", "سه نفره: یک نفر شورشیان است و هر دو نقش را بازی می‌کند؛ دو نفر دیگر امپراتوری را به‌صورت Admiral و General تقسیم می‌کنند.");
    else if (p.players === 4) note = L("Four players: each side has an Admiral (blue leaders, space battles, building) and a General (orange leaders, ground battles, mission hand).", "چهار نفره: هر طرف یک Admiral (رهبران آبی، نبرد فضایی، ساخت) و یک General (رهبران نارنجی، نبرد زمینی، دست Mission) دارد.");
    else note = L("Two players: each player controls a whole faction.", "دو نفره: هر بازیکن کل یک جناح را کنترل می‌کند.");
    $("#seatNote").textContent = note;
  }

  function renderStatus() {
    var g = S.game(), el = $("#status");
    var phases = [L("Assignment Phase", "Assignment Phase"), L("Command Phase", "Command Phase"), L("Refresh Phase", "Refresh Phase")];
    var fresh = g.round === 1 && g.rep === 14 && g.phase === 0 && !Object.keys(g.checks || {}).length;
    var html = '<div><span class="lbl">' + L("Round", "دور") + '</span><span class="big">' + N(g.round) + "</span></div>" +
      '<div><span class="lbl">' + L("Reputation marker", "Reputation marker") + '</span><span class="big">' + N(g.rep) + "</span></div>" +
      '<div><span class="lbl">' + L("Phase", "فاز") + '</span><span class="big" style="font-size:1.1rem">' + (g.over ? L("Game over", "بازی تمام شد") : phases[g.phase]) + "</span></div>" +
      '<div class="grow"></div>';
    if (confirmReset) html += '<div class="confirm"><span>' + L("Start a new game? The round, the map and the battle notes will be cleared.", "بازی جدید شروع شود؟ دور، نقشه و یادداشت‌های نبرد پاک می‌شوند.") + '</span><button class="button sm primary" type="button" id="resetYes">' + L("Yes, new game", "بله، بازی جدید") + '</button><button class="button sm" type="button" id="resetNo">' + L("Cancel", "انصراف") + "</button></div>";
    else html += '<div class="row"><a class="button primary" href="' + (fresh ? "setup.html" : "play.html") + '">' + (fresh ? L("Start with setup", "شروع با چیدمان") : L("Continue the round", "ادامهٔ دور")) + '</a><button class="button" type="button" id="resetAsk">' + L("New game", "بازی جدید") + "</button></div>";
    el.innerHTML = html;
  }

  document.addEventListener("click", function (e) {
    var b = e.target.closest ? e.target.closest("button") : null;
    if (!b) return;
    if (b.classList.contains("seatcard")) S.setProfile({ side: b.getAttribute("data-side") });
    else if (b.parentNode.id === "optPlayers") { var n = +b.getAttribute("data-v"); S.setProfile({ players: n, role: n === 2 ? "both" : S.profile().role }); }
    else if (b.parentNode.id === "optRole") S.setProfile({ role: b.getAttribute("data-v") });
    else if (b.parentNode.id === "optMode") S.setProfile({ mode: b.getAttribute("data-v") });
    else if (b.id === "resetAsk") { confirmReset = true; renderStatus(); }
    else if (b.id === "resetNo") { confirmReset = false; renderStatus(); }
    else if (b.id === "resetYes") {
      confirmReset = false; S.resetGame(); S.store.del("swr.galaxy"); S.store.del("swr.setup");
      renderStatus(); S.toast(L("New game ready.", "بازی جدید آماده است."));
    }
  });
  S.on("profile", renderSeat);
  S.on("lang", function () { renderSeat(); renderStatus(); });
  S.on("game", renderStatus);
  renderSeat(); renderStatus();
})();
