import ascending from "./ascending.js";

/**
 * Returns the trimmed mean of the given values: the arithmetic mean after
 * discarding the lowest and highest `p` fraction of observations.
 *
 * @param {Iterable} values - the values to average.
 * @param {number} p - the fraction trimmed from each tail, in [0, 0.5). Defaults to 0.1.
 * @returns {number|undefined} the trimmed mean, or undefined if there are no observed values.
 */
export default function trimmedMean(values, p = 0.1) {
  p = +p;
  if (!(p >= 0 && p < 0.5)) throw new RangeError("p must be in [0, 0.5)");

  const numbers = [];
  for (let value of values) {
    if (value != null && (value = +value) >= value) numbers.push(value);
  }
  if (!numbers.length) return undefined;

  numbers.sort(ascending);
  const k = Math.floor(numbers.length * p);
  const trimmed = numbers.slice(k, numbers.length - k);
  if (!trimmed.length) return undefined;

  let sum = 0;
  for (const value of trimmed) sum += value;
  return sum / trimmed.length;
}
