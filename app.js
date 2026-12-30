/* NG7 CALCULATOR v3 — silver liquid glass on pure black, living stars.
   Math lives in core.js (safe parser, no eval). Only the mode menu
   slides (NG7 menu + لمسة NG7 glass); settings are static. */
"use strict";
const Core = window.NG7CalcCore;
const $ = (s) => document.querySelector(s);
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

/* ---------------- i18n ---------------- */
const L = {
  ar: { calculator: "حاسبة", converter: "محول", history: "السجل",
    settings: "الإعدادات", today: "اليوم", yesterday: "أمس",
    noHistory: "ما في عمليات بعد.\nاحسب شي وبيظهر هنا.",
    clearAll: "مسح السجل كله", clearConfirm: "تمسح السجل كله؟ ما في رجعة.",
    cancel: "إلغاء", clear: "مسح", copied: "تم النسخ", copy: "نسخ",
    percent: "النسبة المئوية", percentD: "بالنسبة: \u2066100+50% = 150\u2069 · بالقيمة: \u2066100+50% = 100.5\u2069",
    byRatio: "بالنسبة", byValue: "بالقيمة",
    language: "اللغة", decimal: "الفاصلة العشرية",
    precision: "دقة النتيجة", precisionD: "عدد الأرقام المعنوية",
    haptics: "الاهتزاز", sound: "صوت الزجاج", soundD: "نقرة زجاج خفيفة مع كل زر",
    historySet: "حفظ السجل", stars: "حركة النجوم",
    starsDynamic: "حية", starsCalm: "هادئة", starsOff: "ثابتة",
    errDiv0: "ما ينقسم على صفر", errDomain: "قيمة غير صالحة",
    errOverflow: "النتيجة كبيرة جدًا", errSyntax: "المعادلة ناقصة",
    approx: "أسعار تقريبية محفوظة على جهازك، مو أسعار مباشرة. عدّل السعر إذا بدك.",
    resetRate: "رجوع للأصلي", rate: "السعر",
    currency: "عملة", length: "طول", area: "مساحة", time: "وقت",
    data: "بيانات", date: "تاريخ", volume: "حجم", numeral: "نظام عددي",
    temperature: "حرارة", bmi: "مؤشر كتلة الجسم", weight: "وزن", speed: "سرعة",
    from: "من", to: "إلى", height: "الطول (سم)", weightKg: "الوزن (كغ)",
    under: "نحيف", normal: "طبيعي", over: "زائد", obese: "سمنة",
    between: "بين تاريخين", addSub: "إضافة / طرح أيام", days: "يوم",
    startDate: "التاريخ", endDate: "التاريخ الثاني", addDays: "عدد الأيام",
    result: "النتيجة", dec: "عشري", hex: "ست عشري", oct: "ثماني", bin: "ثنائي",
    about: "حاسبة ومحول بزجاج NG7 السائل.\nكل شي على جهازك، بدون إنترنت.",
    limits: "دقة عشرية حقيقية ٤٠ رقمًا: 0.1+0.2 = 0.3 والأعداد الكبيرة تبقى دقيقة. المضروب الدقيق حتى 1000!، والدوال العلمية بدقة ١٥ رقمًا.",
    numeralNote: "أعداد موقعة بالإشارة (مو مكمل ثنائي)، بدقة غير محدودة.",
    timeNote: "الشهر والسنة متوسطات تقويمية (السنة ٣٦٥٫٢٥ يوم).",
    dataNote: "KB = ١٠٠٠ بايت و KiB = ١٠٢٤ بايت، مثل ما هي مكتوبة." },
  fr: { calculator: "Calculatrice", converter: "Convertisseur", history: "Historique",
    settings: "Réglages", today: "Aujourd'hui", yesterday: "Hier",
    noHistory: "Aucun calcul pour l'instant.\nIl apparaîtra ici.",
    clearAll: "Tout effacer", clearConfirm: "Effacer tout l'historique ?",
    cancel: "Annuler", clear: "Effacer", copied: "Copié", copy: "Copier",
    percent: "Pourcentage", percentD: "Par ratio : 100+50% = 150 · Par valeur : 100+50% = 100,5",
    byRatio: "Par ratio", byValue: "Par valeur",
    language: "Langue", decimal: "Séparateur décimal",
    precision: "Précision", precisionD: "Chiffres significatifs",
    haptics: "Vibration", sound: "Son de verre", soundD: "Léger clic de verre à chaque touche",
    historySet: "Enregistrer l'historique", stars: "Étoiles",
    starsDynamic: "Vivantes", starsCalm: "Calmes", starsOff: "Fixes",
    errDiv0: "Division par zéro", errDomain: "Valeur invalide",
    errOverflow: "Résultat trop grand", errSyntax: "Expression incomplète",
    approx: "Taux approximatifs gardés sur l'appareil, pas en direct. Modifiable.",
    resetRate: "Réinitialiser", rate: "Taux",
    currency: "Devise", length: "Longueur", area: "Surface", time: "Temps",
    data: "Données", date: "Date", volume: "Volume", numeral: "Base",
    temperature: "Température", bmi: "IMC", weight: "Poids", speed: "Vitesse",
    from: "De", to: "À", height: "Taille (cm)", weightKg: "Poids (kg)",
    under: "Maigreur", normal: "Normal", over: "Surpoids", obese: "Obésité",
    between: "Entre deux dates", addSub: "Ajouter / retirer", days: "jours",
    startDate: "Date", endDate: "Seconde date", addDays: "Nombre de jours",
    result: "Résultat", dec: "Décimal", hex: "Hexa", oct: "Octal", bin: "Binaire",
    about: "Calculatrice et convertisseur en verre liquide NG7.\nTout reste sur l'appareil, hors ligne.",
    limits: "Vraie précision décimale (40 chiffres) : 0,1+0,2 = 0,3 et les grands entiers restent exacts. Factorielle exacte jusqu'à 1000!, fonctions scientifiques à 15 chiffres.",
    numeralNote: "Nombres signés (pas de complément à deux), précision illimitée.",
    timeNote: "Mois et année sont des moyennes calendaires (année = 365,25 jours).",
    dataNote: "KB = 1000 octets, KiB = 1024 octets, tels qu'écrits." },
  en: { calculator: "Calculator", converter: "Converter", history: "History",
    settings: "Settings", today: "Today", yesterday: "Yesterday",
    noHistory: "No calculations yet.\nThey will appear here.",
    clearAll: "Clear all history", clearConfirm: "Clear the whole history?",
    cancel: "Cancel", clear: "Clear", copied: "Copied", copy: "Copy",
    percent: "Percent behaviour", percentD: "By ratio: 100+50% = 150 · By value: 100+50% = 100.5",
    byRatio: "By ratio", byValue: "By value",
    language: "Language", decimal: "Decimal separator",
    precision: "Result precision", precisionD: "Significant digits",
    haptics: "Haptics", sound: "Glass click", soundD: "A soft glass tap on every key",
    historySet: "Save history", stars: "Star motion",
    starsDynamic: "Living", starsCalm: "Calm", starsOff: "Still",
    errDiv0: "Can't divide by zero", errDomain: "Invalid value",
    errOverflow: "Result too large", errSyntax: "Incomplete expression",
    approx: "Approximate rates stored on your device, not live. Edit the rate if you like.",
    resetRate: "Reset rate", rate: "Rate",
    currency: "Currency", length: "Length", area: "Area", time: "Time",
    data: "Data", date: "Date", volume: "Volume", numeral: "Numeral system",
    temperature: "Temperature", bmi: "BMI", weight: "Weight", speed: "Speed",
    from: "From", to: "To", height: "Height (cm)", weightKg: "Weight (kg)",
    under: "Underweight", normal: "Normal", over: "Overweight", obese: "Obese",
    between: "Between dates", addSub: "Add / subtract days", days: "days",
    startDate: "Date", endDate: "Second date", addDays: "Number of days",
    result: "Result", dec: "Decimal", hex: "Hex", oct: "Octal", bin: "Binary",
    about: "Calculator and converter in NG7 liquid glass.\nEverything stays on your device, offline.",
    limits: "True decimal precision (40 digits): 0.1+0.2 = 0.3 and big integers stay exact. Exact factorial up to 1000!, scientific functions at 15 digits.",
    numeralNote: "Sign-magnitude numbers (not two's complement), unlimited precision.",
    timeNote: "Month and year are calendar averages (year = 365.25 days).",
    dataNote: "KB = 1000 bytes and KiB = 1024 bytes, exactly as labelled." },
};
const t = (k) => (L[state.settings.lang] || L.ar)[k] || k;

/* ---------------- state ---------------- */
const STORE_KEY = "ng7calculator_v1";
const defaults = () => ({
  settings: { percent: "ratio", lang: "ar", decimal: ".", precision: 12,
    haptics: true, sound: false, history: true, stars: "dynamic" },
  history: [], rates: {}, mode: "calc", sciOpen: false, angle: "deg",
  calc: { expr: "", cursor: 0, justEvaluated: false, ans: null, lastOp: null },
  conv: { cat: null, units: {}, input: "", inputs: {}, focus: "from",
    numeral: { fromBase: 10, toBase: 16, input: "" },
    date: { mode: "between", from: "", to: "", days: "30" },
    bmi: { h: "170", w: "70", focus: "w" } },
});
let state = defaults();
try {
  const saved = JSON.parse(localStorage.getItem(STORE_KEY) || "null");
  if (saved) {
    const d = defaults();
    state = Object.assign(d, saved);
    state.settings = Object.assign(d.settings, saved.settings || {});
    state.conv = Object.assign(d.conv, saved.conv || {});
    state.conv.numeral = Object.assign(d.conv.numeral, (saved.conv || {}).numeral || {});
    state.conv.date = Object.assign(d.conv.date, (saved.conv || {}).date || {});
    state.conv.bmi = Object.assign(d.conv.bmi, (saved.conv || {}).bmi || {});
    state.calc = Object.assign(d.calc, saved.calc || {});
  }
} catch (e) { /* corrupted storage: start clean, never crash */ }
let saveTimer = 0;
function save() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) {}
  }, 60);
}
const S = () => state.settings;
const calcOpts = () => ({ percent: S().percent, angle: state.angle });
const fmtOpts = () => ({ precision: S().precision, decimal: S().decimal });

/* ---------------- feedback: haptics + glass click ---------------- */
let audioCtx = null;
function feedback() {
  if (S().haptics && navigator.vibrate) {
    try { navigator.vibrate(8); } catch (e) {}
  }
  if (!S().sound) return;
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === "suspended") audioCtx.resume();
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator(), gain = audioCtx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(2150, now);
    osc.frequency.exponentialRampToValueAtTime(1320, now + 0.055);
    gain.gain.setValueAtTime(0.045, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.07);
    osc.connect(gain).connect(audioCtx.destination);
    osc.start(now); osc.stop(now + 0.08);
  } catch (e) {}
}
/* ---------------- motion core: critically-damped springs -----------
   Research basis (v3): iOS fluid interfaces + Material 3 container
   transform. Every transition is a spring over a 0..1 (or px) value:
   interruptible at any instant, velocity carries through retargets
   (no velocity reset = no jump), zeta=1 settles with no rebound.
   Only transform/opacity/clip-path move; layout size is interpolated
   only for the small scientific panel where siblings must travel. */
const REDUCED = matchMedia("(prefers-reduced-motion: reduce)").matches;
const smoothstep = (a, b, x) => { const k = clamp((x - a) / (b - a), 0, 1);
  return k * k * (3 - 2 * k); };
/* Compositor springs: WAAPI animates the registered --p property
   with spring-sampled keyframes; surfaces derive transform/opacity/
   clip from --p in CSS. Motion runs on the compositor clock, so a
   main-thread stall cannot teleport it. Retargeting reads current
   position+velocity from the analytic curve — both continuous. */
