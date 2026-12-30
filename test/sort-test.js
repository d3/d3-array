import assert from "node:assert";
import {it} from "vitest";
import {ascending, descending, sort} from "d3-array";

it("sort(values) returns a sorted copy", () => {
  const input = [1, 3, 2, 5, 4];
  assert.deepStrictEqual(sort(input), [1, 2, 3, 4, 5]);
  assert.deepStrictEqual(input, [1, 3, 2, 5, 4]); // does not mutate
});

it("sort(values) defaults to ascending, not lexicographic", () => {
  const input = [1, "10", 2];
  assert.deepStrictEqual(sort(input), [1, 2, "10"]);
});

// Per ECMAScript specification §23.1.3.27.1, undefined values are not passed to
// the comparator; they are always put at the end of the sorted array.
// https://262.ecma-international.org/12.0/#sec-sortcompare
it("sort(values) puts non-orderable values last, followed by undefined", () => {
  const date = new Date(NaN);
  const input = [undefined, 1, null, 0, NaN, "10", date, 2];
  assert.deepStrictEqual(sort(input), [0, 1, 2, "10", null, NaN, date, undefined]);
});

it("sort(numbers) puts NaN last", () => {
  assert.deepStrictEqual(sort([3, NaN, -Infinity, 1, Infinity, -1, NaN, 2]), [-Infinity, -1, 1, 2, 3, Infinity, NaN, NaN]);
  assert.deepStrictEqual(sort([3, NaN, 1, 2], ascending), [1, 2, 3, NaN]);
  assert.deepStrictEqual(sort([3, NaN, -Infinity, 1, Infinity, -1, NaN, 2], descending), [Infinity, 3, 2, 1, -1, -Infinity, NaN, NaN]);
  assert.deepStrictEqual(sort([NaN, NaN], descending), [NaN, NaN]);
});

it("sort(values, comparator) puts non-orderable values last, followed by undefined", () => {
  const date = new Date(NaN);
  const input = [undefined, 1, null, 0, NaN, "10", date, 2];
  assert.deepStrictEqual(sort(input, ascending), [0, 1, 2, "10", null, NaN, date, undefined]);
  assert.deepStrictEqual(sort(input, descending), ["10", 2, 1, 0, null, NaN, date, undefined]);
});

// However we don't implement this spec when using an accessor
it("sort(values, accessor) puts non-orderable values last", () => {
  const date = new Date(NaN);
  const input = [undefined, 1, null, 0, NaN, "10", date, 2];
  assert.deepStrictEqual(sort(input, d => d), [0, 1, 2, "10", undefined, null, NaN, date]);
  assert.deepStrictEqual(sort(input, d => d && -d), ["10", 2, 1, 0, undefined, null, NaN, date]);
});

it("sort(dates) sorts dates, and returns the same dates", () => {
  const a = new Date(2001, 0, 1), b = new Date(2000, 0, 1), c = new Date(NaN), d = new Date(2000, 6, 1);
  const sorted = sort([a, undefined, b, null, c, d]);
  assert.deepStrictEqual(sorted, [b, d, a, null, c, undefined]);
  assert.strictEqual(sorted[0], b);
  assert.deepStrictEqual(sort([a, b, 0, d]), [0, b, d, a]);
  assert.deepStrictEqual(sort([0, a, b, d]), [0, b, d, a]);
  assert.deepStrictEqual(sort([null, a, b, d]), [b, d, a, null]);
  assert.deepStrictEqual(sort([a, b, d], ascending), [b, d, a]);
  assert.deepStrictEqual(sort([a, b, d], descending), [a, d, b]);
});

it("sort(values, ...accessors) sorts by dates", () => {
  const a = {date: new Date(2001, 0, 1), name: "a"};
  const b = {date: new Date(2000, 0, 1), name: "b"};
  const c = {date: new Date(NaN), name: "c"};
  const d = {date: new Date(2000, 0, 1), name: "d"};
  const e = {date: null, name: "e"};
  assert.deepStrictEqual(sort([a, b, c, d], (d) => d.date), [b, d, a, c]);
  assert.deepStrictEqual(sort([a, d, c, b], (d) => d.date, (d) => d.name), [b, d, a, c]);
  assert.deepStrictEqual(sort([a, d, c, b], (d) => d.name > "b", (d) => d.date), [b, a, d, c]);
  assert.strictEqual(sort([a, b, c, d], (d) => d.date)[0].date, b.date);
  assert.deepStrictEqual(sort([e, a, b, c, d], (d) => d.date), [b, d, a, e, c]);
  assert.deepStrictEqual(sort([a, e, b, c, d], (d) => d.date), [b, d, a, e, c]);
  assert.deepStrictEqual(sort([a, {date: 0}, b], (d) => d.date).map((d) => +d.date), [0, +b.date, +a.date]);
});

it("sort(values, accessor) uses the specified accessor in natural order", () => {
  assert.deepStrictEqual(sort([1, 3, 2, 5, 4], d => d), [1, 2, 3, 4, 5]);
  assert.deepStrictEqual(sort([1, 3, 2, 5, 4], d => -d), [5, 4, 3, 2, 1]);
});

it("sort(values, ...accessors) accepts multiple accessors", () => {
  assert.deepStrictEqual(sort([[1, 0], [2, 1], [2, 0], [1, 1], [3, 0]], ([x]) => x, ([, y]) => y), [[1, 0], [1, 1], [2, 0], [2, 1], [3, 0]]);
  assert.deepStrictEqual(sort([{x: 1, y: 0}, {x: 2, y: 1}, {x: 2, y: 0}, {x: 1, y: 1}, {x: 3, y: 0}], ({x}) => x, ({y}) => y), [{x: 1, y: 0}, {x: 1, y: 1}, {x: 2, y: 0}, {x: 2, y: 1}, {x: 3, y: 0}]);
});

it("sort(values, comparator) uses the specified comparator", () => {
  assert.deepStrictEqual(sort([1, 3, 2, 5, 4], descending), [5, 4, 3, 2, 1]);
});

it("sort(values) returns an array", () => {
  assert.strictEqual(Array.isArray(sort(Uint8Array.of(1, 2))), true);
});

it("sort(values) accepts an iterable", () => {
  assert.deepStrictEqual(sort(new Set([1, 3, 2, 1, 2])), [1, 2, 3]);
  assert.deepStrictEqual(sort((function*() { yield* [1, 3, 2, 5, 4]; })()), [1, 2, 3, 4, 5]);
  assert.deepStrictEqual(sort(Uint8Array.of(1, 3, 2, 5, 4)), [1, 2, 3, 4, 5]);
});

it("sort(values) enforces that values is iterable", () => {
  assert.throws(() => sort({}), {name: "TypeError", message: /is not iterable/});
});

it("sort(values, comparator) enforces that comparator is a function", () => {
  assert.throws(() => sort([], {}), {name: "TypeError", message: /is not a function/});
  assert.throws(() => sort([], null), {name: "TypeError", message: /is not a function/});
});

it("sort(values) does not skip sparse elements", () => {
  assert.deepStrictEqual(sort([, 1, 2,, ]), [1, 2, undefined, undefined]);
});
