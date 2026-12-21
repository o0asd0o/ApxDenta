import type { ColumnDef } from '@tanstack/react-table';

import { formatDate } from '@/lib/utils';

import PatientAvatar from '../add/components/PatientAvatar';
import { ReservationStatusPill } from '../components/reservationVisuals';
import type { Reservation } from '../components/types';

const time = new Intl.DateTimeFormat('en-US', {
  hour: 'numeric',
  minute: '2-digit',
});

export const historyColumns = (
  onSelect: (reservation: Reservation) => void,
): ColumnDef<Reservation>[] => [
  {
    accessorKey: 'startTime',
    header: 'Date & time',
    cell: ({ row: { original: visit } }) => (
      <div className="space-y-1 py-1">
        <div className="font-medium">{formatDate(visit.startTime)}</div>
        <div className="text-xs text-muted-foreground tabular-nums">
          {time.format(visit.startTime)} – {time.format(visit.endTime)}
        </div>
      </div>
    ),
  },
  {
    accessorKey: 'patient',
    header: 'Patient',
    size: 200,
    cell: ({ row: { original: visit } }) => (
      <button
        type="button"
        className="flex items-center gap-2.5 text-primary hover:underline font-medium"
        aria-label={`View reservation for ${visit.patient.name} at ${time.format(visit.startTime)}`}
        onClick={() => onSelect(visit)}
      >
        <PatientAvatar patient={visit.patient} className="size-8" />
        {visit.patient.name}
      </button>
    ),
  },
  {
    accessorKey: 'treatment',
    header: 'Treatment',
    size: 200,
    cell: ({ row: { original: visit } }) => (
      <div className="space-y-1">
        <div>{visit.treatment.name}</div>
        {visit.peripheralSet && (
          <div className="text-xs text-muted-foreground">
            {visit.peripheralSet.name}
          </div>
        )}
      </div>
    ),
  },
  {
    accessorKey: 'doctor',
    header: 'Dentist',
    cell: ({
      row: {
        original: { doctor },
      },
    }) => (
      <span>
        Drg {doctor.firstName} {doctor.lastName}
      </span>
    ),
  },
  {
    accessorKey: 'status',
    header: 'Status',
    cell: ({ row }) => (
      <ReservationStatusPill
        status={row.original.status}
        className="px-2.5 py-1 text-xs font-medium"
      />
    ),
  },
  {
    accessorKey: 'note',
    header: 'Notes',
    size: 190,
    cell: ({ row }) => (
      <p
        className="max-w-60 truncate text-muted-foreground"
        title={row.original.note}
      >
        {row.original.note || '—'}
      </p>
    ),
  },
];