const springs = new Map();
function springCurve(x0, v0, target, response, t) {
  const w = (2 * Math.PI) / response, d = x0 - target;
  const e = Math.exp(-w * t);
  return { x: target + (d * (1 + w * t) + v0 * t) * e,
           v: (v0 * (1 - w * t) - d * w * w * t) * e };
}
function springCurrent(key, fallback) {
  const sp = springs.get(key);
  if (!sp) return fallback;
  const t = Math.min(sp.dur, Math.max(0,
    (sp.anims[0] ? sp.anims[0].currentTime || 0 : 0))) / 1000;
  return springCurve(sp.x0, sp.v0, sp.target, sp.response, t).x;
}
function springWAAPI(key, elements, opts) {
  const prev = springs.get(key);
  let x0 = opts.from ?? 0, v0 = opts.velocity ?? 0;
  if (prev) {
    const t = Math.min(prev.dur, Math.max(0,
      prev.anims[0] ? prev.anims[0].currentTime || 0 : 0)) / 1000;
    const cur = springCurve(prev.x0, prev.v0, prev.target, prev.response, t);
    x0 = cur.x; if (opts.velocity === undefined) v0 = cur.v;
    prev.anims.forEach((a) => a.cancel());
    springs.delete(key);
  }
  const response = opts.response ?? .42;
  const dur = Math.round(response * 2100);
  const prop = opts.prop || "--p";
  elements.forEach((el) => el.style.setProperty(prop, x0.toFixed(4)));
  if (REDUCED) {
    elements.forEach((el) => el.style.setProperty(prop, opts.to));
    if (opts.onDone) opts.onDone();
    return;
  }
  const frames = [];
  const N = 72;
  for (let i = 0; i <= N; i++) {
    const t = (dur / 1000) * (i / N);
    const { x } = springCurve(x0, v0, opts.to, response, t);
    frames.push({ [prop]: (i === N ? opts.to : x).toFixed(4),
      offset: i / N });
  }
  const anims = elements.map((el) => el.animate(frames,
    { duration: dur, easing: "linear", fill: "both" }));
  const sp = { x0, v0, target: opts.to, response, dur, anims };
  springs.set(key, sp);
  Promise.all(anims.map((a) => a.finished)).then(() => {
    if (springs.get(key) !== sp) return;
    springs.delete(key);
    elements.forEach((el) => el.style.setProperty(prop, opts.to));
    anims.forEach((a) => a.cancel());
    if (opts.onDone) opts.onDone();
  }).catch(() => {});
}
/* fade-through for structural content swaps: out, swap while faded,
   in — one chained timeline, never a hard cut */
function fadeThrough(el, swap) {
  if (!el || REDUCED) { swap(); return; }
  if (el._fade) el._fade.cancel();
  const out = el.animate(
    [{ opacity: 1, transform: "translateY(0)" },
     { opacity: 0, transform: "translateY(6px)" }],
    { duration: 130, easing: "cubic-bezier(.3,0,.8,.15)", fill: "both" });
  el._fade = out;
  out.finished.then(() => {
    swap();
    const inn = el.animate(
      [{ opacity: 0, transform: "translateY(-6px)" },
       { opacity: 1, transform: "translateY(0)" }],
      { duration: 240, easing: "cubic-bezier(.05,.7,.1,1)", fill: "both" });
    el._fade = inn;
    inn.finished.then(() => { if (el._fade === inn) el._fade = null; })
      .catch(() => {});
  }).catch(() => {});
}
function staggerIn(els, opts = {}) {
  if (REDUCED) return;
  [...els].forEach((el, i) => {
    el.animate(
      [{ opacity: 0, transform: `translateY(${opts.y ?? 14}px) scale(${opts.scale ?? .96})` },
       { opacity: 1, transform: "translateY(0) scale(1)" }],
      { duration: opts.dur ?? 420, delay: (opts.base ?? 0) + i * (opts.step ?? 26),
        easing: "cubic-bezier(.22,1,.36,1)", fill: "backwards" });
  });
}
let toastTimer = 0;
function toast(msg) {
  const el = $("#toast");
  el.textContent = msg; el.hidden = false;
  springWAAPI("toast", [el], { prop: "--tp", from: 0, to: 1, response: .38 });
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    springWAAPI("toast", [el], { prop: "--tp", to: 0, response: .34,
      onDone: () => { el.hidden = true; } });
  }, 1600);
}
async function copyText(text) {
  if (!text) return;
  try { await navigator.clipboard.writeText(text); }
  catch (e) {
    const ta = document.createElement("textarea");
    ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
    document.body.appendChild(ta); ta.select();
    try { document.execCommand("copy"); } catch (err) {}
    ta.remove();
  }
  toast(t("copied"));
}

/* ---------------- living stars ----------------
   Three pre-rendered layers (seeded normalized positions, scaled on
   resize — never reseeded, no jump), drifting in slow chained
   ease-in-out alternate motion via CSS transform (compositor only).
   Pause when the page is hidden. Keys/pills are translucent glass
   above them, so stars show through and the droplet lens bends them. */
const starLayers = [
  { id: "stars1", count: 150, rMin: .5, rMax: 1.15, aMin: .18, aMax: .5, seed: 1234567 },
  { id: "stars2", count: 95, rMin: .8, rMax: 1.7, aMin: .3, aMax: .75, seed: 7654321 },
  { id: "stars3", count: 34, rMin: 1.1, rMax: 2.1, aMin: .5, aMax: 1, seed: 24681357 },
];
function seeded(seed) {
  let s = seed;
  return () => (s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
}
function drawStars() {
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  const W = innerWidth + 96, H = innerHeight + 96;
  for (const layer of starLayers) {
    const c = document.getElementById(layer.id);
    c.width = Math.round(W * dpr); c.height = Math.round(H * dpr);
    c.style.width = W + "px"; c.style.height = H + "px";
    const g = c.getContext("2d");
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, W, H);
    const rnd = seeded(layer.seed);
    const n = Math.round(layer.count * clamp((W * H) / (430 * 900), .55, 1.6));
    for (let i = 0; i < n; i++) {
      const x = rnd() * W, y = rnd() * H;
      const r = layer.rMin + rnd() * (layer.rMax - layer.rMin);
      const a = layer.aMin + rnd() * (layer.aMax - layer.aMin);
      const warm = rnd() < .12;
      g.globalAlpha = a;
      g.fillStyle = warm ? "#f2e7c9" : "#eef1f7";
      g.beginPath(); g.arc(x, y, r, 0, 6.2832); g.fill();
      if (rnd() < .035) { /* rare soft halo */
        g.globalAlpha = a * .18;
        g.beginPath(); g.arc(x, y, r * 2.6, 0, 6.2832); g.fill();
      }
    }
    g.globalAlpha = 1;
  }
}
let starResizeTimer = 0;
window.addEventListener("resize", () => {
  clearTimeout(starResizeTimer);
  starResizeTimer = setTimeout(drawStars, 140);
});
document.addEventListener("visibilitychange", () => {
  document.body.classList.toggle("page-hidden", document.hidden);
});
function applyStars() { document.body.dataset.stars = S().stars; }
/* star drift: phase integrates a speed factor that LERPS between
   living/calm/still — changing the setting never jumps the sky */
let starPhase = 0, starSpeed = 1, starLastT = 0;
function starLoop(now) {
  const dt = Math.min(64, now - starLastT) / 1000; starLastT = now;
  const goal = REDUCED || document.hidden ? 0
    : S().stars === "off" ? 0 : S().stars === "calm" ? .32 : 1;
  starSpeed += (goal - starSpeed) * (1 - Math.exp(-dt / .9));
  if (Math.abs(goal - starSpeed) < .002) starSpeed = goal;
  starPhase += dt * starSpeed;
  const t = starPhase;
  const L1 = $("#stars1"), L2 = $("#stars2"), L3 = $("#stars3");
  if (L1) L1.style.transform =
    `translate3d(${(Math.sin(t * .061) * 15).toFixed(2)}px,${(Math.sin(t * .047 + 1.3) * 10).toFixed(2)}px,0)`;
  if (L2) L2.style.transform =
    `translate3d(${(Math.sin(t * .083 + 2.1) * -13).toFixed(2)}px,${(Math.cos(t * .069) * 11).toFixed(2)}px,0)`;
  if (L3) L3.style.transform =
    `translate3d(${(Math.cos(t * .11 + .6) * 16).toFixed(2)}px,${(Math.sin(t * .097 + 3.4) * -12).toFixed(2)}px,0)`;
  requestAnimationFrame(starLoop);
}
requestAnimationFrame((now) => { starLastT = now; starLoop(now); });

/* ---------------- NG7 menu: liquid-glass droplet ----------------
   Finger 1:1 with grab offset kept, swells under the finger, painted
   capsule clamped inside the track (stretch inward only), page
   switches ONLY on release settling on the nearest option, plain tap
   glides from the current position. Droplet sits BELOW the labels;
   its backdrop refraction bends the stars/track beneath (Chromium),
   blur/tint tier elsewhere. */
const pill = $("#modePill"), droplet = $("#droplet");
const modeBtns = [...pill.querySelectorAll(".modeBtn")];
let pillGeom = null, dropX = null, dropTarget = 0, dropGliding = false;
let dropFrom = 0, dropVel0 = 0, dropStart = 0;
let swell = 0, swellTarget = 0, dropVel = 0, dropRaf = 0, dropLastT = 0;
let settleSquash = 0;
let dragState = null, suppressModeClickUntil = 0;

function measurePill() {
  const r = pill.getBoundingClientRect();
  pillGeom = { left: r.left, width: r.width,
    tabs: modeBtns.map((b) => ({ left: b.offsetLeft, width: b.offsetWidth,
      center: b.offsetLeft + b.offsetWidth / 2 })) };
  return pillGeom;
}
const modeIndex = (m) => (m === "conv" ? 1 : 0);
function nearestModeIdx(clientX) {
  const g = pillGeom || measurePill();
  const local = clientX - g.left;
  return Math.abs(g.tabs[0].center - local) <= Math.abs(g.tabs[1].center - local) ? 0 : 1;
}
function renderDrop() {
  if (!pillGeom || dropX === null) return;
  const w = pillGeom.tabs[0].width;
  const pad = Math.min(pillGeom.tabs[0].left, pillGeom.tabs[1].left);
  const innerR = pillGeom.width - pad;
  /* swell + velocity stretch; painted capsule NEVER leaves the track:
     at the extremes it shifts inward instead of losing its swell */
  let sx = (1 + Math.min(.2, Math.abs(dropVel) * .00022)) * (1 + .1 * swell);
  const maxSx = (innerR - pad) / w;
  sx = Math.min(sx, maxSx);
  const extra = ((sx - 1) * w) / 2;
  const drawX = clamp(dropX, pad + extra, innerR - w - extra);
  const sy = 1 + .52 * swell - .1 * settleSquash;
  droplet.style.width = w + "px";
  droplet.style.transform = `translateX(${drawX.toFixed(2)}px) scale(${sx.toFixed(3)},${sy.toFixed(3)})`;
  droplet.style.setProperty("--swell", swell.toFixed(3));
  const cx = dropX + w / 2;
  const near = Math.abs(pillGeom.tabs[0].center - cx) <=
               Math.abs(pillGeom.tabs[1].center - cx) ? 0 : 1;
  modeBtns.forEach((b, i) => {
    b.classList.toggle("near", i === near && !b.classList.contains("on"));
    /* lens magnification of the label under the droplet — the label
       itself scales (sharp, single), never displacement-sampled */
    const d = Math.abs(pillGeom.tabs[i].center - cx) / w;
    const mag = 1 + .14 * swell * Math.max(0, 1 - d);
    b.style.setProperty("--mag", mag.toFixed(3));
  });
}
function dropStep(now) {
  const dt = Math.min(100, Math.max(1, now - dropLastT)) / 1000;
  dropLastT = now;
  if (dropGliding && !dragState) {
    const t = Math.max(0, (now - dropStart) / 1000);
    const w = (2 * Math.PI) / .36, d = dropFrom - dropTarget;
    const e = Math.exp(-w * t);
    dropX = dropTarget + (d * (1 + w * t) + dropVel0 * t) * e;
    dropVel = (dropVel0 * (1 - w * t) - d * w * w * t) * e;
    if ((Math.abs(dropX - dropTarget) < .05 && Math.abs(dropVel) < 6) ||
        t > 1.2) {
      dropX = dropTarget; dropVel = 0; dropGliding = false;
      settleSquash = Math.min(1, settleSquash + .55);
    }
  } else if (!dragState) {
    dropVel *= Math.exp(-dt / .06);
  }
  settleSquash *= Math.exp(-dt / .09);
  if (settleSquash < .004) settleSquash = 0;
  const goal = swellTarget > 0 ? 1 : dropGliding ? .55 : 0;
  const tau = goal > swell ? .06 : .13;
  swell += (goal - swell) * (1 - Math.exp(-dt / tau));
  if (Math.abs(goal - swell) < .004) swell = goal;
  renderDrop();
  if (!dropGliding && swell < .004 && !settleSquash && !dragState) {
    swell = 0; dropVel = 0; dropRaf = 0; renderDrop(); return;
  }
  dropRaf = requestAnimationFrame(dropStep);
}
function startDropRaf() {
  if (!dropRaf) { dropLastT = performance.now(); dropRaf = requestAnimationFrame(dropStep); }
}
function glideDropTo(x, v0) {
  if (dropGliding) { /* read current position+velocity, carry both */
    const now = performance.now();
    const t = Math.max(0, (now - dropStart) / 1000);
    const w = (2 * Math.PI) / .36, d = dropFrom - dropTarget;
    const e = Math.exp(-w * t);
    dropX = dropTarget + (d * (1 + w * t) + dropVel0 * t) * e;
    dropVel = (dropVel0 * (1 - w * t) - d * w * w * t) * e;
  }
  dropFrom = dropX;
  dropVel0 = clamp(v0 !== undefined ? v0 : dropVel, -2600, 2600);
  dropVel = dropVel0;
  dropTarget = x;
  dropStart = performance.now();
  dropGliding = true;
  startDropRaf();
}
function placeDrop(animate) {
  const g = measurePill();
  const tab = g.tabs[modeIndex(state.mode)];
  if (!animate || dropX === null) {
    dropGliding = false; dropVel = 0;
    dropX = dropTarget = tab.left; swell = 0; renderDrop();
  } else glideDropTo(tab.left);
}
/* page cross-move on the same spring clock as the droplet settle:
   outgoing/incoming travel together, no swap frame, no black flash */
