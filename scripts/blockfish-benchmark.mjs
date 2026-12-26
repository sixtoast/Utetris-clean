#!/usr/bin/env node
/**
 * Optional offline adapter for the external Blockfish Cheese solver.
 *
 * This is a benchmark tool, not a runtime dependency. It speaks Blockfish's
 * length-delimited protobuf service protocol using Node built-ins only.
 */
import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { spawn } from "node:child_process";
import { pathToFileURL } from "node:url";

const PIECES = new Set(["I", "J", "L", "O", "S", "T", "Z"]);
const INPUTS = ["left", "right", "cw", "ccw", "hold", "sd", "hd"];
const DEFAULTS = { nodeLimit: 50_000, suggestionLimit: 32, maxPlacements: 5, timeoutMs: 120_000 };

function varint(value) {
  let n = BigInt(value);
  if (n < 0n) throw new RangeError("Protobuf varints must be non-negative");
  const bytes = [];
  while (n > 127n) {
    bytes.push(Number(n & 127n) | 128);
    n >>= 7n;
  }
  bytes.push(Number(n));
  return Buffer.from(bytes);
}

function fieldTag(number, wireType) {
  return varint((number << 3) | wireType);
}

export function encodeVarintField(number, value) {
  return Buffer.concat([fieldTag(number, 0), varint(value)]);
}

export function encodeBytesField(number, value) {
  const bytes = Buffer.isBuffer(value) ? value : Buffer.from(value, "utf8");
  return Buffer.concat([fieldTag(number, 2), varint(bytes.length), bytes]);
}

function encodeConfig(config) {
  const message = Buffer.concat([
    encodeVarintField(1, config.nodeLimit),
    encodeVarintField(3, config.suggestionLimit),
    encodeVarintField(4, config.maxPlacements),
  ]);
  return encodeBytesField(1, message);
}

function encodeAnalyze(position, id) {
  const snapshotFields = [];
  if (position.holdPiece) snapshotFields.push(encodeBytesField(1, position.holdPiece));
  snapshotFields.push(encodeBytesField(2, position.activePiece + position.previewPieces.slice(0, 4).join("")));
  for (const row of position.boardRowsBottomUp) snapshotFields.push(encodeBytesField(3, row));
  const snapshot = Buffer.concat(snapshotFields);
  const analyze = Buffer.concat([encodeVarintField(1, id), encodeBytesField(2, snapshot)]);
  return encodeBytesField(3, analyze);
}

export function fingerprintBenchmarkPosition(position) {
  const canonical = {
    schemaVersion: position.schemaVersion,
    positionId: position.positionId,
    mode: position.mode,
    target: position.target,
    ruleset: position.ruleset,
    holdUsedThisPiece: position.holdUsedThisPiece,
    activePiece: position.activePiece,
    previewPieces: position.previewPieces.slice(0, 4),
    holdPiece: position.holdPiece,
    boardRowsBottomUp: position.boardRowsBottomUp,
    garbageMaskRowsBottomUp: position.garbageMaskRowsBottomUp,
    utetrisRefill: position.utetrisRefill ?? null,
    source: position.source ?? null,
  };
  return createHash("sha256").update(JSON.stringify(canonical)).digest("hex");
}

