import type { SaveMedicalRecordInput } from '@repo/schemas';
import { Button, SheetFooter } from '@repo/ui/components';
import { useQuery } from '@tanstack/react-query';
import React, { useState } from 'react';

import { DIALOG_DRAWER_FOOTER_CLASS } from '@/components/dialog/dialog-drawer-styles';
import { useTRPC } from '@/lib/trpc';

import { recordGroups, type SubmittedCheckup } from './record';
import RecordDecisions from './RecordDecisions';
import TreatmentSummary from './TreatmentSummary';

type Props = {
  reservationId: string;
  checkup: SubmittedCheckup;
  busy: boolean;
  error?: string;
  onCancel: () => void;
  onSave: (input: SaveMedicalRecordInput) => void;
};

const MedicalRecordForm: React.FC<Props> = ({
  reservationId,
  checkup,
  busy,
  error,
  onCancel,
  onSave,
}) => {
  const [current] = useState(checkup);
  const [groups, setGroups] = useState(() => recordGroups(current));
  const [review, setReview] = useState(false);
  const trpc = useTRPC();
  const options = useQuery(trpc.reservations.getRecordOptions.queryOptions());

  const incomplete = groups.some((g) =>
    g.rows.some((r) => r.done === undefined),
  );

  const completed = groups.flatMap((group) => {
    const rows = group.rows.filter((row) => row.done);

    return rows.length ? [{ ...group, rows }] : [];
  });

  return (
    <>
      <div className="min-h-0 flex-1 space-y-5 overflow-y-auto bg-slate-50 p-5 text-sm text-slate-800">
        {(['Treatment service', 'Cosmetic service'] as const).map(
          (label, i) => {
            const section = groups.filter((g) => g.cosmetic === (i === 1));

            if (!section.length) return null;

            return (
              <section key={label} className="space-y-2">
                <h2 className="text-xs font-medium uppercase text-slate-500">
                  {label}
                </h2>
                {section.map((group) => (
                  <RecordDecisions
                    key={group.treatmentId}
                    group={group}
                    update={(rows) =>
                      setGroups(
                        groups.map((g) => (g === group ? { ...g, rows } : g)),
                      )
                    }
                  />
                ))}
              </section>
            );
          },
        )}
        {!groups.length && (
          <p>
            No treatments approved. Review and save the visit without completed
            work.
          </p>
        )}
      </div>
      <SheetFooter className={DIALOG_DRAWER_FOOTER_CLASS + ' flex-wrap'}>
        {incomplete && (
          <p className="w-full text-xs text-slate-500">
            Choose Done or Not Done for each tooth and arch.
          </p>
        )}
        {options.isError && (
          <p role="alert" className="w-full text-sm text-red-600">
            Could not load treatment supplies.{' '}
            <button
              type="button"
              className="underline"
              onClick={() => options.refetch()}
            >
              Retry
            </button>
          </p>
        )}
        <Button
          className="flex-1"
          variant="outline"
          disabled={busy}
          onClick={onCancel}
        >
          Cancel
        </Button>
        <Button
          className="flex-1"
          disabled={busy || incomplete || !options.data}
          onClick={() => setReview(true)}
        >
          Save Record
        </Button>
      </SheetFooter>
      {review && options.data && (
        <TreatmentSummary
          current={current}
          groups={completed}
          options={options.data.data}
          busy={busy}
          error={error}
          onClose={() => setReview(false)}
          onSave={(summary) =>
            onSave({
              reservationId,
              checkupId: current.id,
              expectedUpdatedAt: current.updatedAt,
              outcomes: groups.flatMap((g) =>
                g.rows.map(({ serviceId, area, done, reason }) => ({
                  serviceId,
                  area,
                  done: done === true,
                  reason,
                })),
              ),
              summary,
            })
          }
        />
      )}
    </>
  );
};

export default MedicalRecordForm;
