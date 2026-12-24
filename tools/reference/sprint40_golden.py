#!/usr/bin/env python3
"""Independently verify the fixed Sprint 40 golden placement trace.

This reference model intentionally does not import or invoke UTetris production
simulation code. It uses the separately maintained PRNG/mask vectors and the
published SRS kick fixture, then independently applies movement, kicks,
hard-drops, locks, line clears and top-out checks.
"""
from pathlib import Path
import json

from sprint40_vectors import PIECES, SPAWN_MASKS, Xoshiro128StarStar, make_bag, rotation_states

ROOT = Path(__file__).resolve().parents[2]
WIDTH, HEIGHT, HIDDEN_ROWS, TARGET_LINES = 10, 40, 20, 40
SPAWN = {"I": (3, 17), "J": (3, 18), "L": (3, 18), "O": (4, 18), "S": (3, 18), "T": (3, 18), "Z": (3, 18)}
CW = {0: "0>R", 1: "R>2", 2: "2>L", 3: "L>0"}
CCW = {0: "0>L", 1: "R>0", 2: "2>R", 3: "L>2"}
KICK_FIXTURE = json.loads((ROOT / "docs/fixtures/srs-kicks-sprint40-v0.1.json").read_text())
KICKS = {family: {entry["transition"]: entry["offsets"] for entry in entries} for family, entries in KICK_FIXTURE["kick_tables"].items()}
MASKS = {piece: rotation_states(piece, SPAWN_MASKS[piece]) for piece in PIECES}

def piece_stream(seed, count):
    rng = Xoshiro128StarStar(seed)
    pieces = []
    while len(pieces) < count:
        pieces.extend(make_bag(rng))
    return pieces[:count]

def piece_cells(piece, orientation, x, y):
    return [(x + cx, y + cy) for cy, row in enumerate(MASKS[piece][orientation]) for cx, value in enumerate(row) if value == "1"]

def collides(board, piece, orientation, x, y):
    for cx, cy in piece_cells(piece, orientation, x, y):
        if cx < 0 or cx >= WIDTH or cy < 0 or cy >= HEIGHT or board[cy][cx]:
            return True
    return False

def rotate(board, piece, orientation, x, y, direction):
    if piece == "O":
        return orientation, x, y
    transition = (CW if direction == "CW" else CCW)[orientation]
    family = "I" if piece == "I" else "JLSTZ"
    target = (orientation + (1 if direction == "CW" else 3)) % 4
    for dx, dy_up in KICKS[family][transition]:
        nx, ny = x + dx, y - dy_up
        if not collides(board, piece, target, nx, ny):
            return target, nx, ny
    raise AssertionError(f"reference rotation {piece} {transition} was blocked")

def spawn(piece):
    x, y = SPAWN[piece]
    return piece, 0, x, y

def apply_path_action(board, state, action):
    piece, orientation, x, y = state
    if action in ("L", "R"):
        nx = x + (-1 if action == "L" else 1)
        if collides(board, piece, orientation, nx, y):
            raise AssertionError(f"reference path contains blocked horizontal move {action}")
        return piece, orientation, nx, y
    orientation, x, y = rotate(board, piece, orientation, x, y, action)
    return piece, orientation, x, y

def hard_drop(board, state):
    piece, orientation, x, y = state
    while not collides(board, piece, orientation, x, y + 1):
        y += 1
    return piece, orientation, x, y

def lock_and_clear(board, state):
    piece, orientation, x, y = state
    result = [row[:] for row in board]
    for cx, cy in piece_cells(piece, orientation, x, y):
        result[cy][cx] = 1
    full_rows = [row for row in range(HEIGHT) if all(result[row])]
    if full_rows:
        removed = set(full_rows)
        remaining = [result[row] for row in range(HEIGHT) if row not in removed]
        result = [[0] * WIDTH for _ in full_rows] + remaining
    return result, len(full_rows)

def verify():
    fixture_path = ROOT / "docs/fixtures/sprint40-golden-reference-v0.1.json"
    fixture = json.loads(fixture_path.read_text())
    seed = [int(word, 16) for word in fixture["seed_words_hex"]]
    pieces = piece_stream(seed, len(fixture["placements"]) + 1)
    board = [[0] * WIDTH for _ in range(HEIGHT)]
    lines = 0
    for index, placement in enumerate(fixture["placements"]):
        piece, path, expected_orientation, expected_x, expected_y, expected_cleared, expected_lines = placement
        if pieces[index] != piece:
            raise AssertionError(f"piece queue mismatch at placement {index + 1}: {pieces[index]} != {piece}")
        state = spawn(piece)
        for code in path:
            action = {"C": "CW", "A": "CCW"}.get(code, code)
            state = apply_path_action(board, state, action)
        landed = hard_drop(board, state)
        if (landed[1], landed[2], landed[3]) != (expected_orientation, expected_x, expected_y):
            raise AssertionError(f"landing mismatch at placement {index + 1}")
        board, cleared = lock_and_clear(board, landed)
        lines += cleared
        if cleared != expected_cleared or lines != expected_lines:
            raise AssertionError(f"line-clear mismatch at placement {index + 1}")
        if lines >= TARGET_LINES:
            if index != len(fixture["placements"]) - 1:
                raise AssertionError("golden trace continues after Sprint completion")
            break
        if any(any(row) for row in board[:HIDDEN_ROWS]):
            raise AssertionError(f"hidden-row top-out before completion at placement {index + 1}")
        if collides(board, *spawn(pieces[index + 1])):
            raise AssertionError(f"spawn collision before completion at placement {index + 1}")
    expected = fixture["expected_result"]
    if lines != TARGET_LINES or expected["status"] != "complete":
        raise AssertionError("golden trace did not complete Sprint 40")
    if expected["elapsed_ticks"] != len(fixture["placements"]):
        raise AssertionError("golden duration does not match one tick per placement")
    if expected["pieces_locked"] != len(fixture["placements"]):
        raise AssertionError("golden piece count does not match placement trace")
    encoded_board = ["".join(str(cell) for cell in row) for row in board]
    if expected["lines_cleared"] != lines or expected["final_board"] != encoded_board:
        raise AssertionError("independent final result/board does not match the fixture")
    return fixture

if __name__ == "__main__":
    result = verify()
    print(f"independent Sprint 40 golden verified: {result['expected_result']['lines_cleared']} lines, {result['expected_result']['pieces_locked']} pieces, {len(result['placements'])} placements")
