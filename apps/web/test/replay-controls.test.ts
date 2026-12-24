import assert from "node:assert/strict";
import test from "node:test";

import { isReplayStepDisabled } from "../src/replay-controls.ts";

test("replay stepping is available only while playback is paused before the end", () => {
  assert.equal(isReplayStepDisabled(false, false), false);
  assert.equal(isReplayStepDisabled(false, true), true);
  assert.equal(isReplayStepDisabled(true, false), true);
  assert.equal(isReplayStepDisabled(true, true), true);
});
