import { PHYSIOLOGY_NODES } from "./physiologyNodes.ts";
import { createPhysiologyParticles } from "./particleFilter.ts";
import type { ExerciseNode, GoalNode } from "./types.ts";

export const DEFAULT_USER = {
  height: "5'8\"",
  weightLb: 215,
  maxPullUps: 4,
  morningTendonStiffness: 0,
};

export const DEFAULT_GOALS: GoalNode[] = [
  {
    id: "climb-v7",
    name: "Climb V7",
    target: "V7",
    baseline: "V3 / V4",
    gateType: "weighted_sum",
    requirements: [
      { nodeId: "finger_flexor_tendons", target: 0.82, weight: 0.28 },
      { nodeId: "lats_teres", target: 0.78, weight: 0.24 },
      { nodeId: "serratus_lower_trap", target: 0.76, weight: 0.2 },
      { nodeId: "systemic_cns", target: 0.74, weight: 0.12 },
      { nodeId: "forearm_extensors", target: 0.73, weight: 0.16 },
    ],
  },
  {
    id: "skate-ski",
    name: "Skate ski 25 km",
    target: "< 3:00:00",
    baseline: "Building base",
    gateType: "weighted_sum",
    requirements: [
      { nodeId: "vo2_max", target: 0.78, weight: 0.3 },
      { nodeId: "lactate_threshold", target: 0.8, weight: 0.28 },
      { nodeId: "aerobic_durability", target: 0.82, weight: 0.3 },
      { nodeId: "systemic_cns", target: 0.72, weight: 0.12 },
    ],
  },
  {
    id: "full-pancake",
    name: "Full pancake",
    target: "Chest to floor",
    baseline: "Working range",
    gateType: "bottleneck_min",
    requirements: [
      { nodeId: "adductors", target: 0.8, weight: 0.34 },
      { nodeId: "hamstrings", target: 0.78, weight: 0.33 },
      { nodeId: "hip_external_rotation", target: 0.76, weight: 0.33 },
    ],
  },
  {
    id: "pike-handstand",
    name: "Pike-to-handstand",
    target: "Controlled press",
    baseline: "Building control",
    gateType: "weighted_sum",
    requirements: [
      { nodeId: "shoulder_stability", target: 0.8, weight: 0.27 },
      { nodeId: "serratus_lower_trap", target: 0.78, weight: 0.24 },
      { nodeId: "core_compression", target: 0.8, weight: 0.25 },
      { nodeId: "wrist_mobility", target: 0.76, weight: 0.12 },
      { nodeId: "hip_flexors_iliopsoas", target: 0.75, weight: 0.12 },
    ],
  },
];

export const EXERCISES: ExerciseNode[] = [
  {
    id: "pull-ups",
    name: "Pull-ups",
    modality: "reps_rir",
    nodeId: "lats_teres",
    stimulusWeight: 0.8,
    fatigueWeight: 0.45,
    transfersTo: [
      { targetExerciseId: "weighted-pull-ups", transferCoeff: 0.65, unlockProbability: 0.7 },
      { targetExerciseId: "lock-off", transferCoeff: 0.35, unlockProbability: 0.45 },
    ],
  },
  {
    id: "fingerboard",
    name: "Easy fingerboard",
    modality: "isometric_sec",
    nodeId: "finger_flexor_tendons",
    stimulusWeight: 0.65,
    fatigueWeight: 0.6,
    highStrain: true,
    transfersTo: [
      { targetExerciseId: "harder-hang", transferCoeff: 0.55, unlockProbability: 0.4 },
    ],
  },
  {
    id: "ski-intervals",
    name: "Ski intervals",
    modality: "distance_pace",
    nodeId: "vo2_max",
    stimulusWeight: 0.75,
    fatigueWeight: 0.5,
    transfersTo: [
      { targetExerciseId: "long-ski", transferCoeff: 0.7, unlockProbability: 0.65 },
    ],
  },
  {
    id: "pancake",
    name: "Pancake hold",
    modality: "joint_angle",
    nodeId: "adductors",
    stimulusWeight: 0.5,
    fatigueWeight: 0.25,
    transfersTo: [
      { targetExerciseId: "pancake-fold", transferCoeff: 0.6, unlockProbability: 0.55 },
    ],
  },
  {
    id: "pike-compression",
    name: "Pike compression",
    modality: "reps_rir",
    nodeId: "core_compression",
    stimulusWeight: 0.55,
    fatigueWeight: 0.3,
    transfersTo: [
      { targetExerciseId: "pike-handstand", transferCoeff: 0.65, unlockProbability: 0.5 },
    ],
  },
];

export const SEED_CAPACITIES = Object.fromEntries(
  PHYSIOLOGY_NODES.map((node) => [node.id, node.base]),
);

export const PARTICLES_PER_NODE = 500;
export const INITIAL_PARTICLE_STATES = Object.fromEntries(
  PHYSIOLOGY_NODES.map((node) => [
    node.id,
    createPhysiologyParticles(node, PARTICLES_PER_NODE),
  ]),
);
export const INITIAL_PARTICLES = Object.fromEntries(
  Object.entries(INITIAL_PARTICLE_STATES).map(([id, state]) => [id, state.base]),
);
