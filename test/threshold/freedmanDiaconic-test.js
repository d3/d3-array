import assert from "node:assert";
import {it} from "vitest";
import {thresholdFreedmanDiaconis} from "../../src/index.js";

it("thresholdFreedmanDiaconis(values, min, max) returns the expected result", () => {
  assert.strictEqual(thresholdFreedmanDiaconis([4, 3, 2, 1, NaN], 1, 4), 2);
});

it("thresholdFreedmanDiaconis(values, min, max) handles values with zero deviation", () => {
  assert.strictEqual(thresholdFreedmanDiaconis([1, 1, 1, 1], 1, 4), 1);
});

it("thresholdFreedmanDiaconis(values, min, max) handles single-value arrays", () => {
  assert.strictEqual(thresholdFreedmanDiaconis([1], 1, 4), 1);
});

it("thresholdFreedmanDiaconis(values, min, max) handles empty arrays", () => {
  assert.strictEqual(thresholdFreedmanDiaconis([], 1, 4), 1);
});

it("thresholdFreedmanDiaconis avoids overflow when doubling the interquartile range", () => {
  const x = Number.MAX_VALUE;
  assert.strictEqual(thresholdFreedmanDiaconis([0, 0, x, x], 0, x), 1);
});

it("thresholdFreedmanDiaconis handles finite endpoints whose difference overflows", () => {
  const x = Number.MAX_VALUE;
  assert.strictEqual(thresholdFreedmanDiaconis([-x, -x / 2, 0, x / 2, x], -x, x), 2);
  assert.strictEqual(thresholdFreedmanDiaconis([-x, x], -x, x), 2);
});
