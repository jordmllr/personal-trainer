import assert from "node:assert/strict";
import test from "node:test";
import { inferCapacitiesFromLogs } from "./model.ts";
import type { TrainingLog } from "./scheduler.ts";

test("capacity recovers from the last set through the current date", () => {
  const logs: TrainingLog[] = [
    {
      id: "set-1",
      exerciseId: "pull-ups",
      reps: 8,
      rir: 2,
      stiffness: 0,
      loggedAt: "2026-01-01T08:00:00.000Z",
    },
  ];
  const justAfterSet = inferCapacitiesFromLogs(
    logs,
    new Date("2026-01-01T08:00:00.000Z"),
  );
  const afterRecovery = inferCapacitiesFromLogs(
    logs,
    new Date("2026-01-03T08:00:00.000Z"),
  );

  assert.ok(afterRecovery.capacities.lats_teres > justAfterSet.capacities.lats_teres);
});
