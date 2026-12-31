/* Shared site menu (26 Dec 2026): builds the phone dropdown from the page's own nav links.
   Light/dark switch (26 Dec 2026, Dave approved u1798274886368): a round button in the header on every page,
   choice saved in localStorage ("dw-theme"). Dark stays the default. Light view v2 (linen) 26 Dec 2026.
   Luxury tab (Dave, 31 Dec 2026): added to the top menu of every page, after Map search. */
(function () {
  var root = document.documentElement, KEY = "dw-theme";
  function saved() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function apply(t) {
    if (t === "light") root.setAttribute("data-theme", "light"); else root.removeAttribute("data-theme");
    var m = document.querySelector('meta[name="theme-color"]'); if (m) m.setAttribute("content", t === "light" ? "#f3eee6" : "#1e1c1d");
  }
  apply(saved());

  var nav = document.querySelector("header.nav"); if (!nav) return;
  var right = nav.querySelector(".right"); var list = nav.querySelector("ul"); if (!right || !list) return;

  // Luxury tab
  if (!list.querySelector('a[href*="#/luxury"]')) {
    var me = document.querySelector('script[src*="assets/js/menu.js"]');
    var site = me ? new URL("../../", me.src).href : "";
    var onProps = /\/properties\/(index\.html)?$/.test(location.pathname);
    var li = document.createElement("li"), lx = document.createElement("a");
    lx.setAttribute("href", onProps ? "#/luxury" : site + "properties/#/luxury"); lx.textContent = "Luxury";
    if (onProps && /^#\/luxury/.test(location.hash)) {
      list.querySelectorAll("a.on").forEach(function (a) { a.classList.remove("on"); a.removeAttribute("aria-current"); });
      lx.classList.add("on");
    }
    li.appendChild(lx);
    var mapA = list.querySelector('a[href*="#/map"]'), after = mapA && mapA.closest("li");
    if (after) list.insertBefore(li, after.nextSibling); else list.appendChild(li);
  }

  var tbtn = document.createElement("button");
  tbtn.type = "button"; tbtn.className = "themeswitch"; tbtn.innerHTML = "<i></i>";
  function label() { var l = root.getAttribute("data-theme") === "light";
    tbtn.setAttribute("aria-label", l ? "Switch to dark view" : "Switch to light view"); tbtn.title = l ? "Dark view" : "Light view";
    tbtn.setAttribute("aria-pressed", l ? "true" : "false"); }
  label();
  tbtn.addEventListener("click", function () {
    var t = root.getAttribute("data-theme") === "light" ? "dark" : "light";
    apply(t); try { localStorage.setItem(KEY, t); } catch (e) {} label();
  });
  right.insertBefore(tbtn, right.firstChild);

  var btn = document.createElement("button");
  btn.type = "button"; btn.className = "burger"; btn.setAttribute("aria-label", "Menu");
  btn.setAttribute("aria-expanded", "false"); btn.setAttribute("aria-controls", "mmenu"); btn.innerHTML = "<i></i>";
  right.appendChild(btn);
  var panel = document.createElement("nav"); panel.className = "mmenu"; panel.id = "mmenu"; panel.setAttribute("aria-label", "Site menu");
  list.querySelectorAll("a").forEach(function (a) { var c = a.cloneNode(true); c.removeAttribute("style"); panel.appendChild(c); });
  var cta = right.querySelector(".btn:not(.keep)"); if (cta) { var hr = document.createElement("hr"); panel.appendChild(hr);
    var k = cta.cloneNode(true); k.className = "cta"; panel.appendChild(k); }
  nav.appendChild(panel);
  function set(open) { panel.classList.toggle("open", open); btn.setAttribute("aria-expanded", open ? "true" : "false"); }
  btn.addEventListener("click", function (e) { e.stopPropagation(); set(!panel.classList.contains("open")); });
  panel.addEventListener("click", function (e) { if (e.target.closest("a")) set(false); });
  document.addEventListener("click", function (e) { if (!panel.contains(e.target)) set(false); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") { set(false); btn.focus(); } });
  window.addEventListener("hashchange", function () { set(false); });
})();

/* Speed (27 Dec 2026): remember files between visits, and fetch the next page when a finger or mouse goes near its link. */
(function () {
  var me = document.querySelector('script[src*="assets/js/menu.js"]'); if (!me) return;
  var root = new URL("../../", me.src);
  if ("serviceWorker" in navigator && location.protocol === "https:") addEventListener("load", function () { navigator.serviceWorker.register(new URL("sw.js", root).href).catch(function () {}); });
  var seen = {};
  function warm(e) {
    var a = e.target.closest && e.target.closest("a[href]"); if (!a) return;
    var u = a.href.split("#")[0];
    if (seen[u] || u === location.href.split("#")[0] || u.indexOf(root.href) !== 0) return;
    seen[u] = 1; var l = document.createElement("link"); l.rel = "prefetch"; l.href = u; document.head.appendChild(l);
  }
  document.addEventListener("mouseover", warm, { passive: true });
  document.addEventListener("touchstart", warm, { passive: true });
})();
