/* DwellWell Estates property site: list, detail, brochure, WhatsApp site-visit booking.
   One link per property (…/#/p/<slug>) for agents to share with any lead. */
(function () {
  const { wa, phone, properties } = window.DW;
  const app = document.getElementById("app");
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const waLink = text => `https://wa.me/${wa}?text=${encodeURIComponent(text)}`;
  const bySlug = s => properties.find(p => p.slug === s);
  const types = ["Apartments", "Villas", "Plots", "Townships"];
  const budgets = [
    { id: "all", label: "Any budget", test: () => true },
    { id: "u1", label: "Under ₹1 Cr", test: p => p.priceFrom && p.priceFrom < 100 },
    { id: "1-2", label: "₹1–2 Cr", test: p => p.priceFrom >= 100 && p.priceFrom < 200 },
    { id: "2p", label: "₹2 Cr +", test: p => p.priceFrom >= 200 },
    { id: "req", label: "Price on request", test: p => !p.priceFrom }
  ];
  const state = { type: "all", budget: "all", q: "" };

  // Hook for the Plan B dashboard (who opened what). Sends nowhere until the dashboard is switched on.
  function track(event, data) {
    if (window.DW_TRACK) try { window.DW_TRACK(event, data); } catch (e) {}
  }

  function toast(msg) {
    const t = document.getElementById("toast");
    t.textContent = msg; t.classList.add("show");
    setTimeout(() => t.classList.remove("show"), 1800);
  }

  async function share(p) {
    const url = `${location.origin}${location.pathname}#/p/${p.slug}`;
    track("share", { slug: p.slug });
    if (navigator.share) {
      try { await navigator.share({ title: p.name, text: `${p.name}, ${p.locality}. Photos, brochure and site visit booking:`, url }); return; } catch (e) { if (e.name === "AbortError") return; }
    }
    try { await navigator.clipboard.writeText(url); toast("Link copied"); }
    catch (e) { prompt("Copy this link", url); }
  }

  // Placeholder photos are 3840px (4K); phones and cards load a smaller size of the same picture.
  const sized = (u, w) => u.replace(/\/3840px-/, `/${w}px-`);
  const img = (u, sizes, eager) => `<img src="${sized(u, 1280)}" srcset="${sized(u, 960)} 960w, ${sized(u, 1920)} 1920w, ${u} 3840w" sizes="${sizes}" alt="" ${eager ? 'fetchpriority="high"' : 'loading="lazy"'} decoding="async">`;
  const photo = (p, note = true, i = 0, sizes = "(max-width: 700px) 100vw, 50vw", badges = true) => {
    const u = (p.photos || [])[i];
    return `
    <div class="photo${u ? " has-img" : ""}" style="--h:${p.hue}">
      ${u ? img(u, sizes, /60vw|^100vw$/.test(sizes)) : ""}
      ${badges ? `<div class="badges">${p.badges.map(b => `<span>${esc(b)}</span>`).join("")}</div>` : ""}
      ${note ? `<span class="note">${u ? "Placeholder photo" : "Photo to be added"}</span>` : ""}
    </div>`;
  };

  function card(p) {
    return `<article class="card">
      <a href="#/p/${p.slug}" aria-hidden="true" tabindex="-1">${photo(p)}</a>
      <div class="body">
        <p class="loc">${esc(p.locality)} · ${esc(p.area)}</p>
        <h3><a href="#/p/${p.slug}">${esc(p.name)}</a></h3>
        <div class="cfg">${p.config.map(c => `<span>${esc(c)}</span>`).join("")}</div>
        <div class="price">${esc(p.priceLabel)}</div>
        <div class="small">${esc(p.status)}</div>
        <div class="row">
          <a class="btn sm" href="#/p/${p.slug}">View property</a>
          <button class="btn sm ghost" data-share="${p.slug}">Share link</button>
        </div>
      </div>
    </article>`;
  }

  function filtered() {
    const b = budgets.find(x => x.id === state.budget);
    const q = state.q.trim().toLowerCase();
    return properties.filter(p =>
      (state.type === "all" || p.type === state.type) && b.test(p) &&
      (!q || [p.name, p.locality, p.area, p.type, ...p.config].join(" ").toLowerCase().includes(q)));
  }

  function renderGrid() {
    const list = filtered();
    document.getElementById("grid").innerHTML = list.length ? list.map(card).join("")
      : `<div class="empty" style="grid-column:1/-1">No property matches yet. <a href="${waLink("Hi Dwell Well, I'm looking for a property. Can you help?")}" target="_blank" rel="noopener">Tell us what you need on WhatsApp</a>.</div>`;
    document.getElementById("count").textContent = `${list.length} of ${properties.length} properties`;
    document.querySelectorAll(".tile").forEach(t => t.setAttribute("aria-pressed", t.dataset.type === state.type));
    document.querySelectorAll(".chip").forEach(c => c.setAttribute("aria-pressed", c.dataset.budget === state.budget));
  }

  function home(type) {
    state.type = type || "all";
    document.title = "Dwell Well Estates | Properties in North Bengaluru";
    app.innerHTML = `
      <section class="hero"><div class="wrap">
        <p class="eyebrow">Dwell Well Estates · North Bengaluru</p>
        <h1>Find your next <em class="accent">home.</em></h1>
        <p class="lede">Every property we represent, in one place. See the home, download the brochure and book a site visit on WhatsApp.</p>
        <div class="actions">
          <a class="btn" href="#/visit">Book a site visit</a>
          <a class="btn ghost" href="${waLink("Hi Dwell Well, I'd like a call about a property.")}" target="_blank" rel="noopener">Ask us on WhatsApp</a>
        </div>
        <div class="search" role="search">
          <input id="q" type="search" placeholder="Search a project, area or BHK" aria-label="Search" value="${esc(state.q)}">
          <select id="selType" aria-label="Property type"><option value="all">All types</option>${types.map(t => `<option ${t === state.type ? "selected" : ""}>${t}</option>`).join("")}</select>
          <select id="selBudget" aria-label="Budget">${budgets.map(b => `<option value="${b.id}" ${b.id === state.budget ? "selected" : ""}>${b.label}</option>`).join("")}</select>
          <a class="btn" href="#properties">Search</a>
        </div>
      </div></section>

      <section class="section"><div class="wrap">
        <div class="tiles">${types.map(t => `<button class="tile" data-type="${t}" aria-pressed="false"><strong>${t === "Townships" ? "Pre-launch" : t}</strong><span>${properties.filter(p => p.type === t).length} listed</span></button>`).join("")}</div>
        <div class="chips">${budgets.map(b => `<button class="chip" data-budget="${b.id}" aria-pressed="false">${b.label}</button>`).join("")}</div>
      </div></section>

      <section class="section" id="properties" style="padding-top:8px"><div class="wrap">
        <div class="head"><div><p class="eyebrow">Our properties</p><h2>Homes, villas and plots</h2></div><span class="muted" id="count"></span></div>
        <div class="grid" id="grid"></div>
      </div></section>

      <section class="section"><div class="wrap">
        <p class="eyebrow">How it works</p>
        <div class="steps">
          <div><b>1 · Browse</b><span class="muted">Shortlist homes by area, type and budget.</span></div>
          <div><b>2 · Brochure</b><span class="muted">Download it or get it on WhatsApp.</span></div>
          <div><b>3 · Visit</b><span class="muted">Pick a day and time. We confirm on WhatsApp.</span></div>
          <div><b>4 · Decide</b><span class="muted">We help with price, paperwork and loans.</span></div>
        </div>
      </div></section>`;
    renderGrid();
    document.getElementById("q").addEventListener("input", e => { state.q = e.target.value; renderGrid(); });
    document.getElementById("selType").addEventListener("change", e => { state.type = e.target.value; renderGrid(); });
    document.getElementById("selBudget").addEventListener("change", e => { state.budget = e.target.value; renderGrid(); });
    app.querySelectorAll(".tile").forEach(t => t.addEventListener("click", () => { state.type = state.type === t.dataset.type ? "all" : t.dataset.type; renderGrid(); }));
    app.querySelectorAll(".chip").forEach(c => c.addEventListener("click", () => { state.budget = c.dataset.budget; renderGrid(); }));
    if (type) document.getElementById("properties").scrollIntoView();
    else window.scrollTo(0, 0);
  }

  function visitForm(p) {
    const days = [];
    const d = new Date();
    for (let i = 1; i <= 7; i++) {
      const x = new Date(d); x.setDate(d.getDate() + i);
      days.push(x.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" }));
    }
    return `<form class="form" id="visit">
      ${p ? "" : `<label>Property<select name="prop">${properties.map(x => `<option>${esc(x.name)}</option>`).join("")}<option>Not sure yet</option></select></label>`}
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
      const prop = p ? p.name : v.prop;
      track("visit_request", { slug: p ? p.slug : null });
      window.open(waLink(`Hi Dwell Well, I'd like to book a site visit.\nProperty: ${prop}\nDay: ${v.day}\nTime: ${v.slot}\nName: ${v.name}`), "_blank", "noopener");
    });
  }

  function detail(p) {
    document.title = `${p.name} | Dwell Well Estates`;
    track("view", { slug: p.slug });
    app.onclick = e => { const t = e.target.closest(".thumb"); if (t) document.getElementById("mainPhoto").innerHTML = photo(p, true, +t.dataset.i, "(max-width: 900px) 100vw, 60vw"); };
    app.innerHTML = `
      <div class="wrap">
        <p class="crumbs"><a href="#/">All properties</a> · <a href="#/type/${p.type}">${p.type}</a> · ${esc(p.name)}</p>
        <div class="detail">
          <div>
            <div id="mainPhoto">${photo(p, true, 0, "(max-width: 900px) 100vw, 60vw")}</div>
            <div class="gallery">${[0, 1, 2].map(i => `<button type="button" class="thumb" data-i="${i}" aria-label="Show photo ${i + 1}">${photo({ ...p, hue: p.hue + (i - 1) * 20 }, false, i, "33vw", false)}</button>`).join("")}</div>
            <p class="eyebrow" style="margin-top:24px">${esc(p.locality)} · ${esc(p.area)}</p>
            <h1 style="font-size:clamp(34px,5vw,56px)">${esc(p.name)}</h1>
            <p class="muted" style="font-size:18px">${esc(p.tagline)}</p>
            <dl class="facts">${Object.entries(p.facts).map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}<div><dt>Status</dt><dd>${esc(p.status)}</dd></div></dl>
            <nav class="tabs" aria-label="On this page"><a href="#hl" data-jump>Highlights</a><a href="#price" data-jump>Price</a><a href="#loc" data-jump>Location</a><a href="#book" data-jump>Site visit</a></nav>
            <h3 id="hl">Highlights</h3>
            <ul class="hl" style="margin:12px 0 28px">${p.highlights.map(h => `<li>${esc(h)}</li>`).join("")}</ul>
            <h3 id="price">Units and prices</h3>
            <table class="units" style="margin:12px 0 8px"><tr><th>Type</th><th>Size</th><th>Price</th></tr>${p.units.map(u => `<tr><td>${esc(u.type)}</td><td>${esc(u.size)}</td><td>${esc(u.price)}</td></tr>`).join("")}</table>
            <p class="small">Need the full cost sheet? <a href="${waLink(`Hi Dwell Well, please send the full cost sheet for ${p.name}.`)}" target="_blank" rel="noopener">Ask on WhatsApp</a>.</p>
            <h3 id="loc" style="margin-top:28px">Location</h3>
            <p class="muted">${esc(p.locality)}, ${esc(p.area)}, Bengaluru. <a href="https://www.google.com/maps/search/${encodeURIComponent(p.name + " " + p.locality + " Bengaluru")}" target="_blank" rel="noopener">Open in Google Maps</a></p>
          </div>
          <aside class="side" id="book">
            <div class="small">Starting price</div>
            <div class="price">${esc(p.priceLabel)}</div>
            <a class="btn" href="#/p/${p.slug}/brochure">Download brochure</a>
            <a class="btn ghost" href="${waLink(`Hi Dwell Well, please send me the brochure for ${p.name}.`)}" target="_blank" rel="noopener">Get brochure on WhatsApp</a>
            <button class="btn ghost" data-share="${p.slug}">Share this property</button>
            <hr style="border:0;border-top:1px solid var(--line);width:100%">
            <strong>Book a site visit</strong>
            ${visitForm(p)}
          </aside>
        </div>
      </div>`;
    bindVisit(p);
    app.querySelectorAll("[data-jump]").forEach(a => a.addEventListener("click", e => { e.preventDefault(); document.querySelector(a.getAttribute("href")).scrollIntoView({ behavior: "smooth" }); }));
    window.scrollTo(0, 0);
  }

  function brochure(p) {
    document.title = `${p.name} brochure | Dwell Well Estates`;
    track("brochure", { slug: p.slug });
    app.innerHTML = `
      <div class="wrap noprint" style="padding-top:18px;display:flex;gap:10px;flex-wrap:wrap">
        <a class="btn ghost sm" href="#/p/${p.slug}">← Back to property</a>
        <button class="btn sm" onclick="window.print()">Save as PDF</button>
        <span class="small" style="align-self:center">On a phone: Share → Print → Save as PDF.</span>
      </div>
      <article class="brochure">
        <img src="https://davidfrazer07-netizen.github.io/dwellwell-estates/assets/brand/logo-lockup.png" alt="Dwell Well Estates" style="height:46px;width:auto;margin-bottom:24px" onerror="this.remove()">
        ${photo(p, false, 0, "100vw")}
        <p class="eyebrow" style="color:var(--blue);margin-top:22px">${esc(p.locality)} · ${esc(p.area)}</p>
        <h1>${esc(p.name)}</h1>
        <p style="font-size:18px;color:#555">${esc(p.tagline)}</p>
        <dl class="facts">${Object.entries(p.facts).map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>
        <h3>Highlights</h3><ul class="hl" style="margin:10px 0 22px">${p.highlights.map(h => `<li>${esc(h)}</li>`).join("")}</ul>
        <h3>Units and prices</h3>
        <table class="units" style="margin:10px 0 22px"><tr><th>Type</th><th>Size</th><th>Price</th></tr>${p.units.map(u => `<tr><td>${esc(u.type)}</td><td>${esc(u.size)}</td><td>${esc(u.price)}</td></tr>`).join("")}</table>
        <p style="border-top:2px solid #1e1c1d;padding-top:12px"><strong>Dwell Well Estate Pvt Ltd</strong> · Book a site visit on WhatsApp ${esc(phone)}<br><span style="font-size:12px;color:#666">Prices marked * are indicative. Registration, stamp duty and statutory charges extra.</span></p>
      </article>`;
    window.scrollTo(0, 0);
  }

  function visitPage() {
    document.title = "Book a site visit | Dwell Well Estates";
    app.innerHTML = `<section class="hero"><div class="wrap" style="max-width:520px">
      <p class="eyebrow">Site visit</p><h1 style="font-size:48px">Book a <em class="accent">site visit.</em></h1>
      <p class="lede">Pick the property, day and time. We confirm on WhatsApp.</p>${visitForm(null)}</div></section>`;
    bindVisit(null);
    window.scrollTo(0, 0);
  }

  function route() {
    const parts = location.hash.replace(/^#\/?/, "").split("/").map(decodeURIComponent);
    if (parts[0] === "p" && bySlug(parts[1])) return parts[2] === "brochure" ? brochure(bySlug(parts[1])) : detail(bySlug(parts[1]));
    if (parts[0] === "type" && types.includes(parts[1])) return home(parts[1]);
    if (parts[0] === "visit") return visitPage();
    if (location.hash === "#properties" && document.getElementById("grid")) return;
    home();
  }

  document.addEventListener("click", e => {
    const b = e.target.closest("[data-share]");
    if (b) share(bySlug(b.dataset.share));
  });
  document.getElementById("fab").href = waLink("Hi Dwell Well, I'm interested in a property.");
  document.getElementById("footPhone").textContent = `WhatsApp ${phone}`;
  window.addEventListener("hashchange", route);
  route();
})();
