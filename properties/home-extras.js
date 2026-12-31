/* Properties home add-ons (Dave, 28 Dec 2026), applied each time app.js draws the home view:
   1. "The people behind every home": Dave's team cards side by side (assets/js/team.js) replace the old text cards.
   2. Builders: tie-up logos in one colour on a rotating strip (assets/js/builders.js) replace the name chips.
   3. "Where Bengaluru is growing": each area name sits on a real satellite photo of that area
      (Esri World Imagery, centred on the area's map point in data.js).
      31 Dec 2026 (Dave): tiles in three sizes. The area with the most projects is the biggest, the next two are wide,
      and each tile carries a small label (HUD) with its starting price. */
(function () {
  "use strict";
  var app = document.getElementById("app"), D = window.DW;
  if (!app || !D) return;

  var money = function (l) { return l < 100 ? "₹" + l + " L" : "₹" + (l / 100).toFixed(2).replace(/\.?0+$/, "") + " Cr"; };
  var fromBy = {};
  var low = function (loc, v) { if (v && (!fromBy[loc] || v < fromBy[loc])) fromBy[loc] = v; };
  D.own.forEach(function (p) { low(p.locality, p.priceFrom); });
  Object.keys(D.list).forEach(function (key) { D.list[key].forEach(function (r) { low(r[2], r[4]); }); });

  function aerial(g, big) {
    var lat = g[0], lng = g[1], dy = big ? 0.011 : 0.0075, dx = big ? 0.014 : 0.012;   // about 2.6 km x 1.7 km of ground (bigger tile: wider view)
    return "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/export?bbox=" +
      [(lng - dx).toFixed(4), (lat - dy).toFixed(4), (lng + dx).toFixed(4), (lat + dy).toFixed(4)].join(",") +
      "&bboxSR=4326&imageSR=3857&size=" + (big ? "800,640" : "640,400") + "&format=jpg&f=image";
  }
  var io = "IntersectionObserver" in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.style.backgroundImage = "url('" + e.target.getAttribute("data-aerial") + "')"; io.unobserve(e.target); } });
  }, { rootMargin: "400px 0px" }) : null;

  function apply() {
    // 3. Aerial photos behind the area names, in three sizes, each with a price label
    var tiles = app.querySelectorAll(".areas .area:not(.aerial)");
    [].forEach.call(tiles, function (a, i) {
      var b = a.querySelector("b"), name = b && b.textContent.trim(), g = name && D.geo[name];
      if (!g) return;
      var size = i === 0 ? "a-xl" : i < 3 ? "a-lg" : "a-sm";
      a.classList.add("aerial", size);
      if (fromBy[name] && !a.querySelector(".hud")) {
        var h = document.createElement("span"); h.className = "hud"; h.textContent = "From " + money(fromBy[name]) + "*";
        a.insertBefore(h, b);
      }
      a.setAttribute("data-aerial", aerial(g, size !== "a-sm"));
      if (io) io.observe(a); else a.style.backgroundImage = "url('" + a.getAttribute("data-aerial") + "')";
    });
    var grid = app.querySelector(".areas");
    if (grid && tiles.length && !app.querySelector(".areas-credit")) {
      var c = document.createElement("p"); c.className = "areas-credit";
      c.textContent = "Satellite photos of each area: Esri, Maxar, Earthstar Geographics. *Lowest listed starting price in the area.";
      grid.insertAdjacentElement("afterend", c);
    }

    // 1. Team cards side by side
    var rail = app.querySelector(".pc-rail");
    if (rail && window.DW_TEAM) {
      var t = document.createElement("div"); t.setAttribute("data-team", ""); t.setAttribute("data-root", "../");
      rail.replaceWith(t); window.DW_TEAM(t);
      var nav = app.querySelector(".pc-nav"); if (nav) nav.remove();
    }

    // 2. Builder tie-up logos
    var chips = app.querySelector(".builders");
    if (chips && window.DW_BUILDERS) {
      var wrap = chips.parentNode, eb = wrap.querySelector(".eyebrow");
      if (eb && /builders/i.test(eb.textContent)) {
        var hh = document.createElement("h2"); hh.innerHTML = 'Builder <em class="accent">tie-ups.</em>';
        eb.replaceWith(hh);
      }
      var s = document.createElement("div"); chips.replaceWith(s);
      window.DW_BUILDERS(s, { href: function (name) { return "#/q/" + encodeURIComponent(name); } });
    }
  }
  new MutationObserver(apply).observe(app, { childList: true });
  apply();
})();
