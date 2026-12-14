import {
  EXERCISES,
  INITIAL_PARTICLE_STATES,
  SEED_CAPACITIES,
} from "./defaultUserSeed.ts";
import {
  applyParticleImpulse,
  effectiveParticleCapacities,
  recoverParticleCloud,
  summarizeParticles,
  updateParticlePosterior,
} from "./particleFilter.ts";
import type { TrainingLog } from "./scheduler.ts";
import type { PhysiologyParticleCloud } from "./types.ts";

function cloneParticleCloud(cloud: PhysiologyParticleCloud): PhysiologyParticleCloud {
  return {
    base: cloud.base.slice(),
    fitness: cloud.fitness.slice(),
    fatigueChronic: cloud.fatigueChronic.slice(),
    fatigueAcute: cloud.fatigueAcute.slice(),
    k1: cloud.k1.slice(),
    k2: cloud.k2.slice(),
    tau1: cloud.tau1.slice(),
    tau2: cloud.tau2.slice(),
  };
}

export function inferCapacitiesFromLogs(
  logs: TrainingLog[],
  asOf?: Date,
): {
  capacities: Record<string, number>;
  particles: Record<string, Float64Array>;
} {
  const clouds: Record<string, PhysiologyParticleCloud> = {};
  for (const [id, cloud] of Object.entries(INITIAL_PARTICLE_STATES)) {
    clouds[id] = cloneParticleCloud(cloud);
  }
  let previousTimestamp: number | undefined;

  for (const log of [...logs].sort((left, right) => left.loggedAt.localeCompare(right.loggedAt))) {
    const timestamp = Date.parse(log.loggedAt);
    if (previousTimestamp !== undefined && Number.isFinite(timestamp)) {
      const days = Math.max(0, (timestamp - previousTimestamp) / 86_400_000);
      if (days > 0) {
        for (const [id, cloud] of Object.entries(clouds)) {
          clouds[id] = recoverParticleCloud(cloud, days);
        }
      }
    }
    if (Number.isFinite(timestamp)) previousTimestamp = timestamp;

    const exercise = EXERCISES.find((item) => item.id === log.exerciseId);
    if (!exercise) continue;
    const cloud = clouds[exercise.nodeId];
    cloud.base = updateParticlePosterior(
      cloud.base,
      (log.reps + log.rir * 0.5) / 10,
      0.7,
    );
    clouds[exercise.nodeId] = applyParticleImpulse(
      cloud,
      Math.max(0.1, (log.reps + log.rir * 0.5) / 10),
      exercise.stimulusWeight,
      exercise.fatigueWeight,
    );
  }

  const currentTimestamp = asOf?.getTime();
  if (
    previousTimestamp !== undefined &&
    currentTimestamp !== undefined &&
    Number.isFinite(currentTimestamp) &&
    currentTimestamp > previousTimestamp
  ) {
    const days = (currentTimestamp - previousTimestamp) / 86_400_000;
    for (const [id, cloud] of Object.entries(clouds)) {
      clouds[id] = recoverParticleCloud(cloud, days);
    }
  }

  const particles = Object.fromEntries(
    Object.entries(clouds).map(([id, cloud]) => [
      id,
      effectiveParticleCapacities(cloud),
    ]),
  );
  const capacities = { ...SEED_CAPACITIES };
  for (const [id, values] of Object.entries(particles)) {
    capacities[id] = summarizeParticles(values).mean;
  }
  return { capacities, particles };
}