let viewP = modeIndex(state.mode);
function renderViews(p) {
  viewP = p;
  const calc = $("#view-calc"), conv = $("#view-conv");
  calc.style.visibility = p < .999 ? "visible" : "hidden";
  conv.style.visibility = p > .001 ? "visible" : "hidden";
  calc.style.pointerEvents = p === 0 ? "" : "none";
  conv.style.pointerEvents = p === 1 ? "" : "none";
}
function switchMode(mode, v0) {
  state.mode = mode; save();
  modeBtns.forEach((b) => {
    const on = b.dataset.mode === mode;
    b.classList.toggle("on", on);
    b.setAttribute("aria-selected", on);
  });
  $("#view-calc").classList.toggle("active", mode === "calc");
  $("#view-conv").classList.toggle("active", mode === "conv");
  const views = $("#views");
  views.style.setProperty("--sign",
    document.documentElement.dir === "rtl" ? -1 : 1);
  renderViews(modeIndex(mode) === 1 ? Math.max(viewP, .001) : Math.min(viewP, .999));
  springWAAPI("view", [views], { prop: "--vp", from: viewP, to: modeIndex(mode),
    response: .46, onDone: () => renderViews(modeIndex(mode)) });
  viewP = modeIndex(mode);
  const g = measurePill();
  glideDropTo(g.tabs[modeIndex(mode)].left, v0);
}
pill.addEventListener("pointerdown", (e) => {
  if (dragState || e.isPrimary === false) return;
  if (e.pointerType === "mouse" && e.button !== 0) return;
  measurePill();
  if (dropX === null) placeDrop(false);
  dragState = { id: e.pointerId, startX: e.clientX, moved: false,
    grabOffset: dropX - (e.clientX - pillGeom.left),
    pressX: dropX, lastX: e.clientX, lastT: performance.now() };
  swellTarget = 1;
  pill.classList.add("dragging");
  try { pill.setPointerCapture(e.pointerId); } catch (err) {}
  startDropRaf();
  /* لمسة NG7 glass: press only lifts/swells the lens where it sits.
     Dragging scrubs it 1:1; a plain tap glides on release; the page
     switches only on release, settling on the nearest option. */
});
pill.addEventListener("pointermove", (e) => {
  const d = dragState;
  if (!d || e.pointerId !== d.id) return;
  if (!d.moved && Math.abs(e.clientX - d.startX) <= 5) return;
  if (!d.moved) d.moved = true;
  e.preventDefault();
  dropGliding = false;
  const lo = Math.min(pillGeom.tabs[0].left, pillGeom.tabs[1].left);
  const hi = Math.max(pillGeom.tabs[0].left, pillGeom.tabs[1].left);
  const nx = clamp(e.clientX - pillGeom.left + d.grabOffset, lo, hi);
  const now = performance.now();
  if (now > d.lastT) {
    const inst = ((nx - dropX) / Math.max(1, now - d.lastT)) * 1000;
    dropVel = dropVel * .45 + inst * .55;
  }
  d.lastX = e.clientX; d.lastT = now;
  dropX = dropTarget = nx;
  renderDrop(); /* synchronous paint: glued 1:1 to the finger */
  startDropRaf();
});
function endPillGesture(e, cancelled) {
  const d = dragState;
  if (!d || e.pointerId !== d.id) return;
  dragState = null;
  swellTarget = 0;
  pill.classList.remove("dragging");
  suppressModeClickUntil = Date.now() + 450;
  if (cancelled) { placeDrop(true); return; }
  const idx = nearestModeIdx(e.clientX);
  const v0 = d.moved && performance.now() - d.lastT < 90 ? dropVel : undefined;
  switchMode(modeBtns[idx].dataset.mode, v0); /* page switches on release */
}
pill.addEventListener("pointerup", (e) => endPillGesture(e, false));
pill.addEventListener("pointercancel", (e) => endPillGesture(e, true));
pill.addEventListener("click", (e) => {
  const btn = e.target.closest(".modeBtn");
  if (!btn || Date.now() < suppressModeClickUntil) return;
  switchMode(btn.dataset.mode); /* keyboard activation */
});
pill.addEventListener("contextmenu", (e) => e.preventDefault());
/* displacement map for the droplet lens (fitness v20 recipe) */
function refreshLens() {
  if (!/Chrome\/|Chromium\/|Edg\//.test(navigator.userAgent) ||
      /OPR\//.test(navigator.userAgent)) return;
  const g = measurePill();
  const w = Math.round(g.tabs[0].width), h = Math.round(pill.clientHeight - 10);
  if (w < 10 || h < 10) return;
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  const ctx = c.getContext("2d"), img = ctx.createImageData(w, h);
  const r = h / 2, cx = w / 2, cy = h / 2, bezel = 18, maxDisp = 13, mag = .07;
  const scale = maxDisp * 2;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const px = x + .5 - cx, py = y + .5 - cy;
    const qx = Math.abs(px) - (cx - r), qy = Math.abs(py);
    const ax = Math.max(qx, 0), ay = Math.max(qy, 0);
    const outside = Math.hypot(ax, ay);
    const d = outside + Math.min(Math.max(qx, qy), 0) - r;
    let nx = 0, ny = 0;
    if (outside > 0) { nx = (Math.sign(px) * ax) / outside; ny = (Math.sign(py) * ay) / outside; }
    else if (qx > qy) nx = Math.sign(px); else ny = Math.sign(py);
    const tt = Math.min(1, Math.max(0, -d / bezel));
    const bend = Math.pow(1 - tt, 3) * maxDisp;
    const ox = -nx * bend - px * mag, oy = -ny * bend - py * mag;
    const i = (y * w + x) * 4;
    img.data[i] = Math.round(255 * (.5 + ox / scale));
    img.data[i + 1] = Math.round(255 * (.5 + oy / scale));
    img.data[i + 2] = 128; img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  const fe = $("#ng7-drop-map"), fd = $("#ng7-drop-disp");
  fe.setAttribute("href", c.toDataURL());
  fe.setAttribute("width", w); fe.setAttribute("height", h);
  fd.setAttribute("scale", scale);
  document.documentElement.classList.add("glass-refract");
}

/* ---------------- calculator ---------------- */
let expr = state.calc.expr || "";
let cursor = clamp(state.calc.cursor || 0, 0, expr.length);
let justEvaluated = !!state.calc.justEvaluated && !!expr;
let ansStr = state.calc.ans || null;
let lastOp = state.calc.lastOp || null;
function persistCalc() {
  state.calc = { expr, cursor, justEvaluated, ans: ansStr, lastOp };
  save();
}
let second = false;

const SCI_KEYS = [
  { id: "second", label: () => "2nd", cls: () => (second ? "on" : "") },
  { id: "angle", label: () => (state.angle === "deg" ? "deg" : "rad") },
  { id: "sin", label: () => (second ? "sin⁻¹" : "sin") },
  { id: "cos", label: () => (second ? "cos⁻¹" : "cos") },
  { id: "tan", label: () => (second ? "tan⁻¹" : "tan") },
  { id: "pow", label: () => "x^y" },
  { id: "lg", label: () => (second ? "10^x" : "lg") },
  { id: "ln", label: () => (second ? "e^x" : "ln") },
  { id: "lparen", label: () => "(" },
  { id: "rparen", label: () => ")" },
  { id: "sqrt", label: () => (second ? "x²" : "√x") },
  { id: "fact", label: () => "x!" },
  { id: "recip", label: () => "1/x" },
  { id: "pi", label: () => "π" },
  { id: "euler", label: () => "e" },
];
const EXPAND_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="3.5" width="7" height="7" rx="2" fill="none" stroke="currentColor" stroke-width="1.9"/><rect x="13.5" y="13.5" width="7" height="7" rx="2" fill="none" stroke="currentColor" stroke-width="1.9"/><path d="M14 4.5h5.5V10M10 19.5H4.5V14" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const DEL_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5h10.5A1.5 1.5 0 0 1 21 6.5v11A1.5 1.5 0 0 1 19.5 19H9L3.2 12.8a1.4 1.4 0 0 1 0-1.9L9 5Z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="m12.5 9.5 5 5m0-5-5 5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
const KEYS = [
  { id: "ac", label: "AC", cls: "util" },
  { id: "pct", label: "%", cls: "util" },
  { id: "div", label: "÷", cls: "op" },
  { id: "del", label: DEL_SVG, cls: "util", html: true },
  { id: "7", label: "7" }, { id: "8", label: "8" }, { id: "9", label: "9" },
  { id: "mul", label: "×", cls: "op" },
  { id: "4", label: "4" }, { id: "5", label: "5" }, { id: "6", label: "6" },
  { id: "sub", label: "−", cls: "op" },
  { id: "1", label: "1" }, { id: "2", label: "2" }, { id: "3", label: "3" },
  { id: "add", label: "+", cls: "op" },
  { id: "sci", label: EXPAND_SVG, cls: "util", html: true },
  { id: "0", label: "0" },
  { id: "dot", label: () => S().decimal },
  { id: "eq", label: "=", cls: "eq" },
];

function buildKeypad() {
  const pad = $("#keypad");
  pad.innerHTML = "";
  for (const k of KEYS) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "key" + (k.cls ? " " + k.cls : "");
    b.dataset.key = k.id;
    const label = typeof k.label === "function" ? k.label() : k.label;
    if (k.html) b.innerHTML = label; else b.textContent = label;
    pad.appendChild(b);
  }
  const sci = $("#sciPanel");
  sci.innerHTML = "";
  for (const k of SCI_KEYS) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "sciKey" + (k.cls && k.cls() ? " " + k.cls() : "");
    b.dataset.sci = k.id;
    b.style.setProperty("--i", SCI_KEYS.indexOf(k));
    b.textContent = k.label();
    sci.appendChild(b);
  }
  $("#sciWrap").classList.toggle("open", !!state.sciOpen);
  sciP = state.sciOpen ? 1 : 0;
  requestAnimationFrame(() => renderSci(sciP));
}

/* display rendering: raw expr -> pretty glyphs, grouping, cursor.
   Each rendered char carries its raw position for tap-to-place. */
