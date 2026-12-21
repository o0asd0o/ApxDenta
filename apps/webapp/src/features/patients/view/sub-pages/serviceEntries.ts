import { getTooth } from '@/components/odontogram/teeth';

import type { Checkup } from '../__types';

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
