import assert from "node:assert";
import {it} from "vitest";
import {bin, thresholdScott} from "../../src/index.js";

it("thresholdScott(values, min, max) returns the expected result", () => {
  assert.strictEqual(thresholdScott([4, 3, 2, 1, NaN], 1, 4), 2);
});

it("thresholdScott(values, min, max) is invariant to large and small scales", () => {
  for (const k of [1e200, 1e-200]) {
    const values = [k, 2 * k, 3 * k, 4 * k];
    assert.strictEqual(thresholdScott([null, NaN, ...values], k, 4 * k), 2);
    assert.deepStrictEqual(bin().thresholds(thresholdScott)(values).map(d => d.length), [1, 2, 1]);
  }
});

it("thresholdScott(values, min, max) handles a range wider than Number.MAX_VALUE", () => {
  const m = Number.MAX_VALUE;
  assert.strictEqual(thresholdScott([-m, -m / 2, 0, m / 2, m], -m, m), 2);
});

it("thresholdScott(values, min, max) handles values with zero deviation", () => {
  assert.strictEqual(thresholdScott([1, 1, 1, 1], 1, 4), 1);
});

it("thresholdScott(values, min, max) handles single-value arrays", () => {
  assert.strictEqual(thresholdScott([1], 1, 4), 1);
});

it("thresholdScott(values, min, max) handles empty arrays", () => {
  assert.strictEqual(thresholdScott([], 1, 4), 1);
});
