import {Adder} from "./fsum.js";
import {numbers} from "./number.js";

export default function gmean(values, valueof) {
  const logs = new Adder();
  let count = 0, sign = 0, min = Infinity, max = 0;
  for (const value of numbers(values, valueof)) {
    const magnitude = Math.abs(value);
    const direction = Math.sign(value);
    if (direction && sign && direction !== sign) return NaN;
    if (direction) sign = direction;
    if (magnitude < min) min = magnitude;
    if (magnitude > max) max = magnitude;
    if (magnitude > 0 && magnitude < Infinity) logs.add(Math.log2(magnitude));
    ++count;
  }
  if (!count) return;
  if (min === 0) return max === Infinity ? NaN : 0;
  if (min === max || max === Infinity) return sign * max;
  // Rounding the logarithm of a large finite double can yield an exponent of 1024.
  return sign * Math.max(min, Math.min(max, 2 ** (+logs / count)));
}
