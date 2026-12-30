/* NG7 CALCULATOR core v2 — trustworthy math, not just looks.
   Decimal-backed arithmetic (BigInt coefficient, 40 significant
   digits): 0.1+0.2 = 0.3 exactly, big integers stay exact
   (123456789×987654321 = 121932631112635269), chained results keep
   full precision — display rounding never feeds back. Transcendentals
   (sin/log/…) use double math cleaned to 15 significant digits, the
   same honesty tier as Apple/Google calculators. Safe parser, no eval.
   Percent semantics: HyperOS by-ratio / by-value. Pure logic, no DOM:
   unit-tested in Node against known-answer vectors, used by the web
   UI and embedded unchanged in the APK. */
(function (global) {
  "use strict";

  class CalcError extends Error {
    constructor(code) { super(code); this.code = code; }
  }

  /* ================= Decimal =================
     value = coeff × 10^exp, coeff a BigInt, normalized (no trailing
     zeros), capped at PREC significant digits with half-up rounding
     applied only when an operation exceeds the cap. */
  const PREC = 40;
  const digitsOf = (n) => (n === 0n ? 1 : (n < 0n ? -n : n).toString().length);

  class Dec {
    constructor(coeff, exp) {
      if (coeff === 0n) { this.c = 0n; this.e = 0; return; }
      let c = coeff, e = exp;
      while (c % 10n === 0n) { c /= 10n; e++; }
      const d = digitsOf(c);
      if (d > PREC) {
        const cut = d - PREC;
        const div = 10n ** BigInt(cut);
        let q = c / div;
        const rem = c % div;
        const half = div / 2n;
        if ((rem < 0n ? -rem : rem) >= half) q += c < 0n ? -1n : 1n;
        c = q; e += cut;
        while (c % 10n === 0n) { c /= 10n; e++; }
      }
      this.c = c; this.e = e;
    }
    static raw(coeff, exp) { /* exact, uncapped (factorials) */
      const d = Object.create(Dec.prototype);
      let c = coeff, e = exp;
      if (c === 0n) { d.c = 0n; d.e = 0; return d; }
      while (c % 10n === 0n) { c /= 10n; e++; }
      d.c = c; d.e = e; return d;
    }
    static parse(text) {
      const m = /^([+-]?)(\d*)(?:\.(\d*))?(?:[eE]([+-]?\d+))?$/.exec(String(text).trim());
      if (!m || (m[2] === "" && !m[3])) throw new CalcError("syntax");
      const intPart = m[2] || "", fracPart = m[3] || "";
      let coeff = BigInt((intPart + fracPart) || "0");
      if (m[1] === "-") coeff = -coeff;
      const exp = (m[4] ? parseInt(m[4], 10) : 0) - fracPart.length;
      if (!Number.isFinite(exp) || Math.abs(exp) > 100000)
        throw new CalcError("overflow");
      return new Dec(coeff, exp);
    }
    static fromNumber(v) {
      if (!Number.isFinite(v)) throw new CalcError("overflow");
      if (v === 0) return new Dec(0n, 0);
      /* 15 significant digits: the honest precision of a double,
         float noise (0.30000000000000004, sin180°) never survives. */
      return Dec.parse(v.toPrecision(15));
    }
    isZero() { return this.c === 0n; }
    sign() { return this.c < 0n ? -1 : this.c > 0n ? 1 : 0; }
    neg() { return new Dec(-this.c, this.e); }
    cmp(o) { /* exact compare, no precision cap involved */
      const sa = this.sign(), sb = o.sign();
      if (sa !== sb) return sa < sb ? -1 : 1;
      if (sa === 0) return 0;
      const aa = this.adjExp(), ab = o.adjExp();
      if (aa !== ab) return (aa < ab ? -1 : 1) * sa;
      const e = Math.min(this.e, o.e);
      const a = this.c * 10n ** BigInt(this.e - e);
      const b = o.c * 10n ** BigInt(o.e - e);
      return a < b ? -1 : a > b ? 1 : 0;
    }
    abs() { return new Dec(this.c < 0n ? -this.c : this.c, this.e); }
    /* exponent of the most significant digit: value ≈ d.ddd×10^adjExp */
    adjExp() { return this.c === 0n ? 0 : this.e + digitsOf(this.c) - 1; }
    toNumber() { return Number(this.toPlainString()); }
    add(o) {
      if (this.isZero()) return o;
      if (o.isZero()) return this;
      const e = Math.min(this.e, o.e);
      const a = this.c * 10n ** BigInt(this.e - e);
      const b = o.c * 10n ** BigInt(o.e - e);
      return new Dec(a + b, e);
    }
    sub(o) { return this.add(o.neg()); }
    mul(o) { return new Dec(this.c * o.c, this.e + o.e); }
    div(o) {
      if (o.isZero()) throw new CalcError("div0");
      if (this.isZero()) return new Dec(0n, 0);
      /* scale so the quotient carries PREC+2 digits, then round */
      const shift = PREC + 2 - digitsOf(this.c) + digitsOf(o.c);
      let num = this.c, den = o.c, e = this.e - o.e;
      if (shift >= 0) { num *= 10n ** BigInt(shift); e -= shift; }
      else { den *= 10n ** BigInt(-shift); e += -shift; }
      let q = num / den;
      const rem = num % den;
      if (rem !== 0n) { /* round half-up on magnitude */
        const twice = (rem < 0n ? -rem : rem) * 2n;
        const ad = den < 0n ? -den : den;
        if (twice >= ad) q += (num < 0n) !== (den < 0n) ? -1n : 1n;
      }
      return new Dec(q, e);
    }
    powInt(n) {
      if (n === 0) return new Dec(1n, 0);
      if (this.isZero()) {
        if (n < 0) throw new CalcError("overflow");
        return new Dec(0n, 0);
      }
      let base = this, k = Math.abs(n), result = new Dec(1n, 0);
      while (k > 0) {
        if (k & 1) result = result.mul(base);
        k >>= 1;
        if (k) base = base.mul(base);
      }
      return n < 0 ? new Dec(1n, 0).div(result) : result;
    }
    sqrt() {
      if (this.sign() < 0) throw new CalcError("domain");
      if (this.isZero()) return new Dec(0n, 0);
      /* Newton from a double seed, iterated in decimal to full PREC */
      const seed = Math.sqrt(this.toNumber());
      let x = Number.isFinite(seed) && seed > 0
        ? Dec.fromNumber(seed)
        : new Dec(1n, Math.floor(this.adjExp() / 2));
      const two = new Dec(2n, 0);
      for (let i = 0; i < 10; i++) x = x.add(this.div(x)).div(two);
      /* final ulp correction so the last digit rounds correctly */
      const ulp = new Dec(1n, x.e);
      let guard = 0;
      const sq = (d) => Dec.raw(d.c * d.c, 2 * d.e);
      while (sq(x).cmp(this) > 0 && guard++ < 6) x = x.sub(ulp);
      guard = 0;
      while (sq(x.add(ulp)).cmp(this) <= 0 && guard++ < 6) x = x.add(ulp);
      /* round to nearest: step up if closer to the next ulp */
      const mid = x.add(new Dec(5n, x.e - 1));
      if (sq(mid).cmp(this) < 0) x = x.add(ulp);
      return x;
    }
    /* exact plain decimal string, no exponent, no grouping */
    toPlainString() {
      if (this.c === 0n) return "0";
      const neg = this.c < 0n;
      const digits = (neg ? -this.c : this.c).toString();
      let body;
      if (this.e >= 0) body = digits + "0".repeat(this.e);
      else {
        const point = digits.length + this.e;
        body = point > 0
          ? digits.slice(0, point) + "." + digits.slice(point)
          : "0." + "0".repeat(-point) + digits;
      }
      return (neg ? "-" : "") + body;
    }
    /* standard scientific string for copy/external use */
    toSciString() {
      if (this.c === 0n) return "0";
      const neg = this.c < 0n;
      const digits = (neg ? -this.c : this.c).toString();
      const mant = digits.length > 1 ? digits[0] + "." + digits.slice(1) : digits;
      return (neg ? "-" : "") + mant + "e" + this.adjExp();
    }
    /* string safe to put back into the expression (full precision):
       plain when reasonable, otherwise mantissa*10^exp which the
       parser reads back exactly — never a rounded display value. */
    toExprString() {
      const adj = this.adjExp();
      if (this.c === 0n || (adj >= -12 && adj <= 30)) return this.toPlainString();
      const neg = this.c < 0n;
      const digits = (neg ? -this.c : this.c).toString();
      const mant = digits.length > 1 ? digits[0] + "." + digits.slice(1) : digits;
      return (neg ? "-" : "") + mant + "*10^" + adj;
    }
    /* rounded copy at `sig` significant digits (display only) */
    rounded(sig) {
      const d = digitsOf(this.c);
      if (this.c === 0n || d <= sig) return this;
      const cut = d - sig, div = 10n ** BigInt(cut);
      let q = this.c / div;
      const rem = this.c % div;
      if ((rem < 0n ? -rem : rem) * 2n >= div) q += this.c < 0n ? -1n : 1n;
      return new Dec(q, this.e + cut);
    }
  }
  const DEC_ZERO = new Dec(0n, 0), DEC_ONE = new Dec(1n, 0),
        DEC_HUNDRED = new Dec(100n, 0);
  const PI = Dec.parse("3.141592653589793238462643383279502884197");
  const EULER = Dec.parse("2.718281828459045235360287471352662497757");
  const asDec = (v) => (v instanceof Dec ? v
    : typeof v === "string" ? Dec.parse(v) : Dec.fromNumber(v));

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
        let text = s.slice(i, j);
        if (dots > 1 || text === ".") throw new CalcError("syntax");
        /* signed exponent only (1.5e+21, 2e-3): a bare "2e3" typed with
           the e key stays 2·e·3, like his calculator. */
        if ((s[j] === "e" || s[j] === "E") && /[+-]/.test(s[j + 1] || "") &&
            /[0-9]/.test(s[j + 2] || "")) {
          let k = j + 2;
          while (k < s.length && /[0-9]/.test(s[k])) k++;
          text += s.slice(j, k);
          j = k;
        }
        out.push({ t: "num", v: Dec.parse(text) });
        i = j;
      } else if (c === "π") { out.push({ t: "num", v: PI }); i++; }
      else if (c === "e" && !/[a-z]/.test(s[i + 1] || "")) {
        out.push({ t: "num", v: EULER }); i++;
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

  const FACTORIAL_MAX = 1000; /* exact BigInt factorial up to here */
  function factorial(dec) {
    const x = dec.toNumber();
    if (dec.sign() < 0 && Number.isInteger(x)) throw new CalcError("domain");
    if (Number.isInteger(x) && x >= 0) {
      if (x > FACTORIAL_MAX) throw new CalcError("overflow");
      let r = 1n;
      for (let i = 2; i <= x; i++) r *= BigInt(i);
      return Dec.raw(r, 0);
    }
    if (x > 170) throw new CalcError("overflow");
    const g = gamma(x + 1);
    if (!Number.isFinite(g)) throw new CalcError("overflow");
    return Dec.fromNumber(g);
  }

  /* ---------- parser ----------
     Grammar (precedence low→high):
       expr    := term (('+'|'-') term)*        percent-ratio aware
       term    := unary (('*'|'/'|implicit) unary)*
       unary   := ('-'|'+') unary | power
       power   := postfix ('^' unary)?          right-associative,
                                                -2^2 = -4, 2^-2 = 1/4
       postfix := primary ('!'|'%')*
       primary := num | '(' expr ')' | func '(' expr ')' | func primary
     Nodes carry {v:Dec, pct, pctVal} so by-ratio percent applies at
     the +/- level exactly like HyperOS: 100+50% = 150. */
  function evaluate(src, opts) {
    const o = Object.assign({ percent: "ratio", angle: "deg" }, opts || {});
    const toks = tokenize(src);
    if (!toks.length) throw new CalcError("empty");
    let pos = 0;
    const peek = () => toks[pos];
    const next = () => toks[pos++];

    function applyFunc(name, arg) {
      if (name === "sqrt") return arg.sqrt();
      const x = arg.toNumber();
      const deg = o.angle === "deg";
      const toRad = (a) => (deg ? (a * Math.PI) / 180 : a);
      const fromRad = (a) => (deg ? (a * 180) / Math.PI : a);
      let v;
      switch (name) {
        case "sin": v = Math.sin(toRad(x)); break;
        case "cos": v = Math.cos(toRad(x)); break;
        case "tan": {
          if (deg && Math.abs(((x % 180) + 180) % 180 - 90) < 1e-12)
            throw new CalcError("domain");
          if (!deg && Math.abs(Math.cos(x)) < 1e-15)
            throw new CalcError("domain");
          v = Math.tan(toRad(x)); break;
        }
        case "asin":
          if (x < -1 || x > 1) throw new CalcError("domain");
          v = fromRad(Math.asin(x)); break;
        case "acos":
          if (x < -1 || x > 1) throw new CalcError("domain");
          v = fromRad(Math.acos(x)); break;
        case "atan": v = fromRad(Math.atan(x)); break;
        case "lg":
          if (arg.sign() <= 0) throw new CalcError("domain");
          /* exact powers of ten stay exact: lg(1000) = 3 */
          if (arg.c === 1n) return new Dec(BigInt(arg.e), 0);
          v = Math.log10(x); break;
        case "ln":
          if (arg.sign() <= 0) throw new CalcError("domain");
          v = Math.log(x); break;
        default: throw new CalcError("syntax");
      }
      if (!Number.isFinite(v)) throw new CalcError("overflow");
      if (Math.abs(v) < 1e-14) v = 0; /* sin(180°), cos(90°) are 0 */
      return Dec.fromNumber(v);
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
        else node = { v: node.v.div(DEC_HUNDRED), pct: true, pctVal: node.v };
      }
      return node;
    }

    function power() {
      const base = postfix();
      if (peek() && peek().t === "^") {
        next();
        const exp = unary();
        return { v: powDec(base.v, exp.v) };
      }
      return base;
    }

    function powDec(base, exp) {
      const eNum = exp.toNumber();
      if (Number.isInteger(eNum) && Math.abs(eNum) <= 9999) {
        /* guard against absurd digit counts before computing */
        if (!base.isZero() && Math.abs(base.adjExp() * eNum) > 100000)
          throw new CalcError("overflow");
        return base.powInt(eNum);
      }
      if (eNum === 0.5) return base.sqrt();
      if (eNum === -0.5) return DEC_ONE.div(base.sqrt());
      if (base.sign() < 0) throw new CalcError("domain");
      if (base.isZero()) {
        if (exp.sign() < 0) throw new CalcError("overflow");
        return DEC_ZERO;
      }
      const v = Math.pow(base.toNumber(), eNum);
      if (Number.isNaN(v)) throw new CalcError("domain");
      if (!Number.isFinite(v)) throw new CalcError("overflow");
      return Dec.fromNumber(v);
    }

    function unary() {
      const tk = peek();
      if (tk && tk.t === "-") {
        next();
        const inner = unary();
        /* keep the percent flag: 100 + -50% behaves like 100 - 50% */
        return inner.pct
          ? { v: inner.v.neg(), pct: true, pctVal: inner.pctVal.neg() }
          : { v: inner.v.neg() };
      }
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
          left = { v: tk.t === "/" ? left.v.div(right.v) : left.v.mul(right.v) };
          bare = false;
        } else if (startsPrimary(tk)) { /* implicit multiplication */
          const right = unary();
          left = { v: left.v.mul(right.v) };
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
          const delta = left.v.mul(right.pctVal).div(DEC_HUNDRED);
          left = { v: tk.t === "+" ? left.v.add(delta) : left.v.sub(delta) };
        } else {
          left = { v: tk.t === "+" ? left.v.add(right.v) : left.v.sub(right.v) };
        }
      }
      return left;
    }

    const result = expr();
    if (pos !== toks.length) throw new CalcError("syntax");
    return result.v;
  }

  /* Tolerant preview: auto-close parens, drop trailing operators.
     Returns {value:Dec} or {error:code} or null when nothing to show. */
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
  const group = (intPart) => intPart.replace(/\B(?=(\d{3})+(?!\d))/g, " ");

  /* precision = significant digits shown (6/10/12/14); exact integers
     up to 21 digits always show in full — trust beats brevity.
     decimal = "." | ",". Accepts Dec | number | numeric string. */
  function formatNumber(v, opts) {
    const o = Object.assign({ precision: 12, decimal: "." }, opts || {});
    let dec;
    try { dec = asDec(v); } catch (e) { return "—"; }
    if (dec.isZero()) return "0";
    const adj = dec.adjExp();
    const isInt = dec.e >= 0;
    let body;
    if (adj >= 21 || adj < -7) {
      const r = dec.rounded(Math.min(o.precision, 12));
      const neg = r.c < 0n;
      const digits = (neg ? -r.c : r.c).toString();
      const mant = digits.length > 1 ? digits[0] + "." + digits.slice(1) : digits;
      body = (neg ? "−" : "") + mant + "×10" + sup(r.adjExp());
    } else {
      const r = isInt && adj < 21 ? dec : dec.rounded(o.precision);
      const plain = r.toPlainString();
      const neg = plain.startsWith("-");
      const [ip, fp] = (neg ? plain.slice(1) : plain).split(".");
      body = (neg ? "−" : "") + group(ip) + (fp ? "." + fp : "");
    }
    if (o.decimal === ",") body = body.replace(".", ",");
    return body;
  }

  /* Exact machine value for copy: full precision, dot decimal, no
     grouping; scientific notation only beyond plain-readable range. */
  function plainNumber(v) {
    let dec;
    try { dec = asDec(v); } catch (e) { return ""; }
    const adj = dec.adjExp();
    return adj >= -12 && adj <= 30 ? dec.toPlainString() : dec.toSciString();
  }
  /* Rounded plain string for the result display (never reused). */
  function displayPlain(v, precision) {
    try {
      const d = asDec(v);
      if (d.e >= 0 && d.adjExp() < 21) return d.toPlainString();
      const r = d.rounded(precision || 12);
      const adj = r.adjExp();
      return adj >= -12 && adj <= 30 ? r.toPlainString() : r.toSciString();
    } catch (e) { return ""; }
  }
  /* Full-precision string safe to reuse inside an expression. */
  function exprNumber(v) {
    try { return asDec(v).rounded(PREC).toExprString(); } catch (e) { return ""; }
  }

  /* ---------- converters ----------
     Factors are exact definitions where the unit has one:
     inch = 25.4 mm, mile = 1609.344 m, pound = 0.45359237 kg,
     US gallon = 3.785411784 L, knot = 1852 m/h. Data: KB = 1000 B
     and KiB = 1024 B, both offered and labelled as themselves.
     Time month/year are mean Gregorian lengths, labelled in the UI. */
  const UNITS = {
    length: { base: "m", units: { mm: "0.001", cm: "0.01", m: "1", km: "1000",
      in: "0.0254", ft: "0.3048", yd: "0.9144", mi: "1609.344", nmi: "1852" } },
    area: { base: "m2", units: { mm2: "0.000001", cm2: "0.0001", m2: "1",
      ha: "10000", km2: "1000000", in2: "0.00064516", ft2: "0.09290304",
      acre: "4046.8564224" } },
    volume: { base: "l", units: { ml: "0.001", cl: "0.01", l: "1", m3: "1000",
      cm3: "0.001", gal: "3.785411784", cup: "0.2365882365",
      tbsp: "0.01478676478125", tsp: "0.00492892159375" } },
    weight: { base: "kg", units: { mg: "0.000001", g: "0.001", kg: "1",
      t: "1000", oz: "0.028349523125", lb: "0.45359237" } },
    speed: { base: "ms", units: { ms: "1", kmh: "1000/3600",
      mph: "0.44704", knot: "1852/3600", fts: "0.3048" } },
    time: { base: "s", units: { ms: "0.001", s: "1", min: "60", h: "3600",
      day: "86400", week: "604800", month: "2629746", year: "31557600" } },
    data: { base: "B", units: { bit: "0.125", B: "1", KB: "1000", MB: "1000000",
      GB: "1000000000", TB: "1000000000000", PB: "1000000000000000",
      KiB: "1024", MiB: "1048576", GiB: "1073741824", TiB: "1099511627776" } },
  };

  function convert(category, value, from, to) {
    const v = asDec(value);
    if (category === "temperature") {
      const c = from === "C" ? v
        : from === "F" ? v.sub(Dec.parse("32")).mul(Dec.parse("5")).div(Dec.parse("9"))
        : v.sub(Dec.parse("273.15"));
      if (c.cmp(Dec.parse("-273.15")) < 0) throw new CalcError("domain");
      return to === "C" ? c
        : to === "F" ? c.mul(Dec.parse("9")).div(Dec.parse("5")).add(Dec.parse("32"))
        : c.add(Dec.parse("273.15"));
    }
    const table = UNITS[category];
    if (!table || !(from in table.units) || !(to in table.units))
      throw new CalcError("unit");
    const rational = (u) => {
      const f = table.units[u];
      if (!f.includes("/")) return [Dec.parse(f), DEC_ONE];
      const [n, d] = f.split("/");
      return [Dec.parse(n), Dec.parse(d)];
    };
    const [nf, df] = rational(from), [nt, dt] = rational(to);
    return v.mul(nf).mul(dt).div(df.mul(nt));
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
    return asDec(value).div(Dec.parse(String(r[from])))
      .mul(Dec.parse(String(r[to])));
  }

  /* Sign-magnitude numeral conversion (labelled in the UI — not
     two's complement). Arbitrary precision via BigInt. */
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
    const w = asDec(weightKg), h = asDec(heightCm);
    if (w.sign() <= 0 || h.sign() <= 0) throw new CalcError("domain");
    const m = h.div(Dec.parse("100"));
    const v = w.div(m.mul(m));
    const n = v.toNumber();
    const cat = n < 18.5 ? "under" : n < 25 ? "normal" : n < 30 ? "over" : "obese";
    return { value: v, category: cat };
  }

  /* Strict ISO date: 2026-02-29 is an error, never silently Mar 1. */
  function parseISODate(iso) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ""));
    if (!m) throw new CalcError("syntax");
    const y = +m[1], mo = +m[2], d = +m[3];
    const ms = Date.UTC(y, mo - 1, d);
    const dt = new Date(ms);
    if (dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo - 1 ||
        dt.getUTCDate() !== d) throw new CalcError("syntax");
    return ms;
  }
  function daysBetween(aISO, bISO) {
    return Math.round((parseISODate(bISO) - parseISODate(aISO)) / 86400000);
  }
  function addDays(aISO, days) {
    const ms = parseISODate(aISO);
    if (!Number.isFinite(days) || Math.abs(days) > 3650000)
      throw new CalcError("overflow");
    return new Date(ms + Math.round(days) * 86400000).toISOString().slice(0, 10);
  }

  const api = { CalcError, Dec, evaluate, preview, lastOperation,
    formatNumber, plainNumber, displayPlain, exprNumber, convert, convertCurrency,
    CURRENCY_RATES, UNITS, numeralConvert, bmi, daysBetween, addDays,
    factorial, FACTORIAL_MAX };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  global.NG7CalcCore = api;
})(typeof window !== "undefined" ? window : globalThis);
