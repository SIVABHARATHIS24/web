/* Varnika - 3D layer: scenes in the page headers, the doctor card's orbits, mouse tilt on
   cards, scroll progress. Decorative only (aria-hidden); nothing here is needed to use the
   site. Less motion for people who ask for it; animations pause when off screen. */
(function () {
  "use strict";
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const root = document.documentElement;
  root.classList.add("fx");

  function start() {
    // ---- Scroll progress + scroll depth for the parallax layers
    const bar = document.createElement("div");
    bar.className = "fx-progress";
    bar.setAttribute("aria-hidden", "true");
    document.body.appendChild(bar);
    let queued = false;
    const onScroll = () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        const max = root.scrollHeight - window.innerHeight;
        root.style.setProperty("--fx-p", max > 0 ? Math.min(1, window.scrollY / max).toFixed(4) : "0");
        root.style.setProperty("--fx-sy", String(Math.round(window.scrollY)));
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    // ---- Scenes: light, dots, glass cubes; a twisting spine on the inner pages
    const cube = (c) => `<div class="fx-cube ${c}"><i></i><i></i><i></i><i></i><i></i><i></i></div>`;
    const scene = (spine) => `<div class="fx-scene" aria-hidden="true">
      <span class="fx-blob b1"></span><span class="fx-blob b2"></span><span class="fx-blob b3"></span>
      <span class="fx-dots d1"></span><span class="fx-dots d2"></span>
      ${cube("c1")}${cube("c2")}${spine ? `<div class="fx-spine">${"<b></b>".repeat(13)}</div>` : ""}
    </div>`;
    const heroes = [];
    document.querySelectorAll(".hero, .page-hero").forEach((h) => {
      h.insertAdjacentHTML("afterbegin", scene(h.classList.contains("page-hero")));
      heroes.push(h);
    });

    // ---- Home: the doctor card on a 3D stage, three orbits with icons around it
    const card = document.querySelector(".hero-doctor");
    let stage = null;
    if (card) {
      stage = document.createElement("div");
      stage.className = "fx-stage";
      card.parentNode.insertBefore(stage, card);
      stage.appendChild(card);
      const ring = (cls, tilt, secs, icon, dir) =>
        `<div class="fx-ring ${cls}" style="--tilt:${tilt}deg;--t:${secs}s;--dir:${dir}"><i><span class="fx-sat"><svg class="ic"><use href="#i-${icon}"/></svg></span></i></div>`;
      stage.insertAdjacentHTML("afterbegin", `<div class="fx-orbit" aria-hidden="true">${
        ring("r1", -16, 16, "bone", "normal") + ring("r2", 34, 21, "spine", "reverse") + ring("r3", 72, 27, "heart", "normal")}</div>`);
      const glare = document.createElement("span");
      glare.className = "fx-glare";
      glare.setAttribute("aria-hidden", "true");
      card.appendChild(glare);
    }

    // ---- Pause the endless animations of a section while it is off screen
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver((entries) => {
        entries.forEach((en) => en.target.classList.toggle("fx-paused", !en.isIntersecting));
      }, { rootMargin: "80px" });
      heroes.concat(Array.from(document.querySelectorAll(".cta-band"))).forEach((el) => io.observe(el));
    }

    if (reduce) return;

    // ---- Mouse: hero depth (dots, cubes, the card's stage) follows the pointer
    if (fine) {
      heroes.forEach((h) => {
        let raf = 0;
        h.addEventListener("pointermove", (e) => {
          if (raf) return;
          raf = requestAnimationFrame(() => {
            raf = 0;
            const r = h.getBoundingClientRect();
            const x = (e.clientX - r.left) / r.width - 0.5;
            const y = (e.clientY - r.top) / r.height - 0.5;
            h.style.setProperty("--mx", x.toFixed(3));
            h.style.setProperty("--my", y.toFixed(3));
            if (stage && h.contains(stage)) {
              const s = stage.getBoundingClientRect();
              const sx = (e.clientX - s.left) / s.width - 0.5;
              const sy = (e.clientY - s.top) / s.height - 0.5;
              stage.style.transform = `rotateY(${(sx * 14).toFixed(2)}deg) rotateX(${(-sy * 10).toFixed(2)}deg)`;
              card.style.setProperty("--gx", `${((sx + 0.5) * 100).toFixed(1)}%`);
              card.style.setProperty("--gy", `${((sy + 0.5) * 100).toFixed(1)}%`);
            }
          });
        });
        h.addEventListener("pointerleave", () => {
          h.style.setProperty("--mx", "0");
          h.style.setProperty("--my", "0");
          if (stage) stage.style.transform = "";
        });
      });

      // ---- Cards tilt towards the mouse, with a soft gold light where it points
      const TILT = ".quick-tile, .svc, .feature, .post, .exercise, .split > .card";
      let current = null;
      const release = (c) => {
        c.classList.remove("fx-hot");
        c.style.transform = "";
      };
      document.addEventListener("pointermove", (e) => {
        const c = e.target instanceof Element ? e.target.closest(TILT) : null;
        if (current && current !== c) { release(current); current = null; }
        if (!c || (c.classList.contains("reveal") && !c.classList.contains("in"))) return;
        current = c;
        const r = c.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        const big = r.width > 420 ? 0.4 : 1; // wide cards tilt less
        c.classList.add("fx-hot");
        c.style.transform = `perspective(900px) rotateX(${(-y * 10 * big).toFixed(2)}deg) rotateY(${(x * 12 * big).toFixed(2)}deg) translateY(-6px)`;
        c.style.setProperty("--gx", `${((x + 0.5) * 100).toFixed(1)}%`);
        c.style.setProperty("--gy", `${((y + 0.5) * 100).toFixed(1)}%`);
      }, { passive: true });
      document.addEventListener("pointerout", (e) => {
        if (current && !e.relatedTarget) { release(current); current = null; }
      });
    } else {
      // Phones: the hero card leans gently as the page scrolls
      if (stage) {
        let queued2 = false;
        window.addEventListener("scroll", () => {
          if (queued2) return;
          queued2 = true;
          requestAnimationFrame(() => {
            queued2 = false;
            const r = stage.getBoundingClientRect();
            const k = Math.max(-1, Math.min(1, (r.top + r.height / 2 - window.innerHeight / 2) / window.innerHeight));
            stage.style.transform = `rotateX(${(k * 12).toFixed(2)}deg)`;
          });
        }, { passive: true });
      }
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else start();
})();