function validateUtetrisRefill(position, visibleGarbageRows) {
  const refill = position.utetrisRefill;
  if (refill === undefined) return;
  if (!refill || typeof refill !== "object" || Array.isArray(refill) ||
      !Array.isArray(refill.holes) || refill.holes.length !== 100 ||
      refill.holes.some((hole) => !Number.isSafeInteger(hole) || hole < 0 || hole >= 10) ||
      refill.rowsTarget !== 100 ||
      !Number.isSafeInteger(refill.rowsGenerated) || refill.rowsGenerated < 1 || refill.rowsGenerated > 100 ||
      !Number.isSafeInteger(refill.rowsCleared) || refill.rowsCleared < 0 || refill.rowsCleared >= 100 ||
      refill.rowsGenerated - refill.rowsCleared !== visibleGarbageRows) {
    throw new RangeError("utetrisRefill must contain the exact 100-hole sequence and a cursor consistent with the remaining original-garbage rows");
  }

  const firstVisibleHoleIndex = refill.rowsGenerated - visibleGarbageRows;
  for (let bottomY = 0; bottomY < visibleGarbageRows; bottomY += 1) {
    const row = position.boardRowsBottomUp[bottomY];
    const mask = position.garbageMaskRowsBottomUp[bottomY];
    // Hole rows are generated top-to-bottom; bottom-up row zero is the newest visible row.
    const expectedHole = refill.holes[refill.rowsGenerated - 1 - bottomY];
    if ([...mask].filter((cell) => cell === "G").length !== 9 ||
        row !== mask || row.indexOf(".") !== expectedHole) {
      throw new RangeError(`Garbage row ${bottomY} does not match the recorded 100L refill sequence`);
    }
  }
  for (let bottomY = visibleGarbageRows; bottomY < 40; bottomY += 1) {
    if (position.garbageMaskRowsBottomUp[bottomY].includes("G")) {
      throw new RangeError("Original garbage rows must form one contiguous stack from the bottom of the 100L board");
    }
  }
}

export function validateBenchmarkPosition(position) {
  if (!position || typeof position !== "object" || Array.isArray(position)) {
    throw new TypeError("Position must be a JSON object");
  }
  if (position.schemaVersion !== 1) throw new RangeError("Unsupported Blockfish benchmark position schema");
  if (position.mode !== "cheese-race" || position.target !== 100) {
    throw new RangeError("Blockfish comparison is restricted to 100L Cheese Race positions");
  }
  if (typeof position.positionId !== "string" || !position.positionId.trim()) {
    throw new TypeError("positionId must be a non-empty string");
  }
  if (position.ruleset !== "guideline-srs") {
    throw new RangeError("Only Guideline SRS positions can be compared with Blockfish");
  }
  if (position.holdUsedThisPiece !== false) {
    throw new RangeError("Blockfish cannot represent a hold-locked current piece; export a post-lock position");
  }
  if (!PIECES.has(position.activePiece)) throw new TypeError("activePiece must be a valid tetromino");
  if (!Array.isArray(position.previewPieces) || position.previewPieces.length < 4 ||
      !position.previewPieces.every((piece) => PIECES.has(piece))) {
    throw new TypeError("At least four valid, exact preview pieces are required");
  }
  if (position.holdPiece !== null && !PIECES.has(position.holdPiece)) {
    throw new TypeError("holdPiece must be null or a valid tetromino");
  }
  const rows = position.boardRowsBottomUp;
  const maskRows = position.garbageMaskRowsBottomUp;
  if (!Array.isArray(rows) || rows.length !== 40 || !rows.every((row) => typeof row === "string" && /^[.GX]{10}$/.test(row))) {
    throw new TypeError("boardRowsBottomUp must contain exactly 40 ten-cell rows using '.', 'G' and 'X'");
  }
  if (!Array.isArray(maskRows) || maskRows.length !== 40 || !maskRows.every((row) => typeof row === "string" && /^[G.]{10}$/.test(row))) {
    throw new TypeError("garbageMaskRowsBottomUp must contain exactly 40 ten-cell rows using '.' and 'G'");
  }

  let topOccupiedRow = -1;
  for (let y = 0; y < 40; y += 1) {
    const row = rows[y];
    const mask = maskRows[y];
    if (row !== "..........") topOccupiedRow = y;
    if (row === "XXXXXXXXXX" || row === "GGGGGGGGGG" || !row.includes(".")) {
      throw new RangeError(`Row ${y} is already full; export a resolved post-lock position`);
    }
    for (let x = 0; x < 10; x += 1) {
      if (mask[x] === "G" && row[x] !== "G") {
        throw new RangeError(`Garbage provenance is missing at row ${y}, column ${x}`);
      }
      if (row[x] === "G" && mask[x] !== "G") {
        throw new RangeError(`Board contains unmarked garbage at row ${y}, column ${x}`);
      }
    }
    const garbageCells = [...mask].filter((cell) => cell === "G").length;
    if (garbageCells !== 0 && garbageCells !== 9) {
      throw new RangeError(`Garbage row ${y} must contain exactly nine original cells and one hole`);
    }
  }
  for (let y = 0; y < topOccupiedRow; y += 1) {
    if (rows[y] === "..........") {
      throw new RangeError(`Empty row ${y} inside the occupied stack is not comparable with Blockfish row compaction`);
    }
  }
  const bottomGarbage = maskRows[0];
  if ([...bottomGarbage].filter((cell) => cell === "G").length !== 9 || rows[0] !== bottomGarbage) {
    throw new RangeError("The bottom row must be an untouched one-hole original-garbage row");
  }

  const visibleGarbageRows = maskRows.filter((row) => row.includes("G")).length;
  validateUtetrisRefill(position, visibleGarbageRows);
  return {
    ...position,
    previewPieces: position.previewPieces.slice(0, 4),
    bottomGarbageHoleColumn: bottomGarbage.indexOf("."),
    occupiedRows: topOccupiedRow + 1,
    visibleGarbageRows,
  };
}

