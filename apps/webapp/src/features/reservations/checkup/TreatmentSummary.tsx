import { recordPriceSchema, type TreatmentUsage } from '@repo/schemas';
import {
  Button,
  Dialog,
  DialogContent,
  DialogFooter,
  DialogTitle,
  Input,
} from '@repo/ui/components';
import { Info } from 'lucide-react';
import React, { useState } from 'react';

import type { RecordGroup, RecordOptions, SubmittedCheckup } from './record';
import { initialUsage } from './record';
import RecordSupplies from './RecordSupplies';

type Props = {
  groups: RecordGroup[];
  current: SubmittedCheckup;
  options: RecordOptions;
  busy: boolean;
  error?: string;
  onClose: () => void;
  onSave: (summary: TreatmentUsage[]) => void;
};

const TreatmentSummary: React.FC<Props> = ({
  groups,
  current,
  options,
  busy,
  error,
  onClose,
  onSave,
}) => {
  const [summary, setSummary] = useState(() =>
    groups.map((g) => initialUsage(g, current, options)),
  );

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !busy) onClose();
      }}
    >
      <DialogContent
        aria-describedby={undefined}
        className="flex max-h-[90dvh] flex-col gap-0 overflow-hidden rounded-2xl p-0"
      >
        <DialogTitle className="border-b px-6 py-5 text-center">
          Treatment Summary
        </DialogTitle>
        <div className="min-h-0 overflow-y-auto overscroll-contain">
          <fieldset disabled={busy} className="min-w-0 space-y-4 p-5 text-sm">
            <p className="flex items-start gap-2 rounded-lg bg-primary/5 p-3 text-xs text-slate-700">
              <Info className="size-4 shrink-0 text-primary" />
              Review prices and quantities. Saving locks the plan and clears
              unfinished checkup edits.
            </p>
            {!groups.length && (
              <p>
                No treatments completed. Save this outcome, then select Finish.
              </p>
            )}
            {groups.map((group, index) => (
              <details
                open
                className="rounded-xl border"
                key={group.treatmentId}
              >
                <summary className="cursor-pointer break-words p-4 font-semibold">
                  {group.name}
                </summary>
                <div className="space-y-3 border-t px-4 py-3">
                  <label className="flex flex-wrap items-center justify-between gap-2 font-medium">
                    Treatment price
                    <Input
                      aria-label={group.name + ' price'}
                      inputMode="decimal"
                      className="w-32 text-right"
                      value={summary[index].price}
                      onChange={(event) =>
                        setSummary(
                          summary.map((s, i) =>
                            i === index
                              ? { ...s, price: event.target.value }
                              : s,
                          ),
                        )
                      }
                    />
                  </label>
                  {!recordPriceSchema.safeParse(summary[index].price)
                    .success && (
                    <p role="alert" className="text-xs text-red-600">
                      Enter a nonnegative price with up to two decimal places.
                    </p>
                  )}
                  <h4 className="text-xs font-medium uppercase text-slate-500">
                    {group.cosmetic ? 'Treated arches' : 'Treated teeth'}
                  </h4>
                  <ul className="space-y-1">
                    {group.rows.map((row) => (
                      <li
                        key={row.area + row.serviceId}
                        className="flex items-center gap-2"
                      >
                        <span className="size-2 rounded-full bg-emerald-500" />
                        {row.label} ({row.badge})
                      </li>
                    ))}
                  </ul>
                  {(['components', 'medicines'] as const).map((kind) => (
                    <RecordSupplies
                      key={kind}
                      options={options}
                      kind={kind}
                      usage={summary[index]}
                      update={(rows) =>
                        setSummary(
                          summary.map((s, i) =>
                            i === index ? { ...s, [kind]: rows } : s,
                          ),
                        )
                      }
                    />
                  ))}
                </div>
              </details>
            ))}
          </fieldset>
        </div>
        {error && (
          <p role="alert" className="px-5 pb-3 text-sm text-red-600">
            {error}
          </p>
        )}
        <DialogFooter className="mt-0 shrink-0 flex-row border-t bg-white px-5 py-4">
          <Button
            className="flex-1"
            variant="outline"
            disabled={busy}
            onClick={onClose}
          >
            Cancel
          </Button>
          <Button
            className="flex-1"
            disabled={
              busy ||
              summary.some((s) => !recordPriceSchema.safeParse(s.price).success)
            }
            isLoading={busy}
            onClick={() => onSave(summary)}
          >
            Save
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default TreatmentSummary;
