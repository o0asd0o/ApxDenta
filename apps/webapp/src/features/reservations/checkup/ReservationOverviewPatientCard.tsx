import { ChevronDown, StickyNote } from 'lucide-react';
import React from 'react';

import { ReservationStatusPill } from '../components/reservationVisuals';
import type { CheckupData } from './__types';

type Props = {
  data: CheckupData;
  active: boolean;
  onEdit: () => void;
};

const ReservationOverviewPatientCard: React.FC<Props> = ({
  data,
  active,
  onEdit,
}) => {
  const { firstName, lastName, status, note } = data.reservation;
  const name = `${firstName} ${lastName}`;

  return (
    <div className="mx-4 sm:mx-6 rounded-lg border border-gray-200">
      <div className="flex flex-wrap items-center gap-2 px-3 py-3 sm:gap-3 sm:p-4">
        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-fuchsia-400 text-base font-semibold text-white uppercase">
          {firstName[0]}
          {lastName[0]}
        </span>
        <div className="min-w-28 flex-1">
          <div className="text-[11px] text-slate-500">Patient name</div>
          <h2 className="font-semibold text-base sm:text-lg">{name}</h2>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-[11px] text-slate-500">Status</span>
          {active ? (
            <button
              type="button"
              className="flex items-center gap-1 rounded-md border px-2 py-1 hover:bg-slate-50"
              aria-label="Edit reservation status"
              onClick={onEdit}
            >
              <ReservationStatusPill
                status={status}
                className="text-xs ring-0 bg-transparent"
              />
              <ChevronDown size={14} />
            </button>
          ) : (
            <ReservationStatusPill status={status} className="text-xs" />
          )}
        </div>
      </div>
      <div className="flex items-center gap-2 border-t bg-gray-50/60 px-3 py-2 sm:px-4 sm:py-3 text-xs text-slate-500">
        <StickyNote className="size-[17px] shrink-0" />
        <span className="whitespace-pre-wrap">
          {note || 'No appointment note'}
        </span>
        {active && (
          <button
            type="button"
            onClick={onEdit}
            className="ml-auto py-1 font-medium text-primary hover:underline"
          >
            {note ? 'Edit' : 'Add note'}
          </button>
        )}
      </div>
    </div>
  );
};

export { ReservationOverviewPatientCard };

export default ReservationOverviewPatientCard;
