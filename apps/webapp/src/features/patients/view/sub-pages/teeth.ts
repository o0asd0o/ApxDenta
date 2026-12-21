import type { Checkup } from '../__types';

export const chart = { width: 200, height: 270 };

const quadrant = [
  { name: 'Central Incisor', x: 8.4, y: 32, angle: 6, width: 20 },
  { name: 'Lateral Incisor', x: 22.5, y: 35, angle: 20, width: 17.5 },
  { name: 'Canine', x: 34, y: 41.5, angle: 39, width: 16.5 },
  { name: 'First Premolar', x: 42.5, y: 51, angle: 58, width: 17 },
  { name: 'Second Premolar', x: 49, y: 62.75, angle: 70, width: 18 },
  { name: 'First Molar', x: 53, y: 79, angle: 78, width: 25 },
  { name: 'Second Molar', x: 55.5, y: 99, angle: 87, width: 24 },
  { name: 'Third Molar', x: 55.5, y: 118.5, angle: 90, width: 22 },
];

export const teeth = [1, 2, 3, 4].flatMap((q) =>
  quadrant.map((crown, index) => {
    const upper = q <= 2;
    const right = q === 1 || q === 4;
    const direction = right ? -1 : 1;
    const angle = (upper ? crown.angle : 180 - crown.angle) * direction;

    return {
      number: q * 10 + index + 1,
      name: `${upper ? 'Maxillary' : 'Mandibular'} ${right ? 'Right' : 'Left'} ${crown.name}`,
      x: chart.width / 2 + direction * crown.x,
      y: upper ? crown.y : chart.height - crown.y,
      angle,
      width: crown.width,
      toothType:
        index < 2
          ? 'incisor'
          : index === 2
            ? 'canine'
            : index < 5
              ? 'premolar'
              : 'molar',
    } as const;
  }),
);

export function getTooth(number: number | null) {
  return teeth.find((tooth) => tooth.number === number);
}

export function getMedicalEntries(checkups: Checkup[]) {
  return checkups.flatMap((c) =>
    c.medical.map((service) => ({
      ...service,
      outcome: c.record?.outcomes.find(
        (o) => o.area === 'TOOTH' && o.serviceId === service.id,
      ),
      tooth: getTooth(service.toothNumber),
      date: c.createdAt,
      dentist: [c.firstName, c.lastName].filter(Boolean).join(' '),
    })),
  );
}

const arches = [
  [18, 17, 16, 15, 14, 13, 12, 11, 21, 22, 23, 24, 25, 26, 27, 28],
  [48, 47, 46, 45, 44, 43, 42, 41, 31, 32, 33, 34, 35, 36, 37, 38],
];

export function adjacentTooth(number: number, key: string) {
  const row = number < 30 ? 0 : 1;
  const column = arches[row].indexOf(number);

  if (key === 'ArrowLeft') return arches[row][column - 1];

  if (key === 'ArrowRight') return arches[row][column + 1];

  if (key === 'ArrowUp') return arches[0][column];

  if (key === 'ArrowDown') return arches[1][column];
}

export function getCosmeticEntries(checkups: Checkup[]) {
  return checkups.flatMap((c) =>
    c.cosmetic.flatMap((item) => {
      const rows =
        c.record?.outcomes.filter(
          (o) => o.area !== 'TOOTH' && o.serviceId === item.id,
        ) ?? [];

      return (rows.length ? rows : [undefined]).map((outcome) => ({
        ...item,
        id: item.id + (outcome?.area ?? ''),
        outcome,
        date: c.createdAt,
        dentist: [c.firstName, c.lastName].filter(Boolean).join(' '),
        status: outcome
          ? outcome.done
            ? 'DONE'
            : 'PENDING'
          : item.approved
            ? 'APPROVED'
            : 'UNAPPROVED',
        area: outcome
          ? outcome.area === 'MAXILLA'
            ? 'Maxilla'
            : 'Mandible'
          : [item.maxilla && 'Maxilla', item.mandible && 'Mandible']
              .filter(Boolean)
              .join(' & '),
      }));
    }),
  );
}
