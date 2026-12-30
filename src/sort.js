import ascending from "./ascending.js";
import descending from "./descending.js";
import permute from "./permute.js";

export default function sort(values, ...F) {
  if (typeof values[Symbol.iterator] !== "function") throw new TypeError("values is not iterable");
  values = Array.from(values);
  let [f] = F;
  if ((f && f.length !== 2) || F.length > 1) {
    const index = new Uint32Array(values.length).map((d, i) => i);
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
  if (f === descending && sortNumbers(values, -1)) return values;
  f = compareDefined(f);
  if (f === ascendingDefined && values[0] instanceof Date) f = (a, b) => ascendingDefined(primitive(a), primitive(b));
  return f === ascendingDefined && sortNumbers(values, 1) || values.sort(f);
}

// Numbers sort faster in a typed array, without a comparator; NaN goes last.
function sortNumbers(values, sign) {
  for (let i = 0; i < values.length; ++i) if (typeof values[i] !== "number") return;
  const numbers = new Float64Array(values);
  if (sign < 0) for (let i = 0; i < numbers.length; ++i) numbers[i] = -numbers[i];
  numbers.sort();
  for (let i = 0; i < numbers.length; ++i) values[i] = sign * numbers[i];
  return values;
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

// Dates compare faster as numbers; the first value tells whether to convert them.
export function primitives(values) {
  return values[0] instanceof Date ? values.map(primitive) : values;
}

function primitive(x) {
  return x instanceof Date ? x.valueOf() : x;
}

export function ascendingDefined(a, b) {
  return (a == null || !(a >= a)) - (b == null || !(b >= b)) || (a < b ? -1 : a > b ? 1 : 0);
}
