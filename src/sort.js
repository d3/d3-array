import ascending from "./ascending.js";
import descending from "./descending.js";
import permute from "./permute.js";

export default function sort(values, ...F) {
  if (typeof values[Symbol.iterator] !== "function") throw new TypeError("values is not iterable");
  values = Array.from(values);
  let [f] = F;
  if ((f && f.length !== 2) || F.length > 1) {
    const index = indexes(values.length);
    if (F.length > 1) {
      F = F.map((f) => primitives(values.map(f)));
      index.sort((i, j) => {
        for (const f of F) {
          const c = ascendingDefined(f[i], f[j]);
          if (c) return c;
        }
      });
    } else {
      f = primitives(values.map(f));
      index.sort((i, j) => ascendingDefined(f[i], f[j]));
    }
    return permute(values, index);
  }
  if (f === descending && sortNumbers(values, true)) return values;
  f = compareDefined(f);
  if (f === ascendingDefined && values[0] instanceof Date) f = ascendingDate;
  return f === ascendingDefined && sortNumbers(values) || values.sort(f);
}

// Numbers sort faster in a typed array, without a comparator.
function sortNumbers(values, reverse) {
  let n = values.length;
  for (let i = 0; i < n; ++i) if (typeof values[i] !== "number") return;
  const numbers = new Float64Array(values).sort();
  if (reverse) {
    while (n && isNaN(numbers[n - 1])) --n; // NaN stays last
    numbers.subarray(0, n).reverse();
  }
  for (let i = 0; i < numbers.length; ++i) values[i] = numbers[i];
  return values;
}

// The indexes 0, 1, … n - 1.
export function indexes(n) {
  const index = new Uint32Array(n);
  for (let i = 0; i < n; ++i) index[i] = i;
  return index;
}

export function compareDefined(compare = ascending) {
  if (compare === ascending) return ascendingDefined;
  if (typeof compare !== "function") throw new TypeError("compare is not a function");
  return (a, b) => {
    const x = compare(a, b);
    if (x || x === 0) return x;
    return (compare(b, b) === 0) - (compare(a, a) === 0);
  };
}

// Dates compare faster as numbers. The first value tells whether to convert
// them; when it tells wrong, the order is the same and only the speed differs.
export function primitives(values) {
  return values[0] instanceof Date ? values.map(primitive) : values;
}

function primitive(x) {
  return x instanceof Date ? x.valueOf() : x;
}

function ascendingDate(a, b) {
  return ascendingDefined(primitive(a), primitive(b));
}

export function ascendingDefined(a, b) {
  return (a == null || !(a >= a)) - (b == null || !(b >= b)) || (a < b ? -1 : a > b ? 1 : 0);
}
