const halfOverflow = 2 ** 1023;

// https://github.com/python/cpython/blob/a74eea238f5baba15797e2e8b570d153bc8690a7/Modules/mathmodule.c#L1423
export class Adder {
  constructor() {
    this._partials = new Float64Array(32);
    this._n = 0;
    this._overflow = 0;
  }
  add(x) {
    const p = this._partials;
    let i = 0;
    for (let j = 0; j < this._n && j < 32; j++) {
      let y = p[j], hi = x + y;
      if (!Number.isFinite(hi)) {
        if (!Number.isFinite(x) || !Number.isFinite(y)) {
          x += +this;
          this._overflow = 0;
          break;
        }
        // Count signed multiples of 2^1024. Subtracting two halves from
        // the larger operand is exact since its magnitude is at least 2^1023.
        const sign = Math.sign(hi), half = sign * halfOverflow;
        this._overflow += sign;
        if (Math.abs(x) < Math.abs(y)) y = y - half - half;
        else x = x - half - half;
        hi = x + y;
      }
      const lo = Math.abs(x) < Math.abs(y) ? x - (hi - y) : y - (hi - x);
      if (lo) p[i++] = lo;
      x = hi;
    }
    if (x !== 0 || !i) p[i++] = x;
    this._n = i;
    return this;
  }
  valueOf() {
    const p = this._partials;
    let n = this._n, x, y, lo, hi = 0, scale = 1;
    if (n > 0) {
      hi = p[--n];
      if (this._overflow) {
        if (Math.abs(this._overflow) > 1 || this._overflow * hi >= 0) return this._overflow * Infinity;
        // Combine the carry and the largest partial at half scale. If
        // inexact, round before doubling so ties can round back to MAX_VALUE.
        x = this._overflow * halfOverflow;
        y = hi / 2;
        hi = x + y;
        lo = y - (hi - x);
        if (lo) scale = 2;
        else hi *= 2;
      }
      while (!lo && n > 0) {
        x = hi;
        y = p[--n];
        hi = x + y;
        lo = y - (hi - x);
      }
      if (n > 0 && ((lo < 0 && p[n - 1] < 0) || (lo > 0 && p[n - 1] > 0))) {
        y = lo * 2;
        x = hi + y;
        if (y == x - hi) hi = x;
      }
    }
    return hi * scale;
  }
}

export function fsum(values, valueof) {
  const adder = new Adder();
  if (valueof === undefined) {
    for (let value of values) {
      if (value = +value) {
        adder.add(value);
      }
    }
  } else {
    let index = -1;
    for (let value of values) {
      if (value = +valueof(value, ++index, values)) {
        adder.add(value);
      }
    }
  }
  return +adder;
}

export function fcumsum(values, valueof) {
  const adder = new Adder();
  let index = -1;
  return Float64Array.from(values, valueof === undefined
      ? v => adder.add(+v || 0)
      : v => adder.add(+valueof(v, ++index, values) || 0)
  );
}
