import assert from "node:assert";
import {it} from "vitest";
import {deviation} from "d3-array";

it("deviation(array) returns the standard deviation of the specified numbers", () => {
  assert.strictEqual(deviation([1, 1, 1, 1, 1]), 0);
  assert.strictEqual(deviation([5, 1, 2, 3, 4]), Math.sqrt(2.5));
  assert.strictEqual(deviation([20, 3]), Math.sqrt(144.5));
  assert.strictEqual(deviation([3, 20]), Math.sqrt(144.5));
});

it("deviation(array) ignores null, undefined and NaN", () => {
  assert.strictEqual(deviation([NaN, 1, 2, 3, 4, 5]), Math.sqrt(2.5));
  assert.strictEqual(deviation([1, 2, 3, 4, 5, NaN]), Math.sqrt(2.5));
  assert.strictEqual(deviation([10, null, 3, undefined, 5, NaN]), Math.sqrt(13));
});

it("deviation(array) can handle large numbers without overflowing", () => {
  assert.strictEqual(deviation([Number.MAX_VALUE, Number.MAX_VALUE]), 0);
  assert.strictEqual(deviation([-Number.MAX_VALUE, -Number.MAX_VALUE]), 0);
});

it("deviation(array) returns undefined if the array has fewer than two numbers", () => {
  assert.strictEqual(deviation([1]), undefined);
  assert.strictEqual(deviation([]), undefined);
  assert.strictEqual(deviation([null]), undefined);
  assert.strictEqual(deviation([undefined]), undefined);
  assert.strictEqual(deviation([NaN]), undefined);
  assert.strictEqual(deviation([NaN, NaN]), undefined);
});

it("deviation(array, f) returns the deviation of the specified numbers", () => {
  assert.strictEqual(deviation([5, 1, 2, 3, 4].map(box), unbox), Math.sqrt(2.5));
  assert.strictEqual(deviation([20, 3].map(box), unbox), Math.sqrt(144.5));
  assert.strictEqual(deviation([3, 20].map(box), unbox), Math.sqrt(144.5));
});

it("deviation(array, f) ignores null, undefined and NaN", () => {
  assert.strictEqual(deviation([NaN, 1, 2, 3, 4, 5].map(box), unbox), Math.sqrt(2.5));
  assert.strictEqual(deviation([1, 2, 3, 4, 5, NaN].map(box), unbox), Math.sqrt(2.5));
  assert.strictEqual(deviation([10, null, 3, undefined, 5, NaN].map(box), unbox), Math.sqrt(13));
});

it("deviation(array, f) can handle large numbers without overflowing", () => {
  assert.strictEqual(deviation([Number.MAX_VALUE, Number.MAX_VALUE].map(box), unbox), 0);
  assert.strictEqual(deviation([-Number.MAX_VALUE, -Number.MAX_VALUE].map(box), unbox), 0);
});

it("deviation(array, f) returns undefined if the array has fewer than two numbers", () => {
  assert.strictEqual(deviation([1].map(box), unbox), undefined);
  assert.strictEqual(deviation([].map(box), unbox), undefined);
  assert.strictEqual(deviation([null].map(box), unbox), undefined);
  assert.strictEqual(deviation([undefined].map(box), unbox), undefined);
  assert.strictEqual(deviation([NaN].map(box), unbox), undefined);
  assert.strictEqual(deviation([NaN, NaN].map(box), unbox), undefined);
});

it("deviation handles scales where the variance is not representable", () => {
  for (const scale of [1e-200, 1e200]) {
    assert.ok(Math.abs(deviation([scale, 2 * scale, 3 * scale]) / scale - 1) < 1e-14);
  }
  assert.strictEqual(deviation([-1.7e308, 1.7e308]), Infinity);
});

it("deviation rescales a single pass through an iterable", () => {
  const values = [0, 1.7e308].values();
  assert.ok(Math.abs(deviation(values, d => d) / 1.7e308 - Math.SQRT1_2) < 1e-14);
});

function box(value) {
  return {value: value};
}

function unbox(box) {
  return box.value;
}
