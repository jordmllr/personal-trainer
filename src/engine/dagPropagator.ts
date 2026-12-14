import { DEFAULT_GOALS, INITIAL_PARTICLES } from "./defaultUserSeed.ts";
import type { GoalNode } from "./types.ts";

export type GoalReadiness = {
  goal: GoalNode;
  readiness: number;
  confidenceInterval: [number, number];
  weakLink: string;
};

export function goalReadiness(
  goal: GoalNode,
  capacities: Record<string, number>,
  particles: Record<string, Float64Array> = INITIAL_PARTICLES,
): GoalReadiness {
  const ratios = goal.requirements.map((requirement) => ({
    nodeId: requirement.nodeId,
    ratio: Math.max(
      0,
      Math.min(1, (capacities[requirement.nodeId] ?? 0) / requirement.target),
    ),
    weight: requirement.weight,
  }));
  const readiness =
    goal.gateType === "bottleneck_min"
      ? Math.min(...ratios.map((ratio) => ratio.ratio))
      : ratios.reduce((sum, ratio) => sum + ratio.ratio * ratio.weight, 0) /
        ratios.reduce((sum, ratio) => sum + ratio.weight, 0);
  const weakLink = [...ratios].sort(
    (left, right) =>
      right.weight * (1 - right.ratio) - left.weight * (1 - left.ratio),
  )[0]?.nodeId;
  const sampleCount = Math.max(
    1,
    ...goal.requirements.map(
      (requirement) => particles[requirement.nodeId]?.length ?? 0,
    ),
  );
  const samples = Array.from({ length: sampleCount }, (_, index) => {
    const sampleRatios = goal.requirements.map((requirement) => {
      const values = particles[requirement.nodeId];
      return Math.max(
        0,
        Math.min(
          1,
          (values?.[index % (values.length || 1)] ??
            capacities[requirement.nodeId] ??
            0) / requirement.target,
        ),
      );
    });
    const sample =
      goal.gateType === "bottleneck_min"
        ? Math.min(...sampleRatios)
        : sampleRatios.reduce(
            (sum, ratio, index) =>
              sum + ratio * goal.requirements[index].weight,
            0,
          ) /
          goal.requirements.reduce(
            (sum, requirement) => sum + requirement.weight,
            0,
          );
    return sample * 100;
  }).sort((left, right) => left - right);
  const lowerIndex = Math.floor((sampleCount - 1) * 0.1);
  const upperIndex = Math.floor((sampleCount - 1) * 0.9);
  return {
    goal,
    readiness: Math.round(readiness * 100),
    confidenceInterval: [
      Math.round(samples[lowerIndex] ?? readiness * 100),
      Math.round(samples[upperIndex] ?? readiness * 100),
    ],
    weakLink: weakLink ?? "",
  };
}

export function allGoalReadiness(
  capacities: Record<string, number>,
  particles: Record<string, Float64Array> = INITIAL_PARTICLES,
): GoalReadiness[] {
  return DEFAULT_GOALS.map((goal) => goalReadiness(goal, capacities, particles));
}
