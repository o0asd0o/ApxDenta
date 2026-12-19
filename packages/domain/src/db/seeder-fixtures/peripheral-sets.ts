import type { PeripheralCategory } from '../prisma/out/enums';

type PeripheralFixture = {
  name: string;
  category: PeripheralCategory;
};

type PeripheralSetFixture = {
  name: string;
  description: string;
  peripherals: PeripheralFixture[];
};

export const peripheralSets: PeripheralSetFixture[] = [
  {
    name: 'Chair 1',
    description: 'Primary treatment chair with intraoral X-ray.',
    peripherals: [
      { name: 'Treatment Chair 1', category: 'MAIN_EQUIPMENT' },
      { name: 'High-Speed Drill 1', category: 'MAIN_EQUIPMENT' },
      { name: 'Ultrasonic Scaler 1', category: 'MAIN_EQUIPMENT' },
      { name: 'Intraoral X-Ray Unit', category: 'DIAGNOSTIC_EQUIPMENT' },
    ],
  },
  {
    name: 'Chair 2',
    description: 'Secondary treatment chair for hygiene visits.',
    peripherals: [
      { name: 'Treatment Chair 2', category: 'MAIN_EQUIPMENT' },
      { name: 'Ultrasonic Scaler 2', category: 'MAIN_EQUIPMENT' },
      { name: 'Polishing Handpiece', category: 'SUPPORT_EQUIPMENT' },
    ],
  },
  {
    name: 'Surgical Suite',
    description: 'Dedicated room for surgical and multi-visit procedures.',
    peripherals: [
      { name: 'Surgical Chair', category: 'MAIN_EQUIPMENT' },
      { name: 'Surgical Light', category: 'SUPPORT_EQUIPMENT' },
      { name: 'Surgical Drill', category: 'MAIN_EQUIPMENT' },
      { name: 'Patient Monitor', category: 'DIAGNOSTIC_EQUIPMENT' },
    ],
  },
];
