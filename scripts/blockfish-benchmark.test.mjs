import test from "node:test";
import assert from "node:assert/strict";
import {
  decodeBlockfishResponse,
  fingerprintBenchmarkPosition,
  encodeBytesField,
  encodeVarintField,
  runBlockfish,
  validateBenchmarkPosition,
} from "./blockfish-benchmark.mjs";

function positionFixture() {
  const garbage = "GGGG.GGGGG";
  const rows = Array.from({ length: 40 }, (_, index) => index < 10 ? garbage : "..........");
  return {
    schemaVersion: 1,
    positionId: "fixture-100l-aligned-hole",
    mode: "cheese-race",
    target: 100,
    ruleset: "guideline-srs",
    holdUsedThisPiece: false,
    activePiece: "I",
    previewPieces: ["T", "O", "S", "Z"],
    holdPiece: null,
    boardRowsBottomUp: [...rows],
    garbageMaskRowsBottomUp: [...rows],
  };
}

function zigzag(value) {
  const n = BigInt(value);
  return n >= 0n ? n << 1n : ((-n) << 1n) - 1n;
}

function responseFixture() {
  const greeting = encodeBytesField(1, encodeBytesField(1, "blockfish-test"));
  const stats = Buffer.concat([
    encodeVarintField(1, 1234),
    encodeVarintField(2, 56),
    encodeVarintField(3, 78),
  ]);
  const suggestion = Buffer.concat([
    encodeVarintField(1, zigzag(3)),
    encodeBytesField(2, Buffer.from([4, 2, 6])),
  ]);
  const analysis = Buffer.concat([
    encodeVarintField(1, 1),
    encodeBytesField(2, stats),
    encodeBytesField(3, suggestion),
  ]);
  return {
    greeting,
    finished: encodeBytesField(2, analysis),
  };
}

function mockServiceSource(greetingBase64, resultBase64) {
  return `
const greeting = Buffer.from("${greetingBase64}", "base64");
const result = Buffer.from("${resultBase64}", "base64");
function readVarint(buffer, start) {
  let value = 0, shift = 0, offset = start;
  while (offset < buffer.length) {
    const byte = buffer[offset++];
    value |= (byte & 127) << shift;
    if (!(byte & 128)) return { value, offset };
    shift += 7;
  }
  return null;
}
function frame(message) {
  const out = [];
  let n = message.length;
  while (n > 127) { out.push((n & 127) | 128); n >>>= 7; }
  out.push(n);
  return Buffer.concat([Buffer.from(out), message]);
}
process.stdout.write(frame(greeting));
let pending = Buffer.alloc(0);
let count = 0;
process.stdin.on("data", chunk => {
  pending = Buffer.concat([pending, chunk]);
  while (true) {
    const length = readVarint(pending, 0);
    if (!length || pending.length < length.offset + length.value) break;
    pending = pending.subarray(length.offset + length.value);
    count += 1;
    if (count === 2) {
      process.stdout.write(frame(result), () => process.exit(0));
    }
  }
});
`;
}

test("validates a canonical 100L post-lock Cheese position", () => {
  const position = validateBenchmarkPosition(positionFixture());
  assert.equal(position.bottomGarbageHoleColumn, 4);
  assert.equal(position.visibleGarbageRows, 10);
  assert.equal(position.occupiedRows, 10);
  assert.deepEqual(position.previewPieces, ["T", "O", "S", "Z"]);
});

test("rejects positions whose hold has already been used", () => {
  const position = positionFixture();
  position.holdUsedThisPiece = true;
  assert.throws(() => validateBenchmarkPosition(position), /hold-locked/);
});

test("rejects an empty row inside the occupied stack", () => {
  const position = positionFixture();
  position.boardRowsBottomUp[1] = "..........";
  position.garbageMaskRowsBottomUp[1] = "..........";
  assert.throws(() => validateBenchmarkPosition(position), /Empty row/);
});

test("rejects a bottom row that is not an original one-hole garbage row", () => {
  const position = positionFixture();
  position.boardRowsBottomUp[0] = "X.........";
  position.garbageMaskRowsBottomUp[0] = "..........";
  assert.throws(() => validateBenchmarkPosition(position), /one-hole original-garbage/);
});

test("decodes Blockfish suggestions, packed inputs and signed ratings", () => {
  const fixture = responseFixture();
  const decoded = decodeBlockfishResponse(fixture.finished);
  assert.equal(decoded.type, "finished");
  assert.equal(decoded.id, 1);
  assert.deepEqual(decoded.stats, { nodes: 1234, iterations: 56, timeTakenMillis: 78 });
  assert.equal(decoded.suggestions[0].rating, "3");
  assert.deepEqual(decoded.suggestions[0].inputs, ["hold", "cw", "hd"]);
  assert.deepEqual(decoded.suggestions[0].firstPlacementInputs, ["hold", "cw", "hd"]);
  assert.equal(decoded.suggestions[0].firstPlacementUsesHold, true);
  assert.deepEqual(decoded.suggestions[0].placements, [["hold", "cw", "hd"]]);
});

