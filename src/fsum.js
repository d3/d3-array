/* global BigInt, BigUint64Array */
// https://github.com/python/cpython/blob/a74eea238f5baba15797e2e8b570d153bc8690a7/Modules/mathmodule.c#L1423
const hasExact = typeof BigInt === "function" && typeof BigUint64Array === "function";
const buffer = hasExact ? new ArrayBuffer(8) : null;
const float64 = hasExact ? new Float64Array(buffer) : null;
const uint64 = hasExact ? new BigUint64Array(buffer) : null;
const big0 = hasExact ? BigInt(0) : 0;
const big1 = hasExact ? BigInt(1) : 0;
const big52 = hasExact ? BigInt(52) : 0;
const big63 = hasExact ? BigInt(63) : 0;
const exponentMask = hasExact ? BigInt(0x7ff) : 0;
const fractionMask = hasExact ? BigInt(0xfffffffffffff) : 0;
const hiddenBit = hasExact ? BigInt(0x10000000000000) : 0;
const roundBit = hasExact ? BigInt(0x20000000000000) : 0;

function toExact(value) {
  float64[0] = value;
  const bits = uint64[0];
  const negative = bits >> big63;
  const exponent = Number((bits >> big52) & exponentMask);
  const fraction = bits & fractionMask;
  const magnitude = exponent === 0
    ? fraction
    : (hiddenBit | fraction) << BigInt(exponent - 1);
  return negative ? -magnitude : magnitude;
}

function fromExact(value) {
  if (value === big0) return 0;
  const negative = value < big0;
  let magnitude = negative ? -value : value;
  const length = magnitude.toString(2).length;
  let shift = 0;
  if (length > 53) {
    shift = length - 53;
    const divisor = big1 << BigInt(shift);
    let significand = magnitude >> BigInt(shift);
    const remainder = magnitude - significand * divisor;
    const half = divisor >> big1;
    if (remainder > half || (remainder === half && (significand & big1))) {
      if (++significand === roundBit) {
        significand >>= big1;
        shift++;
      }
    }
    magnitude = significand;
  }
  const result = Number(magnitude) * 2 ** (shift - 1074);
  return negative ? -result : result;
}

export class Adder {
  constructor() {
    this._partials = new Float64Array(32);
    this._n = 0;
    this._exact = null;
    this._nan = false;
    this._inf = 0;
  }
  add(x) {
    if (this._nan) return this;
    if (x !== x) {
      this._nan = true;
      return this;
    }
    if (x === Infinity || x === -Infinity) {
      const sign = x > 0 ? 1 : -1;
      if (this._inf && this._inf !== sign) this._nan = true;
      else this._inf = sign;
      return this;
    }
    if (this._inf) return this;
    if (this._exact !== null) {
      this._exact += toExact(x);
      return this;
    }
    const p = this._partials;
    const n = this._n < 32 ? this._n : 32;
    let i = 0;
    for (let j = 0; j < n; j++) {
      const y = p[j],
        hi = x + y;
      if (!isFinite(hi)) {
        if (!hasExact) {
          this._inf = hi > 0 ? 1 : -1;
          this._n = 0;
          return this;
        }
        let exact = toExact(x) + toExact(y);
        for (let k = 0; k < i; k++) exact += toExact(p[k]);
        for (let k = j + 1; k < n; k++) exact += toExact(p[k]);
        this._exact = exact;
        this._n = 0;
        return this;
      }
      const lo = Math.abs(x) < Math.abs(y) ? x - (hi - y) : y - (hi - x);
      if (lo) p[i++] = lo;
      x = hi;
    }
    p[i] = x;
    this._n = i + 1;
    return this;
  }
  valueOf() {
    if (this._nan) return NaN;
    if (this._inf) return this._inf > 0 ? Infinity : -Infinity;
    if (this._exact !== null) return fromExact(this._exact);
    const p = this._partials;
    let n = this._n, x, y, lo, hi = 0;
    if (n > 0) {
      hi = p[--n];
      while (n > 0) {
        x = hi;
        y = p[--n];
        hi = x + y;
        lo = y - (hi - x);
        if (lo) break;
      }
      if (n > 0 && ((lo < 0 && p[n - 1] < 0) || (lo > 0 && p[n - 1] > 0))) {
        y = lo * 2;
        x = hi + y;
        if (y == x - hi) hi = x;
      }
    }
    return hi;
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
