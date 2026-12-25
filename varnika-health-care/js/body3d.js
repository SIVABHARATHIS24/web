/* Varnika - "Where does it hurt?" on the home page.
   The body-part buttons and the panel work on every phone. The 3D skeleton
   (js/skeleton3d.js + 3d/skeleton.bin, about 0.7 MB) loads only when the section comes near
   the screen, on a device that can draw 3D, and not when the phone asks to save data
   (then a button offers it). Bones: BodyParts3D, (c) DBCLS, CC BY 4.0. */
(function () {
  "use strict";
  const sec = document.getElementById("where-it-hurts");
  if (!sec) return;
  const I = window.I18N;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const L = (v) => (I ? I.L(v) : v.en);
  const T = (k, vars) => (I ? I.t(k, vars) : k);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // colour = the body part (same colours as the exercise guide)
  const JOINTS = [
    { id: "neck", color: "teal", hex: "#14b8a6", svc: "spine", ex: "neck",
      name: { en: "Neck", ta: "கழுத்து" },
      items: { en: ["Neck pain and stiffness", "Cervical spondylosis (wear of the neck bones)", "Pain or tingling that spreads to the arm", "Neck injuries"],
               ta: ["கழுத்து வலி, இறுக்கம்", "கழுத்து எலும்புத் தேய்மானம் (Cervical spondylosis)", "கைக்குப் பரவும் வலி, மரத்துப்போதல்", "கழுத்துக் காயங்கள்"] } },
    { id: "shoulder", color: "purple", hex: "#a855f7", svc: "joints", ex: "shoulder",
      name: { en: "Shoulder", ta: "தோள்" },
      items: { en: ["Frozen shoulder", "Rotator cuff problems", "Shoulder dislocation", "Collarbone and shoulder fractures"],
               ta: ["தோள் இறுக்கம் (Frozen shoulder)", "ரொட்டேட்டர் கஃப் பிரச்சனைகள்", "தோள் மூட்டு விலகல்", "காறை எலும்பு, தோள் எலும்பு முறிவு"] } },
    { id: "elbow", color: "red", hex: "#ef4444", svc: "joints", ex: "elbow",
      name: { en: "Elbow", ta: "முழங்கை" },
      items: { en: ["Tennis elbow and golfer's elbow", "Elbow fractures and dislocation, in children too", "Stiff elbow"],
               ta: ["டென்னிஸ் எல்போ, கோல்ஃபர்ஸ் எல்போ", "முழங்கை எலும்பு முறிவு, விலகல் — குழந்தைகளுக்கும்", "முழங்கை இறுக்கம்"] } },
    { id: "wrist", color: "pink", hex: "#ec4899", svc: "joints", ex: "wrist",
      name: { en: "Wrist & hand", ta: "மணிக்கட்டு & கை" },
      items: { en: ["Carpal tunnel syndrome (numb hand)", "Trigger finger", "De Quervain's (pain on the thumb side of the wrist)", "Wrist and hand fractures", "Ganglion cysts"],
               ta: ["கார்பல் டன்னல் (கை மரத்துப்போதல்)", "விரல் பிடிப்பு (Trigger finger)", "டி குவெர்வேன் (கட்டைவிரல் பக்க மணிக்கட்டு வலி)", "மணிக்கட்டு, கை எலும்பு முறிவு", "கேங்க்லியன் கட்டி"] } },
    { id: "back", color: "orange", hex: "#f97316", svc: "spine", ex: "back",
      name: { en: "Lower back", ta: "கீழ் முதுகு" },
      items: { en: ["Low back pain", "Disc prolapse and sciatica (pain down the leg)", "Lumbar spondylosis", "Spine fractures", "Spine surgery when needed, at a nearby hospital"],
               ta: ["கீழ் முதுகு வலி", "டிஸ்க் பிரச்சனை, சியாட்டிகா (காலுக்குப் பரவும் வலி)", "இடுப்பு முதுகெலும்புத் தேய்மானம் (Lumbar spondylosis)", "முதுகெலும்பு முறிவு", "தேவைப்பட்டால் முதுகுத்தண்டு அறுவை, அருகிலுள்ள மருத்துவமனையில்"] } },
    { id: "hip", color: "green", hex: "#22c55e", svc: "joints", ex: null,
      name: { en: "Hip", ta: "இடுப்பு" },
      items: { en: ["Hip arthritis", "Hip fracture after a fall, in older people", "Hip problems in babies (DDH)", "Hip replacement, at a nearby hospital"],
               ta: ["இடுப்பு மூட்டுத் தேய்மானம்", "வயதானவர்களுக்கு விழுந்ததால் இடுப்பு எலும்பு முறிவு", "குழந்தைகளின் இடுப்பு மூட்டுப் பிரச்சனை (DDH)", "இடுப்பு மூட்டு மாற்று அறுவை, அருகிலுள்ள மருத்துவமனையில்"] } },
    { id: "knee", color: "blue", hex: "#3b82f6", svc: "joints", ex: "knee",
      name: { en: "Knee", ta: "முழங்கால்" },
      items: { en: ["Knee osteoarthritis (wear and tear)", "Ligament (ACL) and meniscus injuries", "Swollen knee: joint injections and fluid removal", "Bow legs and knock knees in children", "Knee replacement and keyhole surgery, at a nearby hospital"],
               ta: ["முழங்கால் மூட்டுத் தேய்மானம்", "தசைநார் (ACL), மெனிஸ்கஸ் காயங்கள்", "முழங்கால் வீக்கம்: மூட்டு ஊசி, நீர் எடுத்தல்", "குழந்தைகளின் வளைந்த கால்கள்", "முழங்கால் மாற்று அறுவை, சாவித்துவார அறுவை — அருகிலுள்ள மருத்துவமனையில்"] } },
    { id: "ankle", color: "gold", hex: "#f5b301", svc: "joints", ex: "ankle",
      name: { en: "Ankle & foot", ta: "கணுக்கால் & பாதம்" },
      items: { en: ["Ankle sprains", "Heel pain (plantar fasciitis)", "Flat feet", "Clubfoot in babies (Ponseti casting)", "Diabetic foot problems"],
               ta: ["கணுக்கால் சுளுக்கு", "குதிகால் வலி (Plantar fasciitis)", "தட்டைப் பாதம்", "பிறவி கோணல் பாதம் — பொன்செட்டி மாவுக்கட்டு", "சர்க்கரை நோய் பாதப் பிரச்சனைகள்"] } },
  ];
  const byId = Object.fromEntries(JOINTS.map((j) => [j.id, j]));

  const stage = sec.querySelector(".b3-stage");
  const chips = sec.querySelector(".b3-joints");
  const info = sec.querySelector(".b3-info");
  const load = sec.querySelector(".b3-load");
  const pct = sec.querySelector(".b3-pct");
  const resetBtn = sec.querySelector(".b3-reset");
  const offer = sec.querySelector(".b3-offer");
  let sel = null; // { id, side }
  let ctl = null;

  function drawChips() {
    chips.setAttribute("aria-label", T("b3Parts"));
    chips.innerHTML = JOINTS.map((j) =>
      `<button type="button" class="b3-chip c-${j.color}" data-joint="${j.id}" aria-pressed="${sel && sel.id === j.id}"><i></i>${esc(L(j.name))}</button>`).join("");
  }
  function drawInfo() {
    if (!sel) { info.hidden = true; info.innerHTML = ""; return; }
    const j = byId[sel.id];
    const ex = j.ex ? `<a class="btn btn-light btn-sm" href="health.html#ex-${j.ex}"><svg class="ic" aria-hidden="true"><use href="#i-dumbbell"/></svg> ${esc(T("b3Ex"))}</a>` : "";
    info.className = "b3-info c-" + j.color;
    info.innerHTML = `<h3><i></i>${esc(L(j.name))}</h3>
      <p class="b3-sub">${esc(T("b3Problems"))}</p>
      <ul>${L(j.items).map((s) => `<li>${esc(s)}</li>`).join("")}</ul>
      <p class="b3-note">${esc(T("b3Xray"))}</p>
      <div class="btn-row">
        <a class="btn btn-gold btn-sm" href="appointment.html"><svg class="ic" aria-hidden="true"><use href="#i-calendar"/></svg> ${esc(T("b3Book"))}</a>
        <a class="btn btn-navy btn-sm" href="services.html?group=${j.svc}">${esc(T("b3Treat"))}</a>
        ${ex}
      </div>`;
    info.hidden = false;
    info.classList.remove("pop"); void info.offsetWidth; info.classList.add("pop");
  }
  function pick(id, side, fromChip) {
    if (sel && sel.id === id && (fromChip || sel.side === side)) { clear(); return; }
    sel = { id, side: side || 0 };
    drawChips(); drawInfo();
    if (ctl) ctl.select(id, sel.side);
    resetBtn.hidden = !ctl;
    if (window.matchMedia("(max-width: 900px)").matches) {
      requestAnimationFrame(() => info.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "nearest" }));
    }
  }
  function clear() {
    sel = null; drawChips(); drawInfo();
    if (ctl) ctl.reset();
    resetBtn.hidden = true;
  }
  chips.addEventListener("click", (e) => {
    const b = e.target.closest(".b3-chip");
    if (b) pick(b.dataset.joint, 0, true);
  });
  resetBtn.addEventListener("click", clear);
  drawChips();

  // language changes re-draw the text
  new MutationObserver(() => { drawChips(); drawInfo(); if (ctl) ctl.relabel(); })
    .observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });

  // The opening film borrows the stage; home() puts the camera back to this section's choice.
  window.VHC_B3 = { joints: JOINTS, stage, home() { if (ctl) { if (sel) ctl.select(sel.id, sel.side); else ctl.reset(); } } };

  const can3d = (() => {
    if (!("DecompressionStream" in window) || !("ResizeObserver" in window) || !("IntersectionObserver" in window)) return false;
    try { const c = document.createElement("canvas"); return !!(c.getContext("webgl2") || c.getContext("webgl")); } catch { return false; }
  })();
  const saveData = !!(navigator.connection && navigator.connection.saveData);
  let started = false;

  function start3d() {
    if (started) return;
    started = true;
    offer.hidden = true;
    load.hidden = false;
    const s = document.createElement("script");
    s.src = "js/skeleton3d.js?v=1";
    s.onload = () => {
      if (!window.VHC3D_START) return fail();
      ctl = window.VHC3D_START({
        stage, dotsEl: stage.querySelector(".b3-dots"), reduce, src: "3d/skeleton.bin?v=1",
        color: (id) => byId[id].color,
        hex: (id) => byId[id].hex,
        label: (id, side, n) => n > 1 ? T(side ? "b3Left" : "b3Right", { part: L(byId[id].name) }) : L(byId[id].name),
        onPick: (id, side) => pick(id, side, false),
        onProgress: (p) => { pct.textContent = Math.round(p * 100) + "%"; },
        onReady: () => {
          window.VHC3D = ctl; // for the opening film (js/film.js) and the website test
          load.hidden = true;
          stage.classList.add("b3-live");
          if (sel) { ctl.select(sel.id, sel.side); resetBtn.hidden = false; }
          document.dispatchEvent(new Event("vhc3d-ready"));
        },
        onFail: fail,
      });
    };
    s.onerror = fail;
    document.body.appendChild(s);
  }
  function fail() {
    ctl = window.VHC3D = null;
    load.hidden = true;
    stage.classList.remove("b3-live");
    stage.classList.add("b3-static");
    resetBtn.hidden = true;
  }

  if (!can3d) { stage.classList.add("b3-static"); return; }
  if (saveData) { offer.hidden = false; offer.addEventListener("click", start3d); return; }
  const io = new IntersectionObserver((en) => {
    if (en.some((e) => e.isIntersecting)) { io.disconnect(); start3d(); }
  }, { rootMargin: "500px 0px" });
  // After the page itself has loaded: the first screen never waits for the 3D.
  if (document.readyState === "complete") io.observe(stage);
  else window.addEventListener("load", () => io.observe(stage));
})();
