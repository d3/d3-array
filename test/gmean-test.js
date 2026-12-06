import assert from "node:assert";
import {it} from "vitest";
import {gmean} from "d3-array";
import {OneTimeNumber} from "./OneTimeNumber.js";

it("gmean returns the geometric mean without overflowing or underflowing the product", () => {
  assert.strictEqual(gmean([2 ** 1000, 2 ** 1002]), 2 ** 1001);
  assert.strictEqual(gmean([2 ** -1000, 2 ** -1002]), 2 ** -1001);
  assert.strictEqual(gmean([1e300, 1e-300]), 1);
  assert.strictEqual(gmean([Number.MAX_VALUE, Number.MAX_VALUE]), Number.MAX_VALUE);
  assert.strictEqual(gmean([Number.MIN_VALUE]), Number.MIN_VALUE);
});

it("gmean accepts iterables, ignores missing values, and coerces each value once", () => {
  assert.strictEqual(gmean(new Set([null, undefined, NaN, "2", new OneTimeNumber(8)])), 4);
  assert.strictEqual(gmean([]), undefined);
  assert.strictEqual(gmean([null, NaN]), undefined);
});

it("gmean retains precision when a partial product is subnormal", () => {
  const expected = Math.sqrt(1.5) * 2 ** -537;
  assert.ok(Math.abs(gmean([2 ** -1022, 1.5 * 2 ** -52]) / expected - 1) < 1e-13);
});

it("gmean combines product chunks across a large change in scale", () => {
  assert.strictEqual(gmean([2 ** 800, 2 ** 800, 2 ** -800, 2 ** -800]), 1);
  assert.strictEqual(gmean([2 ** -800, 2 ** -800, 2 ** 800, 2 ** 800]), 1);
});

it("gmean passes the value, index and original iterable to the accessor", () => {
  const values = new Set(["first", "last"]);
  assert.strictEqual(gmean(values, (value, i, source) => {
    assert.strictEqual(source, values);
    assert.strictEqual(value, ["first", "last"][i]);
    return [1, 9][i];
  }), 3);
});

it("gmean preserves a common sign and is undefined over mixed signs", () => {
  assert.strictEqual(gmean([-1, -4]), -2);
  assert.ok(Number.isNaN(gmean([-1, 4])));
  assert.ok(Number.isNaN(gmean([4, -1])));
});

it("gmean handles zeros and infinities", () => {
  assert.strictEqual(gmean([0, 4]), 0);
  assert.strictEqual(gmean([-4, 0]), 0);
  assert.strictEqual(gmean([2, Infinity]), Infinity);
  assert.ok(Number.isNaN(gmean([0, Infinity])));
});
