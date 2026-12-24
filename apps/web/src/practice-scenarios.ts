import type { SeedWordsHex } from "../../../packages/sim-core/src/randomiser.ts";
import type { PracticeExerciseId, PracticeScenarioId } from "./practice-progress.ts";

export type StaticPracticeExerciseId = Exclude<PracticeExerciseId, "downstack">;

export type PracticeScenario = {
  id: Exclude<PracticeScenarioId, "legacy-random" | "replay-downstack">;
  version: 1;
  exercise: StaticPracticeExerciseId;
  seed: SeedWordsHex;
  objective: string;
};

/** Fixed-seed foundation scenarios; increment version when start state or objective changes. */
const SCENARIOS: Record<StaticPracticeExerciseId, PracticeScenario> = {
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

export function getPracticeScenario(exercise: StaticPracticeExerciseId): PracticeScenario {
  return SCENARIOS[exercise];
}
