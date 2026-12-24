import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import {
  createPieceQueue,
  drawNextPiece,
  getPreviewPieces,
  PREVIEW_COUNT,
  restorePieceQueue,
} from "../src/queue.ts";
import { parseSeedWordsHex } from "../src/randomiser.ts";

type QueueSeedFixture = {
  seed_words_hex: readonly [string, string, string, string];
  first_bag: string;
  second_bag: string;
  state_after_first_bag: string[];
  first_fourteen_draws: string;
};

type QueueFixture = {
  randomiser_version: string;
  preview_count: number;
  seeds: Record<string, QueueSeedFixture>;
};

const fixture = JSON.parse(
  readFileSync(new URL("../../../docs/fixtures/queue-sprint40-v0.1.json", import.meta.url), "utf8"),
) as QueueFixture;

test("queue fixture targets the frozen randomiser and preview count", () => {
  assert.equal(fixture.randomiser_version, "xoshiro128ss-fy-v1");
  assert.equal(fixture.preview_count, PREVIEW_COUNT);
});

for (const [name, vector] of Object.entries(fixture.seeds)) {
  test(`${name}: initial queue is one complete golden bag and snapshots PRNG state`, () => {
    const queue = createPieceQueue(vector.seed_words_hex);
    assert.equal(queue.pending.join(""), vector.first_bag);
    assert.deepEqual(queue.randomState, vector.state_after_first_bag);
    assert.equal(new Set(queue.pending).size, 7);
  });

  test(`${name}: fourteen draws preserve complete bag order across preview refills`, () => {
    let queue = createPieceQueue(vector.seed_words_hex);
    let actual = "";
    for (let index = 0; index < 14; index += 1) {
      const result = drawNextPiece(queue);
      actual += result.piece;
      queue = result.queue;
      assert.ok(queue.pending.length >= PREVIEW_COUNT);
      assert.equal(getPreviewPieces(queue).length, PREVIEW_COUNT);
    }
    assert.equal(actual, vector.first_fourteen_draws);
    assert.equal(actual, vector.first_bag + vector.second_bag);
  });
}

test("preview reads are non-mutating and expose only the first five queued pieces", () => {
  const vector = fixture.seeds.seed_a;
  const queue = createPieceQueue(vector.seed_words_hex);
  const before = structuredClone(queue);
  assert.deepEqual(getPreviewPieces(queue), [...vector.first_bag.slice(0, PREVIEW_COUNT)]);
  assert.deepEqual(queue, before);
});

test("draw is immutable and an empty-hold draw replenishes the preview minimum", () => {
  const vector = fixture.seeds.seed_a;
  const queue = createPieceQueue(vector.seed_words_hex);
  const before = structuredClone(queue);
  const result = drawNextPiece(queue);
  assert.deepEqual(queue, before);
  assert.equal(result.piece, vector.first_bag[0]);
  assert.equal(result.queue.pending.length, 6);
  assert.ok(result.queue.pending.length >= PREVIEW_COUNT);
});

test("drawing at the preview threshold appends exactly one whole next bag", () => {
  const vector = fixture.seeds.seed_a;
  let queue = createPieceQueue(vector.seed_words_hex);
  queue = drawNextPiece(queue).queue;
  queue = drawNextPiece(queue).queue;
  assert.equal(queue.pending.length, PREVIEW_COUNT);
  const result = drawNextPiece(queue);
  assert.equal(result.queue.pending.length, 11);
  assert.equal(
    result.queue.pending.join(""),
    vector.first_bag.slice(3) + vector.second_bag,
  );
});

test("serialised queue snapshots restore the same future draw sequence", () => {
  const vector = fixture.seeds.seed_a;
  let queue = createPieceQueue(vector.seed_words_hex);
  for (let index = 0; index < 3; index += 1) queue = drawNextPiece(queue).queue;

  const restored = restorePieceQueue(JSON.parse(JSON.stringify(queue)));
  const originalNext = drawNextPiece(queue);
  const restoredNext = drawNextPiece(restored);
  assert.deepEqual(restoredNext, originalNext);
});

test("invalid queue states and seed snapshots are rejected", () => {
  const vector = fixture.seeds.seed_a;
  const valid = createPieceQueue(vector.seed_words_hex);
  assert.throws(() => restorePieceQueue({ ...valid, pending: ["I", "X", "J", "L", "O"] }));
  assert.throws(() => restorePieceQueue({ ...valid, pending: ["I", "J", "L", "O"] }));
  assert.throws(() => restorePieceQueue({
    ...valid,
    randomState: ["00000000", "00000000", "00000000", "00000000"],
  }));
  assert.throws(() => parseSeedWordsHex(["00000000", "00000000", "00000000", "00000000"]));
});
