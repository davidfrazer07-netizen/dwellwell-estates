/* Dwell Well Estates: scroll-driven walk-through film for the hero, plus the project tunnel. No libraries.
   26 Dec 2026: the film is now built from 6 free-licence 4K photos (Unsplash License): approach, front door,
   foyer, living room, terrace, and out again at dusk. Each shot gets a slow camera push and they dissolve into
   each other, so scrolling plays a "walk in, walk out" film. Large screens load 3840px photos (4K), phones 1600px.
   26 Dec 2026 (fix): the opening shot now owns the intro part of the scroll (while "Welcome home" fades), and
   shots 2 to 6 share the rest equally with a shorter dissolve, so shot 2 no longer hides behind the intro. */
(function () {
  "use strict";
  // fx, fy = where the camera aims (fraction of the photo); z0 -> z1 = zoom over the shot (z1 < z0 pulls back)
  var SHOTS = window.DW_SHOTS || [];
  var N = SHOTS.length;
  var W = window.innerWidth * Math.min(window.devicePixelRatio || 1, 2);
  var PX = W <= 1400 ? 1600 : W <= 2200 ? 2400 : 3840;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var lerp = function (a, b, t) { return a + (b - a) * t; };
  var ease = function (t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  var smooth = function (t) { return t * t * (3 - 2 * t); };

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
  var images = new Array(N);
  var loaded = 0;

  function src(i) { return SHOTS[i].src + "?fm=jpg&q=80&fit=max&w=" + PX; }

  // Opening shot first, then the rest in order
  var queue = reduce ? [0] : SHOTS.map(function (_, i) { return i; });
  function pump() {
    queue.forEach(function (i) {
      var img = new Image();
      img.decoding = "async";
      img.onload = function () { images[i] = img; loaded++; progressLoad(); };
      img.src = src(i);
    });
  }
  function progressLoad() {
    var pct = Math.round((loaded / (reduce ? 1 : N)) * 100);
    loaderEl.textContent = "Loading " + pct + "%";
    if (pct >= 100) loaderEl.style.opacity = 0;
  }

  function sizeCanvas() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(screen.clientWidth * dpr);
    canvas.height = Math.round(screen.clientHeight * dpr);
  }

  // Draw shot i at local time t (0..1) with opacity a: cover-fit, zoomed toward its aim point
  function shot(i, t, a) {
    var img = images[i], s = SHOTS[i];
    if (!img || a <= 0) return false;
    var cw = canvas.width, ch = canvas.height;
    var z = lerp(s.z0, s.z1, t);
    var k = Math.max(cw / img.width, ch / img.height) * z;
    var w = img.width * k, h = img.height * k;
    var fx = lerp(s.fx0 == null ? s.fx : s.fx0, s.fx, t), fy = lerp(s.fy0 == null ? s.fy : s.fy0, s.fy, t);
    var x = clamp(cw / 2 - fx * w, cw - w, 0), y = clamp(ch / 2 - fy * h, ch - h, 0);
    ctx.globalAlpha = a;
    ctx.drawImage(img, x, y, w, h);
    ctx.globalAlpha = 1;
    return true;
  }

  // p (0..1) -> which shot, how far into it, and a dissolve into the next one over the last 25% of each shot.
  // The opening shot owns the intro (p 0..INTRO, while "Welcome home" fades); the other shots share the rest equally.
  var FADE = 0.25, INTRO = 0.22;
  function film(p, idle) {
    if (!N) return;
    p = clamp(p, 0, 0.9999);
    var pos = N < 2 ? p : p < INTRO ? p / INTRO : 1 + ((p - INTRO) / (1 - INTRO)) * (N - 1);
    var i = Math.floor(pos), t = pos - i;
    t = clamp(t + idle, 0, 1);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    if (!shot(i, t, 1)) {
      // This photo is still loading: hold the nearest earlier one instead of jumping back to the first
      ctx.fillStyle = "#1e1c1d"; ctx.fillRect(0, 0, canvas.width, canvas.height);
      for (var j = i - 1; j >= 0; j--) { if (shot(j, 1, 1)) break; }
    }
    if (i < N - 1 && t > 1 - FADE) shot(i + 1, 0, smooth((t - (1 - FADE)) / FADE));
  }

  function heroProgress() {
    var r = hero.getBoundingClientRect();
    var span = hero.offsetHeight - window.innerHeight;
    return span > 0 ? clamp(-r.top / span, 0, 1) : 0;
  }

  function renderHero(p, now) {
    var a = ease(clamp(p / 0.35, 0, 1));
    var b = clamp((p - 0.35) / 0.65, 0, 1);
    var scale = 1.03 + a * 0.04 + b * 0.02;
    var rx = Math.sin(a * Math.PI) * 1.5, ry = Math.sin(p * Math.PI * 1.5) * 1.2;
    screen.style.transform = "translate(-50%,-50%) translate3d(0,0," + a * 40 + "px) rotateX(" + rx + "deg) rotateY(" + ry + "deg) scale(" + scale + ")";

    // At the very top the camera breathes slowly toward the house, so the opening shot never sits frozen
    var still = 1 - clamp(p / 0.02, 0, 1);
    var idle = still * (0.5 - 0.5 * Math.cos(now / 4000)) * 0.35;
    film(p, idle);

    var ti = clamp(p / 0.2, 0, 1);
    intro.style.transform = "translateZ(" + ti * 900 + "px)";
    intro.style.opacity = 1 - ease(ti);
    cue.style.opacity = 1 - clamp(p * 12, 0, 1);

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
      var d = cam - i * DEPTH;
      var side = i % 2 ? 1 : -1;
      var x = narrow ? 0 : side * clamp(-d / DEPTH, 0, 2) * 14;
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
    var still = function () { sizeCanvas(); film(0, 0); };
    images[0] ? still() : setTimeout(function wait() { images[0] ? still() : setTimeout(wait, 200); }, 200);
    window.addEventListener("resize", still);
    return;
  }

  /* ---------- Main loop: ease toward the scroll target for a camera-like glide ---------- */
  var cur = { h: 0, t: 0 };
  function frame(now) {
    var th = heroProgress(), tt = tunnelProgress();
    cur.h += (th - cur.h) * 0.12;
    cur.t += (tt - cur.t) * 0.1;
    if (Math.abs(th - cur.h) < 0.0004) cur.h = th;
    if (Math.abs(tt - cur.t) < 0.0004) cur.t = tt;
    renderHero(cur.h, now || 0);
    renderTunnel(cur.t);
    requestAnimationFrame(frame);
  }

  window.dwSnap = function () { cur.h = heroProgress(); cur.t = tunnelProgress(); renderHero(cur.h, 0); renderTunnel(cur.t); };
  window.addEventListener("hashchange", function () { setTimeout(window.dwSnap, 50); });

  sizeCanvas();
  sizeTunnel();
  window.addEventListener("resize", function () { sizeCanvas(); sizeTunnel(); });
  pump();
  requestAnimationFrame(frame);
})();
