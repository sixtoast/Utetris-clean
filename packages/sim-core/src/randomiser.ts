export const PIECES = ["I", "J", "L", "O", "S", "T", "Z"] as const;

export type Piece = (typeof PIECES)[number];
export type SeedWordsHex = readonly [string, string, string, string];

const UINT32_RANGE = 0x1_0000_0000;

function rotl32(value: number, shift: number): number {
  return ((value << shift) | (value >>> (32 - shift))) >>> 0;
}

/** Parse the canonical four-word, lowercase hexadecimal replay seed. */
export function parseSeedWordsHex(words: readonly string[]): Uint32Array {
  if (words.length !== 4 || words.some((word) => !/^[0-9a-f]{8}$/.test(word))) {
    throw new TypeError("A seed must contain exactly four lowercase 8-digit hexadecimal words");
  }

  const state = Uint32Array.from(words, (word) => Number.parseInt(word, 16));
  if (state.every((word) => word === 0)) {
    throw new RangeError("The all-zero xoshiro128** state is invalid");
  }
  return state;
}

/** Rejection-based bounded sampling, exported so its rejection path can be tested directly. */
export function boundedUint32(nextUint32: () => number, bound: number): number {
  if (!Number.isInteger(bound) || bound < 1 || bound > UINT32_RANGE) {
    throw new RangeError("Bound must be an integer from 1 through 2^32");
  }

  const limit = Math.floor(UINT32_RANGE / bound) * bound;
  while (true) {
    const value = nextUint32();
    if (!Number.isInteger(value) || value < 0 || value > 0xffff_ffff) {
      throw new RangeError("Random source must return an unsigned 32-bit integer");
    }
    if (value < limit) return value % bound;
  }
}

/** xoshiro128** with the exact state transition frozen by sprint40@0.1.0. */
export class Xoshiro128StarStar {
  private readonly state: Uint32Array;

  constructor(seed: Uint32Array | readonly number[]) {
    if (seed.length !== 4) {
      throw new TypeError("xoshiro128** requires four 32-bit state words");
    }
    if (Array.from(seed).some((word) => !Number.isInteger(word) || word < 0 || word > 0xffff_ffff)) {
      throw new RangeError("Seed words must be unsigned 32-bit integers");
    }
    this.state = Uint32Array.from(seed);
    if (this.state.every((word) => word === 0)) {
      throw new RangeError("The all-zero xoshiro128** state is invalid");
    }
  }

  nextUint32(): number {
    const [s0, s1, s2, s3] = this.state;
    const result = Math.imul(rotl32(Math.imul(s1, 5) >>> 0, 7), 9) >>> 0;
    const t = (s1 << 9) >>> 0;

    this.state[2] = (s2 ^ s0) >>> 0;
    this.state[3] = (s3 ^ s1) >>> 0;
    this.state[1] = (s1 ^ this.state[2]) >>> 0;
    this.state[0] = (s0 ^ this.state[3]) >>> 0;
    this.state[2] = (this.state[2] ^ t) >>> 0;
    this.state[3] = rotl32(this.state[3], 11);

    return result;
  }

  /** Return an unbiased integer in [0, bound), using rejection sampling. */
  bounded(bound: number): number {
    return boundedUint32(() => this.nextUint32(), bound);
  }

  /** Return a serialisable copy of the current four-word PRNG state. */
  snapshot(): SeedWordsHex {
    return [
      this.state[0].toString(16).padStart(8, "0"),
      this.state[1].toString(16).padStart(8, "0"),
      this.state[2].toString(16).padStart(8, "0"),
      this.state[3].toString(16).padStart(8, "0"),
    ];
  }
}

/** Generate one Fisher–Yates shuffled seven-piece bag. */
export function makeBag(random: Xoshiro128StarStar): Piece[] {
  const bag = [...PIECES];
  for (let index = bag.length - 1; index > 0; index -= 1) {
    const other = random.bounded(index + 1);
    [bag[index], bag[other]] = [bag[other], bag[index]];
  }
  return bag;
}

/** Generate consecutive bags from a fresh copy of the supplied run seed. */
export function generateBags(seed: SeedWordsHex, count: number): Piece[][] {
  if (!Number.isInteger(count) || count < 0) {
    throw new RangeError("Bag count must be a non-negative integer");
  }
  const random = new Xoshiro128StarStar(parseSeedWordsHex(seed));
  return Array.from({ length: count }, () => makeBag(random));
}
