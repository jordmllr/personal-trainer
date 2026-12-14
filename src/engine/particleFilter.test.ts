import assert from "node:assert/strict";
import test from "node:test";
import { createParticles, summarizeParticles, updateParticlePosterior } from "./particleFilter.ts";
import {
  applyParticleImpulse,
  createPhysiologyParticles,
  recoverParticleCloud,
} from "./particleFilter.ts";
import { getPhysiologyNode } from "./physiologyNodes.ts";

test("above-prediction set observations shift capacity upward and narrow uncertainty", () => {
  const prior = createParticles(0.5, 0.16);
  const before = summarizeParticles(prior);
  const posterior = updateParticlePosterior(prior, 10, 8);
  const after = summarizeParticles(posterior);

  assert.ok(after.mean > before.mean);
  assert.ok(after.upper - after.lower < before.upper - before.lower);
});

test("physiology particles carry 500 Banister states and recover chronic fatigue", () => {
  const node = getPhysiologyNode("lats_teres");
  assert.ok(node);
  const cloud = createPhysiologyParticles(node);
  assert.equal(cloud.base.length, 500);
  assert.equal(cloud.fitness.length, 500);
  const loaded = applyParticleImpulse(cloud, 1, 0.8, 0.45);
  const recovered = recoverParticleCloud(loaded, 1);
  const mean = (values: Float64Array) =>
    values.reduce((sum, value) => sum + value, 0) / values.length;

  assert.ok(mean(loaded.fatigueChronic) > mean(cloud.fatigueChronic));
  assert.ok(mean(recovered.fatigueChronic) < mean(loaded.fatigueChronic));
});
