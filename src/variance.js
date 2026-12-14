export default function variance(values, valueof) {
  return sampleVariance(values, valueof, false);
}

export function sampleVariance(values, valueof, sqrt) {
  let count = 0;
  let origin;
  let scale = 0;
  let mean = 0;
  let sum = 0;
  let index = -1;
  for (let value of values) {
    if (valueof !== undefined) value = valueof(value, ++index, values);
    if (value == null || isNaN(value = +value)) continue;

    // Keep Welford's updates in units of a power of two so squaring is safe.
    const magnitude = Math.abs(value);
    if (magnitude > scale) {
      const next = Math.pow(2, Math.min(1023, Math.ceil(Math.log2(magnitude))));
      const ratio = scale / next;
      mean *= ratio;
      sum *= ratio * ratio;
      scale = next;
    }

    // Center on the first observation to retain small differences at large offsets.
    if (!count) origin = value;
    const x = scale ? value / scale - origin / scale : 0;
    const delta = x - mean;
    mean += delta / ++count;
    sum += delta * (x - mean);
  }
  if (count > 1) {
    const v = sum / (count - 1);
    return sqrt ? Math.sqrt(v) * scale : v * scale * scale;
  }
}
