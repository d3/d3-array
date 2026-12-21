export default function mean(values, valueof) {
  let count = 0;
  let sum = 0;
  let scale = 0;
  let infinity = 0;
  let nan = false;
  function add(value) {
    if (value === Infinity || value === -Infinity) {
      const sign = value > 0 ? 1 : -1;
      if (infinity && infinity !== sign) nan = true;
      else infinity = sign;
      return;
    }
    if (scale) value *= Math.pow(2, -scale);
    let next = sum + value;
    if (!isFinite(next)) {
      sum *= 0.5;
      value *= 0.5;
      ++scale;
      next = sum + value;
    }
    sum = next;
  }
  if (valueof === undefined) {
    for (let value of values) {
      if (value != null && (value = +value) >= value) {
        ++count, add(value);
      }
    }
  } else {
    let index = -1;
    for (let value of values) {
      if ((value = valueof(value, ++index, values)) != null && (value = +value) >= value) {
        ++count, add(value);
      }
    }
  }
  if (count) {
    if (nan) return NaN;
    if (infinity) return infinity > 0 ? Infinity : -Infinity;
    return (sum / count) * Math.pow(2, scale);
  }
}
