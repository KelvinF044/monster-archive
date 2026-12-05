export const attributes = ["vocal", "dance", "rap"] as const;
export type Attribute = typeof attributes[number];
export type Attributes = Record<Attribute, number>;

export const candidateIds = ["nari", "sena", "mika"] as const;
export type TraineeId = typeof candidateIds[number];

export const candidates = {
  nari: { name: "Nari", specialty: "dance", color: "#e6a0ca", background: "#3e2943" },
  sena: { name: "Sena", specialty: "vocal", color: "#9ae3cd", background: "#263d42" },
  mika: { name: "Mika", specialty: "rap", color: "#f4bf80", background: "#453137" },
} as const satisfies Record<TraineeId, { name: string; specialty: Attribute; color: string; background: string }>;

export const baseAttribute = 5;
export const specialtyAdvantage = 2;
export const managerNameLimit = 40;

export function initialAttributes(id: TraineeId): Attributes {
  return { vocal: baseAttribute, dance: baseAttribute, rap: baseAttribute, [candidates[id].specialty]: baseAttribute + specialtyAdvantage };
}

export function attributeGain(traineeId: TraineeId, attribute: Attribute) {
  return candidates[traineeId].specialty === attribute ? 2 : 1;
}

export function isTraineeId(value: unknown): value is TraineeId {
  return candidateIds.some(id => id === value);
}

export function isAttribute(value: unknown): value is Attribute {
  return attributes.some(attribute => attribute === value);
}
