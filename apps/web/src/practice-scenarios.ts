import type { SeedWordsHex } from "../../../packages/sim-core/src/randomiser.ts";
import type { PracticeExerciseId, PracticeScenarioId } from "./practice-progress.ts";

export type PracticeScenario = {
  id: Exclude<PracticeScenarioId, "legacy-random">;
  version: 1;
  exercise: PracticeExerciseId;
  seed: SeedWordsHex;
  objective: string;
};

/** Fixed-seed foundation scenarios; increment version when start state or objective changes. */
type FixedPracticeExerciseId = Exclude<PracticeExerciseId, "replay-downstack">;

const SCENARIOS: Record<FixedPracticeExerciseId, PracticeScenario> = {
  "hold-swap": {
    id: "hold-swap-foundation",
    version: 1,
    exercise: "hold-swap",
    seed: ["12345678", "9abcdef0", "0badc0de", "c001d00d"] as SeedWordsHex,
    objective: "Perform one successful HOLD swap.",
  },
  "rotation-placement": {
    id: "rotation-placement-foundation",
    version: 1,
    exercise: "rotation-placement",
    seed: ["0badc0de", "c001d00d", "12345678", "9abcdef0"] as SeedWordsHex,
    objective: "Rotate the starting piece and lock that same piece.",
  },
};

export function getPracticeScenario(exercise: FixedPracticeExerciseId): PracticeScenario {
  return SCENARIOS[exercise];
}
