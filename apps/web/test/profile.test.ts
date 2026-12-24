import assert from "node:assert/strict";
import test from "node:test";

import {
  DEFAULT_LOCAL_PROFILE,
  filterProfileNameInput,
  normalizeProfileName,
  parseLocalProfile,
  serializeLocalProfile,
} from "../src/profile.ts";

test("uses a safe local default when no profile is stored", () => {
  assert.deepEqual(parseLocalProfile(null), DEFAULT_LOCAL_PROFILE);
  assert.deepEqual(parseLocalProfile("not-json"), DEFAULT_LOCAL_PROFILE);
  assert.deepEqual(parseLocalProfile("null"), DEFAULT_LOCAL_PROFILE);
});

test("normalises profile names and falls back when empty", () => {
  assert.equal(normalizeProfileName("  Sixtoast  "), "Sixtoast");
  assert.equal(normalizeProfileName("Tetris! Player#1"), "Tetris Player1");
  assert.equal(normalizeProfileName("Zoë Player"), "Zoë Player");
  assert.equal(filterProfileNameInput("Ace! "), "Ace ");
  assert.equal(normalizeProfileName("   "), "PLAYER");
  assert.equal(normalizeProfileName("abcdefghijklmnopq"), "abcdefghijklmnop");
});

test("validates stored avatar indexes and profile names", () => {
  assert.deepEqual(parseLocalProfile(JSON.stringify({ name: "  Nova  ", avatarIndex: 2 })), {
    name: "Nova",
    avatarIndex: 2,
  });
  assert.deepEqual(parseLocalProfile(JSON.stringify({ name: "Pilot", avatarIndex: 9 })), {
    name: "Pilot",
    avatarIndex: 0,
  });
  assert.deepEqual(parseLocalProfile(JSON.stringify({ name: "<admin>", avatarIndex: -1 })), {
    name: "admin",
    avatarIndex: 0,
  });
});

test("serialises only normalised local profile values", () => {
  assert.equal(
    serializeLocalProfile({ name: "  Ace!  ", avatarIndex: 3 }),
    JSON.stringify({ name: "Ace", avatarIndex: 3 }),
  );
  assert.equal(
    serializeLocalProfile({ name: "Pilot", avatarIndex: 99 }),
    JSON.stringify({ name: "Pilot", avatarIndex: 0 }),
  );
});
