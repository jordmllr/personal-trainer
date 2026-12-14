import assert from "node:assert/strict";
import test from "node:test";
import { banisterResponse } from "./banister.ts";

test("training impulse combines slow fitness gain with faster fatigue decay", () => {
  const impulse = [{ day: 0, load: 1 }];
  const atTraining = banisterResponse(impulse, 0, 0.04, 0.03, 42, 2.5);
  const afterRecovery = banisterResponse(impulse, 4, 0.04, 0.03, 42, 2.5);

  assert.ok(afterRecovery > atTraining);
  assert.ok(banisterResponse(impulse, 60, 0.04, 0.03, 42, 2.5) < afterRecovery);
  assert.equal(banisterResponse([{ day: 2, load: 1 }], 1), 0);
});
