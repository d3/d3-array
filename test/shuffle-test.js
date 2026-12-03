import assert from "node:assert";
import {it} from "vitest";
import {randomLcg} from "d3-random";
import {pairs, shuffler} from "d3-array";

it("shuffle(array) shuffles the array in-place", () => {
  const numbers = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
  const shuffle = shuffler(randomLcg(0.9051667019185816));
  assert.strictEqual(shuffle(numbers), numbers);
  assert(pairs(numbers).some(([a, b]) => a > b)); // shuffled
});

it("shuffler(random)(array) shuffles the array in-place", () => {
  const numbers = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
  const shuffle = shuffler(randomLcg(0.9051667019185816));
  assert.strictEqual(shuffle(numbers), numbers);
  assert.deepStrictEqual(numbers, [7, 4, 5, 3, 9, 0, 6, 1, 2, 8]);
});

it("shuffler(random)(array, start) shuffles the subset array[start:] in-place", () => {
  const numbers = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
  const shuffle = shuffler(randomLcg(0.9051667019185816));
  assert.strictEqual(shuffle(numbers, 4), numbers);
  assert.deepStrictEqual(numbers, [0, 1, 2, 3, 8, 7, 6, 4, 5, 9]);
});

it("shuffler(random)(array, start, end) shuffles the subset array[start:end] in-place", () => {
  const numbers = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
  const shuffle = shuffler(randomLcg(0.9051667019185816));
  assert.strictEqual(shuffle(numbers, 3, 8), numbers);
  assert.deepStrictEqual(numbers, [0, 1, 2, 5, 6, 3, 4, 7, 8, 9]);
});

for (const [start, end] of [[2, 0], [3, 2], [0.5, 2], [0, 1.5], [-1, 2], [0, 3], [NaN, 2], [0, Infinity], [Infinity, Infinity]]) {
  it(`shuffle(array, ${start}, ${end}) leaves an invalid range unchanged`, () => {
    const numbers = [0, 1];
    const shuffle = shuffler(() => assert.fail("should not consume randomness for an invalid range"));
    assert.strictEqual(shuffle(numbers, start, end), numbers);
    assert.deepStrictEqual(numbers, [0, 1]);
  });
}

it("shuffle(array, start, end) coerces numeric bounds", () => {
  const numbers = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
  const shuffle = shuffler(randomLcg(0.9051667019185816));
  assert.strictEqual(shuffle(numbers, "3", "8"), numbers);
  assert.deepStrictEqual(numbers, [0, 1, 2, 5, 6, 3, 4, 7, 8, 9]);
});
