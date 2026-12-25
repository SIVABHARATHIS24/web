/* Varnika - the opening film on the home page. Scrolling moves the 3D skeleton (the one of
   "Where does it hurt?", js/body3d.js) from joint to joint, then hands it back to its section.
   Only one 3D picture ever runs. Without this file the page opens with a plain first section. */
(function () {
  "use strict";
  const film = document.getElementById("film");
  const B3 = window.VHC_B3;
  if (!film || !B3 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const I = window.I18N;
  const L = (v) => (I ? I.L(v) : v.en);
  const T = (k) => (I ? I.t(k) : k);
  const $ = (s) => film.querySelector(s);
  const SHOW = ["back", "shoulder", "knee"].map((id) => B3.joints.find((j) => j.id === id));
  const track = $(".film-track"), pin = $(".film-pin"), stageBox = $(".film-stage"), last = $(".film-doctor"), word = $(".film-word");
  const home = document.querySelector(".b3-home");
  const make = (tag, cls) => { const e = document.createElement(tag); e.className = cls; return e; };

  const joints = SHOW.map((j) => {
    const a = make("article", "film-chapter");
    a.style.setProperty("--c", j.hex);
    last.before(a);
    return a;
  });
  const chapters = [$(".film-open"), ...joints, last];
  const N = chapters.length;
  const rail = make("nav", "film-rail");
  const more = make("button", "film-more");
  more.type = "button";
  pin.append(rail, more);

  function text() {
    joints.forEach((a, i) => {
      const j = SHOW[i];
      a.innerHTML = '<div class="container"><div class="film-copy"><p class="film-num"></p><h2></h2><ul class="film-list"></ul><div><a class="btn btn-book btn-lg" href="appointment.html"></a></div></div></div>';
      a.querySelector(".film-num").textContent = T("b3Problems");
      a.querySelector("h2").textContent = L(j.name);
      L(j.items).slice(0, 3).forEach((s) => { const li = document.createElement("li"); li.textContent = s; a.querySelector("ul").append(li); });
      a.querySelector("a").textContent = T("b3Book");
    });
    const names = [T("filmStart"), ...SHOW.map((j) => L(j.name)), T("filmDoctor")];
    rail.setAttribute("aria-label", T("filmParts"));
    rail.replaceChildren(...names.map((n, i) => {
      const b = document.createElement("button");
      b.type = "button"; b.title = n; b.setAttribute("aria-label", n);
      b.append(document.createElement("i"));
      b.addEventListener("click", () => go(i));
      return b;
    }));
    more.textContent = T("filmMore");
    mark();
  }
  const room = () => track.offsetHeight - pin.offsetHeight;
  const topOf = () => track.getBoundingClientRect().top - (parseFloat(getComputedStyle(pin).top) || 0);
  function go(i) { window.scrollTo({ top: window.scrollY + topOf() + room() * ((i + (i ? 0.4 : 0)) / N), behavior: "smooth" }); }
  more.addEventListener("click", () => go(1));

  let now = -1, shown = null, inFilm = false;
  function mark() {
    Array.from(rail.children).forEach((b, i) => b.setAttribute("aria-current", String(i === now)));
    if (SHOW[now - 1]) word.textContent = L(SHOW[now - 1].name);
  }
  // The camera: also called when the 3D has finished loading.
  function camera() {
    const c = window.VHC3D, want = now + ":" + inFilm;
    if (!c || shown === want) return;
    shown = want;
    if (!inFilm) return B3.home();
    const j = SHOW[now - 1];
    if (j) c.select(j.id, 0); else c.reset();
  }
  function place(yes) {
    if (inFilm === yes) return;
    inFilm = yes;
    (yes ? stageBox : home).append(B3.stage);
  }
  function frame() {
    queued = false;
    const p = Math.max(0, -topOf() / room());
    const at = Math.min(N - 0.0001, p * N), i = Math.floor(at);
    // The bones have faded before the page moves on, so nobody sees them change place.
    place(p < 1);
    stageBox.style.opacity = i === N - 1 ? String(Math.max(0, 1 - (at - i) * 2.2) * 0.35) : "1";
    pin.style.setProperty("--in", (at - i).toFixed(3));
    pin.style.setProperty("--floor", Math.round(p * 640) + "px");
    if (i !== now) {
      now = i;
      chapters.forEach((c, k) => c.classList.toggle("on", k === i));
      film.style.setProperty("--c", SHOW[i - 1] ? SHOW[i - 1].hex : i ? "#6d5cff" : "#2f7df0");
      word.classList.toggle("on", !!SHOW[i - 1]);
      document.documentElement.classList.toggle("film-first", i === 0);
      film.classList.toggle("film-night", !!SHOW[i - 1]); // the joints: deep green, so the bones shine
      film.classList.toggle("film-day", !SHOW[i - 1]);
      more.hidden = i > 0;
      more.style.display = i > 0 ? "none" : "";
      mark();
    }
    camera();
  }
  let queued = false;
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(frame); } };

  film.classList.add("film-on");
  text();
  frame();
  window.addEventListener("scroll", ask, { passive: true });
  window.addEventListener("resize", ask);
  document.addEventListener("vhc3d-ready", () => { shown = null; camera(); });
  new MutationObserver(text).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
})();
