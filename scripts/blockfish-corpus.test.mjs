import assert from "node:assert/strict";
import test from "node:test";
import { buildDeterministicBlockfishCorpus } from "./blockfish-corpus.mjs";
import { validateBenchmarkPosition } from "./blockfish-benchmark.mjs";

test("builds a repeatable three-seed corpus from canonical 100L Cheese replays", () => {
  const options = { positionsPerSeed: 1, maxLocksPerSeed: 12 };
  const first = buildDeterministicBlockfishCorpus(options);
  const second = buildDeterministicBlockfishCorpus(options);

  assert.equal(first.positions.length, 3);
  assert.equal(first.seedRuns.length, 3);
  assert.deepEqual(first, second);
  assert.deepEqual(first.seedRuns.map((run) => run.positions), [1, 1, 1]);

  for (const entry of first.positions) {
    const position = validateBenchmarkPosition(entry.position);
    assert.equal(position.mode, "cheese-race");
    assert.equal(position.target, 100);
    assert.equal(position.holdUsedThisPiece, false);
    assert.equal(entry.source.traceType, "synthetic-deterministic-inputs");
    assert.equal(entry.source.lockNumber, 1);
    assert.equal(position.boardRowsBottomUp.length, 40);
  }
});
