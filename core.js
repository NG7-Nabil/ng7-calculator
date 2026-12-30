/* NG7 CALCULATOR core — safe expression parser (no eval), percent
   semantics (HyperOS by-ratio / by-value), number formatting and all
   converter math. Pure logic, no DOM: unit-tested in Node, used by
   the web UI and embedded unchanged in the APK. */
(function (global) {
  "use strict";

  class CalcError extends Error {
    constructor(code) { super(code); this.code = code; }
  }

  const FUNCS = ["asin", "acos", "atan", "sin", "cos", "tan", "lg", "ln", "sqrt"];

  /* ---------- tokenizer ---------- */
  function tokenize(src) {
    const s = String(src).replace(/\s+/g, "");
    const out = [];
    let i = 0;
    while (i < s.length) {
      const c = s[i];
      if (/[0-9.]/.test(c)) {
        let j = i, dots = 0;
        while (j < s.length && /[0-9.]/.test(s[j])) {
          if (s[j] === ".") dots++;
          j++;
        }
        const text = s.slice(i, j);
        if (dots > 1 || text === ".") throw new CalcError("syntax");
        out.push({ t: "num", v: parseFloat(text) });
        i = j;
      } else if (c === "π") { out.push({ t: "num", v: Math.PI }); i++; }
      else if (c === "e" && !/[a-z]/.test(s[i + 1] || "")) {
        out.push({ t: "num", v: Math.E }); i++;
      } else if (c === "√") { out.push({ t: "func", v: "sqrt" }); i++; }
      else if ("+-*/^%!()".includes(c)) { out.push({ t: c }); i++; }
      else if (/[a-z]/.test(c)) {
        const name = FUNCS.find((f) => s.startsWith(f, i));
        if (!name) throw new CalcError("syntax");
        out.push({ t: "func", v: name });
        i += name.length;
      } else throw new CalcError("syntax");
    }
    return out;
  }

  function gamma(z) { /* Lanczos, for x! with non-integer x */
    const p = [676.5203681218851, -1259.1392167224028, 771.32342877765313,
      -176.61502916214059, 12.507343278686905, -0.13857109526572012,
      9.9843695780195716e-6, 1.5056327351493116e-7];
    if (z < 0.5) return Math.PI / (Math.sin(Math.PI * z) * gamma(1 - z));
    z -= 1;
    let x = 0.99999999999980993;
    for (let i = 0; i < p.length; i++) x += p[i] / (z + i + 1);
    const t = z + p.length - 0.5;
    return Math.sqrt(2 * Math.PI) * Math.pow(t, z + 0.5) * Math.exp(-t) * x;
  }

  function factorial(x) {
    if (x < 0 && Number.isInteger(x)) throw new CalcError("domain");
    if (x > 170) throw new CalcError("overflow");
    if (Number.isInteger(x) && x >= 0) {
      let r = 1;
      for (let i = 2; i <= x; i++) r *= i;
      return r;
    }
    return gamma(x + 1);
  }

  function snap(v) {
    if (!Number.isFinite(v) || v === 0) return v;
    /* kill float noise: sin(30°) = 0.5 exactly, 0.1+0.2 = 0.3 */
    return parseFloat(v.toPrecision(13));
  }

  /* ---------- parser ----------
     Grammar (precedence low→high):
       expr    := term (('+'|'-') term)*        percent-ratio aware
       term    := unary (('*'|'/'|implicit) unary)*
       unary   := ('-'|'+') unary | power
       power   := postfix ('^' unary)?          right-associative
       postfix := primary ('!'|'%')*
       primary := num | '(' expr ')' | func '(' expr ')' | func primary
     Nodes carry {v, pct, pctVal}: pct marks a bare "N%" term so the
     by-ratio percent rule can apply at the +/- level, exactly like
     HyperOS: 100+50% = 100 + 100*50/100 = 150. By-value: 100.5. */
  function evaluate(src, opts) {
    const o = Object.assign({ percent: "ratio", angle: "deg" }, opts || {});
    const toks = tokenize(src);
    if (!toks.length) throw new CalcError("empty");
    let pos = 0;
    const peek = () => toks[pos];
    const next = () => toks[pos++];

    function applyFunc(name, x) {
      const deg = o.angle === "deg";
      const toRad = (a) => (deg ? (a * Math.PI) / 180 : a);
      const fromRad = (a) => (deg ? (a * 180) / Math.PI : a);
      switch (name) {
        case "sin": return snap(Math.sin(toRad(x)));
        case "cos": return snap(Math.cos(toRad(x)));
        case "tan": {
          if (deg && Math.abs(((x % 180) + 180) % 180 - 90) < 1e-12)
            throw new CalcError("domain");
          return snap(Math.tan(toRad(x)));
        }
        case "asin":
          if (x < -1 || x > 1) throw new CalcError("domain");
          return snap(fromRad(Math.asin(x)));
        case "acos":
          if (x < -1 || x > 1) throw new CalcError("domain");
          return snap(fromRad(Math.acos(x)));
        case "atan": return snap(fromRad(Math.atan(x)));
        case "lg":
          if (x <= 0) throw new CalcError("domain");
          return snap(Math.log10(x));
        case "ln":
          if (x <= 0) throw new CalcError("domain");
          return snap(Math.log(x));
        case "sqrt":
          if (x < 0) throw new CalcError("domain");
          return snap(Math.sqrt(x));
        default: throw new CalcError("syntax");
      }
    }

    function primary() {
      const tk = next();
      if (!tk) throw new CalcError("syntax");
      if (tk.t === "num") return { v: tk.v };
      if (tk.t === "(") {
        const inner = expr();
        if (!peek() || peek().t !== ")") throw new CalcError("syntax");
        next();
        return { v: inner.v };
      }
      if (tk.t === "func") {
        let arg;
        if (peek() && peek().t === "(") {
          next();
          arg = expr().v;
          if (!peek() || peek().t !== ")") throw new CalcError("syntax");
          next();
        } else {
          arg = postfix().v; /* √9, sin30 style */
        }
        return { v: applyFunc(tk.v, arg) };
      }
      throw new CalcError("syntax");
    }

    function postfix() {
      let node = primary();
      while (peek() && (peek().t === "!" || peek().t === "%")) {
        const op = next().t;
        if (op === "!") node = { v: factorial(node.v) };
        else node = { v: node.v / 100, pct: true, pctVal: node.v };
      }
      return node;
    }

    function power() {
      const base = postfix();
      if (peek() && peek().t === "^") {
        next();
        const exp = unary();
        const v = Math.pow(base.v, exp.v);
        if (Number.isNaN(v)) throw new CalcError("domain");
        return { v };
      }
      return base;
    }

    function unary() {
      const tk = peek();
      if (tk && tk.t === "-") { next(); return { v: -unary().v }; }
      if (tk && tk.t === "+") { next(); return unary(); }
      return power();
    }

    function startsPrimary(tk) {
      return tk && (tk.t === "num" || tk.t === "(" || tk.t === "func");
    }

    function term() {
      let left = unary();
      let bare = true; /* still a single bare factor (for % ratio) */
      for (;;) {
        const tk = peek();
        if (tk && (tk.t === "*" || tk.t === "/")) {
          next();
          const right = unary();
          if (tk.t === "/") {
            if (right.v === 0) throw new CalcError("div0");
            left = { v: left.v / right.v };
          } else left = { v: left.v * right.v };
          bare = false;
        } else if (startsPrimary(tk)) { /* implicit multiplication */
          const right = unary();
          left = { v: left.v * right.v };
          bare = false;
        } else break;
      }
      return bare ? left : { v: left.v };
    }

    function expr() {
      let left = term();
      for (;;) {
        const tk = peek();
        if (!tk || (tk.t !== "+" && tk.t !== "-")) break;
        next();
        const right = term();
        if (o.percent === "ratio" && right.pct) {
          const delta = (left.v * right.pctVal) / 100;
          left = { v: tk.t === "+" ? left.v + delta : left.v - delta };
        } else {
          left = { v: tk.t === "+" ? left.v + right.v : left.v - right.v };
        }
      }
      return left;
    }

    const result = expr();
    if (pos !== toks.length) throw new CalcError("syntax");
    if (!Number.isFinite(result.v)) throw new CalcError("overflow");
    return snap(result.v);
  }

  /* Tolerant preview: auto-close parens, drop trailing operators.
     Returns {value} or {error:code} or null when nothing to show. */
  function preview(src, opts) {
    let s = String(src || "").trim();
    if (!s) return null;
    s = s.replace(/[+\-*/^]+$/, "");
    if (!s) return null;
    let open = 0;
    for (const c of s) { if (c === "(") open++; else if (c === ")") open--; }
    if (open > 0) s += ")".repeat(open);
    try {
      return { value: evaluate(s, opts) };
    } catch (e) {
      if (e instanceof CalcError && (e.code === "div0" || e.code === "domain" || e.code === "overflow"))
        return { error: e.code };
      return null;
    }
  }

  /* Last top-level binary op + RHS, for repeated equals. */
  function lastOperation(src) {
    const s = String(src);
    let depth = 0, idx = -1;
    for (let i = 0; i < s.length; i++) {
      const c = s[i];
      if (c === "(") depth++;
      else if (c === ")") depth--;
      else if (depth === 0 && i > 0 && "+-*/^".includes(c) &&
               !"+-*/^(".includes(s[i - 1])) idx = i;
    }
    if (idx < 0) return null;
    return { op: s[idx], rhs: s.slice(idx + 1) };
  }

  /* ---------- formatting ---------- */
  const SUP = { "-": "⁻", "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴",
                "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹" };
  const sup = (n) => String(n).split("").map((c) => SUP[c] || c).join("");

  function group(intPart) {
    return intPart.replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  }

  /* precision = significant digits (6/10/12/14). decimal = "." | "," */
  function formatNumber(v, opts) {
    const o = Object.assign({ precision: 12, decimal: "." }, opts || {});
    if (!Number.isFinite(v)) return "—";
    if (v === 0) return "0";
    const av = Math.abs(v);
    let body;
    if (av >= 1e16 || av < 1e-7) {
      const exp = Math.floor(Math.log10(av));
      let mant = v / Math.pow(10, exp);
      mant = parseFloat(mant.toPrecision(Math.min(o.precision, 10)));
      body = String(mant) + "×10" + sup(exp);
    } else {
      let rounded = parseFloat(v.toPrecision(o.precision));
      body = String(rounded);
      if (/e/i.test(body)) { /* toPrecision fallback for tiny/huge */
        const [m, e] = body.split(/e/i);
        body = m + "×10" + sup(parseInt(e, 10));
      } else {
        const neg = body.startsWith("-");
        const [ip, fp] = (neg ? body.slice(1) : body).split(".");
        body = (neg ? "−" : "") + group(ip) + (fp ? "." + fp : "");
      }
    }
    if (o.decimal === ",") body = body.replace(".", ",");
    return body;
  }

  /* Plain machine value for copy / reuse (dot decimal, no grouping). */
  function plainNumber(v, precision) {
    if (!Number.isFinite(v)) return "";
    if (v === 0) return "0";
    return String(parseFloat(v.toPrecision(precision || 12)));
  }

  /* ---------- converters ---------- */
  /* factor = how many base units one unit is. */
  const UNITS = {
    length: { base: "m", units: { mm: 0.001, cm: 0.01, m: 1, km: 1000,
      in: 0.0254, ft: 0.3048, yd: 0.9144, mi: 1609.344, nmi: 1852 } },
    area: { base: "m2", units: { mm2: 1e-6, cm2: 1e-4, m2: 1, ha: 1e4,
      km2: 1e6, in2: 0.00064516, ft2: 0.09290304, acre: 4046.8564224 } },
    volume: { base: "l", units: { ml: 0.001, cl: 0.01, l: 1, m3: 1000,
      cm3: 0.001, gal: 3.785411784, cup: 0.2365882365,
      tbsp: 0.0147867648, tsp: 0.0049289216 } },
    weight: { base: "kg", units: { mg: 1e-6, g: 0.001, kg: 1, t: 1000,
      oz: 0.028349523125, lb: 0.45359237 } },
    speed: { base: "ms", units: { ms: 1, kmh: 1 / 3.6, mph: 0.44704,
      knot: 0.5144444444, fts: 0.3048 } },
    time: { base: "s", units: { ms: 0.001, s: 1, min: 60, h: 3600,
      day: 86400, week: 604800, month: 2629746, year: 31557600 } },
    data: { base: "B", units: { bit: 0.125, B: 1, KB: 1e3, MB: 1e6,
      GB: 1e9, TB: 1e12, PB: 1e15, KiB: 1024, MiB: 1048576,
      GiB: 1073741824, TiB: 1099511627776 } },
  };

  function convert(category, value, from, to) {
    if (category === "temperature") {
      const c = from === "C" ? value
        : from === "F" ? ((value - 32) * 5) / 9 : value - 273.15;
      return to === "C" ? c : to === "F" ? (c * 9) / 5 + 32 : c + 273.15;
    }
    const table = UNITS[category];
    if (!table || !(from in table.units) || !(to in table.units))
      throw new CalcError("unit");
    return (value * table.units[from]) / table.units[to];
  }

  /* Approximate offline rates: units per 1 EUR. Clearly labelled
     approximate in the UI; user-editable, stored on device. */
  const CURRENCY_RATES = { EUR: 1, USD: 1.08, GBP: 0.85, CHF: 0.94,
    DZD: 145, MAD: 10.8, TND: 3.4, EGP: 52, SAR: 4.05, AED: 3.97,
    QAR: 3.93, KWD: 0.33, TRY: 38, CAD: 1.48, AUD: 1.66, JPY: 168,
    CNY: 7.8, INR: 90, BRL: 6.2, ZAR: 19.6 };

  function convertCurrency(value, from, to, rates) {
    const r = Object.assign({}, CURRENCY_RATES, rates || {});
    if (!(from in r) || !(to in r) || !r[from]) throw new CalcError("unit");
    return (value / r[from]) * r[to];
  }

  function numeralConvert(text, fromBase, toBase) {
    const s = String(text).trim().toUpperCase();
    if (!s) return "";
    const neg = s.startsWith("-");
    const digits = neg ? s.slice(1) : s;
    if (!digits) throw new CalcError("syntax");
    let val = 0n;
    const fb = BigInt(fromBase);
    for (const ch of digits) {
      const d = parseInt(ch, 36);
      if (Number.isNaN(d) || d >= fromBase) throw new CalcError("syntax");
      val = val * fb + BigInt(d);
    }
    return (neg && val !== 0n ? "-" : "") + val.toString(toBase).toUpperCase();
  }

  function bmi(weightKg, heightCm) {
    if (!(weightKg > 0) || !(heightCm > 0)) throw new CalcError("domain");
    const m = heightCm / 100;
    const v = weightKg / (m * m);
    const cat = v < 18.5 ? "under" : v < 25 ? "normal" : v < 30 ? "over" : "obese";
    return { value: v, category: cat };
  }

  function daysBetween(aISO, bISO) {
    const a = Date.parse(aISO + "T00:00:00Z");
    const b = Date.parse(bISO + "T00:00:00Z");
    if (Number.isNaN(a) || Number.isNaN(b)) throw new CalcError("syntax");
    return Math.round((b - a) / 86400000);
  }

  function addDays(aISO, days) {
    const a = Date.parse(aISO + "T00:00:00Z");
    if (Number.isNaN(a) || !Number.isFinite(days)) throw new CalcError("syntax");
    return new Date(a + Math.round(days) * 86400000).toISOString().slice(0, 10);
  }

  const api = { CalcError, evaluate, preview, lastOperation, formatNumber,
    plainNumber, convert, convertCurrency, CURRENCY_RATES, UNITS,
    numeralConvert, bmi, daysBetween, addDays, factorial };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  global.NG7CalcCore = api;
})(typeof window !== "undefined" ? window : globalThis);
