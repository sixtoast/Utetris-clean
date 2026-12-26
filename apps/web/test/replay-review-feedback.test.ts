import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  createCoachFeedbackEntry,
  createCoachFeedbackExport,
  serialiseCoachFeedbackExport,
} from "../src/replay-review-feedback.ts";

const review = {
  tick: 120,
  moveNumber: 4,
  label: "HOLES INCREASED",
  headline: "2 more buried holes",
  explanation: "The measured hole count increased by 2 after this lock.",
  assessment: "misleading" as const,
  note: "The next piece clears one of these cells.",
};

describe("local coaching feedback", () => {
  it("creates bounded review records and trims optional notes", () => {
    assert.deepEqual(createCoachFeedbackEntry({ ...review, note: "  Check the queue.  " }), {
      ...review,
      note: "Check the queue.",
    });
  });

  it("exports only allow-listed coaching evidence and explicit privacy guarantees", () => {
    const input = {
      ...review,
      username: "private-player",
      profileId: "profile-secret",
      seed: ["private-seed"],
      board: Array.from({ length: 200 }, () => 1),
      queue: ["I", "O", "T"],
      replay: { events: ["private replay"] },
    };
    const exported = createCoachFeedbackExport([input], "2026-12-26T12:00:00.000Z");
    assert.deepEqual(exported, {
      format: "utetris.coach-feedback",
      version: 1,
      generatedAt: "2026-12-26T12:00:00.000Z",
      privacy: {
        includesReplayData: false,
        includesGeneratedPlayerIdentifiers: false,
        includesBoardOrQueueState: false,
        notesAreUserSupplied: true,
      },
      reviews: [review],
    });
    const serialised = serialiseCoachFeedbackExport([input], "2026-12-26T12:00:00.000Z");
    for (const forbidden of ["private-player", "profile-secret", "private-seed", "private replay"]) {
      assert.equal(serialised.includes(forbidden), false);
    }
    assert.equal("board" in exported.reviews[0]!, false);
    assert.equal("queue" in exported.reviews[0]!, false);
    assert.equal("seed" in exported.reviews[0]!, false);
    assert.equal("username" in exported.reviews[0]!, false);
    assert.equal("profileId" in exported.reviews[0]!, false);
  });

  it("sorts feedback by move number without changing the event identity", () => {
    const later = { ...review, tick: 240, moveNumber: 8, assessment: "accurate" as const };
    assert.deepEqual(
      createCoachFeedbackExport([later, review], "2026-12-26T12:00:00.000Z").reviews.map(item => item.moveNumber),
      [4, 8],
    );
  });

  it("rejects invalid ratings, negative ticks and duplicate event ticks", () => {
    assert.throws(() => createCoachFeedbackEntry({ ...review, assessment: "best-move" as never }), /assessment/i);
    assert.throws(() => createCoachFeedbackEntry({ ...review, tick: -1 }), /tick/i);
    assert.throws(() => createCoachFeedbackExport([review, review]), /duplicate/i);
  });

  it("bounds notes, explanation text, export size and timestamps", () => {
    assert.throws(() => createCoachFeedbackEntry({ ...review, note: "x".repeat(501) }), /500/);
    assert.throws(() => createCoachFeedbackEntry({ ...review, explanation: "x".repeat(601) }), /600/);
    assert.throws(() => createCoachFeedbackExport(Array.from({ length: 201 }, (_, index) => ({
      ...review, tick: index, moveNumber: index + 1,
    }))), /200/);
    assert.throws(() => createCoachFeedbackExport([review], "not-a-date"), /timestamp/i);
  });
});
