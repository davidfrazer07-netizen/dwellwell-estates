/* Dwell Well Estates: scroll-driven walk-through film for the hero. No libraries.
   26 Dec 2026: the film is built from free-licence 4K photos (Unsplash License). Each shot gets a slow camera push
   and they dissolve into each other, so scrolling plays a "walk in, walk out" film. Large screens load 3840px photos.
   26 Dec 2026 (homepage v3, Dave m1798306527289): the Featured projects tunnel is gone from the homepage, so its code
   is removed here too. */
(function () {
  "use strict";
  function isPhone() { return window.innerWidth <= 640 && window.innerHeight > window.innerWidth; }
  function pickShots() { return (PHONE && window.DW_SHOTS_PHONE) || window.DW_SHOTS || []; }
  var PHONE = isPhone();
  var SHOTS = pickShots();
  var N = SHOTS.length;
  var W = window.innerWidth * Math.min(window.devicePixelRatio || 1, 2);
  var PX = W <= 900 ? 1200 : W <= 1400 ? 1600 : 2400;   // 27 Dec 2026: 3840 px files were the slowest thing on the page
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
  if (!hero || !screen || !canvas) return;
  var ctx = canvas.getContext("2d");
  var intro = document.getElementById("intro");
  var cue = document.getElementById("cue");
  var bar = document.getElementById("progress");
  var loaderEl = document.getElementById("loader");
  var chapters = [].slice.call(document.querySelectorAll(".chapter"));
  var images = new Array(N);
  var loaded = 0;

  function src(i) { return SHOTS[i].src + "?auto=format&q=72&fit=max&w=" + PX; }

  var queue = reduce ? [0] : SHOTS.map(function (_, i) { return i; });
  // The opening photo loads first and shows at once. The others follow one by one, in scroll order.
  var batch = 0;
  function load(i, next) {
    var img = new Image(), mine = batch;
    img.decoding = "async";
    if (i === 0) img.fetchPriority = "high";
    img.onload = function () { if (mine !== batch) return; images[i] = img; loaded++; if (i === 0) loaderEl.style.opacity = 0; if (next) next(); };
    img.onerror = function () { if (mine === batch && next) next(); };
    img.src = src(i);
  }
  function pump() {
    var k = 0;
    (function step() { if (k < queue.length) load(queue[k++], step); })();
  }

  // The drawing size must always equal the size on screen, or the photo is stretched. iPhones report a wrong size while the
  // page is still opening and send no "resize" afterwards (Dave, 27 Dec 2026), so this is checked on every frame.
  function sizeCanvas() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var w = Math.round(screen.clientWidth * dpr), h = Math.round(screen.clientHeight * dpr);
    if (!w || !h) return false;
    if (isPhone() !== PHONE) {   // turned sideways, or the first reading was wrong: use the right set of photos
      PHONE = !PHONE; SHOTS = pickShots(); N = SHOTS.length; images = new Array(N); loaded = 0; batch++;
      queue = reduce ? [0] : SHOTS.map(function (_, i) { return i; }); pump();
    }
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    return true;
  }

  // Phone framing: picture on top, solid dark below for the words (see DW_SHOTS_PHONE)
  var SKY = "64,94,115", SKY_TOP = "28,42,54";
  var DARK = "24,22,23";
  var off = document.createElement("canvas"), octx = off.getContext("2d");
  function phoneShot(img, s, t, a, cw, ch) {
    if (a < 1) {   // dissolve: finish the whole picture first, then fade it in as one, so no edge shows
      if (off.width !== cw || off.height !== ch) { off.width = cw; off.height = ch; }
      var main = ctx; ctx = octx; phoneShot(img, s, t, 1, cw, ch); ctx = main;
      ctx.globalAlpha = a; ctx.drawImage(off, 0, 0); ctx.globalAlpha = 1;
      return true;
    }
    var box = ch * 0.7, w, h, x, y, g;
    ctx.fillStyle = "rgb(" + DARK + ")"; ctx.fillRect(0, 0, cw, ch);
    if (s.sky) {
      w = cw / lerp(s.see[0], s.see[1], t); h = img.height * w / img.width;
      x = clamp(cw / 2 - s.fx * w, cw - w, 0); y = s.cy * ch - s.fy * h;
      ctx.drawImage(img, x, y, w, h);
      g = ctx.createLinearGradient(0, 0, 0, y + h * 0.3);          // the sky carries on above the photo, with no edge
      var e = clamp(y / (y + h * 0.3), 0, 0.9);
      g.addColorStop(0, "rgba(" + SKY_TOP + ",1)"); g.addColorStop(e, "rgba(" + SKY + ",1)"); g.addColorStop(1, "rgba(" + SKY + ",0)");
      ctx.fillStyle = g; ctx.fillRect(0, 0, cw, y + h * 0.3);
      box = y + h;
    } else {
      var k = Math.max(cw / img.width, box / img.height) * lerp(s.z0, s.z1, t);
      w = img.width * k; h = img.height * k;
      x = clamp(cw / 2 - lerp(s.fx0 == null ? s.fx : s.fx0, s.fx, t) * w, cw - w, 0); y = clamp(box / 2 - s.fy * h, box - h, 0);
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, cw, box); ctx.clip(); ctx.drawImage(img, x, y, w, h); ctx.restore();
    }
    g = ctx.createLinearGradient(0, box - ch * 0.26, 0, box);
    g.addColorStop(0, "rgba(" + DARK + ",0)"); g.addColorStop(0.55, "rgba(" + DARK + ",.72)"); g.addColorStop(1, "rgba(" + DARK + ",1)");
    ctx.fillStyle = g; ctx.fillRect(0, box - ch * 0.26, cw, ch * 0.26 + 2);
    return true;
  }

  // Draw shot i at local time t (0..1) with opacity a: cover-fit, zoomed toward its aim point
  function shot(i, t, a) {
    var img = images[i], s = SHOTS[i];
    if (!img || a <= 0) return false;
    var cw = canvas.width, ch = canvas.height;
    if (PHONE) return phoneShot(img, s, t, a, cw, ch);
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

  /* ---------- Reduced motion: a still hero ---------- */
  if (reduce) {
    document.documentElement.classList.add("still");
    hero.style.height = "100vh";
    sizeCanvas();
    pump();
    screen.style.transform = "translate(-50%,-50%)";
    chapters.forEach(function (el) { el.style.display = "none"; });
    var stillFrame = function () { sizeCanvas(); film(0, 0); };
    images[0] ? stillFrame() : setTimeout(function wait() { images[0] ? stillFrame() : setTimeout(wait, 200); }, 200);
    window.addEventListener("resize", stillFrame);
    if ("ResizeObserver" in window) new ResizeObserver(stillFrame).observe(screen);
    return;
  }

  /* ---------- Main loop: ease toward the scroll target for a camera-like glide ---------- */
  var cur = 0;
  function frame(now) {
    if (hero.getBoundingClientRect().bottom < 0) { requestAnimationFrame(frame); return; }   // off screen: draw nothing
    if (!sizeCanvas()) { requestAnimationFrame(frame); return; }
    var th = heroProgress();
    cur += (th - cur) * 0.12;
    if (Math.abs(th - cur) < 0.0004) cur = th;
    renderHero(cur, now || 0);
    requestAnimationFrame(frame);
  }

  window.dwSnap = function () { cur = heroProgress(); renderHero(cur, 0); };
  window.addEventListener("hashchange", function () { setTimeout(window.dwSnap, 50); });

  sizeCanvas();
  window.addEventListener("resize", sizeCanvas);
  pump();
  requestAnimationFrame(frame);
})();
