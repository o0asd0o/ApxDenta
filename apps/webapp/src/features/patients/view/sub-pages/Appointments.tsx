import { Badge, Input } from '@repo/ui/components';
import { Link } from '@tanstack/react-router';
import { CalendarDays } from 'lucide-react';
import type React from 'react';
import { useState } from 'react';

import { APPOINTMENT_STATUS_COLORS } from '@/features/staff/view/sub-pages/__helpers';
import { formatDate } from '@/lib/utils';

import { appointmentsForTab } from '../__helpers';
import type { Appointment } from '../__types';

const time = new Intl.DateTimeFormat('en-US', {
  hour: 'numeric',
  minute: '2-digit',
});

const statusLabels = {
  PENDING: 'Pending',
  DONE: 'Done',
  CANCELLED: 'Cancelled',
  ENCOUNTER: 'In progress',
  NO_SHOW: 'No show',
};

type Props = {
  reservations: Appointment[];
  upcoming: boolean;
};

const Appointments: React.FC<Props> = ({ reservations, upcoming }) => {
  const [search, setSearch] = useState('');
  const appointments = appointmentsForTab(reservations, upcoming, Date.now());

  const filtered = appointments.filter((r) =>
    `${r.treatment} ${r.firstName} ${r.lastName} ${statusLabels[r.status]}`
      .toLowerCase()
      .includes(search.trim().toLowerCase()),
  );

  return (
    <section className="py-4 text-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <h3 className="font-semibold flex items-center gap-2">
          <CalendarDays className="size-4 text-muted-foreground" />
          {upcoming ? 'Upcoming appointments' : 'Past appointments'} (
          {appointments.length})
        </h3>
        {appointments.length > 0 && (
          <Input
            type="search"
            aria-label="Search appointments"
            placeholder="Search treatment, dentist or status"
            className="sm:w-80"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        )}
      </div>
      <ol className="divide-y rounded-lg border empty:hidden">
        {filtered.map((r) => (
          <li
            key={r.id}
            className="grid grid-cols-2 lg:grid-cols-[1.2fr_1fr_1fr_100px] items-start gap-3 p-4"
          >
            <div>
              <div className="font-semibold">{formatDate(r.startTime)}</div>
              <div className="text-xs text-muted-foreground mt-1">
                {time.format(r.startTime)} – {time.format(r.endTime)}
              </div>
            </div>
            <div>
              <div className="text-xs text-muted-foreground mb-1">
                Treatment
              </div>
              <Link
                className="text-primary hover:underline font-medium break-words"
                to="/treatments/$treatmentId"
                params={{ treatmentId: r.treatmentId }}
              >
                {r.treatment}
              </Link>
            </div>
            <div>
              <div className="text-xs text-muted-foreground mb-1">Dentist</div>
              {r.firstName} {r.lastName}
            </div>
            <Badge
              variant="outline"
              className={`lg:justify-self-end ${APPOINTMENT_STATUS_COLORS[r.status]}`}
            >
              {statusLabels[r.status]}
            </Badge>
            {r.note && (
              <p className="col-span-full break-words text-muted-foreground">
                {r.note}
              </p>
            )}
          </li>
        ))}
      </ol>
      {!filtered.length && (
        <p className="py-12 text-center text-muted-foreground">
          {appointments.length
            ? 'No matching appointments.'
            : upcoming
              ? 'No upcoming treatments scheduled.'
              : 'No appointment history yet.'}
        </p>
      )}
    </section>
  );
};

export default Appointments;
