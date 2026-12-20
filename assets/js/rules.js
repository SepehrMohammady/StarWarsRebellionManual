/* Rules: one topic on screen at a time, chosen by the address hash. */
(function () {
  "use strict";
  var S = window.SWR, $ = S.$, $$ = S.$$;
  var topics = $$(".topic"), links = $$("#topics a");
  if (!topics.length) return;

  function show(id, scroll) {
    var t = id ? document.getElementById(id) : null, inner = null;
    if (t && !t.classList.contains("topic")) { inner = t; t = t.closest(".topic"); }
    if (!t) t = topics[0];
    topics.forEach(function (x) { x.classList.toggle("on", x === t); });
    links.forEach(function (a) {
      if (a.getAttribute("href") === "#" + t.id) { a.setAttribute("aria-current", "true"); if (a.scrollIntoView && window.innerWidth <= 900) a.scrollIntoView({ block: "nearest", inline: "center" }); }
      else a.removeAttribute("aria-current");
    });
    S.store.set("swr.topic", t.id);
    if (inner) inner.scrollIntoView();
    else if (scroll) window.scrollTo(0, 0);
  }
  window.addEventListener("hashchange", function () { show(location.hash.slice(1), true); });
  show(location.hash.slice(1) || S.store.get("swr.topic"), false);
})();
