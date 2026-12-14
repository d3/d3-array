import assert from "node:assert";
import {runInNewContext} from "node:vm";
import {it} from "vitest";
import {cross} from "d3-array";

it("cross() returns an empty array", () => {
  assert.deepStrictEqual(cross(), []);
});

it("cross([]) returns an empty array", () => {
  assert.deepStrictEqual(cross([]), []);
});

it("cross([1, 2], []) returns an empty array", () => {
  assert.deepStrictEqual(cross([1, 2], []), []);
});

it("cross({length: weird}) returns an empty array", () => {
  assert.deepStrictEqual(cross({length: NaN}), []);
  assert.deepStrictEqual(cross({length: 0.5}), []);
  assert.deepStrictEqual(cross({length: -1}), []);
  assert.deepStrictEqual(cross({length: undefined}), []);
});

it("cross(...strings) returns the expected result", () => {
  assert.deepStrictEqual(cross("foo", "bar", (a, b) => a + b), ["fb", "fa", "fr", "ob", "oa", "or", "ob", "oa", "or"]);
});

it("cross uses string iterator elements in each dimension", () => {
  const characters = "a\u{1D11E}b";
  const reduce = (d, s) => d + s;
  assert.deepStrictEqual(cross(characters, [1, 2]), cross([...characters], [1, 2]));
  assert.deepStrictEqual(cross([1, 2], new String(characters), reduce), cross([1, 2], [...characters], reduce));
  assert.deepStrictEqual(cross("e\u0301", [1]), [["e", 1], ["\u0301", 1]]);
});

it("cross uses foreign string and array-like iterators while supporting indexed inputs", () => {
  const foreign = runInNewContext('new String("\\u{1D11E}")');
  assert.deepStrictEqual(cross(foreign), [["\u{1D11E}"]]);
  assert.deepStrictEqual(cross({0: "indexed", length: 1, *[Symbol.iterator]() { yield "iterated"; }}), [["iterated"]]);
  assert.deepStrictEqual(cross({0: "indexed", length: 1}, Uint8Array.of(2)), [["indexed", 2]]);
});

it("cross(a) returns the expected result", () => {
  assert.deepStrictEqual(cross([1, 2]), [[1], [2]]);
});

it("cross(a, b) returns Cartesian product a×b", () => {
  assert.deepStrictEqual(cross([1, 2], ["x", "y"]), [[1, "x"], [1, "y"], [2, "x"], [2, "y"]]);
});

it("cross(a, b, c) returns Cartesian product a×b×c", () => {
  assert.deepStrictEqual(cross([1, 2], [3, 4], [5, 6, 7]), [
    [1, 3, 5],
    [1, 3, 6],
    [1, 3, 7],
    [1, 4, 5],
    [1, 4, 6],
    [1, 4, 7],
    [2, 3, 5],
    [2, 3, 6],
    [2, 3, 7],
    [2, 4, 5],
    [2, 4, 6],
    [2, 4, 7]
  ]);
});

it("cross(a, b, f) invokes the specified function for each pair", () => {
  assert.deepStrictEqual(cross([1, 2], ["x", "y"], (a, b) => a + b), ["1x", "1y", "2x", "2y"]);
});

it("cross(a, b, c, f) invokes the specified function for each triple", () => {
  assert.deepStrictEqual(cross([1, 2], [3, 4], [5, 6, 7], (a, b, c) => a + b + c), [9, 10, 11, 10, 11, 12, 10, 11, 12, 11, 12, 13]);
});

it("cross(a, b) returns Cartesian product a×b of generators", () => {
  assert.deepStrictEqual(cross(generate(1, 2), generate("x", "y")), [[1, "x"], [1, "y"], [2, "x"], [2, "y"]]);
});

function* generate(...values) {
  yield* values;
}
