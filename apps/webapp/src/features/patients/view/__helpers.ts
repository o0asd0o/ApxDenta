import type { Appointment } from './__types';

export function appointmentsForTab(
  reservations: Appointment[],
  upcoming: boolean,
  now: number,
) {
  const results = reservations.filter((item) => {
    const active = item.status === 'PENDING' || item.status === 'ENCOUNTER';
    return (active && item.endTime.getTime() > now) === upcoming;
  });
  // The record query returns newest first.
  return upcoming ? results.reverse() : results;
}
