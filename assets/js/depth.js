/* Hero depth (26 Dec 2026): the logo, headline and tagline drift at different depths with the cursor.
   Laptop and desktop only (fine pointer), off for reduced motion. */
(function () {
  if (!window.matchMedia("(pointer: fine)").matches || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var intro = document.getElementById("intro"); if (!intro) return;
  var layers = [[intro.querySelector(".badge"), 26], [intro.querySelector("h1"), 14], [intro.querySelector(":scope > p"), 8]];
  var raf = 0, x = 0, y = 0;
  function apply() { raf = 0; layers.forEach(function (l) { if (l[0]) l[0].style.transform = "translate3d(" + (x * l[1]) + "px," + (y * l[1]) + "px,0) rotateX(" + (-y * 4) + "deg) rotateY(" + (x * 4) + "deg)"; }); }
  window.addEventListener("mousemove", function (e) {
    if (window.scrollY > window.innerHeight * 0.6) return;
    x = (e.clientX / window.innerWidth - 0.5) * 2; y = (e.clientY / window.innerHeight - 0.5) * 2;
    if (!raf) raf = requestAnimationFrame(apply);
  }, { passive: true });
  document.addEventListener("mouseleave", function () { x = y = 0; if (!raf) raf = requestAnimationFrame(apply); });
})();
/* Hero buttons stop catching taps once the intro has faded out */
(function () {
  var c = document.querySelector(".hero-cta"); if (!c) return;
  function f() { c.style.pointerEvents = window.scrollY > window.innerHeight * 0.25 ? "none" : "auto"; }
  window.addEventListener("scroll", f, { passive: true }); f();
})();
