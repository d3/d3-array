export default function reduce(values, reducer, value) {
  if (typeof reducer !== "function") throw new TypeError("reducer is not a function");
  let index = 0;
  const hasInitial = arguments.length >= 3;
  for (const next of values) {
    value = index || hasInitial ? reducer(value, next, index, values) : next;
    ++index;
  }
  return value;
}
