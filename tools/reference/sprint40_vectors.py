#!/usr/bin/env python3
"""Independent reference generator for UTetris sprint40@0.1.0 vectors.

Uses only the Python standard library. Run:
    python tools/reference/sprint40_vectors.py

The output is the JSON fixture document stored at docs/fixtures/sprint40-v0.1.json.
This is a reference generator, not the production game engine.
"""
import json

MASK32 = 0xFFFFFFFF
PIECES = ["I", "J", "L", "O", "S", "T", "Z"]

def rotl32(value: int, shift: int) -> int:
    return ((value << shift) | (value >> (32 - shift))) & MASK32

class Xoshiro128StarStar:
    def __init__(self, state):
        if len(state) != 4:
            raise ValueError("xoshiro128** requires four 32-bit state words")
        self.state = [int(word) & MASK32 for word in state]
        if not any(self.state):
            raise ValueError("the all-zero xoshiro128** state is invalid")

    def next_u32(self) -> int:
        s0, s1, s2, s3 = self.state
        result = (rotl32((s1 * 5) & MASK32, 7) * 9) & MASK32
        t = (s1 << 9) & MASK32
        s2 ^= s0
        s3 ^= s1
        s1 ^= s2
        s0 ^= s3
        s2 ^= t
        s3 = rotl32(s3, 11)
        self.state = [s0 & MASK32, s1 & MASK32, s2 & MASK32, s3 & MASK32]
        return result

    def bounded(self, bound: int) -> int:
        if bound <= 0:
            raise ValueError("bound must be positive")
        limit = ((1 << 32) // bound) * bound
        while True:
            value = self.next_u32()
            if value < limit:
                return value % bound

def make_bag(rng):
    bag = PIECES[:]
    for index in range(len(bag) - 1, 0, -1):
        other = rng.bounded(index + 1)
        bag[index], bag[other] = bag[other], bag[index]
    return "".join(bag)

def rotate_clockwise(mask):
    height = len(mask)
    width = len(mask[0])
    if height != width:
        raise ValueError("rotation masks must be square")
    return ["".join(mask[height - 1 - y][x] for y in range(height))
            for x in range(width)]

SPAWN_MASKS = {
    "I": ["0000", "1111", "0000", "0000"],
    "J": ["100", "111", "000"],
    "L": ["001", "111", "000"],
    "O": ["11", "11"],
    "S": ["011", "110", "000"],
    "T": ["010", "111", "000"],
    "Z": ["110", "011", "000"],
}

def rotation_states(piece, spawn):
    if piece == "O":
        return [spawn, spawn, spawn, spawn]
    states = [spawn]
    for _ in range(3):
        states.append(rotate_clockwise(states[-1]))
    return states

SEEDS = {
    "seed_a": [0x12345678, 0x9ABCDEF0, 0x0BADF00D, 0xC001D00D],
    "seed_b": [0xFFFFFFFF, 0x00000001, 0x80000000, 0x7FFFFFFF],
    "seed_c": [0xDEADBEEF, 0x12345678, 0x87654321, 0x0F1E2D3C],
}

def build_fixture():
    vectors = {}
    for name, seed in SEEDS.items():
        stream = Xoshiro128StarStar(seed[:])
        outputs = [f"{stream.next_u32():08x}" for _ in range(8)]
        bag_rng = Xoshiro128StarStar(seed[:])
        bags = [make_bag(bag_rng) for _ in range(10)]
        vectors[name] = {
            "seed_words_hex": [f"{word:08x}" for word in seed],
            "first_8_prng_outputs_hex": outputs,
            "first_10_bags": bags,
        }
    rotations = {
        piece: rotation_states(piece, mask)
        for piece, mask in SPAWN_MASKS.items()
    }
    return {
        "ruleset_id": "utetris.sprint40",
        "ruleset_version": "0.1.0",
        "randomiser_version": "xoshiro128ss-fy-v1",
        "coordinate_convention": {
            "board_origin": "top-left",
            "x_positive": "right",
            "y_positive": "down",
            "kick_table_y": "positive is up; negate when applying to board coordinates",
        },
        "seeds": vectors,
        "rotation_masks": rotations,
    }

if __name__ == "__main__":
    print(json.dumps(build_fixture(), indent=2, sort_keys=True))
