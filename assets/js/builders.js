/* Builder tie-ups (Dave, 28 Dec 2026): every developer whose projects DwellWell sells, as logos in one colour
   on two slowly rotating rows (pauses on hover or touch). Logos are the developers' own files from their
   official websites; a builder without a usable logo file shows its name in the same colour.
   Builders come from the live inventory (properties/data.js), so a new builder appears by itself.
   Use: DW_BUILDERS(el, { href: function (name) { return "..."; } }) */
(function () {
  "use strict";
  // [logo URL, full name, "tall" for square marks that need more height]
  var LOGOS = {
    "Prestige": ["https://d1t2fddy6amcvs.cloudfront.net/images/logo.svg", "Prestige Group", "tall"],
    "Sobha": ["https://www.sobha.com/wp-content/themes/sobha/images/SOBHA_White_new.svg", "Sobha"],
    "Brigade": ["https://d1di04ifehjy6m.cloudfront.net/media/filer_public/df/4c/df4c4336-0443-4dee-837d-d195180ff706/89x102_-_full_logo-white.svg", "Brigade Group", "tall"],
    "Puravankara": ["https://www.puravankara.com/images/purvankara-logo.svg", "Puravankara"],
    "Assetz": ["https://assetzproperty-222d9.kxcdn.com/assets/frontend/img/logo_white.svg", "Assetz Property"],
    "Century": ["https://www.centuryrealestate.in/assets/images/global/logo-white.png", "Century Real Estate"],
    "DivyaSree": ["https://pub-cea6e04b8bab4b7ca9be9f67f427fa32.r2.dev/images/DivyaSreeLogo.svg", "DivyaSree"],
    "Adarsh": ["https://www.adarshdevelopers.com/wp-content/themes/neve-child/images/header-new-logo.svg", "Adarsh Developers"],
    "My Home": ["https://www.myhomeconstructions.com/assets/myhome/logo.svg", "My Home Group"],
    "Sumadhura": ["https://www.sumadhuragroup.com/assets/sections/sumadhura-logo-gold.svg", "Sumadhura Group"],
    "Arvind": ["https://www.arvindsmartspaces.com/wp-content/uploads/2022/08/arvind-logo.png", "Arvind SmartSpaces"],
    "Casagrand": ["https://casagrand-prod.s3.ap-south-1.amazonaws.com/wp-content/uploads/2021/07/Casagrand-Logo1.png?ver=1.213", "Casagrand"],
    "Embassy": ["https://en.wikipedia.org/wiki/Special:FilePath/Embassy_Group_logo.png", "Embassy Group"]
  };
  window.DW_BUILDER_LOGOS = LOGOS;

  function builders() {
    var D = window.DW, count = {};
    if (!D) return [];
    var add = function (b) { b = (b || "").replace(/^By\s+/i, "").trim(); if (b && !/request/i.test(b)) count[b] = (count[b] || 0) + 1; };
    D.own.forEach(function (p) { if (p.city === "Bengaluru") add(p.builder); });
    Object.keys(D.list).forEach(function (k) { if (k.indexOf("Bengaluru|") === 0) D.list[k].forEach(function (r) { add(r[1]); }); });
    // Logos first (biggest first), then the names
    return Object.keys(count).sort(function (a, b) {
      return (LOGOS[b] ? 1 : 0) - (LOGOS[a] ? 1 : 0) || count[b] - count[a] || a.localeCompare(b);
    }).map(function (b) { return [b, count[b]]; });
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  function item(b, href, hidden) {
    var L = LOGOS[b[0]], n = b[1] + " project" + (b[1] === 1 ? "" : "s");
    var inner = L
      ? '<img src="' + L[0] + '" alt="' + esc(L[1]) + '" loading="lazy" decoding="async" referrerpolicy="no-referrer" data-name="' + esc(b[0]) + '">'
      : '<span class="bl-word">' + esc(b[0]) + '</span>';
    return '<a class="bl-item' + (L && L[2] ? " " + L[2] : "") + '" href="' + href(b[0]) + '" title="' + esc((L ? L[1] : b[0]) + ": " + n) + '"' +
      (hidden ? ' aria-hidden="true" tabindex="-1"' : ' aria-label="' + esc((L ? L[1] : b[0]) + ", " + n) + '"') + '>' + inner + '</a>';
  }

  function render(el, opts) {
    if (!el) return;
    var href = (opts && opts.href) || function (name) { return "properties/#/q/" + encodeURIComponent(name); };
    var list = builders(); if (!list.length) return;
    var rows = [[], []];
    list.forEach(function (b, i) { rows[i % 2].push(b); });
    el.classList.add("bl");
    el.setAttribute("role", "region");
    el.setAttribute("aria-label", "Builders we work with");
    el.innerHTML = rows.map(function (r, i) {
      var once = r.map(function (b) { return item(b, href, false); }).join(""),
          twice = r.map(function (b) { return item(b, href, true); }).join("");
      return '<div class="bl-row' + (i ? " rev" : "") + '"><div class="bl-track" style="--bl-time:' + Math.max(40, r.length * 5) + 's">' +
        once + '<span class="bl-dup" aria-hidden="true" style="display:contents">' + twice + '</span></div></div>';
    }).join("");
    // A logo file that fails to load shows the builder's name instead
    [].forEach.call(el.querySelectorAll("img[data-name]"), function (img) {
      img.addEventListener("error", function () {
        var s = document.createElement("span"); s.className = "bl-word"; s.textContent = img.getAttribute("data-name");
        img.replaceWith(s);
      });
    });
  }
  window.DW_BUILDERS = render;
  function init() { [].forEach.call(document.querySelectorAll("[data-builders]"), function (el) { render(el, { href: function (n) { return (el.getAttribute("data-root") || "") + "properties/#/q/" + encodeURIComponent(n); } }); }); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
