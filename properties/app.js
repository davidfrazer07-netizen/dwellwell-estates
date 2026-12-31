/* DwellWell Estates property site v2: home, map search, area pages, property pages,
   brochure, EMI calculator, WhatsApp site-visit booking. One share link per property (#/p/<slug>).
   31 Dec 2026 (Dave): status filter (ready to move / under construction), Luxury tab (#/luxury),
   full filter bar on "Homes, villas and plots", property page: configuration, price range, possession,
   units required, price per unit panel, no highlights. */
(function () {
  const D = window.DW;
  const { wa, phone } = D;
  const app = document.getElementById("app");
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const waLink = text => `https://wa.me/${wa}?text=${encodeURIComponent(text)}`;
  const slugify = s => s.toLowerCase().replace(/\(.*?\)/g, m => m.replace(/[()]/g, "")).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const commons = (path, w) => `https://upload.wikimedia.org/wikipedia/commons/thumb/${path}/${w}px-${path.split("/").pop()}`;
  const money = l => l == null ? null : l < 100 ? `₹${l} L` : `₹${(l / 100).toFixed(2).replace(/\.?0+$/, "")} Cr`;
  const inr = x => "₹" + Math.round(x).toLocaleString("en-IN");

  function track(event, data) { if (window.DW_TRACK) try { window.DW_TRACK(event, data); } catch (e) {} }

  /* ---------- Build one inventory ---------- */
  const props = [];
  const perLoc = {};
  function place(p) {
    const base = D.geo[p.locality];
    const n = (perLoc[p.locality] = (perLoc[p.locality] || 0) + 1) - 1 + (p.jitter || 0);
    const a = n * 2.4, r = n ? 0.0045 * Math.sqrt(n) : 0;           // small spiral so pins in one area don't stack
    p.lat = base[0] + r * Math.sin(a); p.lng = base[1] + r * Math.cos(a);
  }
  D.own.forEach((p, i) => {
    const pool = D.pool[p.type === "Townships" ? "Villas" : p.type];
    Object.assign(p, { own: true, photos: [pool[i % pool.length], D.pool.Inside[i % 9], D.pool.Inside[(i + 3) % 9]] });
    place(p); props.push(p);
  });
  let k = 0;
  Object.entries(D.list).forEach(([key, rows]) => {
    const [city, zone] = key.split("|");
    rows.forEach(([name, builder, locality, bhk, from]) => {
      const type = /plots/i.test(name) ? "Plots" : /villa/i.test(name) ? "Villas" : "Apartments";
      const upcoming = /^upcoming/i.test(name);
      const config = bhk ? bhk.split(/,\s*/).map(b => `${b} BHK`) : [type === "Plots" ? "Plots" : "Villas"];
      const pool = D.pool[type];
      const p = {
        slug: slugify(`${name} ${locality}`), name, builder: builder || "Builder on request", type, locality, zone, city,
        tagline: `${type === "Plots" ? "Plotted development" : type === "Villas" ? "Villa community" : "Apartments"} in ${locality}${builder ? `, by ${builder}` : ""}`,
        config, priceFrom: from, priceLabel: `${money(from)} onwards*`,
        status: upcoming ? "Upcoming launch" : "Ask for status",
        badges: [upcoming ? "Upcoming" : null, from >= 500 ? "Luxury" : null].filter(Boolean),
        facts: { Builder: builder || "On request", Location: `${locality}, ${city}` },
        units: config.map((c, i) => ({ type: c, size: "On request", price: i ? "On request" : `From ${money(from)}*` })),
        highlights: [`${locality}, ${zone} ${city}`, builder ? `By ${builder}` : "Builder details on request", "Cost sheet, floor plans and RERA number on WhatsApp"],
        photos: [pool[k % pool.length], D.pool.Inside[k % 9], D.pool.Inside[(k + 4) % 9]]
      };
      k++; place(p); props.push(p);
    });
  });
  const bySlug = s => props.find(p => p.slug === s);
  const types = ["Apartments", "Villas", "Plots", "Townships"];
  const zones = ["North", "East", "South", "West", "Central"];
  const budgets = [
    { id: "all", label: "Any budget", test: () => true },
    { id: "u1", label: "Under ₹1 Cr", test: p => p.priceFrom && p.priceFrom < 100 },
    { id: "1-2", label: "₹1–2 Cr", test: p => p.priceFrom >= 100 && p.priceFrom < 200 },
    { id: "2-3", label: "₹2–3 Cr", test: p => p.priceFrom >= 200 && p.priceFrom < 300 },
    { id: "3p", label: "₹3 Cr +", test: p => p.priceFrom >= 300 },
    { id: "req", label: "Price on request", test: p => !p.priceFrom }
  ];
  // Status (Dave, 31 Dec 2026): read only from the status each listing publishes. Projects with no published status
  // ("Ask for status") show under "Any status" only, never guessed.
  const stages = [
    { id: "all", label: "Any status" },
    { id: "ready", label: "Ready to move" },
    { id: "uc", label: "Under construction" },
    { id: "new", label: "New or upcoming launch" }
  ];
  const stageOf = p => /ready|rent|resale/i.test(p.status) ? "ready" : /under construction/i.test(p.status) ? "uc" : /upcoming|launch|eoi/i.test(p.status) ? "new" : "ask";
  const isLux = p => (p.priceFrom && p.priceFrom >= 300) || (p.badges || []).some(b => /luxury|premium/i.test(b));
  const bhks = [{ id: "all", label: "Any BHK" }, { id: "1", label: "1 BHK" }, { id: "2", label: "2 BHK" }, { id: "3", label: "3 BHK" }, { id: "4", label: "4+ BHK" }];
  const hasBhk = (p, b) => b === "all" || p.config.some(c => { const n = parseFloat(c); return b === "4" ? n >= 4 : Math.floor(n) === +b; });
  const sorts = { rec: "Recommended", lo: "Price: low to high", hi: "Price: high to low", az: "Name A–Z" };
  const state = { city: "Bengaluru", type: "all", budget: "all", stage: "all", lux: false, bhk: "all", zone: "all", q: "", sort: "rec", shown: 12, area: null, inView: false, inViewTouched: false };

  function filtered(extra) {
    const b = budgets.find(x => x.id === state.budget);
    const q = state.q.trim().toLowerCase();
    let list = props.filter(p => p.city === state.city &&
      (state.type === "all" || p.type === state.type) && b.test(p) && hasBhk(p, state.bhk) &&
      (state.stage === "all" || stageOf(p) === state.stage) && (!state.lux || isLux(p)) &&
      (state.zone === "all" || p.zone === state.zone) && (!state.area || p.locality === state.area) &&
      (!q || [p.name, p.locality, p.zone, p.builder, p.type, ...p.config].join(" ").toLowerCase().includes(q)) &&
      (!extra || extra(p)));
    const price = p => p.priceFrom ?? 1e9;
    if (state.sort === "lo") list.sort((a, b) => price(a) - price(b));
    else if (state.sort === "hi") list.sort((a, b) => (b.priceFrom ?? -1) - (a.priceFrom ?? -1));
    else if (state.sort === "az") list.sort((a, b) => a.name.localeCompare(b.name));
    else list.sort((a, b) => (b.own ? 1 : 0) - (a.own ? 1 : 0));
    return list;
  }

  /* ---------- Prices per unit (read from the listing's own unit rows) ---------- */
  const lakhs = s => { const m = String(s || "").match(/₹\s?([\d.,]+)\s*(Cr|L\b|lakh)/i); if (!m) return null; const n = parseFloat(m[1].replace(/,/g, "")); return /cr/i.test(m[2]) ? n * 100 : n; };
  const sqft = s => { const m = String(s || "").match(/([\d,]{3,})\s*sq\s*ft/i); return m ? parseFloat(m[1].replace(/,/g, "")) : null; };
  const perSqft = u => { const l = lakhs(u.price), a = sqft(u.size); return l && a ? Math.round(l * 1e5 / a) : null; };
  function priceRange(p) {
    const vals = p.units.map(u => lakhs(u.price)).concat(p.priceFrom ? [p.priceFrom] : []).filter(Boolean);
    if (!vals.length) return /price|eoi|launch/i.test(p.priceLabel) ? p.priceLabel.replace(/\*$/, "") : "On request";
    const lo = Math.min(...vals), hi = Math.max(...vals);
    return hi > lo ? `${money(lo)} – ${money(hi)}*` : `${money(lo)} onwards*`;
  }
  function rateRange(p) {
    const r = p.units.map(perSqft).filter(Boolean);
    if (!r.length) return "On request";
    const lo = Math.min(...r), hi = Math.max(...r);
    return hi > lo ? `${inr(lo)} – ${inr(hi)}` : inr(lo);
  }
  const possession = p => stageOf(p) === "ready" ? "Ready to move" : p.possession || "On request";

  /* ---------- Small pieces ---------- */
  function toast(msg) { const t = document.getElementById("toast"); t.textContent = msg; t.classList.add("show"); setTimeout(() => t.classList.remove("show"), 1800); }
  async function share(p) {
    const url = `${location.origin}${location.pathname}#/p/${p.slug}`;
    track("share", { slug: p.slug });
    if (navigator.share) { try { await navigator.share({ title: p.name, text: `${p.name}, ${p.locality}. Photos, price and site visit booking:`, url }); return; } catch (e) { if (e.name === "AbortError") return; } }
    try { await navigator.clipboard.writeText(url); toast("Link copied"); } catch (e) { prompt("Copy this link", url); }
  }
  // Wikimedia only serves standard thumbnail widths (500, 960, 1280, 1920…)
  const img = (path, sizes, eager) => `<img src="${commons(path, 960)}" srcset="${[250, 330, 500, 960, 1280, 1920].map(w => `${commons(path, w)} ${w}w`).join(", ")}" sizes="${sizes}" alt="" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
  const photo = (p, i = 0, sizes = "(max-width: 700px) 300px, 33vw", opts = {}) => `
    <div class="photo has-img">${img(p.photos[i], sizes, opts.eager)}
      ${opts.badges === false ? "" : `<div class="badges">${p.own ? `<span class="pick">DwellWell pick</span>` : ""}${p.badges.filter(b => b !== "DwellWell pick").map(b => `<span>${esc(b)}</span>`).join("")}</div>`}
      ${opts.note === false ? "" : `<span class="note">Sample photo</span>`}
    </div>`;
  const card = p => `<article class="card" data-slug="${p.slug}">
      <a href="#/p/${p.slug}" aria-hidden="true" tabindex="-1">${photo(p)}</a>
      <div class="body">
        <p class="loc">${esc(p.locality)} · ${esc(p.zone)} ${esc(p.city)}</p>
        <h3><a href="#/p/${p.slug}">${esc(p.name)}</a></h3>
        <p class="by">${esc(p.builder)} · ${esc(p.type)}</p>
        <div class="cfg">${p.config.slice(0, 4).map(c => `<span>${esc(c)}</span>`).join("")}</div>
        <div class="price">${esc(p.priceLabel)}</div>
        ${(p.priceFrom >= 200 || /luxury|premium/i.test(p.badge || "")) ? `<p class="prem-tag">Premium</p>` : ""}
        <div class="row">
          <a class="btn sm" href="#/p/${p.slug}">View</a>
          <a class="btn sm ghost" href="${waLink(`Hi Dwell Well, please send details for ${p.name}, ${p.locality}.`)}" target="_blank" rel="noopener">WhatsApp</a>
          <button class="btn sm ghost" data-share="${p.slug}" aria-label="Share ${esc(p.name)}">Share</button>
        </div>
      </div>
    </article>`;
  const select = (id, opts, val, label) => `<select id="${id}" aria-label="${label}">${opts.map(o => `<option value="${o.id}" ${o.id === val ? "selected" : ""}>${esc(o.label)}</option>`).join("")}</select>`;
  const typeOpts = () => [{ id: "all", label: "All types" }, ...types.map(t => ({ id: t, label: t === "Townships" ? "Pre-launch" : t }))];
  const zoneOpts = () => [{ id: "all", label: "All zones" }, ...zones.map(z => ({ id: z, label: z }))];
  const cityToggle = () => ""; // Bengaluru only (Dave, 24 Dec): no city switch
  const cityProps = () => props.filter(p => p.city === state.city);

  /* ---------- Map helpers (Leaflet + OpenStreetMap/CARTO tiles) ---------- */
  const esri = s => `https://server.arcgisonline.com/ArcGIS/rest/services/${s}/MapServer/tile/{z}/{y}/{x}`;
  const tiles = {
    Map: [null, "Tiles © Esri, HERE, Garmin, © OpenStreetMap contributors", 16],   // follows the day/night switch
    Streets: [esri("World_Street_Map"), "Tiles © Esri, HERE, Garmin, © OpenStreetMap contributors", 18],
    Satellite: [esri("World_Imagery"), "Imagery © Esri, Maxar, Earthstar Geographics", 18]
  };
  const isLight = () => document.documentElement.getAttribute("data-theme") === "light";
  const themeUrl = part => esri(`Canvas/World_${isLight() ? "Light" : "Dark"}_Gray_${part}`);
  const dot = p => ({ radius: p.own ? 6 : 4, weight: 1.5, color: isLight() ? "#fbf8f2" : "#f4f4f5", fillColor: isLight() ? (p.own ? "#a9772b" : "#2e4756") : (p.own ? "#92b6ca" : "#4a7690"), fillOpacity: .95 });
  let themed = [];   // map layers that change with the day/night switch: { layer, part } or { dot, p }
  function tileLayer(s, labels) {
    const one = (url, z) => L.tileLayer(url, { attribution: tiles[s][1], maxNativeZoom: z, maxZoom: 18, zIndex: 1 });
    if (s !== "Map") return one(tiles[s][0], tiles[s][2]);
    const parts = (labels ? ["Base", "Reference"] : ["Base"]).map((part, i) => { const l = one(themeUrl(part), tiles.Map[2]); l.setZIndex(i + 1); themed.push({ layer: l, part }); return l; });
    return parts.length > 1 ? L.layerGroup(parts) : parts[0];
  }
  new MutationObserver(() => {
    themed = themed.filter(t => (t.layer || t.dot)._map);
    themed.forEach(t => t.layer ? t.layer.setUrl(themeUrl(t.part)) : t.dot.setStyle(dot(t.p)));
  }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  const centre = { Bengaluru: [12.97, 77.62], Hyderabad: [17.42, 78.4] };
  function pinIcon(p, active) {
    const label = p.priceFrom ? money(p.priceFrom) + "+" : p.type === "Townships" ? "EOI" : "On req.";
    return L.divIcon({ className: "pinbox", html: `<div class="pinw"><div class="pin${p.own ? " own" : ""}${active ? " on" : ""}">${esc(label)}</div></div>`, iconSize: [0, 0], iconAnchor: [0, 0], popupAnchor: [0, -32] });
  }
  const popup = p => `<div class="pop">${img(p.photos[0], "240px")}<div class="pb">
      <small>${esc(p.locality)} · ${esc(p.type)}</small><b>${esc(p.name)}</b><span>${esc(p.priceLabel)}</span>
      <div class="row"><a class="btn sm" href="#/p/${p.slug}">View</a><a class="btn sm wa" target="_blank" rel="noopener" href="${waLink(`Hi Dwell Well, please send details for ${p.name}, ${p.locality}.`)}">WhatsApp</a></div>
      <em>Pin shows the area, not the exact site.</em></div></div>`;
  let map, layer, base, markers = {};
  let fitPad = 0;   // phone map search: keep fitted pins above the floating list
  function makeMap(el, opts = {}) {
    if (map) { map.remove(); map = null; }
    map = L.map(el, { zoomControl: !opts.static, scrollWheelZoom: !opts.static, dragging: !opts.static, attributionControl: true, preferCanvas: false });
    base = tileLayer(opts.style || "Map", true).addTo(map); el = map.getContainer(); el.classList.add("themap");
    layer = (L.markerClusterGroup ? L.markerClusterGroup({
      showCoverageOnHover: false, spiderfyOnMaxZoom: true, maxClusterRadius: 48, disableClusteringAtZoom: 15,
      iconCreateFunction: c => L.divIcon({ className: "pinbox", html: `<div class="clus"><b>${c.getChildCount()}</b><span>projects</span></div>`, iconSize: [0, 0] })
    }) : L.layerGroup()).addTo(map);
    return map;
  }
  function drawPins(list, fit) {
    layer.clearLayers(); markers = {};
    list.forEach(p => {
      const m = L.marker([p.lat, p.lng], { icon: pinIcon(p), riseOnHover: true, title: p.name }).bindPopup(popup(p), { maxWidth: 260, minWidth: 240 });
      m.on("click", () => track("map_pin", { slug: p.slug }));
      m.addTo(layer); markers[p.slug] = m;
    });
    if (fit) { if (list.length) map.fitBounds(L.latLngBounds(list.map(p => [p.lat, p.lng])).pad(0.12), fitPad ? { maxZoom: 14, paddingBottomRight: [0, fitPad] } : { maxZoom: 14 }); else map.setView(centre[state.city], 11); }
  }

  /* ---------- Home ---------- */
  const DIRECTORS = [{"name": "Shaik Salman", "role": "Client & Investor Relations", "bio": "Salman drives the investor and buyer network at Dwell Well Estates, the bridge between premium properties and the market. He matches each buyer or investor with the right home, and his marketing and proactive client care keep inventory moving.", "img": "shaik-salman", "pos": "28% 0%", "tel": "+919663505055", "show": "+91 96635 05055", "title": "Managing Director", "psize": "316.8% auto"}, {"name": "Abdul Azeem", "role": "Sourcing & Portfolio Acquisition", "bio": "Abdul Azeem heads property acquisition and sourcing. With a decade of relationships across the industry and deep local knowledge, he finds high-potential locations and homes that meet strict standards of quality, ventilation and structure.", "img": "abdul-azeem", "pos": "19.8% 1%", "tel": "+919148502930", "show": "+91 91485 02930", "title": "Managing Director", "psize": "316.8% auto"}, {"name": "Abu Talha", "role": "Business Strategy & Deal Structuring", "bio": "Abu Talha is the analytical anchor of Dwell Well Estates. He manages transactions and contract finalisation, handles complex commercial terms, and makes sure every deal closes precisely, with risks managed and value protected for clients.", "img": "abu-talha", "pos": "18.9% 1%", "tel": "+919148512930", "show": "+91 91485 12930", "title": "Managing Director", "psize": "316.8% auto"}, {"name": "Jathan Antony", "role": "Business Development & Sales Strategy · 10+ years in sales", "title": "Business Development Manager", "bio": "Jathan leads business development and sales strategy at Dwell Well Estates, with more than ten years of experience in sales. Known for strong client relationships, market insight and a results-driven approach, he drives business growth, builds strategic partnerships and expands our project portfolio.", "img": "jathan-antony", "pos": "-51px -5px", "psize": "281px auto", "tel": "+918904280680", "show": "+91 89042 80680"}];
  // Director photos sit far down the page: fetch them only when the reader gets close (all four together, so a swipe never shows a blank)
  function lazyPhotos() {
    const rail = app.querySelector(".pc-rail"); if (!rail) return;
    const load = () => rail.querySelectorAll("[data-bg]").forEach(el => { el.style.backgroundImage = `url('${el.dataset.bg}')`; el.removeAttribute("data-bg"); });
    if (!("IntersectionObserver" in window)) return load();
    const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { load(); io.disconnect(); } }, { rootMargin: "600px 0px" });
    io.observe(rail);
  }

  function home(scrollTo) {
    state.area = null; state.zone = "all";
    document.title = state.lux ? "Luxury homes in Bengaluru | Dwell Well Estates" : "Dwell Well Estates | New homes in Bengaluru, on one map";
    const cp = cityProps();
    const areaCounts = Object.entries(cp.reduce((a, p) => (a[p.locality] = (a[p.locality] || 0) + 1, a), {})).sort((a, b) => b[1] - a[1]).slice(0, 10);
    const builders = Object.entries(cp.reduce((a, p) => (p.builder && !/request/.test(p.builder) && (a[p.builder] = (a[p.builder] || 0) + 1), a), {})).sort((a, b) => b[1] - a[1]).slice(0, 18);
    app.innerHTML = `
      <section class="hero"><div class="wrap">
        <div class="hero-grid">
          <div>
            <p class="eyebrow">Dwell Well Estates · ${esc(state.city)}</p>
            <h1>Every new home in ${esc(state.city)}, <em class="accent">seen clearly.</em></h1>
            <p class="lede">${cp.length} projects, one map. Compare price, area and builder, then book a site visit on WhatsApp. We go with you.</p>
            <div class="search" role="search">
              <input id="q" type="search" placeholder="Project, area or builder" aria-label="Search" value="${esc(state.q)}">
              ${select("selType", typeOpts(), state.type, "Property type")}
              ${select("selStage", stages, state.stage, "Ready to move or under construction")}
              ${select("selBudget", budgets, state.budget, "Budget")}
              <a class="btn" href="#properties" id="go">Search</a>
            </div>
            <div class="city-row"><span class="small">${props.length} handpicked projects across North, East, South, West and Central Bengaluru</span></div>
          </div>
          <div class="cta-cards">
            <a class="cta-card map-card" href="#/map"><div id="heroMap" class="hero-map" aria-hidden="true"></div><div class="cc-t"><b>Search on the map</b><span>Every project pinned, with price</span></div></a>
            <a class="cta-card" href="#emi"><div class="cc-t"><b>What will the EMI be?</b><span>Work it out in 10 seconds</span></div></a>
            <a class="cta-card" href="#/visit"><div class="cc-t"><b>Book a site visit</b><span>Pick a day. We confirm on WhatsApp</span></div></a>
          </div>
        </div>
      </div></section>

      <section class="section"><div class="wrap">
        <div class="tiles">${types.map(t => `<button class="tile" data-type="${t}" aria-pressed="false"><strong>${t === "Townships" ? "Pre-launch" : t}</strong><span>${(n => `${n} project${n === 1 ? "" : "s"}`)(cp.filter(p => p.type === t).length)}</span></button>`).join("")}</div>
        <div class="chips">${budgets.map(b => `<button class="chip" data-budget="${b.id}" aria-pressed="false">${b.label}</button>`).join("")}</div>
      </div></section>

      <section class="section" id="properties" style="padding-top:4px"><div class="wrap">
        <div class="head"><div><h2 id="pTitle"></h2></div>
          <div class="head-r"><span class="muted" id="count"></span>${select("selSort", Object.entries(sorts).map(([id, label]) => ({ id, label })), state.sort, "Sort")}</div></div>
        <div class="pfilters" role="group" aria-label="Filter homes">
          ${select("pType", typeOpts(), state.type, "Type")}
          ${select("pStage", stages, state.stage, "Status")}
          ${select("pBudget", budgets, state.budget, "Budget")}
          ${select("pBhk", bhks, state.bhk, "BHK")}
          ${select("pZone", zoneOpts(), state.zone, "Zone")}
          <button type="button" class="chip" id="pLux" aria-pressed="${state.lux}">Luxury</button>
          <button type="button" class="chip" id="pClear">Clear filters</button>
        </div>
        <div class="grid" id="grid"></div>
        <div class="more"><button class="btn ghost" id="more">Show more</button><a class="btn" href="#/map">See them on the map</a></div>
      </div></section>

      <section class="section band"><div class="wrap teaser">
        <div>
          <h2>Every project, <em class="accent">pinned.</em></h2>
          <ul class="hl" style="margin:18px 0 26px">
            <li>Each pin shows the starting price</li>
            <li>Filter by area, budget, BHK and status</li>
            <li>Move the map, the list follows</li>
            <li>Tap a pin for photos and WhatsApp</li>
          </ul>
          <a class="btn" href="#/map">Open the map</a>
        </div>
        <a href="#/map" class="teaser-map" aria-label="Open the map"><div id="teaserMap"></div></a>
      </div></section>

      <section class="section"><div class="wrap">
        <div class="head"><div><h2>Where ${esc(state.city)} is growing</h2></div></div>
        <div class="areas">${areaCounts.map(([a, n]) => `<a class="area" href="#/area/${encodeURIComponent(a)}"><b>${esc(a)}</b><span>${n} project${n > 1 ? "s" : ""}</span></a>`).join("")}</div>
      </div></section>

      <section class="section"><div class="wrap">
        <p class="eyebrow">Before you sign</p>
        <h2 style="max-width:720px">Four questions we answer for every buyer</h2>
        <div class="qs">
          ${[["Is the price right?", "We compare the quote with other projects nearby."],
             ["Will the commute work?", "We check the drive at the hours you travel."],
             ["What does the brochure skip?", "Possession date, RERA status, what's extra."],
             ["What's the real total?", "Price, GST, stamp duty, parking: one number."]]
            .map(([q, a]) => `<div class="q"><b>${q}</b><span class="muted">${a}</span><a href="${waLink(`Hi Dwell Well, I have a question: ${q}`)}" target="_blank" rel="noopener">Ask us →</a></div>`).join("")}
        </div>
      </div></section>

      <section class="section" id="about"><div class="wrap">
        <div class="about-split">
          <div><p class="eyebrow">About us</p>
            <h2>In the era of home delivery, we’ve been <em class="accent">delivering homes.</em></h2></div>
          <div><p class="lede">Dwell Well Estate Pvt Ltd is a North Bengaluru real estate partner. We help families and investors buy, sell and rent homes, villas and plots.</p>
            <p class="lede">Our name says everything: a home with the best location, at the best price, on the best deal.</p></div>
        </div>
        <div class="pillars">
          <div><b>Buy</b><p>New launches, ready-to-move homes, villas and plots.</p></div>
          <div><b>Rent</b><p>Furnished and unfurnished homes, with moves as fast as the same day.</p></div>
          <div><b>Invest</b><p>Pre-launch access and plotted developments on North Bengaluru’s growth corridors.</p></div>
        </div>
        <div id="directors" class="dir-head pc-head"><div>
          <h2>The people behind <em class="accent">every home.</em></h2></div>
          <div class="pc-nav"><button type="button" class="pc-arrow" data-dir="-1" aria-label="Previous">&#8592;</button><button type="button" class="pc-arrow" data-dir="1" aria-label="Next">&#8594;</button></div></div>
        <div class="pc-rail" tabindex="0" aria-label="Contact cards: swipe or scroll sideways">
          ${DIRECTORS.map(d => `<article class="pcard">
            <div class="pc-top"><div class="photo" role="img" aria-label="${esc(d.name)}" data-bg="../assets/directors/${d.img}.webp" style="background-size:${d.psize};background-position:${d.pos}"></div>
              <div><h3>${esc(d.name)}</h3><p class="title">${esc(d.title)}</p></div></div>
            <p class="role">${esc(d.role)}</p>
            <p class="bio">${esc(d.bio)}</p>
            <div class="pc-actions"><a class="pc-btn" href="tel:${d.tel}">Call ${esc(d.show.replace('+91 ',''))}</a><a class="pc-btn ghost" href="https://wa.me/${d.tel.replace('+','')}" target="_blank" rel="noopener">WhatsApp</a></div>
          </article>`).join("")}
        </div>
      </div></section>

      <section class="section" id="emi"><div class="wrap emi">
        <div><h2>What will you <em class="accent">pay each month?</em></h2>
          <p class="muted">A quick estimate. Your bank's rate and charges decide the final number.</p></div>
        <form class="form calc" id="calc">
          <label>Home price (₹ lakh)<input type="number" name="price" value="120" min="10" step="5"></label>
          <label>Down payment (%)<input type="number" name="down" value="20" min="0" max="90" step="5"></label>
          <label>Interest rate (% a year)<input type="number" name="rate" value="8.5" min="1" max="20" step="0.1"></label>
          <label>Years<input type="number" name="years" value="20" min="1" max="30"></label>
          <output id="emiOut" class="emi-out"></output>
        </form>
      </div></section>

      <section class="section"><div class="wrap">
        <p class="eyebrow">How it works</p>
        <h2 style="margin-bottom:22px">From first look to <em class="accent">house keys</em></h2>
        <div class="steps">
          <div><b>1 · Shortlist</b><span class="muted">On the map or the list, by area and budget.</span></div>
          <div><b>2 · Compare</b><span class="muted">Cost sheets and floor plans on WhatsApp.</span></div>
          <div><b>3 · Visit</b><span class="muted">Pick a day. We take you to the site.</span></div>
          <div><b>4 · Book</b><span class="muted">Price, paperwork and home loan, handled with you.</span></div>
        </div>
      </div></section>

      <section class="section"><div class="wrap">
        <p class="eyebrow">Builders</p>
        <div class="builders">${builders.map(([b, n]) => `<button class="chip" data-builder="${esc(b)}">${esc(b)} <span>${n}</span></button>`).join("")}</div>
      </div></section>`;
    lazyPhotos();

    renderGrid();
    const q = document.getElementById("q");
    const reset = () => { state.shown = 12; renderGrid(); };
    q.addEventListener("input", e => { state.q = e.target.value; reset(); });
    q.addEventListener("keydown", e => { if (e.key === "Enter") document.getElementById("properties").scrollIntoView({ behavior: "smooth" }); });
    // Hero search and the filter bar share one set of filters
    [["selType", "type"], ["pType", "type"], ["selStage", "stage"], ["pStage", "stage"], ["selBudget", "budget"], ["pBudget", "budget"], ["pBhk", "bhk"], ["pZone", "zone"]]
      .forEach(([id, key]) => document.getElementById(id).addEventListener("change", e => { state[key] = e.target.value; reset(); }));
    document.getElementById("pLux").addEventListener("click", () => { state.lux = !state.lux; reset(); });
    document.getElementById("pClear").addEventListener("click", () => { Object.assign(state, { type: "all", stage: "all", budget: "all", bhk: "all", zone: "all", lux: false, q: "" }); q.value = ""; reset(); });
    document.getElementById("selSort").addEventListener("change", e => { state.sort = e.target.value; renderGrid(); });
    document.getElementById("go").addEventListener("click", e => { e.preventDefault(); document.getElementById("properties").scrollIntoView({ behavior: "smooth" }); });
    document.getElementById("more").addEventListener("click", () => { state.shown += 12; renderGrid(); });
    app.querySelectorAll(".tile").forEach(t => t.addEventListener("click", () => { state.type = state.type === t.dataset.type ? "all" : t.dataset.type; reset(); }));
    app.querySelectorAll("[data-budget]").forEach(c => c.addEventListener("click", () => { state.budget = c.dataset.budget; reset(); }));
    app.querySelectorAll("[data-builder]").forEach(c => c.addEventListener("click", () => { state.q = c.dataset.builder; q.value = state.q; reset(); document.getElementById("properties").scrollIntoView({ behavior: "smooth" }); }));
    bindCity(() => home());
    bindCalc();
    // Two small static maps: hero card + teaser
    if (window.L) {
      const mini = (id, zoom) => {
        const m = L.map(id, { zoomControl: false, dragging: false, scrollWheelZoom: false, doubleClickZoom: false, boxZoom: false, keyboard: false, touchZoom: false, attributionControl: false });
        tileLayer("Map").addTo(m); m.getContainer().classList.add("themap");
        cp.forEach(p => themed.push({ p, dot: L.circleMarker([p.lat, p.lng], dot(p)).addTo(m) }));
        m.setView(centre[state.city], zoom);
      };
      mini("heroMap", 9); mini("teaserMap", 10);
    }
    if (scrollTo) document.getElementById(scrollTo)?.scrollIntoView(); else window.scrollTo(0, 0);
  }

  function renderGrid() {
    const list = filtered();
    const grid = document.getElementById("grid");
    grid.innerHTML = list.length ? list.slice(0, state.shown).map(card).join("")
      : `<div class="empty" style="grid-column:1/-1">Nothing matches yet. Most projects have not published their status, so try "Any status", or <a href="${waLink("Hi Dwell Well, I'm looking for a home. Can you help?")}" target="_blank" rel="noopener">tell us what you need on WhatsApp</a>.</div>`;
    document.getElementById("count").textContent = `${list.length} of ${cityProps().length} projects`;
    document.getElementById("more").hidden = list.length <= state.shown;
    document.getElementById("pTitle").innerHTML = state.lux ? 'Luxury <em class="accent">homes.</em>' : "Homes, villas and plots";
    document.querySelectorAll(".tile").forEach(t => t.setAttribute("aria-pressed", t.dataset.type === state.type));
    document.querySelectorAll("[data-budget]").forEach(c => c.setAttribute("aria-pressed", c.dataset.budget === state.budget));
    [["selType", "type"], ["pType", "type"], ["selStage", "stage"], ["pStage", "stage"], ["selBudget", "budget"], ["pBudget", "budget"], ["pBhk", "bhk"], ["pZone", "zone"]]
      .forEach(([id, key]) => { const el = document.getElementById(id); if (el) el.value = state[key]; });
    const lux = document.getElementById("pLux"); if (lux) lux.setAttribute("aria-pressed", String(state.lux));
  }

  function bindCity(rerender) {
    app.querySelectorAll("[data-city]").forEach(b => b.addEventListener("click", () => {
      if (state.city === b.dataset.city) return;
      state.city = b.dataset.city; state.q = ""; state.shown = 12; state.area = null; rerender();
    }));
  }

  function bindCalc() {
    const f = document.getElementById("calc"), out = document.getElementById("emiOut");
    const run = () => {
      const v = Object.fromEntries([...new FormData(f)].map(([k, x]) => [k, parseFloat(x) || 0]));
      const loan = v.price * 1e5 * (1 - v.down / 100), r = v.rate / 1200, n = v.years * 12;
      const emi = r ? loan * r * Math.pow(1 + r, n) / (Math.pow(1 + r, n) - 1) : loan / n;
      out.innerHTML = `<span class="small">Monthly EMI</span><strong>${isFinite(emi) ? inr(emi) : "–"}</strong><span class="small">Loan ${inr(loan)} · total interest ${isFinite(emi) ? inr(emi * n - loan) : "–"}</span>
        <a class="btn sm wa" target="_blank" rel="noopener" href="${waLink(`Hi Dwell Well, I'm looking at homes around ₹${v.price} lakh. Can you help with a home loan?`)}">Get loan help on WhatsApp</a>`;
    };
    f.addEventListener("input", run); run();
  }

  /* ---------- Map page ---------- */
  // Map first (Dave, 26 Dec 2026): Map search opens on the map itself, zoomed into Bengaluru, not the list.
  // Phones (Dave, 27 Dec 2026): the map fills the screen and the list floats over it in a bottom sheet
  // (drag the handle: peek / half / full; "Map" button collapses it). The list always follows the map.
  const MAP_START_ZOOM = 12;
  const phoneMQ = window.matchMedia("(max-width: 860px)");
  let sheetResize = null;
  window.addEventListener("resize", () => { if (sheetResize) sheetResize(); });
  function mapPage(area) {
    state.area = area || null;
    if (phoneMQ.matches && !state.inViewTouched) state.inView = true;
    document.title = area ? `${area} projects on the map | Dwell Well Estates` : "Map search | Dwell Well Estates";
    document.body.classList.add("mapmode");
    window.scrollTo(0, 0);
    app.innerHTML = `
      <div class="mapbar"><div class="mapbar-in">
        ${cityToggle()}
        <input id="mq" type="search" placeholder="Project, area or builder" aria-label="Search" value="${esc(state.q)}">
        ${select("mType", typeOpts(), state.type, "Type")}
        ${select("mStage", stages, state.stage, "Status")}
        ${select("mBudget", budgets, state.budget, "Budget")}
        ${select("mBhk", bhks, state.bhk, "BHK")}
        ${select("mZone", zoneOpts(), state.zone, "Zone")}
        ${select("mSort", Object.entries(sorts).map(([id, label]) => ({ id, label })), state.sort, "Sort")}
        ${area ? `<a class="chip on" href="#/map">${esc(area)} ✕</a>` : ""}
      </div></div>
      <div class="split" id="split" data-sheet="mid">
        <aside class="mlist" id="sheet" aria-label="Projects on the map">
          <div class="mgrab" id="mgrab">
            <button type="button" class="mhandle" id="mhandle" aria-label="Show more or less of the list" aria-expanded="true"></button>
            <div class="mhead"><b id="mcount"></b><label class="small"><input type="checkbox" id="inView" ${state.inView ? "checked" : ""}> Search as I move the map</label></div>
          </div>
          <div id="mitems"></div>
        </aside>
        <div class="mwrap"><div id="map"></div>
          <div class="mstyles" role="group" aria-label="Map style">${Object.keys(tiles).map((t, i) => `<button data-style="${t}" aria-pressed="${i === 0}">${t}</button>`).join("")}</div>
          <div class="legend"><span><i class="pin own sm"></i>DwellWell pick</span><span><i class="pin sm"></i>Project</span><span class="small">Pins mark the area, not the exact site</span></div>
        </div>
      </div>
      <div class="mtoggle"><button type="button" id="toMap">Map</button></div>`;

    /* Bottom sheet (phones only) */
    const split = document.getElementById("split"), sheet = document.getElementById("sheet"), grab = document.getElementById("mgrab");
    const order = ["peek", "mid", "full"];
    let sheetAt = "mid";
    const heights = () => {
      const H = split.clientHeight, pb = parseFloat(getComputedStyle(sheet).paddingBottom) || 0;
      return { peek: grab.offsetHeight + pb, mid: Math.round(H * 0.48), full: H };
    };
    function setSheet(s, animate = true) {
      sheetAt = s; split.dataset.sheet = s;
      document.getElementById("mhandle").setAttribute("aria-expanded", String(s !== "peek"));
      if (!phoneMQ.matches) { sheet.style.height = ""; return; }
      const h = heights();
      split.style.setProperty("--peek", h.peek + "px");
      if (!animate) sheet.classList.add("drag");
      sheet.style.height = h[s] + "px";
      if (!animate) { void sheet.offsetHeight; sheet.classList.remove("drag"); }
    }
    let drag = null;
    grab.addEventListener("pointerdown", e => {
      if (!phoneMQ.matches || e.button > 0 || e.target.closest("label, input")) return;
      drag = { y: e.clientY, h: sheet.offsetHeight, t: performance.now(), moved: false };
      sheet.classList.add("drag");
      try { grab.setPointerCapture(e.pointerId); } catch (err) {}
    });
    grab.addEventListener("pointermove", e => {
      if (!drag) return;
      const dy = e.clientY - drag.y;
      if (Math.abs(dy) > 6) drag.moved = true;
      if (!drag.moved) return;
      const h = heights();
      sheet.style.height = Math.max(h.peek, Math.min(h.full, drag.h - dy)) + "px";
    });
    const endDrag = e => {
      if (!drag) return;
      const d = drag; drag = null;
      sheet.classList.remove("drag");
      if (!d.moved) return setSheet(sheetAt === "peek" ? "mid" : sheetAt === "mid" ? "full" : "mid");
      const h = heights(), now = sheet.offsetHeight, v = (e.clientY - d.y) / Math.max(1, performance.now() - d.t);
      let next;
      if (v < -0.45) next = order.find(s => h[s] > now + 1) || "full";
      else if (v > 0.45) next = [...order].reverse().find(s => h[s] < now - 1) || "peek";
      else next = order.reduce((a, s) => Math.abs(h[s] - now) < Math.abs(h[a] - now) ? s : a, "mid");
      setSheet(next);
    };
    grab.addEventListener("pointerup", endDrag);
    grab.addEventListener("pointercancel", endDrag);
    // Keyboard (Enter/Space on the handle); taps are handled by the drag code above
    document.getElementById("mhandle").addEventListener("click", e => { if (e.detail === 0) setSheet(sheetAt === "full" ? "peek" : sheetAt === "peek" ? "mid" : "full"); });
    document.getElementById("toMap").addEventListener("click", () => setSheet("peek"));
    setSheet("mid", false);
    fitPad = phoneMQ.matches ? heights().mid : 0;

    makeMap("map");
    let first = true;
    const refresh = () => {
      const all = filtered();
      // First view: area pages fit their pins; plain Map search starts zoomed into Bengaluru.
      drawPins(all, first ? !!area : !state.inView);
      if (first && !area) { map.setView(centre[state.city], MAP_START_ZOOM); if (fitPad) map.panBy([0, Math.round(fitPad / 2)], { animate: false }); }
      first = false;
      const list = all;
      document.getElementById("mcount").textContent = `${list.length} project${list.length === 1 ? "" : "s"}`;
      document.getElementById("mitems").innerHTML = (list.length ? list.map(p => `
        <a class="mitem" href="#/p/${p.slug}" data-slug="${p.slug}">
          <div class="mimg">${img(p.photos[0], "(max-width: 860px) 300px, 104px")}</div>
          <div><small>${esc(p.locality)} · ${esc(p.type)}</small><b>${esc(p.name)}</b><span class="by">${esc(p.builder)}</span><span class="pr">${esc(p.priceLabel)}</span></div>
          ${p.own ? `<em>Pick</em>` : ""}
        </a>`).join("") : `<div class="empty">No project matches. Most projects have not published their status, so try "Any status", or <a href="${waLink("Hi Dwell Well, I'm looking for a home. Can you help?")}" target="_blank" rel="noopener">ask us on WhatsApp</a>.</div>`)
        + `<p class="mnone" id="mnone" hidden>No projects in this part of the map. Zoom out or move the map.</p><p class="small mnote">Pins mark the area, not the exact site.</p>`;
      if (state.inView) inViewOnly();
    };
    const inViewOnly = () => { const b = map.getBounds(); renderListOnly(filtered().filter(p => b.contains([p.lat, p.lng]))); };
    const set = (k, v) => { state[k] = v; refresh(); };
    document.getElementById("mq").addEventListener("input", e => set("q", e.target.value));
    document.getElementById("mType").addEventListener("change", e => set("type", e.target.value));
    document.getElementById("mStage").addEventListener("change", e => set("stage", e.target.value));
    document.getElementById("mBudget").addEventListener("change", e => set("budget", e.target.value));
    document.getElementById("mBhk").addEventListener("change", e => set("bhk", e.target.value));
    document.getElementById("mZone").addEventListener("change", e => set("zone", e.target.value));
    document.getElementById("mSort").addEventListener("change", e => set("sort", e.target.value));
    document.getElementById("inView").addEventListener("change", e => { state.inView = e.target.checked; state.inViewTouched = true; refresh(); });
    map.on("moveend", () => { if (state.inView) inViewOnly(); });
    function renderListOnly(list) {
      document.getElementById("mcount").textContent = `${list.length} project${list.length === 1 ? "" : "s"} in this view`;
      const items = document.getElementById("mitems");
      [...items.querySelectorAll(".mitem")].forEach(el => el.hidden = !list.some(p => p.slug === el.dataset.slug));
      const none = document.getElementById("mnone");
      if (none) none.hidden = list.length > 0 || !items.querySelector(".mitem");
    }
    bindCity(() => mapPage());
    app.querySelectorAll("[data-style]").forEach(b => b.addEventListener("click", () => {
      app.querySelectorAll("[data-style]").forEach(x => x.setAttribute("aria-pressed", x === b));
      map.removeLayer(base);
      base = tileLayer(b.dataset.style, true).addTo(map); map.getContainer().classList.toggle("themap", b.dataset.style === "Map");
      document.getElementById("split").classList.toggle("light", b.dataset.style !== "Map");
    }));
    // List hover lights the pin; pin open scrolls the list
    const items = document.getElementById("mitems");
    items.addEventListener("mouseover", e => { const el = e.target.closest(".mitem"); if (!el) return; const m = markers[el.dataset.slug]; if (m) { m.setIcon(pinIcon(bySlug(el.dataset.slug), true)); m.setZIndexOffset(1000); } });
    items.addEventListener("mouseout", e => { const el = e.target.closest(".mitem"); if (!el) return; const m = markers[el.dataset.slug]; if (m) { m.setIcon(pinIcon(bySlug(el.dataset.slug), false)); m.setZIndexOffset(0); } });
    map.on("popupopen", e => {
      // Phone: a tapped pin drops the list down so its card is in full view
      if (phoneMQ.matches && sheetAt !== "peek") setSheet("peek");
      const slug = Object.keys(markers).find(s => markers[s] === e.popup._source); const el = slug && items.querySelector(`[data-slug="${slug}"]`);
      if (el) { items.querySelectorAll(".mitem.on").forEach(x => x.classList.remove("on")); el.classList.add("on"); if (!phoneMQ.matches) el.scrollIntoView({ block: "nearest", behavior: "smooth" }); }
    });
    // The map area changes size when fonts load, the phone rotates or the address bar hides: keep the sheet's stops in step
    sheetResize = () => { if (!split.isConnected) return; setSheet(sheetAt, false); if (map) map.invalidateSize(); };
    if (window.ResizeObserver) { let lastH = split.clientHeight; new ResizeObserver(() => { if (split.isConnected && split.clientHeight !== lastH && !drag) { lastH = split.clientHeight; sheetResize(); } }).observe(split); }
    refresh();
    setTimeout(() => map.invalidateSize(), 100);
    track("map_open", { area: area || null });
  }

  /* ---------- Property page ---------- */
  function visitForm(p) {
    const days = [], d = new Date();
    for (let i = 1; i <= 7; i++) { const x = new Date(d); x.setDate(d.getDate() + i); days.push(x.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" })); }
    return `<form class="form" id="visit">
      ${p ? "" : `<label>Property<select name="prop">${cityProps().map(x => `<option>${esc(x.name)}</option>`).join("")}<option>Not sure yet</option></select></label>`}
      ${p ? `<label>Configuration<select name="cfg">${p.config.map(c => `<option>${esc(c)}</option>`).join("")}<option>Not sure yet</option></select></label>
      <label>Units required<select name="units"><option>1</option><option>2</option><option>3</option><option>4 or more</option></select></label>` : ""}
      <label>Day<select name="day">${days.map(x => `<option>${x}</option>`).join("")}</select></label>
      <label>Time<select name="slot"><option>Morning (10am–12pm)</option><option>Afternoon (12–4pm)</option><option>Evening (4–7pm)</option></select></label>
      <label>Your name<input name="name" required autocomplete="name" placeholder="Name"></label>
      <button class="btn wa" type="submit">Book on WhatsApp</button>
      <span class="small">Opens WhatsApp with your request ready to send to Dwell Well Estates.</span>
    </form>`;
  }
  function bindVisit(p) {
    const f = document.getElementById("visit");
    f.addEventListener("submit", e => {
      e.preventDefault();
      const v = Object.fromEntries(new FormData(f));
      track("visit_request", { slug: p ? p.slug : null });
      window.open(waLink(`Hi Dwell Well, I'd like to book a site visit.\nProperty: ${p ? p.name : v.prop}${p ? `\nConfiguration: ${v.cfg}\nUnits required: ${v.units}` : ""}\nDay: ${v.day}\nTime: ${v.slot}\nName: ${v.name}`), "_blank", "noopener");
    });
  }
  const km = (a, b) => { const R = 6371, t = x => x * Math.PI / 180, dLa = t(b.lat - a.lat), dLo = t(b.lng - a.lng); const h = Math.sin(dLa / 2) ** 2 + Math.cos(t(a.lat)) * Math.cos(t(b.lat)) * Math.sin(dLo / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(h)); };

  // Facts (Dave, 31 Dec 2026): Configuration replaces "Homes", Price range replaces "From", Possession added
  function factRows(p) {
    const skip = /^(homes|from|villa|status)$/i;
    return [["Configuration", p.config.join(" · ")], ["Price range", priceRange(p)], ["Possession", possession(p)],
      ...Object.entries(p.facts).filter(([key]) => !skip.test(key)), ["Status", p.status]];
  }
  // Price per unit panel: range, rate per sq ft and possession, then one box per unit type
  function priceUnits(p) {
    return `<div class="ppu">
      <div class="ppu-sum">
        <div><small>Price range</small><b>${esc(priceRange(p))}</b></div>
        <div><small>Price per sq ft</small><b>${esc(rateRange(p))}</b></div>
        <div><small>Possession</small><b>${esc(possession(p))}</b></div>
      </div>
      <div class="ppu-grid">${p.units.map(u => { const r = perSqft(u); return `<div class="ppu-u">
        <b>${esc(u.type)}</b><span>${esc(u.size === "On request" ? "Size on request" : u.size)}</span>
        <strong>${esc(u.price)}</strong><small>${r ? `${inr(r)} per sq ft` : "Rate per sq ft on request"}</small></div>`; }).join("")}</div>
    </div>`;
  }

  function detail(p) {
    document.title = `${p.name}, ${p.locality} | Dwell Well Estates`;
    track("view", { slug: p.slug });
    const near = props.filter(x => x !== p && x.city === p.city).map(x => [x, km(p, x)]).sort((a, b) => a[1] - b[1]).slice(0, 3);
    app.innerHTML = `
      <div class="wrap">
        <p class="crumbs"><a href="#/">Home</a> · <a href="#/area/${encodeURIComponent(p.locality)}">${esc(p.locality)}</a> · ${esc(p.name)}</p>
        <div class="detail">
          <div>
            <div id="mainPhoto">${photo(p, 0, "(max-width: 900px) 100vw, 60vw", { eager: true })}</div>
            <div class="gallery">${[0, 1, 2].map(i => `<button type="button" class="thumb" data-i="${i}" aria-label="Show photo ${i + 1}">${photo(p, i, "20vw", { badges: false, note: false })}</button>`).join("")}</div>
            <p class="eyebrow" style="margin-top:24px">${esc(p.locality)} · ${esc(p.zone)} ${esc(p.city)}</p>
            <h1 style="font-size:clamp(34px,5vw,56px)">${esc(p.name)}</h1>
            <p class="muted" style="font-size:18px">${esc(p.tagline)}</p>
            <dl class="facts">${factRows(p).map(([key, v]) => `<div><dt>${esc(key)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>
            <nav class="tabs" aria-label="On this page"><a href="#price" data-jump>Price per unit</a><a href="#loc" data-jump>Location</a><a href="#nearby" data-jump>Nearby</a><a href="#book" data-jump>Site visit</a></nav>
            <h3 id="price">Price per unit</h3>
            ${priceUnits(p)}
            <p class="small">Prices marked * are indicative. Need the full cost sheet? <a href="${waLink(`Hi Dwell Well, please send the full cost sheet for ${p.name}.`)}" target="_blank" rel="noopener">Ask on WhatsApp</a>.</p>
            <h3 id="loc" style="margin-top:28px">Location</h3>
            <div id="dmap" class="dmap"></div>
            <p class="small">${esc(p.locality)}, ${esc(p.city)}. The pin marks the area. <a href="https://www.google.com/maps/search/${encodeURIComponent(p.name + " " + p.locality + " " + p.city)}" target="_blank" rel="noopener">Find the exact site in Google Maps</a></p>
            <h3 id="nearby" style="margin-top:28px">Nearby projects</h3>
            <div class="grid near">${near.map(([x]) => card(x)).join("")}</div>
          </div>
          <aside class="side" id="book">
            <div class="small">Price range</div>
            <div class="price">${esc(priceRange(p))}</div>
            <a class="btn" href="#/p/${p.slug}/brochure">Download brochure</a>
            <a class="btn ghost" href="${waLink(`Hi Dwell Well, please send me the brochure for ${p.name}.`)}" target="_blank" rel="noopener">Get brochure on WhatsApp</a>
            <button class="btn ghost" data-share="${p.slug}">Share this property</button>
            <hr>
            <strong>Book a site visit</strong>
            ${visitForm(p)}
          </aside>
        </div>
      </div>`;
    app.querySelectorAll(".thumb").forEach(t => t.addEventListener("click", () => { document.getElementById("mainPhoto").innerHTML = photo(p, +t.dataset.i, "(max-width: 900px) 100vw, 60vw"); }));
    bindVisit(p);
    app.querySelectorAll("[data-jump]").forEach(a => a.addEventListener("click", e => { e.preventDefault(); document.querySelector(a.getAttribute("href")).scrollIntoView({ behavior: "smooth" }); }));
    if (window.L) {
      makeMap("dmap", { static: false });
      map.scrollWheelZoom.disable();
      drawPins([p, ...near.map(n => n[0])], true);
      markers[p.slug].setIcon(pinIcon(p, true));
    }
    window.scrollTo(0, 0);
  }

  function brochure(p) {
    document.title = `${p.name} brochure | Dwell Well Estates`;
    track("brochure", { slug: p.slug });
    app.innerHTML = `
      <div class="wrap noprint" style="padding-top:18px;display:flex;gap:10px;flex-wrap:wrap">
        <a class="btn ghost sm" href="#/p/${p.slug}">← Back to property</a>
        <button class="btn sm" onclick="window.print()">Save as PDF</button>
        <span class="small" style="align-self:center">On a phone: Share, then Print, then Save as PDF.</span>
      </div>
      <article class="brochure">
        <img src="https://davidfrazer07-netizen.github.io/dwellwell-estates/assets/brand/logo-lockup.png" alt="Dwell Well Estates" style="height:46px;width:auto;margin-bottom:24px" onerror="this.remove()">
        ${photo(p, 0, "100vw", { note: false })}
        <p class="eyebrow" style="color:var(--blue);margin-top:22px">${esc(p.locality)} · ${esc(p.city)}</p>
        <h1>${esc(p.name)}</h1>
        <p style="font-size:18px;color:#555">${esc(p.tagline)}</p>
        <dl class="facts">${factRows(p).map(([key, v]) => `<div><dt>${esc(key)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>
        <h3>Units and prices</h3>
        <table class="units" style="margin:10px 0 22px"><tr><th>Type</th><th>Size</th><th>Price</th></tr>${p.units.map(u => `<tr><td>${esc(u.type)}</td><td>${esc(u.size)}</td><td>${esc(u.price)}</td></tr>`).join("")}</table>
        <p style="border-top:2px solid #1e1c1d;padding-top:12px"><strong>Dwell Well Estate Pvt Ltd</strong> · Book a site visit on WhatsApp ${esc(phone)}<br><span style="font-size:12px;color:#666">Prices marked * are indicative "from" prices. GST, registration, stamp duty and statutory charges extra. Sample photos.</span></p>
      </article>`;
    window.scrollTo(0, 0);
  }

  function visitPage() {
    document.title = "Book a site visit | Dwell Well Estates";
    app.innerHTML = `<section class="hero"><div class="wrap" style="max-width:520px">
      <h1 style="font-size:48px">Book a <em class="accent">site visit.</em></h1>
      <p class="lede">Pick the project, day and time. We confirm on WhatsApp and go with you.</p>${visitForm(null)}</div></section>`;
    bindVisit(null);
    window.scrollTo(0, 0);
  }

  /* ---------- Router ---------- */
  function route() {
    document.body.classList.remove("mapmode");
    sheetResize = null; fitPad = 0;
    if (map) { map.remove(); map = null; }
    const parts = location.hash.replace(/^#\/?/, "").split("/").map(decodeURIComponent);
    const h = location.hash || "#/", onMap = h.startsWith("#/map"), onLux = h.startsWith("#/luxury");
    document.querySelectorAll(".nav ul a, .mmenu a").forEach(a => { const r = a.getAttribute("href") || "";
      a.classList.toggle("on", r === "#/map" ? onMap : r === "./" ? !onMap && !onLux : /#\/luxury$/.test(r) ? onLux : false); });
    if (parts[0] === "luxury") { state.lux = true; state.shown = 12; return home("properties"); }
    if (parts[0] === "p" && bySlug(parts[1])) { const p = bySlug(parts[1]); state.city = p.city; return parts[2] === "brochure" ? brochure(p) : detail(p); }
    if (parts[0] === "map") return mapPage();
    if (parts[0] === "area" && D.geo[parts[1]]) { const p = props.find(x => x.locality === parts[1]); if (p) state.city = p.city; return mapPage(parts[1]); }
    if (parts[0] === "type" && types.includes(parts[1])) { state.type = parts[1]; state.lux = false; return home("properties"); }
    if (parts[0] === "q") { state.q = decodeURIComponent(parts[1] || ""); state.type = "all"; state.shown = 12; return home("properties"); }
    if (parts[0] === "visit") return visitPage();
    if (parts[0] === "about") return home("about");
    if (["#properties", "#emi"].includes(location.hash) && document.getElementById("grid")) return;
    if (!location.hash || location.hash === "#/") state.lux = false;
    home(location.hash === "#emi" ? "emi" : null);
  }
  document.addEventListener("click", e => { const b = e.target.closest("[data-share]"); if (b) { e.preventDefault(); share(bySlug(b.dataset.share)); } });
  document.getElementById("fab").href = waLink("Hi Dwell Well, I'm interested in a property.");
  document.getElementById("footPhone").textContent = `WhatsApp ${phone}`;
  document.getElementById("footCount").textContent = `${props.length} projects · Bengaluru`;
  window.addEventListener("hashchange", route);
  route();
})();

// Contact card rail arrows (26 Dec 2026)
document.addEventListener("click", e => { const b = e.target.closest(".pc-arrow"); if (!b) return;
  const r = document.querySelector(".pc-rail"); if (!r) return; const c = r.querySelector(".pcard");
  r.scrollBy({ left: ((c ? c.getBoundingClientRect().width : 340) + 20) * (+b.dataset.dir), behavior: "smooth" }); });
