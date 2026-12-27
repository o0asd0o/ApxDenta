import { doctor, failure, when } from '@repo/browser/portal';
import { useMutation, useQuery } from '@tanstack/react-query';
import { Link, useNavigate } from '@tanstack/react-router';
import React, { useState } from 'react';
import { toast } from 'sonner';

import { dayKey, initialDay, upcoming, type Visit } from './__helpers';
import BookingReview from './BookingReview';
import SlotPicker from './SlotPicker';
import TreatmentChoice from './TreatmentChoice';
import { usePortal } from './use-portal';

type Props = { visit?: Visit; rescheduling: boolean };

const Booking: React.FC<Props> = ({ visit, rescheduling }) => {
  const { portal, refresh } = usePortal();
  const navigate = useNavigate();
  const [treatmentId, setTreatment] = useState(visit?.initialTreatmentId ?? '');
  const [staffId, setStaff] = useState('');
  const [day, setDay] = useState(initialDay);
  const [choice, setChoice] = useState('');

  const catalog = useQuery(
    portal.catalog.queryOptions(undefined, { gcTime: 0 }),
  );

  const treatments = [...new Map(catalog.data?.map((t) => [t.id, t])).values()];
  const selected = treatments.find((t) => t.id === treatmentId);
  const doctors = catalog.data?.filter((t) => t.id === treatmentId) ?? [];

  const options = useQuery(
    portal.slots.queryOptions(
      {
        day,
        treatmentId,
        staffId: staffId || undefined,
        reservationId: visit?.id,
      },
      { enabled: !!selected && !!day, gcTime: 0 },
    ),
  );

  const slots =
    options.data?.filter(
      (s, i, rows) =>
        rows.findIndex(
          (r) => r.startTime.getTime() === s.startTime.getTime(),
        ) === i && s.startTime.getTime() !== visit?.startTime.getTime(),
    ) ?? [];

  const slot = slots.find((s) => s.startTime.toISOString() === choice);
  const dentist = doctors.find((d) => d.staffId === slot?.staffId);

  const request = useMutation(
    portal.request.mutationOptions({
      onSuccess: async () => {
        await refresh();
        toast.success('Request sent to your clinic');
        await navigate({ to: '/portal/$page', params: { page: 'visits' } });
      },
      onError: (error) => {
        failure(error);
        setChoice('');
        void options.refetch();
      },
    }),
  );

  if (rescheduling && (!visit || !upcoming(visit)))
    return <p>This visit is unavailable.</p>;

  return (
    <>
      <Link className="pp-link" to="/portal/$page" params={{ page: 'visits' }}>
        ← My visits
      </Link>
      <h1>{visit ? 'Request a new time' : 'Book an appointment'}</h1>
      {visit && (
        <p>
          Current visit · {when(visit.startTime)}. Your time stays booked until
          the clinic approves a change.
        </p>
      )}
      <div className="grid gap-5 lg:grid-cols-[1.5fr_1fr] items-start">
        <section className="pp-card space-y-5">
          {catalog.isError ? (
            <p role="alert">Unable to load treatments.</p>
          ) : catalog.isPending ? (
            <p>Loading treatments…</p>
          ) : (
            <>
              <TreatmentChoice
                treatments={treatments}
                visit={visit}
                value={treatmentId}
                onChange={(value) => {
                  setTreatment(value);
                  setStaff('');
                  setChoice('');
                }}
              />
              {!treatments.length || (visit && !selected) ? (
                <p>Contact the clinic to arrange this appointment.</p>
              ) : null}
              {selected && (
                <>
                  <label>
                    Dentist
                    <select
                      value={staffId}
                      onChange={(e) => {
                        setStaff(e.target.value);
                        setChoice('');
                      }}
                    >
                      <option value="">Any available dentist</option>
                      {doctors.map((d) => (
                        <option key={d.staffId} value={d.staffId}>
                          {doctor(d)}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Visit date
                    <input
                      type="date"
                      min={dayKey(new Date())}
                      max={dayKey(new Date(Date.now() + 90 * 86400000))}
                      value={day}
                      onChange={(e) => {
                        setDay(e.target.value);
                        setChoice('');
                      }}
                    />
                  </label>
                  <SlotPicker
                    day={day}
                    duration={selected.duration}
                    loading={options.isPending}
                    error={options.isError}
                    slots={slots}
                    choice={choice}
                    setChoice={setChoice}
                  />
                </>
              )}
            </>
          )}
        </section>
        <BookingReview
          selected={selected}
          slot={slot}
          dentist={dentist}
          pending={request.isPending}
          onSend={() => {
            if (!slot) return;
            const { staffId, startTime } = slot;
            request.mutate(
              visit
                ? {
                    kind: 'MOVE',
                    reservationId: visit.id,
                    originalStart: visit.startTime,
                    staffId,
                    startTime,
                  }
                : { kind: 'BOOK', treatmentId, staffId, startTime },
            );
          }}
        />
      </div>
    </>
  );
};

export default Booking;
