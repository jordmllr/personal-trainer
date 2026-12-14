import assert from "node:assert/strict";
import test from "node:test";
import { SEED_CAPACITIES } from "./defaultUserSeed.ts";
import { estimateGoalArrivalDate, simulateFourteenDays } from "./scheduler.ts";

test("14-day what-if separates training and rest and includes uncertainty bounds", () => {
  const training = simulateFourteenDays(SEED_CAPACITIES, "pull-ups", true);
  const rest = simulateFourteenDays(SEED_CAPACITIES, "pull-ups", false);

  assert.equal(training.length, 15);
  assert.equal(
    training[0]?.["climb-v7"]?.readiness,
    rest[0]?.["climb-v7"]?.readiness,
  );
  assert.ok(
    (training.at(-1)?.["climb-v7"]?.readiness ?? 0) >
      (rest.at(-1)?.["climb-v7"]?.readiness ?? 0),
  );
  const initialRange = training[0]?.["climb-v7"];
  assert.ok(initialRange && initialRange.lower < initialRange.upper);
});

test("goal arrival estimate advances from the supplied date", () => {
  const start = new Date("2026-01-01T00:00:00.000Z");
  const arrival = estimateGoalArrivalDate(50, start);
  assert.ok(arrival > start);
});