function readVarint(buffer, start) {
  let value = 0n;
  let shift = 0n;
  let offset = start;
  for (let index = 0; index < 10; index += 1) {
    if (offset >= buffer.length) return null;
    const byte = buffer[offset++];
    value |= BigInt(byte & 0x7f) << shift;
    if ((byte & 0x80) === 0) return { value, offset };
    shift += 7n;
  }
  throw new Error("Malformed protobuf varint");
}

function parseFields(buffer) {
  const fields = [];
  let offset = 0;
  while (offset < buffer.length) {
    const tag = readVarint(buffer, offset);
    if (!tag) throw new Error("Truncated protobuf tag");
    offset = tag.offset;
    const number = Number(tag.value >> 3n);
    const wire = Number(tag.value & 7n);
    if (number === 0) throw new Error("Invalid protobuf field number");
    if (wire === 0) {
      const item = readVarint(buffer, offset);
      if (!item) throw new Error("Truncated protobuf varint field");
      fields.push({ number, wire, value: item.value });
      offset = item.offset;
    } else if (wire === 2) {
      const length = readVarint(buffer, offset);
      if (!length) throw new Error("Truncated protobuf length");
      offset = length.offset;
      const size = Number(length.value);
      if (!Number.isSafeInteger(size) || size < 0 || offset + size > buffer.length) {
        throw new Error("Invalid protobuf field length");
      }
      fields.push({ number, wire, value: buffer.subarray(offset, offset + size) });
      offset += size;
    } else if (wire === 1 || wire === 5) {
      const size = wire === 1 ? 8 : 4;
      if (offset + size > buffer.length) throw new Error("Truncated fixed-width protobuf field");
      offset += size;
    } else {
      throw new Error(`Unsupported protobuf wire type ${wire}`);
    }
  }
  return fields;
}

function first(fields, number, wire) {
  return fields.find((field) => field.number === number && field.wire === wire)?.value;
}

function decodeStats(buffer) {
  const fields = parseFields(buffer);
  const number = (field) => field === undefined ? 0 : Number(field);
  return {
    nodes: number(first(fields, 1, 0)),
    iterations: number(first(fields, 2, 0)),
    timeTakenMillis: number(first(fields, 3, 0)),
  };
}

function decodeSuggestion(buffer) {
  const fields = parseFields(buffer);
  const encodedRating = first(fields, 1, 0) ?? 0n;
  const rating = (encodedRating >> 1n) ^ -(encodedRating & 1n);
  const inputs = [];
  for (const field of fields.filter((item) => item.number === 2)) {
    const values = field.wire === 0 ? [field.value] : (() => {
      const packed = [];
      let offset = 0;
      while (offset < field.value.length) {
        const value = readVarint(field.value, offset);
        if (!value) throw new Error("Truncated packed input list");
        packed.push(value.value);
        offset = value.offset;
      }
      return packed;
    })();
    for (const value of values) {
      const name = INPUTS[Number(value)];
      if (!name) throw new Error(`Unknown Blockfish input enum ${value}`);
      inputs.push(name);
    }
  }
  return {
    rating: rating.toString(),
    inputs,
    firstPlacementInputs: firstPlacementInputs(inputs),
    firstPlacementUsesHold: firstPlacementInputs(inputs).includes("hold"),
    placements: splitPlacements(inputs),
  };
}

