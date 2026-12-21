import type React from 'react';

import { ReservationStatusPill } from '@/features/reservations/components/reservationVisuals';

import { formatDetailDate } from '../__helpers';
import type { PeripheralViewReservation } from '../__types';

const formatDuration = (minutes: number | null | undefined) => {
  if (!minutes || minutes <= 0) {
    return '—';
  }

  if (minutes < 60) {
    return `${minutes} min`;
  }

  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;

  if (remainder === 0) {
    return `${hours} hr`;
  }

  return `${hours} hr ${remainder} min`;
};

type Props = {
  count: number;
  items: PeripheralViewReservation[];
};

export const ReservationPreview: React.FC<Props> = ({ count, items }) => {
  return (
    <section>
      <h3>Reservations ({count})</h3>
      {!items.length ? (
        <p className="text-muted-foreground">
          No recent or upcoming reservations.
        </p>
      ) : (
        <>
          {count > items.length && (
            <p className="text-xs text-muted-foreground">
              Showing {items.length} of {count} reservations
            </p>
          )}
          <ul className="divide-y divide-gray-100">
            {items.map((reservation) => (
              <li
                key={reservation.id}
                className="space-y-1 py-3 first:pt-0 last:pb-0"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-medium">
                    {reservation.patient?.name ?? '—'}
                  </span>
                  <ReservationStatusPill status={reservation.status} />
                </div>
                <p className="text-xs text-muted-foreground">
                  {formatDetailDate(reservation.startTime, true)} ·{' '}
                  {formatDuration(reservation.duration)}
                </p>
                <p className="text-xs text-muted-foreground">
                  {reservation.treatment?.name ?? 'No treatment'}
                  {reservation.doctor && (
                    <>
                      {' '}
                      · Dr. {reservation.doctor.firstName}{' '}
                      {reservation.doctor.lastName}
                    </>
                  )}
                </p>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
};

export default ReservationPreview;
