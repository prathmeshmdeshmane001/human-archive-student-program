/* Human Archive — hero block field.
   A faint dot grid sits behind the hero (title, stats, press). Where the
   pointer passes, dots swell into square blocks that trail behind it and
   fade back to dots. Hero only; stops before the Blog section.
   Static grid for reduced-motion users; nothing runs while idle. */
(function () {
  var GAP = 18;          // grid pitch, px
  var DOT = 1.8;         // resting dot size (square), px
  var BLOCK = 13;        // full block size, px
  var BASE_A = 0.09;     // resting opacity
  var TOP_A = 0.2;       // fully lit block opacity
  var RADIUS = 1.6;      // brush radius, in cells
  var HALF = 420;        // fade half-life, ms

  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var hero, cv, ctx, dpr = 1, W = 0, H = 0, cols = 0, rows = 0, ox = 0, oy = 0;
  var energy = null, raf = 0, lastT = 0, last = null, active = false;

  function init() {
    hero = document.querySelector(".hero");
    if (!hero) return;
    cv = document.createElement("canvas");
    cv.className = "hero-blocks";
    cv.setAttribute("aria-hidden", "true");
    hero.insertBefore(cv, hero.firstChild);
    ctx = cv.getContext("2d");
    resize();
    window.addEventListener("resize", function () { clearTimeout(resize.t); resize.t = setTimeout(resize, 120); });
    if (window.ResizeObserver) new ResizeObserver(function () { resize(); }).observe(hero);
    if (reduced) return;
    if (window.IntersectionObserver) new IntersectionObserver(function (es) { heroVisible = es[0].isIntersecting; }).observe(cv);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onMove, { passive: true });
  }

  function resize() {
    var r = cv.getBoundingClientRect();
    var w = Math.round(r.width), h = Math.round(r.height);
    if (w === W && h === H && energy) return;
    W = w; H = h; dpr = Math.min(window.devicePixelRatio || 1, 2);
    cv.width = W * dpr; cv.height = H * dpr;
    cols = Math.floor(W / GAP); rows = Math.floor(H / GAP);
    ox = (W - (cols - 1) * GAP) / 2; oy = (H - (rows - 1) * GAP) / 2;
    energy = new Float32Array(cols * rows);
    draw();
  }

  function local(e) {
    var r = cv.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  }

  var heroVisible = true;
  function onMove(e) {
    if (!heroVisible) { last = null; return; }
    var p = local(e);
    var inside = p[0] >= -GAP && p[1] >= -GAP && p[0] <= W + GAP && p[1] <= H + GAP;
    if (!inside) { last = null; return; }
    // paint along the path since the last event so fast moves leave a continuous trail
    if (last) {
      var dx = p[0] - last[0], dy = p[1] - last[1], n = Math.max(1, Math.ceil(Math.hypot(dx, dy) / (GAP * 0.5)));
      for (var i = 1; i <= n; i++) stamp(last[0] + dx * i / n, last[1] + dy * i / n);
    } else stamp(p[0], p[1]);
    last = p;
    kick();
  }

  function stamp(x, y) {
    var cx = (x - ox) / GAP, cy = (y - oy) / GAP, rr = Math.ceil(RADIUS);
    for (var r = Math.round(cy) - rr; r <= Math.round(cy) + rr; r++) {
      if (r < 0 || r >= rows) continue;
      for (var c = Math.round(cx) - rr; c <= Math.round(cx) + rr; c++) {
        if (c < 0 || c >= cols) continue;
        var d = Math.hypot(c - cx, r - cy) / RADIUS;
        if (d >= 1) continue;
        var v = 1 - d * d, i = r * cols + c;
        if (v > energy[i]) energy[i] = v;
      }
    }
  }

  function kick() { if (!raf) { lastT = performance.now(); raf = requestAnimationFrame(tick); } }

  function tick(t) {
    raf = 0;
    var dt = Math.min(64, t - lastT); lastT = t;
    var k = Math.pow(0.5, dt / HALF), any = false;
    for (var i = 0; i < energy.length; i++) {
      if (energy[i] > 0.004) { energy[i] *= k; any = true; } else energy[i] = 0;
    }
    draw();
    if (any) { raf = requestAnimationFrame(tick); }
  }

  function draw() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    for (var r = 0; r < rows; r++) {
      for (var c = 0; c < cols; c++) {
        var e = energy[r * cols + c];
        var s = DOT + (BLOCK - DOT) * e * e * (3 - 2 * e);   // smoothstep growth
        var a = BASE_A + (TOP_A - BASE_A) * e;
        ctx.fillStyle = "rgba(17,17,17," + a.toFixed(3) + ")";
        var x = ox + c * GAP - s / 2, y = oy + r * GAP - s / 2;
        ctx.fillRect(Math.round(x * dpr) / dpr, Math.round(y * dpr) / dpr, s, s);
      }
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