let exprScrollRaf = 0;
function smoothScrollExpr(scroller, target) {
  cancelAnimationFrame(exprScrollRaf);
  let last = performance.now();
  const step = (now) => {
    const dt = Math.min(50, now - last) / 1000; last = now;
    const cur = scroller.scrollLeft;
    const next = cur + (target - cur) * (1 - Math.exp(-dt / .07));
    scroller.scrollLeft = Math.abs(target - next) < .6 ? target : next;
    if (scroller.scrollLeft !== target)
      exprScrollRaf = requestAnimationFrame(step);
  };
  exprScrollRaf = requestAnimationFrame(step);
}
function setPreview(text, cls) {
  const pv = $("#preview");
  const was = pv.textContent;
  if (was === text && pv.className === cls) return;
  pv.textContent = text; pv.className = cls;
  if (!REDUCED && (!was || !text || cls === "err")) {
    pv.animate(
      [{ opacity: 0, transform: "translateY(7px)" },
       { opacity: 1, transform: "translateY(0)" }],
      { duration: 240, easing: "cubic-bezier(.22,1,.36,1)" });
  }
}
function renderExpr() {
  const el = $("#expr");
  const oldFont = parseFloat(getComputedStyle(el).fontSize) || 52;
  if (!expr) {
    el.className = "empty";
    el.innerHTML = '0<span class="cursor"></span>';
    persistCalc();
    setPreview("", "");
    return;
  }
  el.className = "";
  const dec = S().decimal;
  let html = "", i = 0;
  const cursorHtml = '<span class="cursor"></span>';
  const chars = [];
  while (i < expr.length) {
    const rest = expr.slice(i);
    const fn = ["asin", "acos", "atan", "sin", "cos", "tan", "lg", "ln", "sqrt"]
      .find((f) => rest.startsWith(f));
    if (fn) {
      const label = fn === "sqrt" ? "√"
        : fn.startsWith("a") ? fn.slice(1) + "⁻¹" : fn;
      chars.push({ pos: i, end: i + fn.length, html: `<span class="ch fn" data-pos="${i}" data-end="${i + fn.length}">${label}</span>` });
      i += fn.length;
      continue;
    }
    const c = expr[i];
    if (/[0-9]/.test(c)) {
      /* group integer part of this number with thin spaces */
      let j = i;
      while (j < expr.length && /[0-9.]/.test(expr[j])) j++;
      const num = expr.slice(i, j);
      const [ip, fp] = num.split(".");
      for (let k = 0; k < ip.length; k++) {
        if (k > 0 && (ip.length - k) % 3 === 0)
          chars.push({ pos: i + k, html: `<span class="ch" data-pos="${i + k}">\u2009</span>` });
        chars.push({ pos: i + k, html: `<span class="ch" data-pos="${i + k}">${ip[k]}</span>` });
      }
      if (fp !== undefined) {
        const dotPos = i + ip.length;
        chars.push({ pos: dotPos, html: `<span class="ch" data-pos="${dotPos}">${dec}</span>` });
        for (let k = 0; k < fp.length; k++) {
          const pos = dotPos + 1 + k;
          chars.push({ pos, html: `<span class="ch" data-pos="${pos}">${fp[k]}</span>` });
        }
      }
      i = j;
      continue;
    }
    const glyph = { "*": "×", "/": "÷", "-": "−" }[c] || c;
    const cls = "+-*/^".includes(c) ? "ch op" : "ch";
    chars.push({ pos: i, html: `<span class="${cls}" data-pos="${i}">${glyph}</span>` });
    i++;
  }
  let inserted = false;
  for (const ch of chars) {
    if (!inserted && ch.pos >= cursor) { html += cursorHtml; inserted = true; }
    html += ch.html;
  }
  if (!inserted) html += cursorHtml;
  el.innerHTML = html;
  persistCalc();
  const len = expr.length;
  el.style.fontSize = len <= 11 ? "" : len <= 16 ? "42px" : len <= 24 ? "34px" : "27px";
  const newFont = parseFloat(getComputedStyle(el).fontSize) || 52;
  if (!REDUCED && Math.abs(newFont - oldFont) > 1) {
    /* FLIP the size change: glyphs shrink/grow continuously */
    el.animate(
      [{ transform: `scale(${(oldFont / newFont).toFixed(3)})` },
       { transform: "scale(1)" }],
      { duration: 300, easing: "cubic-bezier(.22,1,.36,1)" });
  }
  const scroller = $("#exprScroll");
  requestAnimationFrame(() => {
    const cur = el.querySelector(".cursor");
    if (cur) {
      const target = clamp(cur.offsetLeft - scroller.clientWidth + 60,
        0, scroller.scrollWidth);
      if (Math.abs(target - scroller.scrollLeft) > 2)
        smoothScrollExpr(scroller, target);
    }
  });
  updatePreview();
}
function errText(code) {
  return { div0: t("errDiv0"), domain: t("errDomain"),
    overflow: t("errOverflow"), syntax: t("errSyntax") }[code] || t("errSyntax");
}
function updatePreview() {
  if (justEvaluated || !expr) { setPreview("", ""); return; }
  const r = Core.preview(expr, calcOpts());
  if (!r) { setPreview("", ""); return; }
  if (r.error) { setPreview(errText(r.error), "err"); return; }
  if (/^-?[0-9.]+$/.test(expr)) { setPreview("", ""); return; }
  setPreview("= " + Core.formatNumber(r.value, fmtOpts()), "");
}

function insertText(text) {
  expr = expr.slice(0, cursor) + text + expr.slice(cursor);
  cursor += text.length;
  justEvaluated = false;
}
const prevChar = () => expr[cursor - 1] || "";
const nextChar = () => expr[cursor] || "";

function freshIfEvaluated() {
  if (justEvaluated && cursor === expr.length) {
    expr = ""; cursor = 0; justEvaluated = false; lastOp = null; ansStr = null;
  }
}
/* continue from the exact ANS, never from the rounded display */
function continueFromAns(suffix) {
  const base = ansStr.includes("*10^") ? "(" + ansStr + ")" : ansStr;
  expr = base + suffix;
  cursor = expr.length;
  justEvaluated = false;
}
/* span of the operand ending at cursor (number, constant, group,
   function call) — for √x, 1/x, x² wrapping like his calculator */
function lastOperandSpan() {
  let end = cursor;
  if (end === 0) return null;
  const c = expr[end - 1];
  if (c === ")" || c === "%" || c === "!") {
    let depth = 0, i = end - 1;
    if (c === ")" || expr[i] === ")") { /* handled below */ }
    if (c === "%" || c === "!") i = end - 2;
    if (expr[i] === ")") {
      for (; i >= 0; i--) {
        if (expr[i] === ")") depth++;
        else if (expr[i] === "(") { depth--; if (!depth) break; }
      }
      if (i < 0) return null;
      /* include function name before the paren */
      let j = i;
      while (j > 0 && /[a-z√]/.test(expr[j - 1])) j--;
      return [j, end];
    }
    return lastOperandSpanAt(i + 1, end);
  }
  return lastOperandSpanAt(end, end);
}
function lastOperandSpanAt(end, realEnd) {
  let i = end;
  while (i > 0 && /[0-9.]/.test(expr[i - 1])) i--;
  if (i === end) {
    if (end > 0 && "πe".includes(expr[end - 1])) return [end - 1, realEnd];
    return null;
  }
  return [i, realEnd];
}
function wrapOperand(prefix, suffix) {
  const span = lastOperandSpan();
  if (!span) { insertText(prefix); return; }
  const [a, b] = span;
  expr = expr.slice(0, a) + prefix + expr.slice(a, b) + suffix + expr.slice(b);
  cursor = b + prefix.length + suffix.length;
  justEvaluated = false;
}

let sciP = 0;
function renderSci(p) {
  sciP = p;
  const wrap = $("#sciWrap"), panel = $("#sciPanel");
  wrap.style.setProperty("--sciH", (panel.offsetHeight || 168) + "px");
  wrap.style.setProperty("--xp", p);
  wrap.classList.toggle("done", p >= .999);
  wrap.style.visibility = p <= .001 ? "hidden" : "visible";
}
function setSci(open) {
  const wrap = $("#sciWrap"), panel = $("#sciPanel");
  wrap.style.setProperty("--sciH", (panel.offsetHeight || 168) + "px");
  wrap.style.visibility = "visible";
  wrap.classList.remove("done");
  springWAAPI("sci", [wrap], { prop: "--xp", from: sciP, to: open ? 1 : 0,
    response: .44, onDone: () => renderSci(open ? 1 : 0) });
  sciP = open ? 1 : 0;
}
function pressKey(id) {
  feedback();
  if (/^[0-9]$/.test(id)) {
    freshIfEvaluated();
    if (prevChar() === "%" || prevChar() === "!") insertText("*");
    insertText(id);
  } else if (id === "dot") {
    freshIfEvaluated();
    let i = cursor;
    while (i > 0 && /[0-9.]/.test(expr[i - 1])) i--;
    if (expr.slice(i, cursor).includes(".")) return;
    if (!/[0-9]/.test(prevChar())) insertText("0");
    insertText(".");
  } else if (["add", "sub", "mul", "div"].includes(id)) {
    const op = { add: "+", sub: "-", mul: "*", div: "/" }[id];
    if (justEvaluated && ansStr && cursor === expr.length) {
      continueFromAns(op); renderExpr(); return;
    }
    justEvaluated = false;
    if (!expr) { if (op === "-") insertText("-"); }
    else if ("+-*/^(".includes(prevChar())) {
      if (op === "-" && "*/^(".includes(prevChar())) insertText("-");
      else if (prevChar() !== "(") {
        expr = expr.slice(0, cursor - 1) + op + expr.slice(cursor);
      }
    } else insertText(op);
  } else if (id === "pct") {
    if (justEvaluated && ansStr && cursor === expr.length) continueFromAns("%");
    else if (/[0-9)πe%!]/.test(prevChar())) { justEvaluated = false; insertText("%"); }
  } else if (id === "ac") {
    expr = ""; cursor = 0; justEvaluated = false; lastOp = null; ansStr = null;
  } else if (id === "del") {
    if (cursor > 0) {
      /* delete a whole function name at once */
      const before = expr.slice(0, cursor);
      const fn = ["asin(", "acos(", "atan(", "sin(", "cos(", "tan(", "lg(", "ln(", "sqrt("]
        .find((f) => before.endsWith(f));
      const n = fn ? fn.length : 1;
      expr = expr.slice(0, cursor - n) + expr.slice(cursor);
      cursor -= n;
      justEvaluated = false;
    }
  } else if (id === "sci") {
    state.sciOpen = !state.sciOpen; save();
    $("#sciWrap").classList.toggle("open", state.sciOpen);
    setSci(state.sciOpen);
    return;
  } else if (id === "eq") {
    pressEquals();
    return;
  }
  renderExpr();
}

function pressEquals() {
  if (!expr) return;
  if (justEvaluated && lastOp && ansStr) {
    const base = ansStr.includes("*10^") ? "(" + ansStr + ")" : ansStr;
    const repeated = base + lastOp.op + lastOp.rhs;
    try {
      const v = Core.evaluate(repeated, calcOpts());
      pushHistory(repeated, v);
      ansStr = Core.exprNumber(v);
      expr = Core.displayPlain(v, S().precision);
      cursor = expr.length;
      renderExpr(); animateResult();
    } catch (e) { showError(e); }
    return;
  }
  let s = expr.replace(/[+\-*/^]+$/, "");
  let open = 0;
  for (const c of s) { if (c === "(") open++; else if (c === ")") open--; }
  if (open > 0) s += ")".repeat(open);
  try {
    const v = Core.evaluate(s, calcOpts());
    lastOp = Core.lastOperation(s);
    if (!/^-?[0-9.]+$/.test(s)) pushHistory(s, v);
    ansStr = Core.exprNumber(v);
    expr = Core.displayPlain(v, S().precision);
    cursor = expr.length;
    justEvaluated = true;
    renderExpr(); animateResult();
    setPreview("", "");
  } catch (e) { showError(e); }
}
function animateResult() {
  if (REDUCED) return;
  const el = $("#expr");
  el.animate(
    [{ opacity: .35, transform: "translateY(12px) scale(.965)" },
     { opacity: 1, transform: "translateY(0) scale(1)" }],
    { duration: 380, easing: "cubic-bezier(.22,1,.36,1)" });
}
function showError(e) {
  setPreview(errText(e.code || "syntax"), "err");
  if (!REDUCED) $("#display").animate(
    [{ transform: "translateX(0)" }, { transform: "translateX(-7px)" },
     { transform: "translateX(6px)" }, { transform: "translateX(-3px)" },
     { transform: "translateX(0)" }],
    { duration: 320, easing: "cubic-bezier(.22,1,.36,1)" });
  if (S().haptics && navigator.vibrate) {
    try { navigator.vibrate([14, 40, 14]); } catch (err) {}
  }
}
function pushHistory(rawExpr, value) {
  if (!S().history) return;
  const result = Core.plainNumber(value);
  const top = state.history[0];
  if (top && top.expr === rawExpr && top.result === result &&
      Date.now() - top.ts < 1500) return; /* no double-tap duplicates */
  state.history.unshift({ expr: rawExpr, result, ts: Date.now() });
  state.history = state.history.slice(0, 300);
  save();
}
function prettyExpr(raw) {
  return raw.replace(/[0-9]+\.[0-9]{12,}/g, "Ans").replace(/\*/g, "×").replace(/\//g, "÷").replace(/-/g, "−")
    .replace(/asin/g, "sin⁻¹").replace(/acos/g, "cos⁻¹")
    .replace(/atan/g, "tan⁻¹").replace(/sqrt/g, "√");
}

function updateSciLabels() {
  document.querySelectorAll("#sciPanel .sciKey").forEach((b) => {
    const k = SCI_KEYS.find((x) => x.id === b.dataset.sci);
    if (!k) return;
    const label = k.label();
    b.classList.toggle("on", !!(k.cls && k.cls()));
    if (b.textContent !== label) {
      b.textContent = label;
      if (!REDUCED) b.animate(
        [{ opacity: .2, transform: "translateY(6px) scale(.92)" },
         { opacity: 1, transform: "translateY(0) scale(1)" }],
        { duration: 260, easing: "cubic-bezier(.22,1,.36,1)" });
    }
  });
}
function pressSci(id) {
  feedback();
  if (id === "second") { second = !second; updateSciLabels(); return; }
  if (id === "angle") {
    state.angle = state.angle === "deg" ? "rad" : "deg"; save();
    updateSciLabels(); renderExpr(); return;
  }
  if (["sin", "cos", "tan"].includes(id)) {
    freshIfEvaluated();
    insertText((second ? "a" + id : id) + "(");
  } else if (id === "lg") {
    freshIfEvaluated();
    if (second) { wrapOperand("10^(", ")"); }
    else insertText("lg(");
  } else if (id === "ln") {
    freshIfEvaluated();
    if (second) wrapOperand("e^(", ")");
    else insertText("ln(");
  } else if (id === "sqrt") {
    if (second) {
      if (justEvaluated && ansStr && cursor === expr.length) continueFromAns("^2");
      else if (lastOperandSpan()) insertText("^2");
    }
    else if (lastOperandSpan() && !justEvaluated) wrapOperand("sqrt(", ")");
    else { freshIfEvaluated(); insertText("sqrt("); }
  } else if (id === "pow") {
    if (justEvaluated && ansStr && cursor === expr.length) continueFromAns("^");
    else if (/[0-9)πe%!]/.test(prevChar())) { justEvaluated = false; insertText("^"); }
  } else if (id === "fact") {
    if (justEvaluated && ansStr && cursor === expr.length) continueFromAns("!");
    else if (/[0-9)πe]/.test(prevChar())) { justEvaluated = false; insertText("!"); }
  } else if (id === "recip") {
    if (justEvaluated && ansStr && cursor === expr.length) {
      expr = "(1/(" + ansStr + "))"; cursor = expr.length; justEvaluated = false;
    }
    else if (lastOperandSpan()) wrapOperand("(1/", ")");
    else insertText("(1/");
  } else if (id === "lparen") {
    freshIfEvaluated(); insertText("(");
  } else if (id === "rparen") {
    let open = 0;
    for (const c of expr.slice(0, cursor)) {
      if (c === "(") open++; else if (c === ")") open--;
    }
    if (open > 0 && !"+-*/^(".includes(prevChar())) insertText(")");
  } else if (id === "pi") { freshIfEvaluated(); insertText("π"); }
  else if (id === "euler") { freshIfEvaluated(); insertText("e"); }
  if (second && id !== "second") { second = false; updateSciLabels(); }
  renderExpr();
}

