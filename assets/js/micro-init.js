/* DwellWell: switch on the Pipeline micro-interactions for this site's buttons, tabs, forms and photos. */
(function () {
  "use strict";
  if (!window.MI) return;
  function enhance(root) {
    root.querySelectorAll(".btn").forEach(function (b) { b.setAttribute("data-mi-magnetic", ""); });
    root.querySelectorAll(".photo.has-img").forEach(function (p) { p.classList.add("mi-skel"); });
    root.querySelectorAll(".seg").forEach(function (s) { s.setAttribute("data-mi-pill", "label|input:checked + label"); });
    root.querySelectorAll("nav.tabs").forEach(function (t) {
      if (t._miSpy) return; t._miSpy = 1;
      t.setAttribute("data-mi-pill", "a|a.on"); t.setAttribute("data-mi-pill-line", "");
      var links = [].slice.call(t.querySelectorAll("a[href^='#']"));
      if (links[0]) links[0].classList.add("on");
      function on(a) { links.forEach(function (l) { l.classList.toggle("on", l === a); }); if (t._miPlace) t._miPlace(a); }
      links.forEach(function (a) { a.addEventListener("click", function () { on(a); t._miHold = Date.now(); }); });
      if ("IntersectionObserver" in window) {
        var io = new IntersectionObserver(function (es) {
          if (Date.now() - (t._miHold || 0) < 900) return;
          es.forEach(function (e) { if (e.isIntersecting) { var a = links.filter(function (l) { return l.getAttribute("href") === "#" + e.target.id; })[0]; if (a) on(a); } });
        }, { rootMargin: "-35% 0px -55% 0px" });
        links.forEach(function (l) { var s = document.querySelector(l.getAttribute("href")); if (s) io.observe(s); });
      }
    });
    MI.scan(root);
  }
  // Button to Progress on the WhatsApp booking forms (after the form's own handler has opened WhatsApp).
  document.addEventListener("submit", function (e) {
    var f = e.target, btn = f.querySelector("button[type=submit]");
    setTimeout(function () {
      var err = f.querySelector("#form-error");
      if (!btn || (err && !err.hidden) || btn.getAttribute("aria-busy")) return;
      MI.progress(btn, { ms: 800, done: "WhatsApp opened ✓" });
    }, 0);
  });
  enhance(document);
  var app = document.getElementById("app"), t = 0;
  if (app) new MutationObserver(function () { clearTimeout(t); t = setTimeout(function () { enhance(app); }, 30); }).observe(app, { childList: true });
})();