test("runs the protobuf service protocol against a deterministic mock process", async () => {
  const fixture = responseFixture();
  const source = mockServiceSource(
    fixture.greeting.toString("base64"),
    fixture.finished.toString("base64"),
  );
  const result = await runBlockfish(positionFixture(), {
    binary: process.execPath,
    args: ["-e", source],
    timeoutMs: 5_000,
    sourceRevision: "mock-blockfish-commit",
  });
  assert.equal(result.engine.version, "blockfish-test");
  assert.equal(result.engine.sourceRevision, "mock-blockfish-commit");
  assert.equal(result.position.bottomGarbageHoleColumn, 4);
  assert.equal(result.stats.reportedNodes, 1234);
  assert.equal(result.stats.reportedIterations, 56);
  assert.equal(result.frontierLimitReached, false);
  assert.equal(result.suggestions[0].rating, "3");
  assert.deepEqual(result.suggestions[0].firstPlacementInputs, ["hold", "cw", "hd"]);
  assert.equal(result.suggestions[0].firstPlacementUsesHold, true);
  assert.match(result.interpretation.objective, /current bottom row/);
});

test("fingerprints the exact normalized board, garbage provenance, queue and hold state", () => {
  const position = positionFixture();
  const validated = validateBenchmarkPosition(position);
  const fingerprint = fingerprintBenchmarkPosition(validated);

  assert.match(fingerprint, /^[a-f0-9]{64}$/);
  assert.equal(fingerprint, fingerprintBenchmarkPosition(validateBenchmarkPosition(position)));

  const changedPosition = positionFixture();
  changedPosition.boardRowsBottomUp[0] = "GGGGG.GGGG";
  changedPosition.garbageMaskRowsBottomUp[0] = "GGGGG.GGGG";
  assert.notEqual(
    fingerprint,
    fingerprintBenchmarkPosition(validateBenchmarkPosition(changedPosition)),
  );
});

test("validates exact 100L refill holes in their top-down generation order", () => {
  const position = positionFixture();
  const holes = Array.from({ length: 100 }, (_, index) => index % 10);
  position.boardRowsBottomUp = Array.from({ length: 40 }, (_, bottomY) => {
    if (bottomY >= 10) return "..........";
    const hole = holes[9 - bottomY];
    return Array.from({ length: 10 }, (_, column) => column === hole ? "." : "G").join("");
  });
  position.garbageMaskRowsBottomUp = [...position.boardRowsBottomUp];
  position.utetrisRefill = {
    holes,
    rowsGenerated: 10,
    rowsCleared: 0,
    rowsTarget: 100,
  };

  const validated = validateBenchmarkPosition(position);
  assert.equal(validated.utetrisRefill.rowsGenerated, 10);
  assert.equal(validated.visibleGarbageRows, 10);
  assert.equal(validated.boardRowsBottomUp[0].indexOf("."), 9);
  assert.equal(validated.boardRowsBottomUp[9].indexOf("."), 0);
});

test("rejects a refill cursor or hole sequence that does not match the board", () => {
  const wrongHole = positionFixture();
  wrongHole.utetrisRefill = {
    holes: Array(100).fill(4),
    rowsGenerated: 10,
    rowsCleared: 0,
    rowsTarget: 100,
  };
  wrongHole.utetrisRefill.holes[0] = 5;

  const wrongCursor = positionFixture();
  wrongCursor.utetrisRefill = {
    holes: Array(100).fill(4),
    rowsGenerated: 11,
    rowsCleared: 0,
    rowsTarget: 100,
  };

  assert.throws(() => validateBenchmarkPosition(wrongHole), /refill sequence/);
  assert.throws(() => validateBenchmarkPosition(wrongCursor), /cursor consistent/);
});

test("fingerprints the exact 100L refill cursor and hole sequence", () => {
  const first = positionFixture();
  first.utetrisRefill = {
    holes: Array(100).fill(4),
    rowsGenerated: 10,
    rowsCleared: 0,
    rowsTarget: 100,
  };
  const second = positionFixture();
  second.utetrisRefill = {
    holes: Array(100).fill(4),
    rowsGenerated: 11,
    rowsCleared: 1,
    rowsTarget: 100,
  };

  assert.notEqual(
    fingerprintBenchmarkPosition(validateBenchmarkPosition(first)),
    fingerprintBenchmarkPosition(validateBenchmarkPosition(second)),
  );
});
