const e10 = Math.sqrt(50),
    e5 = Math.sqrt(10),
    e2 = Math.sqrt(2);

function tickSpec(start, stop, count) {
  const step = (stop - start) / Math.max(0, count),
      power = Math.floor(Math.log10(step)),
      tiny = power < -308 && step > 0,
      error = tiny ? step * 1e308 / Math.pow(10, power + 308) : step / Math.pow(10, power),
      factor = error >= e10 ? 10 : error >= e5 ? 5 : error >= e2 ? 2 : 1;
  let i1, i2, inc, tick;
  if (tiny) {
    // The reciprocal can overflow. Round each decimal tick only once, including the endpoints.
    const scaledStep = Math.pow(10, power + 308) * factor;
    tick = i => Number(`${i * factor}e${power}`);
    i1 = Math.round(start * 1e308 / scaledStep);
    i2 = Math.round(stop * 1e308 / scaledStep);
    if (tick(i1) < start) ++i1;
    if (tick(i2) > stop) --i2;
    inc = -1 / tick(1);
  } else if (power < 0) {
    inc = Math.pow(10, -power) / factor;
    i1 = Math.round(start * inc);
    i2 = Math.round(stop * inc);
    if (i1 / inc < start) ++i1;
    if (i2 / inc > stop) --i2;
    inc = -inc;
  } else {
    inc = Math.pow(10, power) * factor;
    i1 = Math.round(start / inc);
    i2 = Math.round(stop / inc);
    if (i1 * inc < start) ++i1;
    if (i2 * inc > stop) --i2;
  }
  if (i2 < i1 && 0.5 <= count && count < 2) return tickSpec(start, stop, count * 2);
  return [i1, i2, inc, tick];
}

export default function ticks(start, stop, count) {
  stop = +stop, start = +start, count = +count;
  if (!(count > 0)) return [];
  if (start === stop) return [start];
  const reverse = stop < start, [i1, i2, inc, tick] = reverse ? tickSpec(stop, start, count) : tickSpec(start, stop, count);
  if (!(i2 >= i1)) return [];
  const n = i2 - i1 + 1, ticks = new Array(n);
  if (tick) {
    for (let i = 0; i < n; ++i) ticks[i] = tick(reverse ? i2 - i : i1 + i);
  } else if (reverse) {
    if (inc < 0) for (let i = 0; i < n; ++i) ticks[i] = (i2 - i) / -inc;
    else for (let i = 0; i < n; ++i) ticks[i] = (i2 - i) * inc;
  } else {
    if (inc < 0) for (let i = 0; i < n; ++i) ticks[i] = (i1 + i) / -inc;
    else for (let i = 0; i < n; ++i) ticks[i] = (i1 + i) * inc;
  }
  return ticks;
}

export function tickIncrement(start, stop, count) {
  stop = +stop, start = +start, count = +count;
  return tickSpec(start, stop, count)[2];
}

export function tickStep(start, stop, count) {
  stop = +stop, start = +start, count = +count;
  const reverse = stop < start, [, , inc, tick] = reverse ? tickSpec(stop, start, count) : tickSpec(start, stop, count);
  return (reverse ? -1 : 1) * (tick ? tick(1) : inc < 0 ? 1 / -inc : inc);
}
