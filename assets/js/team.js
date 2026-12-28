/* The people behind every home (Dave, 28 Dec 2026): Dave's own team cards, side by side in one row.
   Laptop: four across, Previous / Next to see the rest. Phone: swipe. Same list on Home, About us and Properties.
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
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  function render(el) {
    if (!el || el.getAttribute("data-team-done")) return;
    el.setAttribute("data-team-done", "1");
    var root = el.getAttribute("data-root") || "";
    el.classList.add("tm");
    el.innerHTML =
      '<div class="tm-rail" tabindex="0" role="list" aria-label="Our team: swipe or scroll sideways">' +
      PEOPLE.map(function (p) {
        var act = p[4]
          ? '<a class="tm-btn" href="tel:+' + p[4] + '">Call ' + esc(p[5]) + '</a><a class="tm-btn ghost" href="https://wa.me/' + p[4] + '" target="_blank" rel="noopener">WhatsApp</a>'
          : '';
        return '<article class="tm-card" role="listitem" aria-label="' + esc(p[0]) + ', ' + esc(p[1]) + '">' +
          '<div class="tm-img"><img src="' + root + 'about/cards/' + p[3] + '.webp" width="1044" height="1507" loading="lazy" decoding="async" alt="' +
          esc(p[0] + ", " + p[1] + ", " + p[2] + (p[5] ? ". " + p[5] : "")) + '"></div>' +
          '<div class="tm-act">' + act + '</div></article>';
      }).join("") +
      '</div>' +
      '<div class="tm-nav"><button type="button" class="tm-go" data-dir="-1">Previous</button><span class="tm-count" aria-live="polite"></span><button type="button" class="tm-go" data-dir="1">Next</button></div>';

    var rail = el.querySelector(".tm-rail"), count = el.querySelector(".tm-count"), btns = el.querySelectorAll(".tm-go");
    var cards = rail.querySelectorAll(".tm-card");
    function step() { var c = cards[0]; return c ? c.getBoundingClientRect().width + parseFloat(getComputedStyle(rail).columnGap || 16) : 300; }
    function update() {
      var s = step(), first = Math.round(rail.scrollLeft / s), shown = Math.max(1, Math.round(rail.clientWidth / s));
      var last = Math.min(cards.length, first + shown);
      count.textContent = (shown > 1 ? (first + 1) + " to " + last : last) + " of " + cards.length;
      btns[0].disabled = rail.scrollLeft < 4;
      btns[1].disabled = rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 4;
    }
    el.addEventListener("click", function (e) {
      var b = e.target.closest(".tm-go"); if (!b) return;
      var shown = Math.max(1, Math.round(rail.clientWidth / step()));
      rail.scrollBy({ left: step() * shown * (+b.getAttribute("data-dir")), behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    });
    var raf = 0;
    rail.addEventListener("scroll", function () { if (!raf) raf = requestAnimationFrame(function () { raf = 0; update(); }); }, { passive: true });
    window.addEventListener("resize", update);
    update();
  }

  window.DW_TEAM = render;
  function init() { [].forEach.call(document.querySelectorAll("[data-team]"), render); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
