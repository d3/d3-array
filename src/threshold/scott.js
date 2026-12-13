import count from "../count.js";
import deviation from "../deviation.js";

export default function thresholdScott(values, min, max) {
  // Scale both the range and the deviation before subtracting or squaring.
  // A power of two preserves precision; log2(Number.MAX_VALUE) rounds to 1024.
  const magnitude = Math.max(Math.abs(min), Math.abs(max));
  const scale = 2 ** Math.min(1023, Math.floor(Math.log2(magnitude)));
  if (!scale) return 1;
  const c = count(values), d = deviation(values, v => v == null ? NaN : v / scale);
  return c && d ? Math.ceil((max / scale - min / scale) * Math.cbrt(c) / (3.49 * d)) : 1;
}
