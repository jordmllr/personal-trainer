import type { PhysiologyNode } from "./types.ts";

export type TrainingImpulse = { day: number; load: number };

export function banisterResponse(
  impulses: TrainingImpulse[],
  day: number,
  k1 = 1,
  k2 = 1,
  tau1 = 42,
  tau2 = 2.5,
): number {
  return impulses.reduce((response, impulse) => {
    if (day < impulse.day) return response;
    const elapsed = Math.max(0, day - impulse.day);
    return (
      response +
      impulse.load *
        (k1 * Math.exp(-elapsed / tau1) - k2 * Math.exp(-elapsed / tau2))
    );
  }, 0);
}

export function effectiveCapacity(node: PhysiologyNode): number {
  return Math.max(
    0,
    node.base + node.fitness - node.fatigueChronic - node.fatigueAcute,
  );
}

export function applyTrainingImpulse(
  node: PhysiologyNode,
  load: number,
  stimulusWeight = 1,
  fatigueWeight = 1,
): PhysiologyNode {
  return {
    ...node,
    fitness: node.fitness + load * node.k1 * stimulusWeight,
    fatigueChronic: node.fatigueChronic + load * node.k2 * fatigueWeight,
    fatigueAcute: node.fatigueAcute + load * fatigueWeight,
  };
}

export function recoverNode(node: PhysiologyNode, days: number): PhysiologyNode {
  return {
    ...node,
    fitness: node.fitness * Math.exp(-days / node.tau1),
    fatigueChronic: node.fatigueChronic * Math.exp(-days / node.tau2),
    fatigueAcute: node.fatigueAcute * Math.exp(-days / (3 / 1440)),
  };
}
