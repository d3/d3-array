import count from "../count.js";
import {numbers} from "../number.js";
import quantile from "../quantile.js";

export default function thresholdFreedmanDiaconis(values, min, max) {
  // Scaling by a power of two preserves the ratio while leaving room for
  // both the domain subtraction and twice the interquartile range.
  if (max - min > Number.MAX_VALUE / 2 && isFinite(min) && isFinite(max)) {
    values = Float64Array.from(numbers(values), x => x / 4);
    min /= 4;
    max /= 4;
  }
  const c = count(values), d = quantile(values, 0.75) - quantile(values, 0.25);
  return c && d ? Math.ceil((max - min) / (2 * d * Math.pow(c, -1 / 3))) : 1;
}
