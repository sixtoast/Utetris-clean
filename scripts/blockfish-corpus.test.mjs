import test from "node:test";
import assert from "node:assert/strict";

import { validateBenchmarkPosition } from "./blockfish-benchmark.mjs";
import {
  BLOCKFISH_CORPUS_POLICY,
  DEFAULT_BENCHMARK_SEEDS,
  generateBlockfishBenchmarkCorpus,
} from "./generate-blockfish-benchmark-corpus.mjs";

test("generates 30 valid deterministic 100L positions across three seeds", () => {
  const corpus = generateBlockfishBenchmarkCorpus();

  assert.equal(corpus.positions.length, 30);
  assert.equal(corpus.seeds.length, 3);
  assert.equal(corpus.positionsPerSeed, 10);
  assert.equal(corpus.policyVersion, BLOCKFISH_CORPUS_POLICY);

  const ids = new Set();
  for (const seed of corpus.seeds) {
    const positions = corpus.positions.filter((position) => position.source.seedId === seed.seedId);
    assert.equal(positions.length, 10);
    assert.deepEqual(positions.map((position) => position.source.lockIndex), [0,1,2,3,4,5,6,7,8,9]);
  }

  for (const position of corpus.positions) {
    assert.equal(ids.has(position.positionId), false);
    ids.add(position.positionId);
    assert.equal(position.source.generator, BLOCKFISH_CORPUS_POLICY);
    assert.equal(position.utetrisRefill.rowsTarget, 100);
    assert.equal(
      position.utetrisRefill.rowsGenerated - position.utetrisRefill.rowsCleared,
      10,
    );
    const validated = validateBenchmarkPosition(position);
    assert.equal(validated.visibleGarbageRows, 10);
    assert.equal(
      validated.boardRowsBottomUp[0].indexOf("."),
      position.utetrisRefill.holes[position.utetrisRefill.rowsGenerated - 1],
    );
  }
});

test("corpus generation is deterministic for the same seeds and sample count", () => {
  const options = {
    seeds: DEFAULT_BENCHMARK_SEEDS,
    positionsPerSeed: 2,
  };
  const first = generateBlockfishBenchmarkCorpus(options);
  const second = generateBlockfishBenchmarkCorpus(options);
  assert.deepEqual(first, second);
});
