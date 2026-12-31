/* DwellWell home sections (26 Dec 2026, DwellWell's website request):
   Find a home (Buy / Rent + New launch, Top locations, Luxury homes, Map search), Top areas of North Bangalore,
   Latest projects, Recommended builders, share buttons on every listing, and the enquiry pop-up (every page).
   Reads the same inventory as the map site (properties/data.js), so prices and links always match.
   31 Dec 2026 (Dave): the enquiry pop-up has a second tab, "Book a free consultation": only call buttons,
   the Dwell Well number first, then each person from "The people behind every home", and a link to that section. */
(function () {
  "use strict";
  var D = window.DW;
  var BASE = document.documentElement.getAttribute("data-base") || "";
  var WA = (D && D.wa) || "919148502930";
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var slugify = function (s) { return s.toLowerCase().replace(/\(.*?\)/g, function (m) { return m.replace(/[()]/g, ""); }).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); };
  var money = function (l) { return l == null ? null : l < 100 ? "₹" + l + " L" : "₹" + (l / 100).toFixed(2).replace(/\.?0+$/, "") + " Cr"; };
  var commons = function (path, w) { return "https://upload.wikimedia.org/wikipedia/commons/thumb/" + path + "/" + w + "px-" + path.split("/").pop(); };
  var waLink = function (t) { return "https://wa.me/" + WA + "?text=" + encodeURIComponent(t); };
  var showNum = function (n) { n = String(n).replace(/\D/g, "").replace(/^91(?=\d{10}$)/, ""); return n.slice(0, 5) + " " + n.slice(5); };
  var NORTH = ["Hennur", "Thanisandra", "Yelahanka", "Devanahalli"];

  /* ---------- Inventory (same rules as properties/app.js) ---------- */
  var props = [];
  if (D) {
    D.own.forEach(function (p, i) {
      var pool = D.pool[p.type === "Townships" ? "Villas" : p.type];
      props.push(Object.assign({}, p, { own: true, photo: pool[i % pool.length] }));
    });
    var k = 0;
    Object.keys(D.list).forEach(function (key) {
      var parts = key.split("|"), city = parts[0], zone = parts[1];
      D.list[key].forEach(function (r) {
        var name = r[0], builder = r[1], locality = r[2], bhk = r[3], from = r[4];
        var type = /plots/i.test(name) ? "Plots" : /villa/i.test(name) ? "Villas" : "Apartments";
        var upcoming = /^upcoming/i.test(name);
        var config = bhk ? bhk.split(/,\s*/).map(function (b) { return b + " BHK"; }) : [type === "Plots" ? "Plots" : "Villas"];
        props.push({ slug: slugify(name + " " + locality), name: name, builder: builder || "", type: type, locality: locality, zone: zone, city: city,
          config: config, priceFrom: from, priceLabel: money(from) + " onwards*", status: upcoming ? "Upcoming launch" : "",
          badges: [upcoming ? "Upcoming" : null, from >= 500 ? "Luxury" : null].filter(Boolean), photo: D.pool[type][k % D.pool[type].length] });
        k++;
      });
    });
  }
  var blr = props.filter(function (p) { return p.city === "Bengaluru"; });
  var isPremium = function (p) { return (p.badges || []).some(function (b) { return /premium|luxury/i.test(b); }) || (p.priceFrom && p.priceFrom >= 200); };
  var isNew = function (p) { return (p.badges || []).some(function (b) { return /new launch|upcoming|pre-launch/i.test(b); }) || /launch|eoi|pre-launch/i.test(p.status || ""); };
  var isRent = function (p) { return /rent/i.test((p.priceLabel || "") + " " + (p.status || "")); };
  var inNorth = function (p) { return NORTH.some(function (a) { return p.locality.indexOf(a) > -1; }); };
  var url = function (p) { return BASE + "properties/#/p/" + p.slug; };

  function card(p) {
    var tags = [];
    if (isPremium(p)) tags.push('<span class="hs-tag prem">Premium</span>');
    if (isNew(p)) tags.push('<span class="hs-tag">New launch</span>');
    if (isRent(p)) tags.push('<span class="hs-tag">For rent</span>');
    if (p.own) tags.push('<span class="hs-tag">DwellWell pick</span>');
    return '<article class="hs-card">' +
      '<a class="hs-ph" href="' + url(p) + '" aria-label="' + esc(p.name) + '"><img src="' + commons(p.photo, 500) + '" alt="" loading="lazy" decoding="async"></a>' +
      '<div class="hs-body">' +
        '<p class="hs-loc">' + esc(p.type === "Townships" ? "Township" : p.type) + ' · ' + esc(p.locality) + '</p>' +
        '<h3><a href="' + url(p) + '">' + esc(p.name) + '</a></h3>' +
        (p.builder ? '<p class="hs-by">' + esc(p.builder) + '</p>' : '') +
        '<p class="hs-price">' + esc(p.priceLabel) + '</p>' +
        (tags.length ? '<div class="hs-tags">' + tags.join("") + '</div>' : '') +
        '<div class="hs-act"><a class="hs-btn" href="' + url(p) + '">View</a>' +
        '<button type="button" class="hs-btn ghost" data-share="' + esc(p.slug) + '">Share</button></div>' +
      '</div></article>';
  }
  function rail(list, extra) { return list.map(card).join("") + (extra || ""); }

  /* ---------- 1. Find a home: Buy / Rent + tabs ---------- */
  var find = document.getElementById("hs-find");
  if (find && blr.length) {
    var mode = "buy", tab = "all";
    var TABS = [["all", "All homes"], ["new", "New launch"], ["top", "Top locations"], ["lux", "Luxury homes"]];
    find.innerHTML =
      '<div class="hs-bar">' +
        '<div class="hs-mode" role="tablist" aria-label="Buy or rent">' +
          '<button type="button" role="tab" data-mode="buy" aria-selected="true">Buy</button>' +
          '<button type="button" role="tab" data-mode="rent" aria-selected="false">Rent</button></div>' +
        '<div class="hs-tabs" role="tablist" aria-label="Filter homes">' +
          TABS.map(function (t, i) { return '<button type="button" role="tab" data-tab="' + t[0] + '" aria-selected="' + (i ? "false" : "true") + '">' + t[1] + '</button>'; }).join("") +
          '<a class="hs-maplink" href="' + BASE + 'properties/#/map">Map search</a></div>' +
      '</div>' +
      '<div class="hs-rail" id="hs-find-rail" tabindex="0" aria-label="Homes: swipe or scroll sideways"></div>' +
      '<p class="hs-more"><a class="btn ghost" href="' + BASE + 'properties/">See all properties</a></p>';
    var railEl = document.getElementById("hs-find-rail");
    var draw = function () {
      var list = blr.slice();
      if (mode === "rent") list = list.filter(isRent);
      if (tab === "new") list = list.filter(isNew);
      if (tab === "top") list = list.filter(inNorth);
      if (tab === "lux") list = list.filter(isPremium).sort(function (a, b) { return (b.priceFrom || 999) - (a.priceFrom || 999); });
      list.sort(function (a, b) { return (b.own ? 1 : 0) - (a.own ? 1 : 0); });
      var ask = mode === "rent"
        ? '<article class="hs-card hs-ask"><div class="hs-body"><h3>Looking to rent?</h3><p>Tell us the area, budget and move-in date. We send matching homes on WhatsApp, often the same day.</p><div class="hs-act"><button type="button" class="hs-btn" data-enquire="Rent">Send my requirement</button></div></div></article>'
        : '';
      railEl.innerHTML = list.length ? rail(list.slice(0, 12), ask) : ask || '<p class="hs-empty">Nothing here yet. <button type="button" class="hs-link" data-enquire="Buy">Tell us what you need</button>.</p>';
      railEl.scrollLeft = 0;
    };
    find.addEventListener("click", function (e) {
      var m = e.target.closest("[data-mode]"), t = e.target.closest("[data-tab]");
      if (m) { mode = m.getAttribute("data-mode"); find.querySelectorAll("[data-mode]").forEach(function (b) { b.setAttribute("aria-selected", b === m); }); draw(); }
      if (t) { tab = t.getAttribute("data-tab"); find.querySelectorAll("[data-tab]").forEach(function (b) { b.setAttribute("aria-selected", b === t); }); draw(); }
    });
    draw();
  }

  /* ---------- 3. Top areas of North Bangalore ---------- */
  var areas = document.getElementById("hs-areas");
  if (areas && blr.length) {
    var NOTE = { Hennur: "Hennur Road and the Hebbal side, close to Manyata Tech Park.", Thanisandra: "Next to Manyata Tech Park, with fast access to the airport road.",
      Yelahanka: "Established neighbourhood with new launches and an Air Force town feel.", Devanahalli: "Airport corridor: villas, plots and early-stage launches." };
    areas.innerHTML = NORTH.map(function (a) {
      var list = blr.filter(function (p) { return p.locality.indexOf(a) > -1; });
      var locs = {}; list.forEach(function (p) { locs[p.locality] = (locs[p.locality] || 0) + 1; });
      var main = Object.keys(locs).sort(function (x, y) { return locs[y] - locs[x]; })[0];
      var href = main ? BASE + "properties/#/area/" + encodeURIComponent(main) : BASE + "properties/#/map";
      var from = list.filter(function (p) { return p.priceFrom; }).map(function (p) { return p.priceFrom; }).sort(function (x, y) { return x - y; })[0];
      return '<a class="hs-area" href="' + href + '"><b>' + a + '</b><span class="hs-n">' + list.length + ' project' + (list.length === 1 ? "" : "s") +
        (from ? ' · from ' + money(from) : '') + '</span><span>' + NOTE[a] + '</span><span class="hs-go">See on the map</span></a>';
    }).join("");
  }

  /* ---------- 7. Latest projects ---------- */
  var latest = document.getElementById("hs-latest");
  if (latest && blr.length) {
    var l = blr.filter(isNew);
    blr.forEach(function (p) { if (l.length < 8 && l.indexOf(p) < 0 && p.own) l.push(p); });
    latest.innerHTML = rail(l.slice(0, 10));
  }

  /* ---------- 9. Recommended builders ---------- */
  var builders = document.getElementById("hs-builders");
  if (builders && blr.length) {
    var count = {};
    blr.forEach(function (p) { var b = (p.builder || "").replace(/^By\s+/i, "").trim(); if (b && !/on request/i.test(b)) count[b] = (count[b] || 0) + 1; });
    builders.innerHTML = Object.keys(count).sort(function (a, b) { return count[b] - count[a] || a.localeCompare(b); }).slice(0, 12).map(function (b) {
      return '<a class="hs-builder" href="' + BASE + 'properties/#/q/' + encodeURIComponent(b) + '"><b>' + esc(b) + '</b><span>' + count[b] + ' project' + (count[b] === 1 ? "" : "s") + '</span></a>';
    }).join("");
  }

  /* ---------- 5. Share any listing ---------- */
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-share]"); if (!b) return;
    var p = props.filter(function (x) { return x.slug === b.getAttribute("data-share"); })[0]; if (!p) return;
    var link = new URL(url(p), location.href).href;
    var text = p.name + ", " + p.locality + " (" + p.priceLabel + ") from Dwell Well Estates";
    if (navigator.share) { navigator.share({ title: p.name, text: text, url: link }).catch(function () {}); }
    else { window.open("https://wa.me/?text=" + encodeURIComponent(text + "\n" + link), "_blank", "noopener"); }
  });

  /* ---------- 2. Enquiry pop-up (every page): Enquiry | Book a free consultation ---------- */
  var onVisit = /\/visit\/?$/.test(location.pathname) || /^#\/visit/.test(location.hash);
  var dlg = document.createElement("div");
  dlg.className = "enq"; dlg.id = "enq"; dlg.hidden = true;
  dlg.innerHTML =
    '<div class="enq-back" data-close></div>' +
    '<div class="enq-box" role="dialog" aria-modal="true" aria-labelledby="enq-t">' +
      '<button type="button" class="enq-x" data-close aria-label="Close">Close</button>' +
      '<div class="enq-tabs" role="tablist" aria-label="Enquiry or free consultation">' +
        '<button type="button" role="tab" id="enq-tab-form" data-pane="form" aria-selected="true" aria-controls="enq-form">Enquiry</button>' +
        '<button type="button" role="tab" id="enq-tab-call" data-pane="call" aria-selected="false" aria-controls="enq-call">Book a free consultation</button>' +
      '</div>' +
      '<form class="enq-pane" id="enq-form" role="tabpanel" aria-labelledby="enq-tab-form" novalidate>' +
        '<h2 id="enq-t">What are you looking for?</h2>' +
        '<p class="enq-sub">We reply on WhatsApp, usually within the hour.</p>' +
        '<div class="enq-seg" role="radiogroup" aria-label="I want to">' +
          ["Buy", "Rent", "Invest"].map(function (x, i) { return '<label><input type="radio" name="want" value="' + x + '"' + (i ? "" : " checked") + '><span>' + x + '</span></label>'; }).join("") + '</div>' +
        '<label class="enq-f">Your name<input name="name" autocomplete="name" required></label>' +
        '<label class="enq-f">Mobile number<input name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="98765 43210" required></label>' +
        '<div class="enq-two"><label class="enq-f">Area<select name="area"><option>Any area</option>' + NORTH.map(function (a) { return "<option>" + a + "</option>"; }).join("") + '<option>Other</option></select></label>' +
        '<label class="enq-f">Budget<select name="budget"><option>Not sure yet</option><option>Under ₹1 Cr</option><option>₹1–2 Cr</option><option>₹2–3 Cr</option><option>₹3 Cr +</option><option>Rent under ₹50,000/mo</option><option>Rent ₹50,000/mo +</option></select></label></div>' +
        '<p class="enq-err" aria-live="polite"></p>' +
        '<button class="btn enq-go" type="submit">Send on WhatsApp</button>' +
      '</form>' +
      '<div class="enq-pane" id="enq-call" role="tabpanel" aria-labelledby="enq-tab-call" hidden>' +
        '<h2>Book a free consultation.</h2>' +
        '<p class="enq-sub">Call us now. The first consultation is free.</p>' +
        '<a class="btn enq-go" href="tel:+' + WA + '">Call Dwell Well · ' + showNum(WA) + '</a>' +
        '<p class="enq-or">Or call one of the people behind every home:</p>' +
        '<ul class="enq-people"></ul>' +
        '<a class="enq-more" href="' + BASE + 'about/#directors">Meet the people behind every home</a>' +
      '</div>' +
    '</div>';
  document.body.appendChild(dlg);
  var form = dlg.querySelector("form"), callPane = dlg.querySelector("#enq-call"), lastFocus = null;
  function fillPeople() {
    var ul = callPane.querySelector(".enq-people"); if (ul.childNodes.length) return;
    var people = (window.DW_PEOPLE || []).filter(function (p) { return p[4]; });
    if (!people.length) { ul.hidden = true; callPane.querySelector(".enq-or").hidden = true; return; }
    ul.innerHTML = people.map(function (p) {
      return '<li><span><b>' + esc(p[0]) + '</b><small>' + esc(p[1]) + '</small></span><a class="hs-btn" href="tel:+' + p[4] + '">Call ' + esc(p[5]) + '</a></li>';
    }).join("");
  }
  function setPane(which) {
    var call = which === "call";
    form.hidden = call; callPane.hidden = !call;
    dlg.querySelectorAll("[data-pane]").forEach(function (b) { b.setAttribute("aria-selected", String(b.getAttribute("data-pane") === which)); });
    if (call) fillPeople();
  }
  function openEnq(want) {
    var call = /consult/i.test(want || "");
    setPane(call ? "call" : "form");
    if (want && !call) { var r = form.querySelector('input[value="' + want + '"]'); if (r) r.checked = true; }
    lastFocus = document.activeElement; dlg.hidden = false; document.documentElement.classList.add("enq-open");
    setTimeout(function () { (call ? callPane.querySelector("a") : form.querySelector('input[name="name"]')).focus(); }, 30);
    try { sessionStorage.setItem("dw-enq", "1"); } catch (e) {}
  }
  function closeEnq() { dlg.hidden = true; document.documentElement.classList.remove("enq-open"); if (lastFocus && lastFocus.focus) lastFocus.focus(); }
  window.DW_ENQUIRE = openEnq;
  dlg.addEventListener("click", function (e) {
    if (e.target.closest("[data-close]")) return closeEnq();
    var t = e.target.closest("[data-pane]"); if (t) setPane(t.getAttribute("data-pane"));
    if (e.target.closest(".enq-more")) closeEnq();
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !dlg.hidden) closeEnq(); });
  document.addEventListener("click", function (e) { var b = e.target.closest("[data-enquire]"); if (b) { e.preventDefault(); openEnq(b.getAttribute("data-enquire") || ""); } });
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var f = new FormData(form), name = (f.get("name") || "").trim(), phone = (f.get("phone") || "").replace(/[^\d+]/g, "");
    var err = form.querySelector(".enq-err");
    if (!name || phone.replace(/\D/g, "").length < 10) { err.textContent = "Add your name and a 10-digit mobile number."; return; }
    err.textContent = "";
    window.open(waLink("Hi Dwell Well, I'd like to " + f.get("want").toLowerCase() + " a home.\nName: " + name + "\nMobile: " + phone +
      "\nArea: " + f.get("area") + "\nBudget: " + f.get("budget") + "\nPage: " + document.title), "_blank", "noopener");
    closeEnq();
  });
  // Floating Enquire button on every page, plus the pop-up once per visit after a few seconds
  var fab = document.createElement("button");
  fab.type = "button"; fab.className = "enq-fab"; fab.textContent = "Enquire"; fab.setAttribute("data-enquire", "");
  document.body.appendChild(fab);
  var seen = false; try { seen = sessionStorage.getItem("dw-enq") === "1"; } catch (e) {}
  // Pops once per visit: when the visitor has scrolled past the opening film, or after 25 s (27 Dec 2026: it used to cover the hero).
  if (!seen && !onVisit) {
    var popped = false, film = document.getElementById("hero");
    var pop = function () { if (popped || document.querySelector(".mmenu.open")) return; popped = true; window.removeEventListener("scroll", past); if (dlg.hidden) openEnq(); };
    var past = function () { if (!film || film.getBoundingClientRect().bottom < window.innerHeight * 0.4) pop(); };
    if (film) window.addEventListener("scroll", past, { passive: true });
    setTimeout(pop, film ? 25000 : 7000);
  }
  // Floating buttons stay out of the first screen
  var top = function () { document.documentElement.classList.toggle("at-hero", (function (h) { return !!h && (window.innerWidth <= 640 ? h.getBoundingClientRect().bottom > window.innerHeight * 0.6 : window.scrollY < window.innerHeight * 0.5); })(document.getElementById("hero"))); };
  window.addEventListener("scroll", top, { passive: true }); top();
})();
