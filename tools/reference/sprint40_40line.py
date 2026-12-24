#!/usr/bin/env python3
"""Generate the independently derived 40-line Sprint replay golden fixture.

Uses only the Python standard library and does not import production simulation code.
Run: python tools/reference/sprint40_40line.py
"""
import json
import collections
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
PLAN = '0,3,38;0,1,38;0,2,37;1,-1,37;0,7,38;0,6,38;1,3,37;0,7,38;0,2,37;3,5,37;2,7,37;1,-1,37;0,6,37;0,1,38;1,3,37;0,8,37;2,1,37;0,5,38;0,2,37;3,0,37;2,7,37;0,2,38;0,1,37;3,-1,36;3,5,37;0,7,38;0,3,38;1,3,37;0,7,38;0,1,38;3,5,37;1,7,37;0,1,38;3,-1,36;3,6,37;3,8,37;0,4,38;3,2,37;3,0,37;0,3,38;2,5,37;1,7,37;0,2,38;0,4,38;1,7,37;0,6,37;2,2,37;0,0,38;0,0,37;1,3,37;3,2,37;2,5,37;0,7,38;2,7,36;0,0,38;0,0,37;0,4,38;2,6,37;1,3,37;0,0,38;0,2,37;1,7,37;0,6,38;0,3,37;1,-1,37;1,7,37;3,1,37;0,4,38;3,8,37;0,0,38;2,0,36;0,6,38;0,3,38;0,7,37;0,3,37;2,5,37;3,3,37;0,1,38;0,7,37;3,-1,36;1,0,37;0,4,38;0,6,38;0,7,37;3,2,37;1,7,36;0,4,38;2,4,37;0,0,38;3,2,37;0,0,37;0,6,38;2,5,37;3,3,37;1,7,37;0,4,37;0,1,38;2,7,37;0,3,37;2,0,37'
PLAN_ROWS = [tuple(map(int, row.split(','))) for row in PLAN.split(';')]

MASK32 = 0xffffffff
PIECES = 'IJLOSTZ'
SEED = [0x12345678, 0x9abcdef0, 0x0badf00d, 0xc001d00d]


def rotl(value, shift):
    return ((value << shift) | (value >> (32 - shift))) & MASK32


class Xoshiro:
    def __init__(self, state):
        self.state = list(state)

    def next(self):
        s0, s1, s2, s3 = self.state
        result = (rotl((s1 * 5) & MASK32, 7) * 9) & MASK32
        t = (s1 << 9) & MASK32
        s2 ^= s0
        s3 ^= s1
        s1 ^= s2
        s0 ^= s3
        s2 ^= t
        s3 = rotl(s3, 11)
        self.state = [word & MASK32 for word in (s0, s1, s2, s3)]
        return result

    def bounded(self, bound):
        limit = (1 << 32) // bound * bound
        while True:
            value = self.next()
            if value < limit:
                return value % bound


def get_piece_sequence(count):
    rng = Xoshiro(SEED)
    output = ''
    while len(output) < count:
        bag = list(PIECES)
        for index in range(6, 0, -1):
            other = rng.bounded(index + 1)
            bag[index], bag[other] = bag[other], bag[index]
        output += ''.join(bag)
    return output


SPAWN_MASKS = {
    'I': ['0000', '1111', '0000', '0000'],
    'J': ['100', '111', '000'],
    'L': ['001', '111', '000'],
    'O': ['11', '11'],
    'S': ['011', '110', '000'],
    'T': ['010', '111', '000'],
    'Z': ['110', '011', '000'],
}


def rotate_mask(mask):
    size = len(mask)
    return [''.join(mask[size - 1 - y][x] for y in range(size)) for x in range(size)]


MASKS = {}
for piece, spawn_mask in SPAWN_MASKS.items():
    rotations = [spawn_mask]
    for _ in range(3):
        rotations.append(rotate_mask(rotations[-1]))
    MASKS[piece] = rotations

SPAWN_ORIGINS = {
    piece: ((4, 18) if piece == 'O' else (3, 17) if piece == 'I' else (3, 18))
    for piece in PIECES
}