/* key press wiring: pointerdown = instant, multi-touch friendly,
   rapid taps all register; ⌫ hold repeats. */
function wireKeys(container, handler) {
  container.addEventListener("pointerdown", (e) => {
    const b = e.target.closest("button");
    if (!b || b.disabled) return;
    e.preventDefault();
    b.classList.add("pressed");
    handler(b);
    if (b.dataset.key === "del") {
      let n = 0;
      b._hold = setInterval(() => { if (++n > 5) handler(b); }, 75);
    }
    const release = () => {
      b.classList.remove("pressed");
      clearInterval(b._hold);
      b.removeEventListener("pointerup", release);
      b.removeEventListener("pointercancel", release);
      b.removeEventListener("pointerleave", release);
    };
    b.addEventListener("pointerup", release);
    b.addEventListener("pointercancel", release);
    b.addEventListener("pointerleave", release);
  });
  container.addEventListener("contextmenu", (e) => e.preventDefault());
}

/* tap in expression = place cursor; long-press display = copy */
(function wireDisplay() {
  const disp = $("#display");
  let downAt = 0, downX = 0, longTimer = 0, longFired = false;
  disp.addEventListener("pointerdown", (e) => {
    downAt = Date.now(); downX = e.clientX; longFired = false;
    longTimer = setTimeout(() => {
      longFired = true;
      if (justEvaluated && ansStr) {
        copyText(Core.plainNumber(Core.evaluate(ansStr, calcOpts())));
        return;
      }
      const r = Core.preview(expr, calcOpts());
      copyText(r && r.value !== undefined
        ? Core.plainNumber(r.value) : expr);
    }, 560);
  });
  disp.addEventListener("pointermove", (e) => {
    if (Math.abs(e.clientX - downX) > 10) clearTimeout(longTimer);
  });
  disp.addEventListener("pointerup", (e) => {
    clearTimeout(longTimer);
    if (longFired || Date.now() - downAt > 500) return;
    const spans = [...$("#expr").querySelectorAll(".ch")];
    if (!spans.length) return;
    let best = expr.length, bestD = Infinity;
    for (const sp of spans) {
      const r = sp.getBoundingClientRect();
      const pos = parseInt(sp.dataset.pos, 10);
      const end = parseInt(sp.dataset.end || pos + 1, 10);
      const dL = Math.abs(e.clientX - r.left);
      const dR = Math.abs(e.clientX - r.right);
      if (dL < bestD) { bestD = dL; best = pos; }
      if (dR < bestD) { bestD = dR; best = end; }
    }
    cursor = clamp(best, 0, expr.length);
    justEvaluated = false;
    renderExpr();
  });
  disp.addEventListener("contextmenu", (e) => e.preventDefault());
})();

