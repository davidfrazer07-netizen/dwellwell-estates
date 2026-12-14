/* Dwell Well Estates: scroll-driven 3D camera for the hero film and the project tunnel. No libraries. */
(function () {
  "use strict";
  var FRAMES = 96;
  // Screens that need 1400px or less of width get the 1280px set; larger screens get the 1920px set
  var DIR = window.innerWidth * Math.min(window.devicePixelRatio || 1, 2) <= 1400 ? "assets/frames-m/" : "assets/frames/";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var lerp = function (a, b, t) { return a + (b - a) * t; };
  var ease = function (t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };

  // Nav turns solid once the page moves
  var nav = document.getElementById("nav");
  function navState() { nav.classList.toggle("solid", window.scrollY > 40); }
  window.addEventListener("scroll", navState, { passive: true });
  navState();

  // Sections fade up as they enter
  var io = "IntersectionObserver" in window ? new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
  }, { threshold: 0.18 }) : null;
  document.querySelectorAll(".reveal").forEach(function (el) { if (io) io.observe(el); else el.classList.add("in"); });

  /* ---------- Hero film ---------- */
  var hero = document.getElementById("hero");
  var screen = document.getElementById("screen");
  var canvas = document.getElementById("film");
  var ctx = canvas.getContext("2d");
  var intro = document.getElementById("intro");
  var cue = document.getElementById("cue");
  var bar = document.getElementById("progress");
  var loaderEl = document.getElementById("loader");
  var chapters = [].slice.call(document.querySelectorAll(".chapter"));
  var images = new Array(FRAMES);
  var loaded = 0;
  var lastDrawn = -1;

  function src(i) { return DIR + "f" + ("00" + i).slice(-3) + ".jpg"; }

  // Load every 12th frame first so scrubbing works early, then fill the gaps
  var order = [];
  [8, 4, 2, 1].forEach(function (step) {
    for (var i = 0; i < FRAMES; i += step) if (order.indexOf(i) < 0) order.push(i);
  });
  var queue = reduce ? [0] : order;
  var inflight = 0;
  function pump() {
    while (inflight < 6 && queue.length) {
      (function (i) {
        var img = new Image();
        inflight++;
        img.onload = function () { images[i] = img; loaded++; inflight--; progressLoad(); if (i === 0) draw(0, true); pump(); };
        img.onerror = function () { inflight--; pump(); };
        img.src = src(i);
      })(queue.shift());
    }
  }
  function progressLoad() {
    var pct = Math.round((loaded / (reduce ? 1 : FRAMES)) * 100);
    loaderEl.textContent = "Loading " + pct + "%";
    if (pct >= 100) loaderEl.style.opacity = 0;
  }

  function sizeCanvas() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = screen.clientWidth, h = screen.clientHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    lastDrawn = -1;
  }

  function nearest(i) {
    if (images[i]) return images[i];
    for (var d = 1; d < FRAMES; d++) {
      if (images[i - d]) return images[i - d];
      if (images[i + d]) return images[i + d];
    }
    return null;
  }

  function draw(i, force) {
    if (i === lastDrawn && !force) return;
    var img = nearest(i);
    if (!img) return;
    var cw = canvas.width, ch = canvas.height;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    var s = Math.max(cw / img.width, ch / img.height);
    var w = img.width * s, h = img.height * s;
    geo = { img: img, x: (cw - w) / 2, y: (ch - h) / 2, s: s };
    ctx.drawImage(img, geo.x, geo.y, w, h);
    if (images[i]) lastDrawn = i;
  }

  /* ---------- Water: while the page is still, only the pool ripples ---------- */
  // The pool's outline in the opening frame, as fractions of the frame (x, y)
  var POOL = [[0.245, 0.726], [0.835, 0.726], [0.998, 0.84], [0.998, 0.875], [0.03, 0.875], [0.03, 0.86]];
  var geo = null;
  function ripple(amount, now) {
    if (!geo) return;
    var img = geo.img, s = geo.s, t = now / 1000;
    var dpr = canvas.width / Math.max(1, screen.clientWidth);
    var px = function (f) { return geo.x + f * img.width * s; };
    var py = function (f) { return geo.y + f * img.height * s; };
    var top = py(0.726), bottom = py(0.875), span = bottom - top;
    ctx.save();
    ctx.beginPath();
    POOL.forEach(function (pt, k) { k ? ctx.lineTo(px(pt[0]), py(pt[1])) : ctx.moveTo(px(pt[0]), py(pt[1])); });
    ctx.closePath();
    ctx.clip();
    var step = Math.max(2, Math.round(2 * dpr));
    for (var y = Math.floor(top); y < bottom; y += step) {
      var depth = (y - top) / span; // 0 = far edge, 1 = near edge: nearer water moves more
      var amp = amount * dpr * (0.8 + depth * 2.6);
      var dx = Math.sin(y * 0.05 / dpr + t * 1.7) * amp + Math.sin(y * 0.13 / dpr - t * 2.6) * amp * 0.45;
      var dy = Math.sin(y * 0.08 / dpr + t * 2.1) * amp * 0.35;
      var sy = (y - geo.y + dy) / s;
      ctx.drawImage(img, 0, sy, img.width, step / s, geo.x + dx, y, img.width * s, step);
    }
    ctx.restore();
  }

  function heroProgress() {
    var r = hero.getBoundingClientRect();
    var span = hero.offsetHeight - window.innerHeight;
    return span > 0 ? clamp(-r.top / span, 0, 1) : 0;
  }

  function renderHero(p) {
    // The film is the full-screen background from the start; scrolling pushes the camera in with a slow 3D drift
    var a = ease(clamp(p / 0.35, 0, 1));
    var b = clamp((p - 0.35) / 0.65, 0, 1);
    var scale = 1.03 + a * 0.07 + b * 0.05;
    var rx = Math.sin(a * Math.PI) * 2.5, ry = Math.sin(p * Math.PI * 1.5) * 2;
    screen.style.transform = "translate(-50%,-50%) translate3d(0,0," + a * 60 + "px) rotateX(" + rx + "deg) rotateY(" + ry + "deg) scale(" + scale + ")";

    // The film only moves when the page scrolls; at the very top the pool water ripples on its own
    var idx = Math.round(p * (FRAMES - 1));
    var still = 1 - clamp(p / 0.02, 0, 1);
    if (still > 0 && images[0]) {
      draw(idx, true);
      ripple(still, performance.now());
      lastDrawn = -1; // repaint a clean frame once the ripples stop
    } else {
      draw(idx);
    }

    // The title rushes past the camera as we push in
    var ti = clamp(p / 0.2, 0, 1);
    intro.style.transform = "translateZ(" + ti * 900 + "px)";
    intro.style.opacity = 1 - ease(ti);
    cue.style.opacity = 1 - clamp(p * 12, 0, 1);

    // Chapters arrive from depth, hold, then fly past
    chapters.forEach(function (el, idx) {
      var at = parseFloat(el.getAttribute("data-at"));
      var last = idx === chapters.length - 1;
      var t = (p - at) / 0.085;
      if (last && t > 0) t = 0;
      var o = clamp((1 - Math.abs(t)) * 2.2, 0, 1);
      el.style.opacity = o;
      el.style.transform = "translateZ(" + t * 520 + "px)";
      el.style.visibility = o > 0.01 ? "visible" : "hidden";
    });
    bar.style.width = p * 100 + "%";
  }

  /* ---------- Project tunnel ---------- */
  var tunnel = document.getElementById("tunnel");
  var cards = [].slice.call(tunnel.querySelectorAll(".card"));
  var countEl = document.getElementById("count");
  var DEPTH = 1500;

  function sizeTunnel() { tunnel.style.height = (cards.length * 100 + 40) + "vh"; }

  function tunnelProgress() {
    var r = tunnel.getBoundingClientRect();
    var span = tunnel.offsetHeight - window.innerHeight;
    return span > 0 ? clamp(-r.top / span, 0, 1) : 0;
  }

  function renderTunnel(q) {
    var cam = q * (cards.length - 1) * DEPTH;
    var active = Math.round(q * (cards.length - 1));
    var narrow = window.innerWidth < 760;
    cards.forEach(function (card, i) {
      var d = cam - i * DEPTH; // 0 = in focus, negative = far away, positive = flown past
      var side = i % 2 ? 1 : -1;
      var x = narrow ? 0 : side * clamp(-d / DEPTH, 0, 2) * 14; // vw, drifts to centre as it approaches
      var ry = narrow ? 0 : side * clamp(-d / DEPTH, 0, 2) * -9;
      var o = d < 0 ? clamp(1 + d / (DEPTH * 2.2), 0, 1) : clamp(1 - (d - 150) / (DEPTH * 0.4), 0, 1);
      card.style.transform = "translate3d(" + x + "vw,0," + d + "px) rotateY(" + ry + "deg)";
      card.style.opacity = o;
      card.style.visibility = o > 0.01 ? "visible" : "hidden";
      card.style.zIndex = 100 - Math.abs(Math.round(d / 100));
      card.style.pointerEvents = i === active ? "auto" : "none";
    });
    countEl.textContent = ("0" + (active + 1)).slice(-2) + " / " + ("0" + cards.length).slice(-2);
  }

  /* ---------- Reduced motion: a still hero and a plain list of projects ---------- */
  if (reduce) {
    document.documentElement.classList.add("still");
    hero.style.height = "100vh";
    sizeCanvas();
    pump();
    screen.style.transform = "translate(-50%,-50%)";
    chapters.forEach(function (el) { el.style.display = "none"; });
    tunnel.querySelector(".view").style.position = "relative";
    tunnel.querySelector(".view").style.height = "auto";
    tunnel.querySelector(".view").style.padding = "160px 0 60px";
    cards.forEach(function (c) { c.style.cssText = "position:relative;left:auto;top:auto;margin:0 auto 32px;opacity:1;transform:none"; c.firstElementChild.style.transform = "none"; });
    countEl.style.display = "none";
    window.addEventListener("resize", function () { sizeCanvas(); draw(0, true); });
    return;
  }

  /* ---------- Main loop: ease toward the scroll target for a camera-like glide ---------- */
  var cur = { h: 0, t: 0 };
  function frame() {
    var th = heroProgress(), tt = tunnelProgress();
    cur.h += (th - cur.h) * 0.12;
    cur.t += (tt - cur.t) * 0.1;
    if (Math.abs(th - cur.h) < 0.0004) cur.h = th;
    if (Math.abs(tt - cur.t) < 0.0004) cur.t = tt;
    renderHero(cur.h);
    renderTunnel(cur.t);
    requestAnimationFrame(frame);
  }

  // Jump straight to the scroll position, skipping the glide (used after in-page anchor jumps and for screenshots)
  window.dwSnap = function () { cur.h = heroProgress(); cur.t = tunnelProgress(); renderHero(cur.h); renderTunnel(cur.t); };
  window.addEventListener("hashchange", function () { setTimeout(window.dwSnap, 50); });

  sizeCanvas();
  sizeTunnel();
  window.addEventListener("resize", function () { sizeCanvas(); sizeTunnel(); });
  pump();
  requestAnimationFrame(frame);
})();
