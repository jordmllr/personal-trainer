export type TissueType = "muscle" | "tendon" | "aerobic" | "neural";

export type PhysiologyNode = {
  id: string;
  label: string;
  tissueType: TissueType;
  base: number;
  fitness: number;
  fatigueChronic: number;
  fatigueAcute: number;
  k1: number;
  k2: number;
  tau1: number;
  tau2: number;
  lockoutThreshold?: number;
};

export type PhysiologyParticleCloud = {
  base: Float64Array;
  fitness: Float64Array;
  fatigueChronic: Float64Array;
  fatigueAcute: Float64Array;
  k1: Float64Array;
  k2: Float64Array;
  tau1: Float64Array;
  tau2: Float64Array;
};

export type GoalGate = "weighted_sum" | "bottleneck_min";

export type GoalNode = {
  id: string;
  name: string;
  target: string;
  gateType: GoalGate;
  requirements: Array<{ nodeId: string; target: number; weight: number }>;
  baseline: string;
};

export type ExerciseNode = {
  id: string;
  name: string;
  modality: "reps_rir" | "isometric_sec" | "distance_pace" | "joint_angle";
  nodeId: string;
  stimulusWeight: number;
  fatigueWeight: number;
  highStrain?: boolean;
  transfersTo: Array<{
    targetExerciseId: string;
    transferCoeff: number;
    unlockProbability: number;
  }>;
};
