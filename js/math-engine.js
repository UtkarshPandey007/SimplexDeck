/* =========================================================================
   1. EXACT RATIONAL (BigInt) & SYMBOLIC BIG-M ARITHMETIC
   ========================================================================= */
function absBig(a) { return a < 0n ? -a : a; }

function gcdBig(a, b) {
  a = absBig(a); b = absBig(b);
  while (b !== 0n) { const t = a % b; a = b; b = t; }
  return a === 0n ? 1n : a;
}

class Frac {
  constructor(n, d = 1n) {
    if (typeof n === 'number') {
      if (!Number.isFinite(n)) { this.n = 0n; this.d = 1n; return; }
      const str = n.toString();
      if (str.includes('e') || str.includes('E')) {
        const f = Frac.fromString(n.toFixed(8).replace(/\.?0+$/, ''));
        this.n = f.n; this.d = f.d; return;
      }
      const f = Frac.fromString(str);
      this.n = f.n; this.d = f.d; return;
    }
    n = BigInt(n); d = BigInt(d);
    if (d === 0n) throw new Error('Division by zero');
    if (d < 0n) { n = -n; d = -d; }
    const g = gcdBig(n, d);
    this.n = n / g; this.d = d / g;
  }

  static fromString(s) {
    s = String(s).trim();
    if (!s || s === '-' || s === '+') return new Frac(0n, 1n);
    if (s.includes('/')) {
      const [a, b] = s.split('/');
      return new Frac(BigInt(a.trim()), BigInt(b.trim()));
    }
    if (s.includes('.')) {
      const neg = s.startsWith('-');
      const clean = s.replace(/^[-+]/, '');
      const [intP, decP] = clean.split('.');
      const denom = 10n ** BigInt(decP.length);
      const num = BigInt(intP || '0') * denom + BigInt(decP || '0');
      return new Frac(neg ? -num : num, denom);
    }
    return new Frac(BigInt(s), 1n);
  }

  add(o) { return new Frac(this.n * o.d + o.n * this.d, this.d * o.d); }
  sub(o) { return new Frac(this.n * o.d - o.n * this.d, this.d * o.d); }
  mul(o) { return new Frac(this.n * o.n, this.d * o.d); }
  div(o) { return new Frac(this.n * o.d, this.d * o.n); }
  neg() { return new Frac(-this.n, this.d); }
  isZero() { return this.n === 0n; }
  isPos() { return this.n > 0n; }
  isNeg() { return this.n < 0n; }
  cmp(o) {
    const diff = this.n * o.d - o.n * this.d;
    return diff < 0n ? -1 : (diff > 0n ? 1 : 0);
  }
  toNumber() { return Number(this.n) / Number(this.d); }
  toStr(mode = 'frac') {
    if (this.n === 0n) return '0';
    if (mode === 'dec') {
      const v = this.toNumber();
      return Number.isInteger(v) ? String(v) : v.toFixed(3).replace(/\.?0+$/, '');
    }
    return this.d === 1n ? this.n.toString() : `${this.n}/${this.d}`;
  }
}

const F0 = new Frac(0n, 1n);
const F1 = new Frac(1n, 1n);
const FM1 = new Frac(-1n, 1n);

class MVal {
  constructor(c = F0, m = F0) {
    this.c = c instanceof Frac ? c : new Frac(c);
    this.m = m instanceof Frac ? m : new Frac(m);
  }
  add(o) { return new MVal(this.c.add(o.c), this.m.add(o.m)); }
  sub(o) { return new MVal(this.c.sub(o.c), this.m.sub(o.m)); }
  mulFrac(f) { return new MVal(this.c.mul(f), this.m.mul(f)); }
  isZero() { return this.c.isZero() && this.m.isZero(); }
  cmp(o) { const mc = this.m.cmp(o.m); return mc !== 0 ? mc : this.c.cmp(o.c); }
  isPos() { return this.cmp(M0) > 0; }
  isNeg() { return this.cmp(M0) < 0; }
  toStr(mode = 'frac') {
    if (this.m.isZero()) return this.c.toStr(mode);
    const mAbs = this.m.isNeg() ? this.m.neg() : this.m;
    const mTerm = mAbs.cmp(F1) === 0 ? 'M' : `${mAbs.toStr(mode)}M`;
    if (this.c.isZero()) return this.m.isNeg() ? `-${mTerm}` : mTerm;
    return `${this.c.toStr(mode)}${this.m.isNeg() ? ' - ' : ' + '}${mTerm}`;
  }
}

const M0 = new MVal(F0, F0);

function formatVarName(base, idx) {
  const subs = ['₀', '₁', '₂', '₃', '₄', '₅', '₆', '₇', '₈', '₉'];
  return base + String(idx).split('').map(ch => subs[Number(ch)] || ch).join('');
}

function fmtBound(val, mode = 'frac') {
  if (val === -Infinity) return '-∞';
  if (val === Infinity) return '+∞';
  if (val instanceof Frac) return val.toStr(mode);
  return new Frac(val).toStr(mode);
}
