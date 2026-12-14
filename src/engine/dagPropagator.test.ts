import assert from "node:assert/strict";
import test from "node:test";
import { goalReadiness } from "./dagPropagator.ts";
import type { GoalNode } from "./types.ts";

test("bottleneck goals are limited by their weakest required capacity", () => {
  const goal: GoalNode = {
    id: "test",
    name: "Test goal",
    target: "Target",
    baseline: "Baseline",
    gateType: "bottleneck_min",
    requirements: [
      { nodeId: "flexibility", target: 1, weight: 0.5 },
      { nodeId: "strength", target: 1, weight: 0.5 },
    ],
  };

  assert.equal(
    goalReadiness(goal, { flexibility: 0.8, strength: 0.3 }).readiness,
    30,
  );
  assert.equal(
    goalReadiness(goal, { flexibility: 0.8, strength: 0.3 }).weakLink,
    "strength",
  );
});
