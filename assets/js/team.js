/* The people behind every home (Dave, 28 Dec 2026): Dave's own team cards, side by side in one row.
   Laptop: four across, Previous / Next to see the rest. Phone: swipe. Same list on Home, About us and Properties.
   31 Dec 2026 (Dave): the cards rotate slowly on their own, like the builder logos. They stop while a finger or
   mouse is on them and carry on a moment later. No movement for visitors who ask for reduced motion.
   31 Dec 2026 (Dave): rotation speed tripled (0.03 to 0.09 px per ms, about 90 px a second).
   Use: <div data-team data-root="../"></div> (data-root = path back to the site root). */
(function () {
  "use strict";
  var PEOPLE = [
    ["Shaik Salman", "Managing Director", "Client Relations and Investor Relations", "shaik-salman", "919663505055", "96635 05055"],
    ["Abdul Azeem", "Managing Director", "Sourcing and Portfolio Acquisition", "abdul-azeem", "919148502930", "91485 02930"],
    ["Abu Talha", "Managing Director", "Business Strategy and Deal Structuring", "abu-talha", "919148512930", "91485 12930"],
    ["Jathan Antony", "Business Development Manager", "10+ years in sales", "jathan-antony", "918904280680", "89042 80680"],
    ["Abdul Hafeez", "Sales Head", "3+ years experience", "abdul-hafeez", "919148013339", "91480 13339"],
    ["Shaik Sufiyan", "Sales Head", "3+ years in real estate sales", "shaik-sufiyan", "918095132500", "80951 32500"],
    ["Shaik Sayeed", "Operations Head", "4+ years in real estate", "shaik-sayeed", "917406070618", "74060 70618"],
    ["Mohammed Anas", "Backend Team", "4+ years in customer support", "mohammed-anas", "", ""]
  ];
  window.DW_PEOPLE = PEOPLE;   // also used by the free consultation tab in the enquiry pop-up
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  function cardHtml(p, root, copy) {
    var off = copy ? ' tabindex="-1"' : '';
    var act = p[4]
      ? '<a class="tm-btn" href="tel:+' + p[4] + '"' + off + '>Call ' + esc(p[5]) + '</a><a class="tm-btn ghost" href="https://wa.me/' + p[4] + '" target="_blank" rel="noopener"' + off + '>WhatsApp</a>'
      : '';
    return '<article class="tm-card' + (copy ? ' tm-copy' : '') + '"' + (copy ? ' aria-hidden="true"' : ' role="listitem" aria-label="' + esc(p[0]) + ', ' + esc(p[1]) + '"') + '>' +
      '<div class="tm-img"><img src="' + root + 'about/cards/' + p[3] + '.webp" width="1044" height="1507" loading="lazy" decoding="async" alt="' +
      (copy ? '' : esc(p[0] + ", " + p[1] + ", " + p[2] + (p[5] ? ". " + p[5] : ""))) + '"></div>' +
      '<div class="tm-act">' + act + '</div></article>';
  }

  function render(el) {
    if (!el || el.getAttribute("data-team-done")) return;
    el.setAttribute("data-team-done", "1");
    var root = el.getAttribute("data-root") || "";
    var still = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.classList.add("tm");
    el.innerHTML =
      '<div class="tm-rail' + (still ? '' : ' tm-auto') + '" tabindex="0" role="list" aria-label="Our team: swipe or scroll sideways">' +
      PEOPLE.map(function (p) { return cardHtml(p, root, false); }).join("") +
      (still ? '' : PEOPLE.map(function (p) { return cardHtml(p, root, true); }).join("")) +
      '</div>' +
      '<div class="tm-nav"><button type="button" class="tm-go" data-dir="-1">Previous</button><button type="button" class="tm-go" data-dir="1">Next</button></div>';

    var rail = el.querySelector(".tm-rail"), btns = el.querySelectorAll(".tm-go");
    var cards = rail.querySelectorAll(".tm-card");
    function step() { var c = cards[0]; return c ? c.getBoundingClientRect().width + parseFloat(getComputedStyle(rail).columnGap || 16) : 300; }

    // Reduced motion: the old Previous / Next behaviour with ends
    function ends() {
      if (!still) return;
      btns[0].disabled = rail.scrollLeft < 4;
      btns[1].disabled = rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 4;
    }

    // Slow rotation: the second copy of the cards makes the loop seamless
    var paused = false, resumeT = 0, pos = 0, last = 0;
    function half() { return rail.scrollWidth / 2; }
    function pause() { paused = true; clearTimeout(resumeT); }
    function resume(ms) { clearTimeout(resumeT); resumeT = setTimeout(function () { var h = half(); pos = h ? rail.scrollLeft % h : 0; paused = false; }, ms || 2500); }
    function tick(t) {
      var dt = last ? Math.min(64, t - last) : 0; last = t;
      if (!paused && !document.hidden && rail.isConnected && rail.scrollWidth > rail.clientWidth + 4) {
        var h = half();
        pos += dt * 0.09;
        if (pos >= h) pos -= h;
        rail.scrollLeft = pos;
      }
      if (rail.isConnected) requestAnimationFrame(tick);
    }
    if (!still) {
      rail.addEventListener("pointerenter", pause);
      rail.addEventListener("pointerleave", function () { resume(900); });
      rail.addEventListener("touchstart", pause, { passive: true });
      rail.addEventListener("touchend", function () { resume(3000); }, { passive: true });
      rail.addEventListener("focusin", pause);
      rail.addEventListener("focusout", function () { resume(); });
      requestAnimationFrame(tick);
    }

    el.addEventListener("click", function (e) {
      var b = e.target.closest(".tm-go"); if (!b) return;
      var shown = Math.max(1, Math.round(rail.clientWidth / step()));
      var dir = +b.getAttribute("data-dir");
      if (!still) {
        pause();
        var h = half(), target = rail.scrollLeft + step() * shown * dir;
        if (target < 0) { rail.scrollLeft += h; }   // wrap backwards through the copy
        rail.scrollBy({ left: step() * shown * dir, behavior: "smooth" });
        resume(4000);
        return;
      }
      rail.scrollBy({ left: step() * shown * dir, behavior: "auto" });
    });
    var raf = 0;
    rail.addEventListener("scroll", function () {
      if (!raf) raf = requestAnimationFrame(function () { raf = 0; ends(); });
    }, { passive: true });
    window.addEventListener("resize", ends);
    ends();
  }

  window.DW_TEAM = render;
  function init() { [].forEach.call(document.querySelectorAll("[data-team]"), render); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