JLSTZ_KICKS = {
    '0>R': [(0, 0), (-1, 0), (-1, 1), (0, -2), (-1, -2)],
    'R>0': [(0, 0), (1, 0), (1, -1), (0, 2), (1, 2)],
    'R>2': [(0, 0), (1, 0), (1, -1), (0, 2), (1, 2)],
    '2>R': [(0, 0), (-1, 0), (-1, 1), (0, -2), (-1, -2)],
    '2>L': [(0, 0), (1, 0), (1, 1), (0, -2), (1, -2)],
    'L>2': [(0, 0), (-1, 0), (-1, -1), (0, 2), (-1, 2)],
    'L>0': [(0, 0), (-1, 0), (-1, -1), (0, 2), (-1, 2)],
    '0>L': [(0, 0), (1, 0), (1, 1), (0, -2), (1, -2)],
}
I_KICKS = {
    '0>R': [(0, 0), (-2, 0), (1, 0), (-2, -1), (1, 2)],
    'R>0': [(0, 0), (2, 0), (-1, 0), (2, 1), (-1, -2)],
    'R>2': [(0, 0), (-1, 0), (2, 0), (-1, 2), (2, -1)],
    '2>R': [(0, 0), (1, 0), (-2, 0), (1, -2), (-2, 1)],
    '2>L': [(0, 0), (2, 0), (-1, 0), (2, 1), (-1, -2)],
    'L>2': [(0, 0), (-2, 0), (1, 0), (-2, -1), (1, 2)],
    'L>0': [(0, 0), (1, 0), (-2, 0), (1, -2), (-2, 1)],
    '0>L': [(0, 0), (-1, 0), (2, 0), (-1, 2), (2, -1)],
}
TRANSITIONS = {
    0: ('0>R', '0>L'),
    1: ('R>2', 'R>0'),
    2: ('2>L', '2>R'),
    3: ('L>0', 'L>2'),
}


def piece_cells(piece, orientation, x, y):
    return [
        (x + column, y + row)
        for row, mask_row in enumerate(MASKS[piece][orientation])
        for column, cell in enumerate(mask_row)
        if cell == '1'
    ]


def collides(board, piece, orientation, x, y):
    return any(
        xx < 0 or xx >= 10 or yy < 0 or yy >= 40 or (board[yy] >> xx) & 1
        for xx, yy in piece_cells(piece, orientation, x, y)
    )


def rotate_piece(board, piece, orientation, x, y, direction):
    if piece == 'O':
        return orientation, x, y
    transition = TRANSITIONS[orientation][0 if direction == 1 else 1]
    next_orientation = (orientation + direction) % 4
    kicks = I_KICKS if piece == 'I' else JLSTZ_KICKS
    for dx, dy_up in kicks[transition]:
        candidate = (next_orientation, x + dx, y - dy_up)
        if not collides(board, piece, *candidate):
            return candidate
    return None


def find_reachable_actions(board, piece, target):
    start_x, start_y = SPAWN_ORIGINS[piece]
    start = (0, start_x, start_y)
    if collides(board, piece, *start):
        raise ValueError(('spawn collision', piece, target))

    queue = collections.deque([start])
    previous = {start: None}
    action_to = {}
    while queue:
        orientation, x, y = queue.popleft()
        landing_y = y
        while not collides(board, piece, orientation, x, landing_y + 1):
            landing_y += 1
        if (orientation, x, landing_y) == (
            target['orientation'], target['x'], target['y']
        ):
            actions = []
            state = (orientation, x, y)
            while previous[state] is not None:
                actions.append(action_to[state])
                state = previous[state]
            return list(reversed(actions))

        candidates = []
        if not collides(board, piece, orientation, x - 1, y):
            candidates.append(((orientation, x - 1, y), 'L'))
        if not collides(board, piece, orientation, x + 1, y):
            candidates.append(((orientation, x + 1, y), 'R'))
        clockwise = rotate_piece(board, piece, orientation, x, y, 1)
        if clockwise is not None and clockwise != (orientation, x, y):
            candidates.append((clockwise, 'CW'))
        counter_clockwise = rotate_piece(board, piece, orientation, x, y, -1)
        if counter_clockwise is not None and counter_clockwise != (orientation, x, y):
            candidates.append((counter_clockwise, 'CCW'))

        for next_state, action in candidates:
            if next_state not in previous:
                previous[next_state] = (orientation, x, y)
                action_to[next_state] = action
                queue.append(next_state)

    raise ValueError(('unreachable placement', piece, target))


def hard_drop(board, piece, orientation, x, y):
    while not collides(board, piece, orientation, x, y + 1):
        y += 1
    return y


def lock_and_clear(board, piece, orientation, x, y):
    locked = list(board)
    for cell_x, cell_y in piece_cells(piece, orientation, x, y):
        locked[cell_y] |= 1 << cell_x
    full_rows = [row for row in locked if row == 1023]
    remaining = [row for row in locked if row != 1023]
    cleared = len(full_rows)
    return tuple([0] * cleared + remaining), cleared