/* ---------------- converter ---------------- */
const ICONS = {
  currency: '<circle cx="12" cy="12" r="8.5"/><path d="M12 6.5v11M15 8.6c-.7-1-1.8-1.4-3-1.4-1.8 0-3 .9-3 2.2 0 3 6 1.6 6 4 0 1.3-1.3 2.2-3 2.2-1.3 0-2.5-.5-3.2-1.5"/>',
  length: '<path d="M3 17 17 3l4 4L7 21l-4-4Z"/><path d="m8 16 1.8-1.8M11 13l1.8-1.8M14 10l1.8-1.8"/>',
  area: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M4 9.5h16M9.5 4v16"/>',
  time: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  data: '<ellipse cx="12" cy="5.5" rx="7.5" ry="2.8"/><path d="M4.5 5.5v13c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8v-13M4.5 12c0 1.5 3.4 2.8 7.5 2.8s7.5-1.3 7.5-2.8"/>',
  date: '<rect x="4" y="5.5" width="16" height="15" rx="2.5"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/>',
  volume: '<path d="M6 3.5h12l-1.6 17H7.6L6 3.5Z"/><path d="M6.8 10h10.4"/>',
  numeral: '<path d="M8 4 5.5 20M18.5 4 16 20M4 9h17M3 15h17"/>',
  temperature: '<path d="M10 4a2 2 0 0 1 4 0v9.3a4.5 4.5 0 1 1-4 0V4Z"/><circle cx="12" cy="17.5" r="1.8"/>',
  bmi: '<circle cx="12" cy="5" r="2.4"/><path d="M12 8v5M7 10.5h10M12 13l-3 7M12 13l3 7"/>',
  weight: '<path d="M9 7a3 3 0 0 1 6 0"/><path d="M5.5 20 7 9.5h10L18.5 20h-13Z"/>',
  speed: '<path d="M4 16a8.5 8.5 0 1 1 16 0"/><path d="M12 16l4.5-6"/><circle cx="12" cy="16" r="1.6"/>',
};
const iconSvg = (name) =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name]}</svg>`;

const UNIT_LABELS = {
  mm: "mm", cm: "cm", m: "m", km: "km", in: "in", ft: "ft", yd: "yd",
  mi: "mi", nmi: "nmi", mm2: "mm²", cm2: "cm²", m2: "m²", ha: "ha",
  km2: "km²", in2: "in²", ft2: "ft²", acre: "acre", ml: "ml", cl: "cl",
  l: "L", m3: "m³", cm3: "cm³", gal: "gal", cup: "cup", tbsp: "tbsp",
  tsp: "tsp", mg: "mg", g: "g", kg: "kg", t: "t", oz: "oz", lb: "lb",
  ms: "m/s", kmh: "km/h", mph: "mph", knot: "kn", fts: "ft/s",
  s: "s", min: "min", h: "h", day: "d", week: "wk", month: "mo", year: "yr",
  bit: "bit", B: "B", KB: "KB", MB: "MB", GB: "GB", TB: "TB", PB: "PB",
  KiB: "KiB", MiB: "MiB", GiB: "GiB", TiB: "TiB", C: "°C", F: "°F", K: "K",
};
const CATEGORIES = ["currency", "length", "area", "time", "data", "date",
  "volume", "numeral", "temperature", "bmi", "weight", "speed"];
const UNIT_CATS = {
  length: ["mm", "cm", "m", "km", "in", "ft", "yd", "mi", "nmi"],
  area: ["mm2", "cm2", "m2", "ha", "km2", "in2", "ft2", "acre"],
  volume: ["ml", "cl", "l", "m3", "cm3", "gal", "cup", "tbsp", "tsp"],
  weight: ["mg", "g", "kg", "t", "oz", "lb"],
  speed: ["ms", "kmh", "mph", "knot", "fts"],
  time: ["ms", "s", "min", "h", "day", "week", "month", "year"],
  data: ["bit", "B", "KB", "MB", "GB", "TB", "PB", "KiB", "MiB", "GiB", "TiB"],
  temperature: ["C", "F", "K"],
  currency: Object.keys(Core.CURRENCY_RATES),
};
const CAT_DEFAULTS = {
  currency: ["EUR", "USD"], length: ["m", "cm"], area: ["m2", "cm2"],
  volume: ["l", "ml"], weight: ["kg", "g"], speed: ["kmh", "ms"],
  time: ["h", "min"], data: ["MB", "KB"], temperature: ["C", "F"],
};
const convUnits = (cat) => {
  if (!state.conv.units[cat]) state.conv.units[cat] = [...CAT_DEFAULTS[cat]];
  return state.conv.units[cat];
};
const fmtConv = (v) => Core.formatNumber(v, { precision: 10, decimal: S().decimal });

function buildConvGrid() {
  const grid = $("#convGrid");
  grid.innerHTML = "";
  for (const cat of CATEGORIES) {
    const b = document.createElement("button");
    b.type = "button"; b.className = "convCard"; b.dataset.cat = cat;
    b.innerHTML = iconSvg(cat) + `<span>${t(cat)}</span>`;
    b.addEventListener("click", () => { feedback(); openConverter(cat, b); });
    grid.appendChild(b);
  }
}
/* converter detail grows out of the tapped card (clip-path container
   transform: content undistorted, revealed by the growth) and
   shrinks back into it; grid travels chained underneath */
let convP = 0, convFromRect = null, convDetailRect = null;
function convGeomVars() {
  const detail = $("#convDetail");
  if (!convFromRect || !convDetailRect) return;
  const d = convDetailRect, f = convFromRect;
  detail.style.setProperty("--ct", Math.max(0, f.top - d.top) + "px");
  detail.style.setProperty("--cl", Math.max(0, f.left - d.left) + "px");
  detail.style.setProperty("--cr", Math.max(0, d.right - f.right) + "px");
  detail.style.setProperty("--cb", Math.max(0, d.bottom - f.bottom) + "px");
}
function renderConv(p) {
  convP = p;
  const view = $("#view-conv");
  view.style.setProperty("--kp", p);
  $("#convDetail").classList.toggle("done", p >= .999);
  $("#convGrid").classList.toggle("done", p <= .001);
}
function openConverter(cat, cardEl) {
  if (state.conv.cat) state.conv.inputs[state.conv.cat] = state.conv.input;
  state.conv.cat = cat;
  state.conv.input = state.conv.inputs[cat] ??
    (cat === "currency" ? "100" : "1");
  save();
  const detail = $("#convDetail"), grid = $("#convGrid");
  grid.hidden = false;
  detail.hidden = false;
  $("#convTitle").textContent = t(cat);
  renderConverter();
  convFromRect = cardEl ? cardEl.getBoundingClientRect() : null;
  convDetailRect = detail.getBoundingClientRect();
  convGeomVars();
  detail.classList.remove("done"); grid.classList.remove("done");
  if (!convFromRect) { renderConv(1); grid.hidden = true; return; }
  springWAAPI("conv", [$("#view-conv")], { prop: "--kp", from: convP, to: 1, response: .5,
    onDone: () => { renderConv(1); grid.hidden = true; } });
  convP = 1;
}
function closeConverter() {
  const detail = $("#convDetail"), grid = $("#convGrid");
  if (!state.conv.cat) return;
  const card = grid.querySelector(`[data-cat="${state.conv.cat}"]`);
  state.conv.cat = null; save();
  grid.hidden = false;
  if (card) convFromRect = card.getBoundingClientRect();
  convDetailRect = detail.getBoundingClientRect();
  convGeomVars();
  detail.classList.remove("done"); grid.classList.remove("done");
  springWAAPI("conv", [$("#view-conv")], { prop: "--kp", from: convP, to: 0, response: .44,
    onDone: () => { renderConv(0); detail.hidden = true; } });
  convP = 0;
}
$("#convBack").addEventListener("click", () => { feedback(); closeConverter(); });

function unitOptions(cat, selected) {
  return UNIT_CATS[cat].map((u) =>
    `<option value="${u}"${u === selected ? " selected" : ""}>${UNIT_LABELS[u] || u}</option>`).join("");
}
function fieldHtml(id, label, value, unitSelect) {
  return `<div class="convField${state.conv.focus === id ? " focus" : ""}" data-field="${id}">
    <div class="lab"><span>${label}</span>${unitSelect || ""}</div>
    <div class="val" data-val="${id}">${value}</div></div>`;
}
function renderConverter() {
  const cat = state.conv.cat;
  if (!cat) return;
  const body = $("#convBody");
  if (UNIT_CATS[cat]) {
    const [from, to] = convUnits(cat);
    body.innerHTML =
      fieldHtml("from", t("from"), "", `<select class="unitSel" data-unit="from">${unitOptions(cat, from)}</select>`) +
      `<div id="swapRow"><button id="btnSwap" class="glassRound" type="button" aria-label="swap">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 4v13M4 13.5 7 17l3-3.5M17 20V7M14 10.5 17 7l3 3.5"/></svg>
      </button></div>` +
      fieldHtml("to", t("to"), "", `<select class="unitSel" data-unit="to">${unitOptions(cat, to)}</select>`) +
      (cat === "time" ? `<p class="convNote">${t("timeNote")}</p>` : "") +
      (cat === "data" ? `<p class="convNote">${t("dataNote")}</p>` : "") +
      (cat === "currency"
        ? `<div class="rateRow"><span data-rate-label></span>
             <input data-rate inputmode="decimal" aria-label="rate">
             <button class="miniBtn" data-rate-reset type="button">${t("resetRate")}</button></div>
           <p class="convNote">${t("approx")}</p>` : "");
    body.querySelectorAll(".unitSel").forEach((sel) => {
      sel.addEventListener("change", () => {
        const units = convUnits(cat);
        units[sel.dataset.unit === "from" ? 0 : 1] = sel.value;
        save(); updateConvValues();
        if (!REDUCED) body.querySelectorAll(".convField .val").forEach((v) =>
          v.animate([{ opacity: .25, transform: "translateY(5px)" },
                     { opacity: 1, transform: "translateY(0)" }],
            { duration: 280, easing: "cubic-bezier(.22,1,.36,1)" }));
      });
      sel.addEventListener("pointerdown", (e) => e.stopPropagation());
    });
    $("#btnSwap").addEventListener("click", (e) => {
      feedback();
      const btn = e.currentTarget;
      const fields = [...body.querySelectorAll(".convField")];
      const dy = fields.length === 2
        ? (fields[1].getBoundingClientRect().top -
           fields[0].getBoundingClientRect().top) / 2 : 40;
      if (!REDUCED) {
        btn.querySelector("svg").animate(
          [{ transform: "rotate(0deg)" }, { transform: "rotate(180deg)" }],
          { duration: 420, easing: "cubic-bezier(.22,1,.36,1)" });
        fields.forEach((f, i) => f.animate(
          [{ transform: "translateY(0)", opacity: 1 },
           { transform: `translateY(${i === 0 ? dy : -dy}px) scale(.985)`, opacity: .3 },
           { transform: "translateY(0)", opacity: 1 }],
          { duration: 460, easing: "cubic-bezier(.22,1,.36,1)" }));
      }
      setTimeout(() => {
        const units = convUnits(cat);
        [units[0], units[1]] = [units[1], units[0]];
        save();
        body.querySelectorAll(".unitSel").forEach((sel) => {
          sel.value = units[sel.dataset.unit === "from" ? 0 : 1];
        });
        updateConvValues();
      }, REDUCED ? 0 : 215);
    });
    if (cat === "currency") {
      const input = body.querySelector("[data-rate]");
      input.addEventListener("change", () => {
        const [from, to] = convUnits(cat);
        const pair = parseFloat(String(input.value).replace(",", "."));
        if (pair > 0) {
          const rates = Object.assign({}, Core.CURRENCY_RATES, state.rates);
          state.rates[to] = rates[from] * pair;
          save();
        }
        updateConvValues();
      });
      body.querySelector("[data-rate-reset]").addEventListener("click", () => {
        const [from, to] = convUnits(cat);
        delete state.rates[from]; delete state.rates[to];
        save(); updateConvValues(); toast(t("resetRate"));
      });
    }
    body.querySelectorAll(".convField").forEach((f) => {
      f.addEventListener("click", (e) => {
        if (e.target.closest("select")) return;
        if (state.conv.focus === f.dataset.field) return;
        feedback();
        state.conv.focus = f.dataset.field; save();
        body.querySelectorAll(".convField").forEach((x) =>
          x.classList.toggle("focus", x.dataset.field === state.conv.focus));
        updateConvValues();
        if (!REDUCED) body.querySelectorAll(".convField .val").forEach((v) =>
          v.animate([{ opacity: .35 }, { opacity: 1 }],
            { duration: 260, easing: "cubic-bezier(.22,1,.36,1)" }));
      });
    });
    updateConvValues();
  } else if (cat === "numeral") {
    const n = state.conv.numeral;
    const baseSeg = (which) => `<div class="segRow" data-base="${which}">` +
      [[10, "dec"], [16, "hex"], [8, "oct"], [2, "bin"]].map(([b, k]) =>
        `<button type="button" data-baseval="${b}" class="${n[which] === b ? "on" : ""}">${t(k)}</button>`).join("") + "</div>";
    body.innerHTML =
      `<div class="convField focus"><div class="lab"><span>${t("from")}</span></div>
         <div class="val" data-val="numFrom">${n.input || "0"}</div></div>` +
      baseSeg("fromBase") +
      `<div class="convField"><div class="lab"><span>${t("to")}</span></div>
         <div class="val small" data-val="numTo"></div></div>` +
      baseSeg("toBase") +
      `<p class="convNote">${t("numeralNote")}</p>`;
    body.querySelectorAll("[data-base]").forEach((row) => {
      row.addEventListener("click", (e) => {
        const b = e.target.closest("[data-baseval]");
        if (!b) return;
        feedback();
        state.conv.numeral[row.dataset.base] = parseInt(b.dataset.baseval, 10);
        save();
        fadeThrough($("#convBody"), () => renderConverter());
      });
    });
    updateConvValues();
  } else if (cat === "date") {
    const d = state.conv.date;
    const today = new Date().toISOString().slice(0, 10);
    if (!d.from) d.from = today;
    if (!d.to) d.to = today;
    body.innerHTML =
      `<div class="segRow" data-datemode>
         <button type="button" data-dm="between" class="${d.mode === "between" ? "on" : ""}">${t("between")}</button>
         <button type="button" data-dm="add" class="${d.mode === "add" ? "on" : ""}">${t("addSub")}</button>
       </div>
       <div class="convField"><div class="lab"><span>${t("startDate")}</span></div>
         <input type="date" class="dateInput" data-date="from" value="${d.from}"></div>` +
      (d.mode === "between"
        ? `<div class="convField"><div class="lab"><span>${t("endDate")}</span></div>
             <input type="date" class="dateInput" data-date="to" value="${d.to}"></div>`
        : `<div class="convField focus"><div class="lab"><span>${t("addDays")}</span></div>
             <div class="val" data-val="days">${d.days}</div></div>`) +
      `<div class="bigResult"><div class="num" data-val="dateResult"></div>
         <div class="sub" data-val="dateSub"></div></div>`;
    body.querySelector("[data-datemode]").addEventListener("click", (e) => {
      const b = e.target.closest("[data-dm]");
      if (!b) return;
      feedback(); d.mode = b.dataset.dm; save();
      fadeThrough($("#convBody"), () => renderConverter());
    });
    body.querySelectorAll("[data-date]").forEach((inp) => {
      inp.addEventListener("change", () => {
        d[inp.dataset.date] = inp.value; save(); updateConvValues();
      });
    });
    updateConvValues();
  } else if (cat === "bmi") {
    const b = state.conv.bmi;
    body.innerHTML =
      `<div class="convField${b.focus === "h" ? " focus" : ""}" data-bmi="h">
         <div class="lab"><span>${t("height")}</span></div>
         <div class="val" data-val="bmiH">${b.h}</div></div>
       <div class="convField${b.focus === "w" ? " focus" : ""}" data-bmi="w">
         <div class="lab"><span>${t("weightKg")}</span></div>
         <div class="val" data-val="bmiW">${b.w}</div></div>
       <div class="bigResult"><div class="num" data-val="bmiResult"></div>
         <div class="sub" data-val="bmiCat"></div></div>
       <div class="bmiBar"><div class="bmiDot" data-val="bmiDot"></div></div>`;
    body.querySelectorAll("[data-bmi]").forEach((f) => {
      f.addEventListener("click", () => {
        if (b.focus === f.dataset.bmi) return;
        feedback(); b.focus = f.dataset.bmi; save();
        body.querySelectorAll("[data-bmi]").forEach((x) =>
          x.classList.toggle("focus", x.dataset.bmi === b.focus));
      });
    });
    updateConvValues();
  }
  buildConvKeypad();
}
function convValue() {
  const s = state.conv.input;
  return s && s !== "-" && s !== "." ? s : "0"; /* exact decimal string */
}
function updateConvValues() {
  const cat = state.conv.cat;
  if (!cat) return;
  const body = $("#convBody");
  const set = (name, text) => {
    const el = body.querySelector(`[data-val="${name}"]`);
    if (el) el.textContent = text;
  };
  if (UNIT_CATS[cat]) {
    const [from, to] = convUnits(cat);
    const input = state.conv.input || "0";
    const v = convValue();
    let converted;
    try {
      converted = cat === "currency"
        ? Core.convertCurrency(v, from, to, state.rates)
        : Core.convert(cat, v, from, to);
    } catch (e) { converted = NaN; }
    const focusFrom = state.conv.focus === "from";
    set("from", focusFrom ? input.replace(".", S().decimal) : fmtConv(converted));
    set("to", focusFrom ? fmtConv(converted) : input.replace(".", S().decimal));
    if (cat === "currency") {
      const pair = Core.convertCurrency(1, from, to, state.rates);
      const lab = body.querySelector("[data-rate-label]");
      if (lab) lab.textContent = `1 ${from} =`;
      const rateInput = body.querySelector("[data-rate]");
      if (rateInput && document.activeElement !== rateInput)
        rateInput.value = Core.displayPlain(pair, 8);
      const note = body.querySelector(".convNote");
      if (note) note.textContent = `${t("approx")} (${to})`;
    }
  } else if (cat === "numeral") {
    const n = state.conv.numeral;
    set("numFrom", n.input || "0");
    let out = "0";
    try { out = Core.numeralConvert(n.input || "0", n.fromBase, n.toBase); }
    catch (e) { out = "—"; }
    set("numTo", out);
  } else if (cat === "date") {
    const d = state.conv.date;
    try {
      if (d.mode === "between") {
        const days = Core.daysBetween(d.from, d.to);
        set("dateResult", `${Math.abs(days)} ${t("days")}`);
        const weeks = Math.floor(Math.abs(days) / 7), rest = Math.abs(days) % 7;
        set("dateSub", weeks ? `= ${weeks} × 7 + ${rest}` : "");
      } else {
        set("days", d.days);
        const iso = Core.addDays(d.from, parseInt(d.days, 10) || 0);
        const loc = { ar: "ar", fr: "fr-FR", en: "en-GB" }[S().lang];
        set("dateResult", new Date(iso + "T00:00:00").toLocaleDateString(loc,
          { weekday: "short", day: "numeric", month: "short", year: "numeric" }));
        set("dateSub", iso);
      }
    } catch (e) { set("dateResult", "—"); set("dateSub", ""); }
  } else if (cat === "bmi") {
    const b = state.conv.bmi;
    set("bmiH", b.h); set("bmiW", b.w);
    try {
      const r = Core.bmi(b.w || "0", b.h || "0");
      set("bmiResult", Core.formatNumber(r.value, { precision: 4, decimal: S().decimal }));
      set("bmiCat", t(r.category));
      const dot = body.querySelector('[data-val="bmiDot"]');
      if (dot) {
        const bar = dot.parentElement;
        const x = clamp(((r.value - 14) / 26), .02, .98) * bar.clientWidth;
        const prevX = parseFloat(dot.dataset.x || x);
        dot.dataset.x = x;
        dot.style.transform = `translate(${x.toFixed(1)}px,-50%) translateX(-50%)`;
        if (!REDUCED && Math.abs(prevX - x) > 1) dot.animate(
          [{ transform: `translate(${prevX.toFixed(1)}px,-50%) translateX(-50%)` },
           { transform: `translate(${x.toFixed(1)}px,-50%) translateX(-50%)` }],
          { duration: 460, easing: "cubic-bezier(.22,1,.36,1)" });
      }
    } catch (e) { set("bmiResult", "—"); set("bmiCat", ""); }
  }
}
function buildConvKeypad() {
  const pad = $("#convKeypad");
  const cat = state.conv.cat;
  pad.innerHTML = "";
  pad.className = cat === "numeral" && state.conv.numeral.fromBase === 16 ? "hex" : "";
  pad.id = "convKeypad";
  let keys;
  if (cat === "numeral") {
    const base = state.conv.numeral.fromBase;
    keys = ["7", "8", "9", "del", "4", "5", "6", "ac", "1", "2", "3", "copy", "0"];
    if (base === 16) keys = ["7", "8", "9", "A", "del", "4", "5", "6", "B", "ac",
      "1", "2", "3", "C", "copy", "0", "D", "E", "F", "sign"];
    else keys.push("sign");
    var disabled = (k) => /^[0-9]$/.test(k) && parseInt(k, 10) >= base;
  } else if (cat === "date" && state.conv.date.mode === "between") {
    pad.style.display = "none";
    return;
  } else {
    keys = ["7", "8", "9", "del", "4", "5", "6", "sign",
            "1", "2", "3", "copy", "ac", "0", "dot", "00"];
    var disabled = () => false;
  }
  pad.style.display = "";
  const sig = cat + ":" + keys.join(",");
  const sigChanged = pad.dataset.sig !== sig;
  pad.dataset.sig = sig;
  for (const k of keys) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "key" + (["del", "ac", "sign", "copy"].includes(k) ? " util" : "");
    b.dataset.convkey = k;
    b.disabled = disabled(k);
    if (k === "del") b.innerHTML = DEL_SVG;
    else if (k === "ac") b.textContent = "AC";
    else if (k === "sign") b.textContent = "±";
    else if (k === "copy") b.textContent = "⧉";
    else if (k === "dot") b.textContent = S().decimal;
    else b.textContent = k;
    pad.appendChild(b);
  }
  if (sigChanged && convP > .5) staggerIn(pad.children, { y: 12, step: 14, dur: 360 });
}
function editNumeric(current, key, allowDot = true) {
  if (key === "ac") return "";
  if (key === "del") return current.slice(0, -1);
  if (key === "sign")
    return current.startsWith("-") ? current.slice(1) : "-" + (current || "0");
  if (key === "dot") {
    if (!allowDot || current.includes(".")) return current;
    return (current === "" || current === "-" ? current + "0" : current) + ".";
  }
  if (current.replace("-", "").replace(".", "").length >= 18) return current;
  if (current === "0") return key === "00" ? "0" : key;
  if (current === "-0") return key === "00" ? "-0" : "-" + key;
  return current + key;
}
function pressConvKey(key) {
  feedback();
  const cat = state.conv.cat;
  if (key === "copy") {
    const el = $("#convBody").querySelector(
      '[data-val="to"],[data-val="numTo"],[data-val="dateResult"],[data-val="bmiResult"]');
    copyText(el ? el.textContent.replace(/[ \s]/g, "") : "");
    return;
  }
  if (UNIT_CATS[cat]) {
    state.conv.input = editNumeric(state.conv.input, key);
    state.conv.inputs[cat] = state.conv.input;
  } else if (cat === "numeral") {
    const n = state.conv.numeral;
    if (key === "ac") n.input = "";
    else if (key === "del") n.input = n.input.slice(0, -1);
    else if (key === "sign")
      n.input = n.input.startsWith("-") ? n.input.slice(1) : "-" + n.input;
    else if (n.input.replace("-", "").length < 32)
      n.input = (n.input === "0" ? "" : n.input) + key;
  } else if (cat === "date") {
    state.conv.date.days = editNumeric(state.conv.date.days, key, false) || "0";
  } else if (cat === "bmi") {
    const b = state.conv.bmi;
    b[b.focus] = editNumeric(b[b.focus], key);
  }
  save();
  updateConvValues();
}

/* ---------------- sheets: history & settings ---------------- */
let sheetKind = null, sheetOpen = false;
function openSheet(kind) {
  sheetKind = kind; sheetOpen = true;
  $("#sheetTitle").textContent = t(kind);
  $("#sheetWrap").hidden = false;
  if (kind === "history") renderHistory();
  else renderSettings();
  $("#sheetBody").scrollTop = 0;
  springWAAPI("sheet", [$("#sheetWrap")], { prop: "--sp", from: 0, to: 1, response: .5 });
  staggerIn([...$("#sheetBody").children].slice(0, 10),
    { y: 16, step: 34, base: 70, dur: 440 });
}
function closeSheet() {
  if (!sheetOpen && $("#sheetWrap").hidden) return;
  sheetOpen = false;
  springWAAPI("sheet", [$("#sheetWrap")], { prop: "--sp", to: 0, response: .42,
    onDone: () => { if (!sheetOpen) { $("#sheetWrap").hidden = true;
      sheetKind = null; } } });
}
$("#sheetClose").addEventListener("click", () => { feedback(); closeSheet(); });
$("#sheetBack").addEventListener("click", closeSheet);

function dayLabel(ts) {
  const d = new Date(ts), now = new Date();
  const sameDay = (a, b) => a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
  if (sameDay(d, now)) return t("today");
  const y = new Date(now); y.setDate(now.getDate() - 1);
  if (sameDay(d, y)) return t("yesterday");
  const loc = { ar: "ar", fr: "fr-FR", en: "en-GB" }[S().lang];
  return d.toLocaleDateString(loc, { day: "numeric", month: "long", year: "numeric" });
}
function renderHistory() {
  const body = $("#sheetBody");
  if (!state.history.length) {
    body.innerHTML = `<div class="emptyNote">${t("noHistory").replace("\n", "<br>")}</div>`;
    return;
  }
  let html = "", lastDay = "";
  state.history.forEach((h, idx) => {
    const day = dayLabel(h.ts);
    if (day !== lastDay) { html += `<div class="histGroup">${day}</div>`; lastDay = day; }
    html += `<div class="histItem" data-hist="${idx}" role="button" tabindex="0">
      <div class="histMain">
        <div class="histExpr">${prettyExpr(h.expr)}</div>
        <div class="histRes" style="font-size:${Core.formatNumber(h.result, fmtOpts()).length > 26 ? 16 : Core.formatNumber(h.result, fmtOpts()).length > 18 ? 19 : 24}px">= ${Core.formatNumber(h.result, fmtOpts())}</div>
      </div>
      <button class="histBtn" data-hist-copy="${idx}" type="button" aria-label="${t("copy")}">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><rect x="9" y="9" width="11" height="11" rx="2.5"/><path d="M5 15V6a2 2 0 0 1 2-2h9"/></svg>
      </button>
      <button class="histBtn" data-hist-del="${idx}" type="button" aria-label="${t("clear")}">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M5 7h14M10 7V4.5h4V7M7 7l1 13h8l1-13"/></svg>
      </button>
    </div>`;
  });
  html += `<div class="clearRow"><button class="miniBtn" data-hist-clear type="button">${t("clearAll")}</button></div>`;
  body.innerHTML = html;
  body.querySelectorAll("[data-hist]").forEach((item) => {
    item.addEventListener("click", (e) => {
      if (e.target.closest("[data-hist-copy],[data-hist-del]")) return;
      const h = state.history[parseInt(item.dataset.hist, 10)];
      expr = h.expr; cursor = expr.length; justEvaluated = false;
      lastOp = null; ansStr = null;
      if (state.mode !== "calc") switchMode("calc");
      closeSheet(); renderExpr(); animateResult();
    });
  });
  body.querySelectorAll("[data-hist-copy]").forEach((b) =>
    b.addEventListener("click", () =>
      copyText(state.history[parseInt(b.dataset.histCopy, 10)].result)));
  body.querySelectorAll("[data-hist-del]").forEach((b) =>
    b.addEventListener("click", () => {
      feedback();
      const idx = parseInt(b.dataset.histDel, 10);
      const item = b.closest(".histItem");
      const scroll = body.scrollTop;
      const finish = () => { state.history.splice(idx, 1); save();
        renderHistory(); body.scrollTop = scroll; };
      if (REDUCED || !item) { finish(); return; }
      item.classList.add("collapsing");
      const h = item.offsetHeight;
      item.animate(
        [{ height: h + "px", opacity: 1, transform: "translateX(0)",
           marginBottom: "8px", paddingTop: "13px", paddingBottom: "13px" },
         { height: "0px", opacity: 0, transform: "translateX(-26px)",
           marginBottom: "0px", paddingTop: "0px", paddingBottom: "0px" }],
        { duration: 340, easing: "cubic-bezier(.22,1,.36,1)", fill: "both" })
        .finished.then(finish).catch(finish);
    }));
  const clearBtn = body.querySelector("[data-hist-clear]");
  if (clearBtn) clearBtn.addEventListener("click", () =>
    confirmDialog(t("clearConfirm"), () => {
      const items = [...body.querySelectorAll(".histItem,.histGroup,.clearRow")];
      const finish = () => { state.history = []; save(); renderHistory();
        staggerIn(body.children, { y: 12, dur: 380 }); };
      if (REDUCED || !items.length) { finish(); return; }
      items.forEach((el, i) => el.animate(
        [{ opacity: 1, transform: "translateY(0)" },
         { opacity: 0, transform: "translateY(14px) scale(.97)" }],
        { duration: 300, delay: i * 26, easing: "cubic-bezier(.3,0,.8,.15)",
          fill: "both" }));
      setTimeout(finish, 300 + items.length * 26);
    }, clearBtn));
}
let confirmCb = null, confirmOpen = false;
function confirmDialog(text, cb, triggerEl) {
  $("#confirmText").textContent = text;
  $("#confirmNo").textContent = t("cancel");
  $("#confirmYes").textContent = t("clear");
  const wrap = $("#confirmWrap"), box = $("#confirmBox");
  wrap.hidden = false;
  box.style.setProperty("--cdx", "0px");
  box.style.setProperty("--cdy", "26px");
  if (triggerEl) {
    const tr = triggerEl.getBoundingClientRect();
    const br = box.getBoundingClientRect();
    box.style.setProperty("--cdx",
      ((tr.left + tr.width / 2) - (br.left + br.width / 2)) + "px");
    box.style.setProperty("--cdy",
      ((tr.top + tr.height / 2) - (br.top + br.height / 2)) + "px");
  }
  confirmCb = cb; confirmOpen = true;
  springWAAPI("confirm", [wrap], { prop: "--cp", from: 0, to: 1, response: .44 });
}
function closeConfirm() {
  if (!confirmOpen && $("#confirmWrap").hidden) return;
  confirmOpen = false;
  springWAAPI("confirm", [$("#confirmWrap")], { prop: "--cp", to: 0, response: .38,
    onDone: () => { if (!confirmOpen) $("#confirmWrap").hidden = true; } });
}
$("#confirmNo").addEventListener("click", () => { feedback(); closeConfirm(); });
$("#confirmYes").addEventListener("click", () => {
  feedback(); closeConfirm();
  if (confirmCb) confirmCb();
});

function segHtml(setting, options) {
  return `<div class="seg" data-setting="${setting}">` + options.map(([v, label]) =>
    `<button type="button" data-value="${v}" class="${String(S()[setting]) === String(v) ? "on" : ""}">${label}</button>`).join("") + "</div>";
}
function switchHtml(setting) {
  return `<button type="button" class="switch${S()[setting] ? " on" : ""}"
    data-switch="${setting}" role="switch" aria-checked="${!!S()[setting]}"></button>`;
}
function renderSettings() {
  const body = $("#sheetBody");
  body.innerHTML = `
    <div class="setCard">
      <div class="setRow"><div class="setLab"><b>${t("percent")}</b><span>${t("percentD")}</span></div>
        ${segHtml("percent", [["ratio", t("byRatio")], ["value", t("byValue")]])}</div>
      <div class="setRow"><div class="setLab"><b>${t("language")}</b></div>
        ${segHtml("lang", [["ar", "العربية"], ["fr", "Français"], ["en", "English"]])}</div>
      <div class="setRow"><div class="setLab"><b>${t("decimal")}</b></div>
        ${segHtml("decimal", [[".", "1.5"], [",", "1,5"]])}</div>
      <div class="setRow"><div class="setLab"><b>${t("precision")}</b><span>${t("precisionD")}</span></div>
        ${segHtml("precision", [[6, "6"], [10, "10"], [12, "12"], [14, "14"]])}</div>
    </div>
    <div class="setGroup">NG7</div>
    <div class="setCard">
      <div class="setRow"><div class="setLab"><b>${t("stars")}</b></div>
        ${segHtml("stars", [["dynamic", t("starsDynamic")], ["calm", t("starsCalm")], ["off", t("starsOff")]])}</div>
      <div class="setRow"><div class="setLab"><b>${t("haptics")}</b></div>${switchHtml("haptics")}</div>
      <div class="setRow"><div class="setLab"><b>${t("sound")}</b><span>${t("soundD")}</span></div>${switchHtml("sound")}</div>
      <div class="setRow"><div class="setLab"><b>${t("historySet")}</b></div>${switchHtml("history")}</div>
    </div>
    <div class="aboutBox">
      <img src="icons/icon-192.png" alt="">
      <div><b>NG7 CALCULATOR</b> · v3</div>
      <div>${t("about").replace("\n", "<br>")}</div>
      <div style="margin-top:8px">${t("limits")}</div>
    </div>`;
  body.querySelectorAll("[data-setting]").forEach((seg) => {
    seg.addEventListener("click", (e) => {
      const b = e.target.closest("[data-value]");
      if (!b) return;
      const key = seg.dataset.setting;
      let v = b.dataset.value;
      if (key === "precision") v = parseInt(v, 10);
      if (String(S()[key]) === String(v)) return;
      S()[key] = v; save(); feedback();
      seg.querySelectorAll("[data-value]").forEach((x) =>
        x.classList.toggle("on", x.dataset.value === String(v)));
      if (key === "lang") applyLanguageAnimated();
      else if (key === "stars") applyStars();
      else if (key === "decimal") {
        const dot = document.querySelector('[data-key="dot"]');
        if (dot) { dot.textContent = v;
          if (!REDUCED) dot.animate(
            [{ opacity: .2, transform: "scale(.8)" },
             { opacity: 1, transform: "scale(1)" }],
            { duration: 280, easing: "cubic-bezier(.22,1,.36,1)" }); }
        renderExpr();
        if (state.conv.cat) updateConvValues();
      } else if (key === "precision" || key === "percent") renderExpr();
    });
  });
  body.querySelectorAll("[data-switch]").forEach((sw) => {
    sw.addEventListener("click", () => {
      const key = sw.dataset.switch;
      S()[key] = !S()[key]; save();
      sw.classList.toggle("on", S()[key]);
      sw.setAttribute("aria-checked", S()[key]);
      feedback();
    });
  });
}

/* ---------------- ⋮ menu: true container transform ----------------
   ONE surface: the panel is clipped to the exact button circle and
   the clip grows to the full panel on a critically-damped spring.
   Items are revealed BY the growth (never scaled — glyphs cannot
   distort, never faded in from nowhere); the ⋮ glyph lives inside
   the surface and dissolves as it grows; the button crossfades into
   the identical circle so nothing peeks behind. Interruptible:
   retargeting keeps position + velocity. Close shrinks back into
   the exact button; choosing an item chains the sheet open while
   the menu is still shrinking — one timeline, no gap frame. */
const menuPop = $("#menuPop"), btnMenu = $("#btnMenu");
let menuOpen = false, menuChainTimer = 0;
menuPop.querySelectorAll("button").forEach((b, i) =>
  b.style.setProperty("--i", i));
function measureMenu() {
  const pr = menuPop.getBoundingClientRect();
  const br = btnMenu.getBoundingClientRect();
  menuPop.style.setProperty("--mt", Math.max(0, br.top - pr.top) + "px");
  menuPop.style.setProperty("--ml", Math.max(0, br.left - pr.left) + "px");
  menuPop.style.setProperty("--mr", Math.max(0, pr.right - br.right) + "px");
  menuPop.style.setProperty("--mb", Math.max(0, pr.bottom - br.bottom) + "px");
}
function menuMorph(open, onChain) {
  menuOpen = open;
  btnMenu.setAttribute("aria-expanded", String(open));
  clearTimeout(menuChainTimer);
  if (open) {
    menuPop.hidden = false;
    menuPop.classList.remove("done");
    measureMenu();
  }
  springWAAPI("menu", [menuPop, btnMenu], {
    prop: "--mp", from: open ? 0 : 1, to: open ? 1 : 0,
    response: open ? .46 : .4,
    onDone: () => {
      if (menuOpen) menuPop.classList.add("done");
      else {
        menuPop.hidden = true;
        menuPop.classList.remove("done");
        btnMenu.style.setProperty("--mp", 0);
      }
    } });
  if (!open && onChain)
    menuChainTimer = setTimeout(onChain, REDUCED ? 0 : 190);
}
function toggleMenu() {
  feedback();
  menuMorph(!menuOpen);
}
btnMenu.addEventListener("click", (e) => { e.stopPropagation(); toggleMenu(); });
document.addEventListener("pointerdown", (e) => {
  if (menuOpen && !e.target.closest("#menuPop,#btnMenu")) menuMorph(false);
});
function menuGo(kind) {
  feedback();
  menuMorph(false, () => openSheet(kind));
}
menuPop.addEventListener("click", (e) => {
  if (e.target === menuPop || e.target.closest("#menuGlyph")) menuMorph(false);
});
$("#menuHistory").addEventListener("click", () => menuGo("history"));
$("#menuSettings").addEventListener("click", () => menuGo("settings"));

/* ---------------- language ---------------- */
function applyLanguage() {
  const lang = S().lang;
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    el.textContent = t(el.dataset.i18n);
  });
  buildConvGrid();
  if (state.conv.cat) {
    $("#convTitle").textContent = t(state.conv.cat);
    renderConverter();
  }
  requestAnimationFrame(() => { measurePill(); placeDrop(false); refreshLens(); });
}
/* language switch is sequential: fade/slide out, swap text+direction
   while invisible (droplet force-placed in the new layout), fade in.
   No frame ever shows two languages or a direction-flip jump. */
let langSwitching = false;
function applyLanguageAnimated() {
  if (REDUCED || langSwitching) { applyLanguage();
    if (sheetKind) renderSettings(); return; }
  langSwitching = true;
  const targets = [$("#app"), $("#sheetWrap")];
  targets.forEach((el) => el.animate(
    [{ opacity: 1, transform: "translateY(0)" },
     { opacity: 0, transform: "translateY(10px)" }],
    { duration: 170, easing: "cubic-bezier(.3,0,.8,.15)", fill: "both" }));
  setTimeout(() => {
    applyLanguage();
    if (sheetKind) { $("#sheetTitle").textContent = t(sheetKind);
      renderSettings(); }
    measurePill(); placeDrop(false); refreshLens();
    renderViews(viewP);
    targets.forEach((el) => el.animate(
      [{ opacity: 0, transform: "translateY(-10px)" },
       { opacity: 1, transform: "translateY(0)" }],
      { duration: 320, easing: "cubic-bezier(.05,.7,.1,1)", fill: "both" })
      .finished.then(() => el.getAnimations().forEach((a) => a.cancel()))
      .catch(() => {}));
    langSwitching = false;
  }, 175);
}

/* ---------------- physical keyboard ---------------- */
document.addEventListener("keydown", (e) => {
  if (e.target.matches("input,select,textarea")) return;
  if (!$("#sheetWrap").hidden || !$("#confirmWrap").hidden) {
    if (e.key === "Escape") { closeSheet(); closeConfirm(); }
    return;
  }
  if (state.mode !== "calc") return;
  const map = { "+": "add", "-": "sub", "*": "mul", "/": "div",
    "%": "pct", ".": "dot", ",": "dot", "Enter": "eq", "=": "eq",
    "Backspace": "del", "Escape": "ac" };
  if (/^[0-9]$/.test(e.key)) pressKey(e.key);
  else if (map[e.key]) { e.preventDefault(); pressKey(map[e.key]); }
  else if (e.key === "(") pressSci("lparen");
  else if (e.key === ")") pressSci("rparen");
  else if (e.key === "^") pressSci("pow");
  else if (e.key === "!") pressSci("fact");
  else if (e.key === "ArrowLeft") { cursor = Math.max(0, cursor - 1); renderExpr(); }
  else if (e.key === "ArrowRight") { cursor = Math.min(expr.length, cursor + 1); renderExpr(); }
});

/* ---------------- init ---------------- */
function init() {
  drawStars();
  applyStars();
  applyLanguage();
  buildKeypad();
  wireKeys($("#keypad"), (b) => pressKey(b.dataset.key));
  wireKeys($("#sciPanel"), (b) => pressSci(b.dataset.sci));
  wireKeys($("#convKeypad"), (b) => pressConvKey(b.dataset.convkey));
  renderExpr();
  /* restore mode + converter where he left them */
  modeBtns.forEach((b) => {
    const on = b.dataset.mode === state.mode;
    b.classList.toggle("on", on);
    b.setAttribute("aria-selected", on);
  });
  $("#view-calc").classList.toggle("active", state.mode === "calc");
  $("#view-conv").classList.toggle("active", state.mode === "conv");
  viewP = modeIndex(state.mode);
  $("#views").style.setProperty("--sign",
    document.documentElement.dir === "rtl" ? -1 : 1);
  $("#views").style.setProperty("--vp", viewP);
  renderViews(viewP);
  if (state.conv.cat) {
    $("#convGrid").hidden = true;
    $("#convDetail").hidden = false;
    $("#convTitle").textContent = t(state.conv.cat);
    renderConverter();
    convP = 1; renderConv(1);
  }
  requestAnimationFrame(() => { measurePill(); placeDrop(false); refreshLens(); });
  /* entry: one chained timeline, tap works throughout, never replays
     on resume (init runs once per load) */
  document.body.classList.remove("entry");
  if (!REDUCED) {
    $("#topbar").animate(
      [{ opacity: 0, transform: "translateY(-18px)" },
       { opacity: 1, transform: "translateY(0)" }],
      { duration: 560, easing: "cubic-bezier(.22,1,.36,1)", fill: "backwards" });
    $("#display").animate(
      [{ opacity: 0, transform: "translateY(16px)" },
       { opacity: 1, transform: "translateY(0)" }],
      { duration: 560, delay: 70, easing: "cubic-bezier(.22,1,.36,1)",
        fill: "backwards" });
    staggerIn($("#keypad").children, { y: 22, scale: .9, step: 20, base: 130, dur: 540 });
    if (state.mode === "conv" && !state.conv.cat)
      staggerIn($("#convGrid").children, { y: 20, step: 30, base: 130, dur: 520 });
  }
  let resizeTimer = 0;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => { measurePill(); placeDrop(false); refreshLens(); }, 120);
  });
  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }
}
init();
window.__NG7CALC__ = { version: "v3", getState: () => state,
  getExpr: () => expr, getCursor: () => cursor,
  getAns: () => ansStr, isMenuOpen: () => menuOpen,
  getDrop: () => ({ x: dropX, swell, mode: state.mode }),
  getMotion: () => ({
    menuP: springCurrent("menu", menuOpen ? 1 : 0),
    viewP: springCurrent("view", viewP),
    sciP: springCurrent("sci", sciP),
    convP: springCurrent("conv", convP),
    sheetP: springCurrent("sheet", sheetOpen ? 1 : 0),
    confirmP: springCurrent("confirm", confirmOpen ? 1 : 0),
    toastP: springCurrent("toast", $("#toast").hidden ? 0 : 1),
    springs: [...springs.keys()] }),
  back: () => { /* Android back: close the topmost layer first */
    if (confirmOpen) { closeConfirm(); return true; }
    if (sheetOpen) { closeSheet(); return true; }
    if (menuOpen) { menuMorph(false); return true; }
    if (state.conv.cat) { closeConverter(); return true; }
    return false;
  } };
