export type ToothConditionFixture = {
  code: string;
  name: string;
};

export const TOOTH_CONDITION_FIXTURES: ToothConditionFixture[] = [
  { code: 'car', name: 'Caries' },
  { code: 'pre', name: 'Partially erupted' },
  { code: 'une', name: 'Unerupted' },
  { code: 'imv', name: 'Impacted visible' },
  { code: 'ano', name: 'Anomaly' },
  { code: 'dia', name: 'Diastema' },
  { code: 'nvi', name: 'Non-vital' },
  { code: 'fra', name: 'Fracture' },
  { code: 'mis', name: 'Missing tooth' },
  { code: 'imp', name: 'Impacted tooth' },
  { code: 'mob', name: 'Mobility' },
  { code: 'res', name: 'Existing restoration' },
  { code: 'sen', name: 'Sensitivity' },
  { code: 'oth', name: 'Other' },
];
