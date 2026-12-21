import type { FinishReservationInput } from '@repo/schemas';
import { Button, Checkbox, SheetFooter } from '@repo/ui/components';
import { Check, Info, Lightbulb } from 'lucide-react';
import React, { useState } from 'react';

import { DIALOG_DRAWER_FOOTER_CLASS } from '@/components/dialog/dialog-drawer-styles';
import { SelectField } from '@/components/SelectField';
import { cn } from '@/lib/utils';

import type { CheckupData } from './__types';
import type { SubmittedCheckup } from './record';

type Props = {
  hasDraft: boolean;
  checkup: SubmittedCheckup;
  treatments: CheckupData['treatments'];
  reservationId: string;
  onFinish: (input: FinishReservationInput) => void;
  busy: boolean;
  error?: string;
  onCancel: () => void;
};

const actions = [
  {
    action: 'FINISH',
    title: 'Just Finish',
    detail: 'No further action needed.',
    icon: Check,
  },
  {
    action: 'RECOMMEND',
    title: 'Recommend Next Treatment',
    detail: 'Recommend a future treatment.',
    icon: Lightbulb,
  },
  {
    action: 'SUGGEST',
    title: 'Suggest Next Treatment',
    detail: 'Suggest treatment for untreated teeth.',
    icon: Info,
  },
] as const;

const FinishTreatment: React.FC<Props> = ({
  hasDraft,
  checkup,
  treatments,
  reservationId,
  onFinish,
  busy,
  error,
  onCancel,
}) => {
  const [current] = useState(checkup);

  const [action, setAction] =
    useState<FinishReservationInput['advice']['action']>();

  const [treatmentId, setTreatmentId] = useState('');
  const [serviceIds, setServiceIds] = useState<string[]>([]);

  const pending = current.medicalServices.filter(
    (s) => s.status === 'PENDING' && s.toothNumber,
  );

  const ready =
    action === 'FINISH' ||
    (action === 'RECOMMEND' ? !!treatmentId : serviceIds.length > 0);

  return (
    <>
      <div className="min-h-0 flex-1 overflow-y-auto">
        <fieldset disabled={busy} className="min-w-0 space-y-3 p-5 text-sm">
          {actions.map(({ action: value, title, detail, icon: Icon }) => {
            const disabled =
              value === 'SUGGEST'
                ? !pending.length
                : value === 'RECOMMEND' && !treatments.length;

            return (
              <button
                type="button"
                key={value}
                disabled={disabled}
                aria-pressed={action === value}
                onClick={() => setAction(value)}
                className={cn(
                  'flex w-full cursor-pointer items-center gap-3 rounded-lg border p-3 text-left hover:bg-slate-50 disabled:cursor-default disabled:opacity-60',
                  action === value && 'border-primary bg-primary/5',
                )}
              >
                <Icon className="size-5 shrink-0 text-slate-500" />
                <span>
                  <strong className="block">{title}</strong>
                  <span className="text-xs text-slate-500">
                    {disabled
                      ? value === 'SUGGEST'
                        ? 'No untreated teeth.'
                        : 'No assigned treatments.'
                      : detail}
                  </span>
                </span>
              </button>
            );
          })}
          {action === 'RECOMMEND' && (
            <SelectField
              aria-label="Next treatment"
              placeholder="Select a treatment"
              value={treatmentId}
              options={treatments.map((t) => ({ value: t.id, label: t.name }))}
              onValueChange={setTreatmentId}
            />
          )}
          {action === 'SUGGEST' &&
            pending.map((s) => (
              <label key={s.id} className="flex items-center gap-2">
                <Checkbox
                  checked={serviceIds.includes(s.id)}
                  onCheckedChange={(checked) =>
                    setServiceIds(
                      checked
                        ? [...serviceIds, s.id]
                        : serviceIds.filter((id) => id !== s.id),
                    )
                  }
                />
                Tooth {s.toothNumber} · {s.name}
              </label>
            ))}
          {hasDraft && (
            <p className="text-sm text-amber-800">
              Finishing discards your draft and keeps the last saved medical
              record. Cancel to resume your edits.
            </p>
          )}
          <p className="text-xs text-slate-500">
            Finishing locks the record. Follow-up advice is saved without
            booking another visit.
          </p>
          {error && (
            <p role="alert" className="text-red-600">
              {error}
            </p>
          )}
        </fieldset>
      </div>
      <SheetFooter className={DIALOG_DRAWER_FOOTER_CLASS}>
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
          isLoading={busy}
          disabled={busy || !ready}
          onClick={() =>
            action &&
            onFinish({
              reservationId,
              checkupId: current.id,
              expectedUpdatedAt: current.updatedAt,
              advice:
                action === 'FINISH'
                  ? { action }
                  : action === 'RECOMMEND'
                    ? { action, treatmentId }
                    : { action, serviceIds },
            })
          }
        >
          Finish Treatment
        </Button>
      </SheetFooter>
    </>
  );
};

export default FinishTreatment;
