import {Adder} from "./fsum.js";

export default function gmean(values, valueof) {
  const logs = new Adder();
  let count = 0, index = -1, sign = 0, min = Infinity, max = 0, product = 1;
  for (let value of values) {
    if (valueof !== undefined) value = valueof(value, ++index, values);
    if (value == null || Number.isNaN(value = +value)) continue;
    const magnitude = Math.abs(value);
    const direction = Math.sign(value);
    if (direction && sign && direction !== sign) return NaN;
    if (direction) sign = direction;
    if (magnitude < min) min = magnitude;
    if (magnitude > max) max = magnitude;
    if (magnitude > 0 && magnitude < Infinity) {
      const next = product * magnitude;
      // Start a new chunk before the multiplication overflows or loses precision.
      if (next >= 2 ** -1022 && next < Infinity) product = next;
      else {
        logs.add(Math.log2(product));
        product = magnitude;
      }
    }
    ++count;
  }
  if (!count) return;
  if (min === 0) return max === Infinity ? NaN : 0;
  if (min === max || max === Infinity) return sign * max;
  logs.add(Math.log2(product));
  // Rounding the logarithm of a large finite double can yield an exponent of 1024.
  return sign * Math.max(min, Math.min(max, 2 ** (+logs / count)));
}
