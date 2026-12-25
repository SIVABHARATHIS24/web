/* Varnika - the village on the home page: swaying grass (canvas) and a little depth when the
   mouse moves. The drawing itself is in index.html, its movement in css/village.css.
   Stops when it is off the screen; one still picture under "less motion". */
(function () {
  "use strict";
  const sky = document.querySelector(".film-sky"), cv = sky && sky.querySelector(".v-grass");
  if (!cv) return;
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const g = cv.getContext("2d");
  const GREENS = ["#1f7a35", "#2a8f3e", "#37a64a", "#4cc25c", "#7bdc78"];
  const PETALS = ["#ef4b8d", "#ffffff", "#ef5a5a", "#a66bf0"];
  let blades = [], w = 0, h = 0, seen = true, last = 0;
  function size() {
    const r = Math.min(window.devicePixelRatio || 1, 2);
    if (cv.clientWidth === w && cv.clientHeight === h) return;
    w = cv.clientWidth; h = cv.clientHeight;
    cv.width = w * r; cv.height = h * r; g.setTransform(r, 0, 0, r, 0, 0);
    const n = Math.min(Math.round(w / 3.4), 460);
    blades = Array.from({ length: n }, (_, i) => {
      const deep = i / n; // the back row first: darker and taller
      return { x: Math.random() * (w + 20) - 10, k: h * (0.95 - deep * 0.5) * (0.6 + Math.random() * 0.4), t: 2 + Math.random() * 2.4, b: Math.random() * 14 - 7, p: Math.random() * 6, c: GREENS[Math.min(4, Math.floor(deep * 5))], f: Math.random() < 0.06 ? PETALS[i % 4] : "" };
    });
    draw(0);
  }
  function draw(ms) {
    g.clearRect(0, 0, w, h);
    const s = ms / 1000;
    for (const b of blades) {
      const wind = still ? 0 : Math.sin(s * 1.5 + b.x * 0.012 + b.p * 0.25) * 7 + Math.sin(s * 3.1 + b.p) * 2;
      const tx = b.x + b.b + wind * (b.k / h) * 1.6, ty = h - b.k;
      g.fillStyle = b.c;
      g.beginPath(); g.moveTo(b.x - b.t, h); g.quadraticCurveTo(b.x - b.t * 0.4, h - b.k * 0.55, tx, ty); g.quadraticCurveTo(b.x + b.t * 0.8, h - b.k * 0.5, b.x + b.t, h); g.fill();
      if (b.f) { g.fillStyle = b.f; for (let a = 0; a < 5; a++) { g.beginPath(); g.arc(tx + Math.cos(a * 1.257) * 3.4, ty + Math.sin(a * 1.257) * 3.4, 2.7, 0, 7); g.fill(); } g.fillStyle = "#8f1147"; g.beginPath(); g.arc(tx, ty, 1.8, 0, 7); g.fill(); }
    }
  }
  function loop(ms) {
    if (seen && !document.hidden && ms - last > 32 && !document.querySelector(".film-night")) { last = ms; draw(ms); }
    if (seen) requestAnimationFrame(loop); else running = false;
  }
  let running = false;
  const run = () => { if (!running && !still) { running = true; requestAnimationFrame(loop); } };
  size(); run();
  window.addEventListener("resize", size);
  new IntersectionObserver((e) => { seen = e[0].isIntersecting; if (seen) run(); }).observe(sky);
  if (!still && window.matchMedia("(hover: hover)").matches) {
    window.addEventListener("pointermove", (e) => { if (seen) sky.style.setProperty("--mx", (0.5 - e.clientX / window.innerWidth).toFixed(3)); }, { passive: true });
  }
})();
