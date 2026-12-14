import assert from "node:assert/strict";
import test from "node:test";
import { mergeLogs } from "./localStore.ts";
import type { TrainingLog } from "../engine/scheduler.ts";

const log = (id: string, exerciseId: string): TrainingLog => ({
  id,
  exerciseId,
  reps: 1,
  rir: 1,
  stiffness: 0,
  loggedAt: "2026-01-01T08:00:00.000Z",
});

test("fallback logs migrate without hiding IndexedDB entries or duplicating ids", () => {
  const merged = mergeLogs(
    [log("shared", "pull-ups"), log("database-only", "pancake")],
    [log("shared", "fingerboard"), log("fallback-only", "ski-intervals")],
  );

  assert.equal(merged.length, 3);
  assert.equal(merged.find((item) => item.id === "shared")?.exerciseId, "pull-ups");
  assert.ok(merged.some((item) => item.id === "fallback-only"));
  assert.ok(merged.some((item) => item.id === "database-only"));
});