def main():
    piece_sequence = get_piece_sequence(len(PLAN_ROWS))
    plan = [
        {'piece': piece_sequence[index], 'orientation': orientation, 'x': x, 'y': y}
        for index, (orientation, x, y) in enumerate(PLAN_ROWS)
    ]
    assert piece_sequence[:7] == 'IOZJLTS'
    assert piece_sequence[7:14] == 'ZSTJLIO'

    board = tuple([0] * 40)
    total_lines = 0
    locked_pieces = 0
    events = []
    compact_actions = []
    global_sequence = 0

    for tick, target in enumerate(plan):
        piece = piece_sequence[tick]
        actions = find_reachable_actions(board, piece, target)
        orientation, x, y = 0, *SPAWN_ORIGINS[piece]

        for action in actions:
            if action == 'L':
                x -= 1
            elif action == 'R':
                x += 1
            elif action == 'CW':
                rotated = rotate_piece(board, piece, orientation, x, y, 1)
                assert rotated is not None
                orientation, x, y = rotated
            elif action == 'CCW':
                rotated = rotate_piece(board, piece, orientation, x, y, -1)
                assert rotated is not None
                orientation, x, y = rotated
            assert not collides(board, piece, orientation, x, y)

        assert (orientation, x) == (target['orientation'], target['x'])
        landing_y = hard_drop(board, piece, orientation, x, y)
        assert landing_y == target['y']

        compact_actions.append(''.join({'L': 'L', 'R': 'R', 'CW': 'C', 'CCW': 'A'}[action] for action in actions))
        for action in actions:
            if action in ('L', 'R'):
                control = 'left' if action == 'L' else 'right'
                events.append({
                    'tick': tick, 'seq': global_sequence,
                    'type': 'key_down', 'control': control,
                })
                global_sequence += 1
                events.append({
                    'tick': tick, 'seq': global_sequence,
                    'type': 'key_up', 'control': control,
                })
                global_sequence += 1
            else:
                events.append({
                    'tick': tick, 'seq': global_sequence,
                    'type': 'press',
                    'action': 'rotate_clockwise' if action == 'CW'
                    else 'rotate_counter_clockwise',
                })
                global_sequence += 1

        events.append({
            'tick': tick, 'seq': global_sequence,
            'type': 'press', 'action': 'hard_drop',
        })
        global_sequence += 1

        board, cleared = lock_and_clear(board, piece, orientation, x, landing_y)
        total_lines += cleared
        locked_pieces += 1
        if total_lines >= 40:
            break
        if any(board[:20]):
            raise ValueError(('hidden-row top-out', tick, total_lines))

    assert locked_pieces == 100
    assert total_lines == 40
    assert global_sequence == len(events)

    expected_result = {
        'status': 'complete',
        'elapsed_ticks': locked_pieces,
        'lines_cleared': total_lines,
        'pieces_locked': locked_pieces,
        'final_board': [
            [(row >> column) & 1 for column in range(10)]
            for row in board
        ],
    }
    fixture = {
        'schema_version': 'utetris.replay-golden-fixtures@1',
        'ruleset_id': 'utetris.sprint40',
        'ruleset_version': '0.1.0',
        'randomiser_version': 'xoshiro128ss-fy-v1',
        'derivation': {
            'method': (
                'Independent standard-library Python reference model: 10x40 '
                'bit-row board, frozen spawn masks/origins, xoshiro128** with '
                'rejection-sampled Fisher-Yates seven-bag, SRS kick tables, '
                'spawn-state BFS over horizontal moves/rotations, hard drop, '
                'lock and simultaneous line clear. The placement plan was '
                'found by a separate C++ beam-search model; every placement '
                'is independently re-derived and reachability-checked here. '
                'No production simulation, tick-advance or replay-executor '
                'function is imported or called.'
            ),
            'seed': 'seed_a',
            'piece_count': locked_pieces,
            'total_canonical_events': len(events),
            'event_codec': 'Each character in canonical_actions_by_tick is one logical action: L/R expands to key_down then key_up for that direction; C is rotate_clockwise; A is rotate_counter_clockwise. A hard_drop press is appended after the string on every tick. Events receive one global ascending seq starting at zero.',
            'tick_policy': (
                'One piece is placed per processed tick. All horizontal '
                'movement and rotations are same-tick logical events before '
                'hard_drop. No held controls persist between ticks. Gravity '
                'does not advance before completion because the run lasts '
                '100 ticks, less than the 240-tick gravity interval.'
            ),
        },
        'seed_words_hex': [f'{word:08x}' for word in SEED],
        'duration_ticks': locked_pieces,
        'canonical_actions_by_tick': compact_actions,
        'expected_result': expected_result,
    }

    output = ROOT / 'docs/fixtures/replay-40line-sprint40-v0.1.json'
    output.write_text(json.dumps(fixture, separators=(',', ':')) + '\n')
    print(
        f'Generated {output}: {locked_pieces} pieces, {total_lines} lines, '
        f'{len(events)} events; all placements independently reachable.'
    )


if __name__ == '__main__':
    main()
