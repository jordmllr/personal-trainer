import type { PhysiologyNode } from "./types.ts";

const definitions: Array<[string, string, PhysiologyNode["tissueType"], number]> = [
  ["finger_flexor_tendons", "Finger flexor tendons", "tendon", 0.39],
  ["lats_teres", "Lats & teres", "muscle", 0.52],
  ["glute_med_min", "Glute med/min", "muscle", 0.48],
  ["adductors", "Adductors", "muscle", 0.43],
  ["hamstrings", "Hamstrings", "muscle", 0.46],
  ["serratus_lower_trap", "Serratus & lower trap", "muscle", 0.44],
  ["hip_flexors_iliopsoas", "Hip flexors", "muscle", 0.47],
  ["shoulder_stability", "Shoulder stability", "muscle", 0.45],
  ["triceps", "Triceps", "muscle", 0.5],
  ["biceps", "Biceps", "muscle", 0.5],
  ["forearm_extensors", "Forearm extensors", "muscle", 0.48],
  ["wrist_mobility", "Wrist mobility", "tendon", 0.52],
  ["thoracic_mobility", "Thoracic mobility", "muscle", 0.5],
  ["core_compression", "Core compression", "muscle", 0.48],
  ["calves_soleus", "Calves & soleus", "muscle", 0.48],
  ["quads", "Quadriceps", "muscle", 0.5],
  ["ankle_mobility", "Ankle mobility", "tendon", 0.54],
  ["hip_external_rotation", "Hip external rotation", "muscle", 0.48],
  ["spinal_flexion", "Spinal flexion", "muscle", 0.46],
  ["scapular_control", "Scapular control", "muscle", 0.47],
  ["elbow_tendons", "Elbow tendons", "tendon", 0.5],
  ["patellar_tendons", "Patellar tendons", "tendon", 0.5],
  ["achilles_tendons", "Achilles tendons", "tendon", 0.5],
  ["vo2_max", "VO₂ max", "aerobic", 0.46],
  ["lactate_threshold", "Lactate threshold", "aerobic", 0.43],
  ["aerobic_durability", "Aerobic durability", "aerobic", 0.42],
  ["systemic_cns", "Systemic / CNS", "neural", 0.55],
  ["cardiac_output", "Cardiac output", "aerobic", 0.45],
];

export const PHYSIOLOGY_NODES: PhysiologyNode[] = definitions.map(
  ([id, label, tissueType, base]) => ({
    id,
    label,
    tissueType,
    base,
    fitness: 0,
    fatigueChronic: 0,
    fatigueAcute: 0,
    k1: 0.025,
    k2: 0.08,
    tau1: 42,
    tau2: 2.5,
    ...(tissueType === "tendon" ? { lockoutThreshold: 3 } : {}),
  }),
);

export function getPhysiologyNode(id: string): PhysiologyNode | undefined {
  return PHYSIOLOGY_NODES.find((node) => node.id === id);
}
