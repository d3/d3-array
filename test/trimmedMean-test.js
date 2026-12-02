import assert from "node:assert";
import {it} from "vitest";
import {trimmedMean} from "d3-array";

it("trimmedMean(array) trims the tails", () => {
  assert.strictEqual(trimmedMean([1, 2, 3, 4, 5, 100], 0.2), 3.5);
  assert.strictEqual(trimmedMean([1, 2, 3, 4, 5, 100], 0), 19.166666666666668);
});

it("trimmedMean(array) defaults to trimming 10%", () => {
  // 10 values, floor(10 * 0.1) = 1 removed from each end
  assert.strictEqual(trimmedMean([1, 2, 3, 4, 5, 6, 7, 8, 9, 1000]), 5.5);
});

it("trimmedMean(array) ignores null, undefined and NaN", () => {
  assert.strictEqual(trimmedMean([1, 2, 3, 4, 5, NaN], 0.2), 3);
  assert.strictEqual(trimmedMean([null, 1, 2, 3, undefined], 0.2), 2);
});

it("trimmedMean(array) returns undefined when there are no observed values", () => {
  assert.strictEqual(trimmedMean([]), undefined);
  assert.strictEqual(trimmedMean([null, undefined, NaN]), undefined);
});

it("trimmedMean(array) rejects invalid p", () => {
  assert.throws(() => trimmedMean([1, 2, 3], -0.1), RangeError);
  assert.throws(() => trimmedMean([1, 2, 3], 0.5), RangeError);
});

it("trimmedMean(array) handles a single value", () => {
  assert.strictEqual(trimmedMean([42]), 42);
  assert.strictEqual(trimmedMean([42], 0.4), 42);
});
