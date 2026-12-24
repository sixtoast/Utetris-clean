import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import {
  generateBags,
  parseSeedWordsHex,
  Xoshiro128StarStar,
  boundedUint32,
  type SeedWordsHex,
} from "../src/randomiser.ts";

type SeedFixture = {
  seed_words_hex: SeedWordsHex;
  first_8_prng_outputs_hex: string[];
  first_10_bags: string[];
};

type RandomiserFixture = {
  randomiser_version: string;
  seeds: Record<string, SeedFixture>;
};

const fixture = JSON.parse(
  readFileSync(new URL("../../../docs/fixtures/sprint40-v0.1.json", import.meta.url), "utf8"),
) as RandomiserFixture;

test("fixture targets the expected randomiser version", () => {
  assert.equal(fixture.randomiser_version, "xoshiro128ss-fy-v1");
});

for (const [name, vector] of Object.entries(fixture.seeds)) {
  test(`${name}: first eight xoshiro128** outputs match the golden vector`, () => {
    const random = new Xoshiro128StarStar(parseSeedWordsHex(vector.seed_words_hex));
    const actual = Array.from({ length: 8 }, () =>
      random.nextUint32().toString(16).padStart(8, "0"),
    );
    assert.deepEqual(actual, vector.first_8_prng_outputs_hex);
  });

  test(`${name}: first ten Fisher–Yates bags match the golden vector`, () => {
    const actual = generateBags(vector.seed_words_hex, 10).map((bag) => bag.join(""));
    assert.deepEqual(actual, vector.first_10_bags);
    for (const bag of actual) {
      assert.equal(bag.length, 7);
      assert.equal(new Set(bag).size, 7);
      assert.deepEqual([...bag].sort(), [..."IJLOSTZ"].sort());
    }
  });
}

test("invalid seed encodings and the all-zero state are rejected", () => {
  assert.throws(() => parseSeedWordsHex(["00000000", "00000000", "00000000"]));
  assert.throws(() => parseSeedWordsHex(["00000000", "00000000", "00000000", "0000000G"]));
  assert.throws(() => parseSeedWordsHex(["00000000", "00000000", "00000000", "00000000"]));
});

test("invalid bounded-sampling limits are rejected", () => {
  const random = new Xoshiro128StarStar([1, 2, 3, 4]);
  assert.throws(() => random.bounded(0));
  assert.throws(() => random.bounded(1.5));
  assert.throws(() => random.bounded(0x1_0000_0001));
});

test("bounded sampling rejects values outside the unbiased limit", () => {
  const draws = [0xffff_ffff, 8];
  let calls = 0;
  const actual = boundedUint32(() => draws[calls++], 7);
  assert.equal(actual, 1);
  assert.equal(calls, 2);
});
