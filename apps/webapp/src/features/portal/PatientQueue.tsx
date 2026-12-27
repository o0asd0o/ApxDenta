import { doctor, failure, requestLabels, when } from '@repo/browser/portal';
import { Button } from '@repo/ui/components';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type React from 'react';
import { toast } from 'sonner';

import { invalidateReservationLists } from '@/features/reservations/__common/queries';
import { useTRPC } from '@/lib/trpc';

const PatientQueue: React.FC = () => {
  const trpc = useTRPC();
  const client = useQueryClient();

  const { data, isPending, isError, refetch } = useQuery(
    trpc.portal.queue.queryOptions(undefined, {
      refetchOnMount: 'always',
      refetchInterval: 30000,
      gcTime: 0,
    }),
  );

  const refresh = () =>
    Promise.all([
      refetch(),
      client.invalidateQueries({
        queryKey: trpc.portal.pendingCount.queryKey(),
      }),
    ]);

  const decide = useMutation(
    trpc.portal.decide.mutationOptions({
      onSuccess: async () => {
        await Promise.all([
          refresh(),
          invalidateReservationLists(client, trpc),
          client.invalidateQueries({ queryKey: trpc.patients.pathKey() }),
        ]);
        toast.success('Decision saved');
      },
      onError: failure,
    }),
  );

  const review = useMutation(
    trpc.portal.reviewIntake.mutationOptions({
      onSuccess: refresh,
      onError: failure,
    }),
  );

  if (isPending) return <p>Loading patient requests…</p>;

  if (isError)
    return (
      <button type="button" onClick={() => void refetch()}>
        Could not load requests. Try again
      </button>
    );

  return (
    <div className="mx-auto max-w-4xl space-y-4 py-4">
      <h2 className="font-semibold text-lg">Patient requests</h2>
      {!data.requests.length && !data.intakes.some((i) => !i.reviewedAt) && (
        <p>No pending requests or forms.</p>
      )}
      {data.requests.map((r) => (
        <article
          key={r.id}
          className="bg-white border rounded-xl p-5 space-y-2"
        >
          <h3 className="font-semibold">
            {requestLabels[r.kind]} · {r.patientFirst} {r.patientLast}
          </h3>
          <p>
            {r.treatment} · {doctor(r)}
          </p>
          {r.kind === 'MOVE' && r.originalStart && (
            <p>Currently booked for {when(r.originalStart)}</p>
          )}
          <p>{when(r.startTime)}</p>
          <div className="flex gap-2">
            <Button
              disabled={decide.isPending}
              onClick={() => decide.mutate({ id: r.id, approve: true })}
            >
              Approve {requestLabels[r.kind].toLowerCase()}
            </Button>
            <Button
              variant="outline"
              disabled={decide.isPending}
              onClick={() => decide.mutate({ id: r.id, approve: false })}
            >
              Decline
            </Button>
          </div>
        </article>
      ))}
      {data.intakes.map((i) => (
        <article
          key={i.reservationId}
          className="bg-white border rounded-xl p-5 space-y-3"
        >
          <h3 className="font-semibold">
            Pre-visit form · {i.firstName} {i.lastName}
          </h3>
          <p>{when(i.startTime)}</p>
          <p className="text-sm text-slate-600">
            Patient-reported answers. Review separately before updating the
            clinical record.
          </p>
          <dl className="grid gap-3 sm:grid-cols-2">
            {Object.entries(i.details).map(([label, value]) => (
              <div key={label}>
                <dt className="text-sm font-medium capitalize">{label}</dt>
                <dd className="whitespace-pre-wrap break-words">
                  {value || '—'}
                </dd>
              </div>
            ))}
          </dl>
          {i.reviewedAt ? (
            <p>Reviewed · {when(i.reviewedAt)}</p>
          ) : (
            <Button
              disabled={review.isPending}
              onClick={() => review.mutate({ reservationId: i.reservationId })}
            >
              Mark reviewed
            </Button>
          )}
        </article>
      ))}
    </div>
  );
};

export default PatientQueue;
