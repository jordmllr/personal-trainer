import { EXERCISES, INITIAL_PARTICLES } from "./defaultUserSeed.ts";
import { allGoalReadiness } from "./dagPropagator.ts";
import { banisterResponse } from "./banister.ts";
import { getPhysiologyNode } from "./physiologyNodes.ts";

export type TrainingLog = {
  id: string;
  exerciseId: string;
  reps: number;
  rir: number;
  stiffness: number;
  loggedAt: string;
};

export type GoalForecast = {
  readiness: number;
  lower: number;
  upper: number;
};

export function estimateGoalArrivalDate(readiness: number, asOf: Date): Date {
  const estimatedWeeks = Math.ceil(Math.max(0, 100 - readiness) / 1.2);
  return new Date(asOf.getTime() + estimatedWeeks * 7 * 24 * 60 * 60 * 1000);
}

export function simulateFourteenDays(
  capacities: Record<string, number>,
  exerciseId: string,
  trainToday: boolean,
  currentParticles: Record<string, Float64Array> = INITIAL_PARTICLES,
): Array<Record<string, GoalForecast>> {
  const exercise = EXERCISES.find((item) => item.id === exerciseId);
  const trajectory: Array<Record<string, GoalForecast>> = [];
  let capacity = { ...capacities };
  const node = getPhysiologyNode(exercise?.nodeId ?? "systemic_cns");
  for (let day = 0; day <= 14; day += 1) {
    const nodeId = exercise?.nodeId ?? "systemic_cns";
    const impulse = trainToday && exercise ? [{ day: 1, load: 1 }] : [];
    const modeledResponse = banisterResponse(
      impulse,
      day,
      (node?.k1 ?? 0.025) * (exercise?.stimulusWeight ?? 1),
      (node?.k2 ?? 0.08) * (exercise?.fatigueWeight ?? 1),
      node?.tau1 ?? 42,
      node?.tau2 ?? 2.5,
    );
    capacity = {
      ...capacity,
      [nodeId]: Math.max(0, (capacities[nodeId] ?? 0.4) + modeledResponse),
    };
    const particles = {
      ...currentParticles,
      [nodeId]: (currentParticles[nodeId] ?? INITIAL_PARTICLES[nodeId]).map(
        (value) => value + modeledResponse,
      ),
    };
    trajectory.push(
      Object.fromEntries(
        allGoalReadiness(capacity, particles).map(({ goal, readiness, confidenceInterval }) => [
          goal.id,
          {
            readiness,
            lower: confidenceInterval[0],
            upper: confidenceInterval[1],
          },
        ]),
      ),
    );
  }
  return trajectory;
}