function firstPlacementInputs(inputs) {
  const hardDrop = inputs.indexOf("hd");
  return hardDrop < 0 ? [] : inputs.slice(0, hardDrop + 1);
}

function splitPlacements(inputs) {
  const placements = [];
  let current = [];
  for (const input of inputs) {
    current.push(input);
    if (input === "hd") {
      placements.push(current);
      current = [];
    }
  }
  return placements;
}

export function decodeBlockfishResponse(buffer) {
  const fields = parseFields(buffer);
  const greeting = first(fields, 1, 2);
  if (greeting) {
    const greetingFields = parseFields(greeting);
    return { type: "greeting", version: first(greetingFields, 1, 2)?.toString("utf8") ?? "" };
  }
  const finished = first(fields, 2, 2);
  if (finished) {
    const analysisFields = parseFields(finished);
    const id = Number(first(analysisFields, 1, 0) ?? 0n);
    const statsBytes = first(analysisFields, 2, 2);
    const suggestions = analysisFields
      .filter((field) => field.number === 3 && field.wire === 2)
      .map((field) => decodeSuggestion(field.value));
    return {
      type: "finished",
      id,
      stats: statsBytes ? decodeStats(statsBytes) : { nodes: 0, iterations: 0, timeTakenMillis: 0 },
      suggestions,
    };
  }
  throw new Error("Unknown Blockfish response message");
}

async function* readDelimitedMessages(stream) {
  let buffer = Buffer.alloc(0);
  for await (const chunk of stream) {
    buffer = buffer.length ? Buffer.concat([buffer, chunk]) : Buffer.from(chunk);
    while (true) {
      const length = readVarint(buffer, 0);
      if (!length) break;
      const size = Number(length.value);
      if (!Number.isSafeInteger(size) || size < 0) throw new Error("Invalid Blockfish frame length");
      if (buffer.length < length.offset + size) break;
      yield buffer.subarray(length.offset, length.offset + size);
      buffer = buffer.subarray(length.offset + size);
    }
  }
  if (buffer.length) throw new Error("Blockfish closed with an incomplete response frame");
}

function withTimeout(promise, timeoutMs, label) {
  let timer;
  return Promise.race([
    promise,
    new Promise((_, reject) => {
      timer = setTimeout(() => reject(new Error(`Timed out waiting for Blockfish ${label}`)), timeoutMs);
    }),
  ]).finally(() => clearTimeout(timer));
}

function frame(message) {
  return Buffer.concat([varint(message.length), message]);
}

