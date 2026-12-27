import { day, doctor, failure, time } from '@repo/browser/portal';
import { useMutation } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { CalendarDays, CheckCircle2, Clock3 } from 'lucide-react';
import React, { useState } from 'react';
import { toast } from 'sonner';

import { type Visit, type Workspace } from './__helpers';
import { usePortal } from './use-portal';

type Props = { data: Workspace; visit: Visit; hero?: boolean };

const VisitCard: React.FC<Props> = ({ data, visit, hero }) => {
  const [cancel, setCancel] = useState(false);
  const { portal, refresh } = usePortal();

  const confirm = useMutation(
    portal.confirm.mutationOptions({
      onSuccess: async () => {
        await refresh();
        toast.success('Appointment confirmed');
      },
      onError: failure,
    }),
  );

  const request = useMutation(
    portal.request.mutationOptions({
      onSuccess: async () => {
        setCancel(false);
        await refresh();
        toast.success('Cancellation requested');
      },
      onError: failure,
    }),
  );

  const change = data.requests.find(
    (r) => r.reservationId === visit.id && r.status === 'OPEN',
  );

  const form = data.intakes.find((i) => i.reservationId === visit.id);

  return (
    <article className={'pp-card space-y-4 ' + (hero ? 'pp-hero' : '')}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="pp-kicker">
          {hero ? 'Next appointment' : 'Upcoming visit'}
        </span>
        {visit.confirmedAt && (
          <span className="flex items-center gap-1 text-sm font-medium">
            <CheckCircle2 size={16} />
            Confirmed
          </span>
        )}
      </div>
      <div>
        <h2>{visit.treatment}</h2>
        <p className="mt-1">{doctor(visit)}</p>
      </div>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-medium">
        <span className="flex gap-2 items-center">
          <CalendarDays size={18} />
          {day(visit.startTime)}
        </span>
        <span className="flex gap-2 items-center">
          <Clock3 size={18} />
          {time(visit.startTime)} – {time(visit.endTime)}
        </span>
      </div>
      {change ? (
        <p role="status">
          {change.kind === 'MOVE' ? 'Reschedule' : 'Cancellation'} requested.
          Your current appointment stays booked until the clinic approves.
        </p>
      ) : (
        <div className="flex flex-wrap items-center gap-2">
          {!visit.confirmedAt && (
            <button
              className="pp-btn"
              type="button"
              disabled={confirm.isPending}
              onClick={() =>
                confirm.mutate({ id: visit.id, start: visit.startTime })
              }
            >
              Confirm visit
            </button>
          )}
          <Link
            to="/portal/$page"
            params={{ page: 'book' }}
            search={{ visit: visit.id }}
            className="pp-btn secondary"
          >
            Reschedule
          </Link>
          {!hero && (
            <button
              type="button"
              className="pp-link"
              onClick={() => setCancel(!cancel)}
            >
              Request cancellation
            </button>
          )}
        </div>
      )}
      {cancel && !change && (
        <div className="space-y-2">
          <p>Ask the clinic to cancel this visit?</p>
          <div className="flex gap-4">
            <button
              className="pp-btn"
              type="button"
              disabled={request.isPending}
              onClick={() =>
                request.mutate({
                  kind: 'CANCEL',
                  reservationId: visit.id,
                  originalStart: visit.startTime,
                })
              }
            >
              Send request
            </button>
            <button
              type="button"
              className="pp-link"
              onClick={() => setCancel(false)}
            >
              Keep visit
            </button>
          </div>
        </div>
      )}
      <Link
        className="flex items-center justify-between gap-3 border-t border-current/20 pt-4 font-semibold"
        to="/portal/$page"
        params={{ page: 'intake' }}
        search={{ visit: visit.id }}
      >
        {form?.submittedAt
          ? 'View submitted intake'
          : form
            ? 'Continue intake form'
            : 'Complete pre-visit form'}
        <span aria-hidden>→</span>
      </Link>
    </article>
  );
};

export default VisitCard;
