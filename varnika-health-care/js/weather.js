/* Varnika - today's weather in Keeramangalam, shown in the village (and as a small sign).
   Data: MET Norway, api.met.no (CC BY 4.0, credited in the footer). Only the village's own
   position is asked for, never the visitor's. The answer (a forecast hour by hour) is kept for
   3 hours, as the service asks. No answer = the normal sunny village without a sign. */
(function () {
  "use strict";
  const URL_ = "https://api.met.no/weatherapi/locationforecast/2.0/complete?lat=10.27&lon=79.05";
  const KEY = "vhc-weather", HOLD = 3 * 3600e3, root = document.documentElement;
  const scenes = document.querySelectorAll(".film-sky, .page-hero");
  if (!scenes.length) return;
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const ta = () => root.lang === "ta";
  const WORDS = {
    sun: ["Sunny", "வெயில்", "Good weather for a walk.", "நடைப்பயிற்சிக்கு ஏற்ற வானிலை."],
    partly: ["Partly cloudy", "ஓரளவு மேகம்", "Good weather for a walk.", "நடைப்பயிற்சிக்கு ஏற்ற வானிலை."],
    cloud: ["Cloudy", "மேகமூட்டம்", "Good weather for a walk.", "நடைப்பயிற்சிக்கு ஏற்ற வானிலை."],
    rain: ["Rain", "மழை", "Wet roads are slippery. Walk carefully.", "ஈரச் சாலை வழுக்கும். கவனமாக நடக்கவும்."],
    storm: ["Thunderstorm", "இடியுடன் மழை", "Stay indoors during lightning.", "மின்னலின்போது வீட்டுக்குள் இருக்கவும்."],
    mist: ["Mist", "மூடுபனி", "Drive slowly, with lights on.", "விளக்கு எரியவிட்டு மெதுவாக ஓட்டவும்."],
    heat: ["Very hot", "கடும் வெப்பம்", "Drink plenty of water. Avoid the noon sun.", "நிறைய தண்ணீர் குடிக்கவும். மதிய வெயிலைத் தவிர்க்கவும்."],
    clear: ["Clear night", "தெளிந்த இரவு", "", ""],
  };
  const SUN = '<circle cx="12" cy="12" r="5" fill="#ff7a5c"/><path d="M12 1.500v3M12 19.500v3M1.5 12h3M19.5 12h3M4.6 4.600l2.1 2.100M17.3 17.300l2.1 2.100M4.6 19.400l2.1-2.100M17.3 6.700l2.1-2.1" stroke="#ff7a5c" stroke-width="2" stroke-linecap="round"/>';
  const CLOUD = '<path d="M7 18h10.500a4 4 0 0 0 .4-8A6 6 0 0 0 6.4 9.6 4.3 4.3 0 0 0 7 18z" fill="#9fc3dc" stroke="#4d86ab" stroke-width="1.3"/>';
  const MOON = '<path d="M20 14.5A8.5 8.5 0 1 1 10 4a7 7 0 0 0 10 10.5z" fill="#8f9be8" stroke="#5a66c4" stroke-width="1.3"/>';
  const UP = (s) => `<g transform="translate(0 -4)">${s}</g>`;
  const ICON = {
    sun: SUN, heat: SUN + '<path d="M9 12q1.5-2 3 0t3 0" stroke="#fff" stroke-width="1.5" fill="none"/>', cloud: CLOUD,
    partly: `<g transform="translate(6 -3) scale(.72)">${SUN}</g>` + CLOUD,
    clear: MOON,
    rain: UP(CLOUD) + '<path d="M8 17l-1.2 4M12.5 17l-1.2 4M17 17l-1.2 4" stroke="#1f6fd8" stroke-width="2" stroke-linecap="round"/>',
    storm: UP(CLOUD) + '<path d="M12.5 14l-3 5h3l-1.5 4 4.5-6h-3l1.5-3z" fill="#7a4ddf"/>',
    mist: UP(CLOUD) + '<path d="M4 17.500h15M6 21h13" stroke="#6f8f9f" stroke-width="2" stroke-linecap="round"/>',
  };

  /** One hour of the forecast -> what the village shows. */
  function read(h) {
    const c = h.code, night = /_night$/.test(c);
    let kind = /thunder/.test(c) ? "storm" : /rain|sleet|snow/.test(c) ? "rain" : /fog/.test(c) || h.fog >= 50 ? "mist"
      : h.feels >= 37 && !night ? "heat" : /partlycloudy/.test(c) ? "partly" : /cloudy/.test(c) ? "cloud" : "sun";
    if (night && (kind === "sun")) kind = "clear";
    return { kind, night, temp: Math.round(h.temp), heavy: /heavy/.test(c), light: /light/.test(c) };
  }
  function pick(hours) {
    const now = Date.now();
    const past = hours.filter((h) => h.at <= now + 60e3);
    const h = past[past.length - 1];
    return h && now - h.at < 2 * 3600e3 ? h : null;
  }
  // "cloudy" and "fog" have no day/night ending: the village's own sunset decides (6 PM - 6 AM).
  const dark = () => { const h = (new Date(Date.now() + 5.5 * 3600e3)).getUTCHours(); return h >= 18 || h < 6; };

  async function load() {
    try {
      const old = JSON.parse(localStorage.getItem(KEY) || "null");
      if (old && Date.now() - old.got < HOLD && pick(old.hours)) return old.hours;
    } catch { /* no storage: ask again */ }
    const r = await fetch(URL_);
    if (!r.ok) throw new Error("weather " + r.status);
    const j = await r.json();
    const hours = j.properties.timeseries.slice(0, 14).filter((t) => t.data.next_1_hours).map((t) => {
      const d = t.data.instant.details;
      return { at: Date.parse(t.time), temp: d.air_temperature, feels: d.apparent_air_temperature ?? d.air_temperature, fog: d.fog_area_fraction || 0, code: String(t.data.next_1_hours.summary.symbol_code) };
    });
    try { localStorage.setItem(KEY, JSON.stringify({ got: Date.now(), hours })); } catch { /* private window */ }
    return hours;
  }

  let now = null;
  function sign() {
    if (!now) return;
    const w = WORDS[now.kind], t = ta();
    const name = (!t && now.kind === "rain" ? (now.heavy ? "Heavy rain" : now.light ? "Light rain" : "Rain") : w[t ? 1 : 0]);
    const tip = now.night && !/rain|storm|mist/.test(now.kind) ? "" : w[t ? 3 : 2];
    document.querySelectorAll(".wx-sign").forEach((el) => {
      el.innerHTML = `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true">${now.night && now.kind === "partly" ? `<g transform="translate(7 -2) scale(.7)">${MOON}</g>${CLOUD}` : ICON[now.kind]}</svg><span><b></b><small></small></span>`;
      el.querySelector("b").textContent = `${now.temp}°C · ${name}`;
      el.querySelector("small").textContent = (t ? "கீரமங்கலம், இப்போது. " : "Keeramangalam now. ") + tip;
    });
  }
  function show(h) {
    now = read(h);
    if (!/_(day|night)$/.test(h.code) && !/_polar/.test(h.code)) now.night = dark();
    root.dataset.wx = now.kind;
    root.toggleAttribute("data-wx-night", now.night);
    scenes.forEach((s) => {
      if (s.querySelector(".wx-sky")) return;
      const sky = document.createElement("div");
      sky.className = "wx-sky"; sky.setAttribute("aria-hidden", "true");
      sky.innerHTML = '<i class="wx-stars"></i><i class="wx-orb"></i><i class="wx-gray"></i><i class="wx-mist m1"></i><i class="wx-mist m2"></i><i class="wx-heat"></i><canvas class="wx-rain"></canvas><i class="wx-flash"></i>';
      s.prepend(sky);
    });
    if (!document.querySelector(".wx-sign")) {
      const el = document.createElement("p");
      el.className = "wx-sign";
      const home = document.querySelector(".film-open .film-copy");
      if (home) (home.closest(".film-chapter")).append(el); else document.querySelector(".page-hero .container").append(el);
    }
    sign();
    rain();
  }

  // ---- Rain: slanted drops and small splashes, only while the scene is on the screen
  let raining = false;
  function rain() {
    const want = now.kind === "rain" || now.kind === "storm";
    if (!want || raining) return;
    raining = true;
    document.querySelectorAll(".wx-rain").forEach((cv) => {
      const g = cv.getContext("2d");
      let w = 0, h = 0, drops = [], seen = true, last = 0;
      const size = () => {
        const r = Math.min(window.devicePixelRatio || 1, 2);
        w = cv.clientWidth; h = cv.clientHeight; cv.width = w * r; cv.height = h * r; g.setTransform(r, 0, 0, r, 0, 0);
        const n = Math.min(Math.round((w * h) / (now.heavy || now.kind === "storm" ? 3200 : now.light ? 9000 : 5200)), 380);
        drops = Array.from({ length: n }, () => ({ x: Math.random() * (w + 80), y: Math.random() * h, v: 11 + Math.random() * 9, l: 12 + Math.random() * 14, end: h * (0.72 + Math.random() * 0.28) }));
        draw(1);
      };
      const draw = (k) => {
        g.clearRect(0, 0, w, h);
        g.lineCap = "round"; g.lineWidth = 1.5; g.strokeStyle = "rgba(38,92,140,.5)";
        g.beginPath();
        for (const d of drops) { d.y += d.v * k; d.x -= d.v * 0.16 * k; if (d.y > d.end) { d.s = 6; d.sx = d.x; d.y = -20 - Math.random() * 60; d.x = Math.random() * (w + 80); } g.moveTo(d.x, d.y); g.lineTo(d.x + d.l * 0.16, d.y - d.l); }
        g.stroke();
        g.strokeStyle = "rgba(255,255,255,.85)"; g.lineWidth = 1.3;
        for (const d of drops) if (d.s > 0) { g.beginPath(); g.ellipse(d.sx, d.end, (7 - d.s) * 1.3, (7 - d.s) * 0.45, 0, 0, 7); g.stroke(); d.s -= 0.5 * k; }
      };
      const loop = (ms) => {
        if (!seen) return void (last = 0);
        if (!document.hidden && !document.querySelector(".film-night")) { draw(last ? Math.min((ms - last) / 16.7, 3) : 1); }
        last = ms; requestAnimationFrame(loop);
      };
      size();
      window.addEventListener("resize", size);
      if (still) return;
      requestAnimationFrame(loop);
      new IntersectionObserver((e) => { const was = seen; seen = e[0].isIntersecting; if (seen && !was) requestAnimationFrame(loop); }).observe(cv);
    });
  }

  new MutationObserver(sign).observe(root, { attributes: true, attributeFilter: ["lang"] });
  // Trying out the looks on a developer's computer only: ?wx=lightrain_day&t=27
  const q = new URLSearchParams(location.search);
  if (/^(localhost|127\.)/.test(location.hostname) && q.get("wx")) return show({ code: q.get("wx"), temp: +q.get("t") || 28, feels: +q.get("t") || 28, fog: 0 });
  const go = () => load().then((hours) => { const h = pick(hours); if (h) show(h); }).catch(() => { /* no weather today: nothing changes */ });
  if ("requestIdleCallback" in window) requestIdleCallback(go, { timeout: 2500 }); else setTimeout(go, 600);
})();