export async function runBlockfish(positionInput, options = {}) {
  const position = validateBenchmarkPosition(positionInput);
  const config = { ...DEFAULTS, ...options };
  for (const key of ["nodeLimit", "suggestionLimit", "maxPlacements", "timeoutMs"]) {
    if (!Number.isSafeInteger(config[key]) || config[key] < 1) throw new RangeError(`${key} must be a positive integer`);
  }
  if (config.maxPlacements > 5 || config.suggestionLimit > 32 || config.nodeLimit > 0xffffffff) {
    throw new RangeError("Blockfish benchmark limits exceed the protobuf adapter caps");
  }
  const binary = options.binary ?? process.env.BLOCKFISH_BIN ?? "blockfish";
  const child = spawn(binary, options.args ?? [], { stdio: ["pipe", "pipe", "pipe"] });
  const stderr = [];
  let processError = null;
  child.on("error", (error) => { processError = error; });
  child.stdin.on("error", (error) => { processError ??= error; });
  child.stderr.on("data", (chunk) => stderr.push(chunk));
  const responses = readDelimitedMessages(child.stdout)[Symbol.asyncIterator]();
  try {
    const firstResponse = await withTimeout(responses.next(), config.timeoutMs, "startup greeting");
    if (firstResponse.done) throw processError ?? new Error("Blockfish exited before its greeting");
    const greeting = decodeBlockfishResponse(firstResponse.value);
    if (greeting.type !== "greeting" || !greeting.version) throw new Error("Blockfish did not return a valid greeting");

    const requests = Buffer.concat([
      frame(encodeConfig(config)),
      frame(encodeAnalyze(position, 1)),
    ]);
    child.stdin.write(requests);

    let analysis;
    while (!analysis) {
      const next = await withTimeout(responses.next(), config.timeoutMs, "analysis result");
      if (next.done) throw processError ?? new Error("Blockfish exited before completing analysis");
      const decoded = decodeBlockfishResponse(next.value);
      if (decoded.type === "finished" && decoded.id === 1) analysis = decoded;
    }
    return {
      schemaVersion: 1,
      benchmark: "blockfish-offline-cheese",
      positionFingerprint: fingerprintBenchmarkPosition(position),
      position: {
        positionId: position.positionId,
        target: 100,
        bottomGarbageHoleColumn: position.bottomGarbageHoleColumn,
        visibleGarbageRows: position.visibleGarbageRows,
        occupiedRows: position.occupiedRows,
        activePiece: position.activePiece,
        previewPieces: position.previewPieces,
        holdPiece: position.holdPiece,
        utetrisRefill: position.utetrisRefill ?? null,
        source: position.source ?? null,
        boardOrientation: "rows-bottom-up",
      },
      engine: {
        name: "Blockfish",
        version: greeting.version,
        sourceRevision: options.sourceRevision ?? process.env.BLOCKFISH_REVISION ?? null,
      },
      utetrisRevision: process.env.GITHUB_SHA ?? null,
      config: {
        nodeLimit: config.nodeLimit,
        suggestionLimit: config.suggestionLimit,
        maxPlacements: config.maxPlacements,
      },
      stats: {
        reportedNodes: analysis.stats.nodes,
        reportedIterations: analysis.stats.iterations,
        timeTakenMillis: analysis.stats.timeTakenMillis,
      },
      frontierLimitReached: analysis.stats.nodes >= config.nodeLimit,
      suggestions: analysis.suggestions,
      interpretation: {
        rating: "Lower is preferred within this Blockfish analysis only; ratings are not calibrated across positions or versions.",
        objective: "Clear the current bottom row. The input protocol does not include UTetris's future 100L garbage-refill sequence.",
        limitations: [
          "This is an offline reference, not a runtime dependency.",
          "The benchmark is limited to post-lock positions where the bottom row is an original one-hole garbage row.",
          "Positions with hold already used or empty rows inside the occupied stack are rejected because Blockfish cannot represent those states faithfully.",
          "Blockfish suggestions are not automatically labelled optimal for the complete 100L race.",
          "The pinned Blockfish source's reported nodes counter is the live search frontier size, not cumulative expansions; reported iterations count rating updates and rejected sequences.",
          "Reaching the configured frontier cap can truncate the search; the counters are not total-work measurements.",
        ],
      },
    };
  } catch (error) {
    const detail = Buffer.concat(stderr).toString("utf8").trim();
    throw new Error(detail ? `${error.message}\nBlockfish stderr: ${detail}` : error.message, { cause: error });
  } finally {
    if (!child.killed) child.kill("SIGTERM");
  }
}

function parseArgs(argv) {
  const args = {};
  for (let index = 0; index < argv.length; index += 1) {
    const key = argv[index];
    if (!key.startsWith("--")) throw new Error(`Unexpected argument: ${key}`);
    const value = argv[++index];
    if (!value || value.startsWith("--")) throw new Error(`Missing value for ${key}`);
    args[key.slice(2)] = value;
  }
  if (!args.input) throw new Error("Usage: node scripts/blockfish-benchmark.mjs --input position.json [--binary /path/to/blockfish] [--output result.json]");
  return args;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const position = JSON.parse(await readFile(args.input, "utf8"));
  const result = await runBlockfish(position, {
    ...(args.binary ? { binary: args.binary } : {}),
    ...(args["source-revision"] ? { sourceRevision: args["source-revision"] } : {}),
    ...(args["node-limit"] ? { nodeLimit: Number(args["node-limit"]) } : {}),
    ...(args.suggestions ? { suggestionLimit: Number(args.suggestions) } : {}),
    ...(args.placements ? { maxPlacements: Number(args.placements) } : {}),
  });
  const output = JSON.stringify(result, null, 2) + "\n";
  if (args.output) await writeFile(args.output, output, "utf8");
  else process.stdout.write(output);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => {
    process.stderr.write(`Blockfish benchmark failed: ${error.message}\n`);
    process.exitCode = 1;
  });
}
