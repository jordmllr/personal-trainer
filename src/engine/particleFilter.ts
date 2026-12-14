import type { PhysiologyNode, PhysiologyParticleCloud } from "./types.ts";

export type ParticleSummary = {
  mean: number;
  lower: number;
  upper: number;
};

export function createPhysiologyParticles(
  node: PhysiologyNode,
  count = 500,
): PhysiologyParticleCloud {
  const nonNegative = (mean: number, spread: number) =>
    Float64Array.from(createParticles(mean, spread, count), (value) =>
      Math.max(0, value),
    );
  const constant = (value: number) => new Float64Array(count).fill(value);
  return {
    base: nonNegative(node.base, 0.12),
    fitness: constant(node.fitness),
    fatigueChronic: constant(node.fatigueChronic),
    fatigueAcute: constant(node.fatigueAcute),
    k1: nonNegative(node.k1, 0.005),
    k2: nonNegative(node.k2, 0.01),
    tau1: nonNegative(node.tau1, 8),
    tau2: nonNegative(node.tau2, 0.6),
  };
}

export function applyParticleImpulse(
  cloud: PhysiologyParticleCloud,
  load: number,
  stimulusWeight: number,
  fatigueWeight: number,
): PhysiologyParticleCloud {
  const next = {
    ...cloud,
    fitness: cloud.fitness.slice(),
    fatigueChronic: cloud.fatigueChronic.slice(),
    fatigueAcute: cloud.fatigueAcute.slice(),
  };
  for (let index = 0; index < next.base.length; index += 1) {
    next.fitness[index] += load * next.k1[index] * stimulusWeight;
    next.fatigueChronic[index] += load * next.k2[index] * fatigueWeight;
    next.fatigueAcute[index] += load * fatigueWeight * 0.02;
  }
  return next;
}

export function recoverParticleCloud(
  cloud: PhysiologyParticleCloud,
  days: number,
): PhysiologyParticleCloud {
  const next = {
    ...cloud,
    fitness: cloud.fitness.slice(),
    fatigueChronic: cloud.fatigueChronic.slice(),
    fatigueAcute: cloud.fatigueAcute.slice(),
  };
  for (let index = 0; index < next.base.length; index += 1) {
    next.fitness[index] *= Math.exp(-days / next.tau1[index]);
    next.fatigueChronic[index] *= Math.exp(-days / next.tau2[index]);
    next.fatigueAcute[index] *= Math.exp(-days / (3 / 1440));
  }
  return next;
}

export function effectiveParticleCapacities(
  cloud: PhysiologyParticleCloud,
): Float64Array {
  return cloud.base.map((base, index) =>
    Math.max(
      0,
      base +
        cloud.fitness[index] -
        cloud.fatigueChronic[index] -
        cloud.fatigueAcute[index],
    ),
  );
}

export function createParticles(
  mean: number,
  spread = 0.12,
  count = 500,
): Float64Array {
  const particles = new Float64Array(count);
  for (let index = 0; index < count; index += 1) {
    const position = (index + 0.5) / count;
    particles[index] = mean + spread * Math.sqrt(12) * (position - 0.5);
  }
  return particles;
}

export function summarizeParticles(particles: Float64Array): ParticleSummary {
  const sorted = Array.from(particles).sort((left, right) => left - right);
  const mean = sorted.reduce((sum, value) => sum + value, 0) / sorted.length;
  return {
    mean,
    lower: sorted[Math.floor((sorted.length - 1) * 0.1)],
    upper: sorted[Math.floor((sorted.length - 1) * 0.9)],
  };
}

export function updateParticlePosterior(
  prior: Float64Array,
  observedPerformance: number,
  predictedPerformance: number,
): Float64Array {
  if (prior.length === 0) return prior;

  const priorSummary = summarizeParticles(prior);
  const observation = priorSummary.mean + (observedPerformance - predictedPerformance) * 0.5;
  const priorVariance =
    prior.reduce((sum, value) => sum + (value - priorSummary.mean) ** 2, 0) /
    prior.length;
  const noise = Math.max(Math.sqrt(priorVariance) * 0.65, 0.005);
  const weights = prior.map((value) =>
    Math.exp(-0.5 * ((value - observation) / noise) ** 2),
  );
  const totalWeight = weights.reduce((sum, weight) => sum + weight, 0);
  if (totalWeight === 0) return prior.slice();

  const posterior = new Float64Array(prior.length);
  const step = totalWeight / prior.length;
  let particleIndex = 0;
  let cumulativeWeight = weights[0];
  for (let index = 0; index < posterior.length; index += 1) {
    const threshold = (index + 0.5) * step;
    while (cumulativeWeight < threshold && particleIndex < prior.length - 1) {
      particleIndex += 1;
      cumulativeWeight += weights[particleIndex];
    }
    posterior[index] = prior[particleIndex];
  }
  return posterior;
}
