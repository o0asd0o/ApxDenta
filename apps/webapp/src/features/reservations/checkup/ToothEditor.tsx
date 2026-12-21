import { Button, Textarea } from '@repo/ui/components';
import { Trash2, X } from 'lucide-react';
import React, { useState } from 'react';

import { toothNames } from './__helpers';
import type { CheckupData, ToothEdit, ToothPlan } from './__types';
import { PlanSelect } from './PlanSelect';

type Props = {
  data: CheckupData;
  tooth: number;
  existing?: ToothPlan;
  edit?: ToothEdit;
  onEdit: (item?: ToothEdit, timing?: 'blur') => void;
  onDismiss?: () => void;
  onSave: (service?: ToothPlan) => void;
};

const ToothEditor: React.FC<Props> = ({
  data,
  tooth,
  existing,
  edit,
  onEdit,
  onSave,
  onDismiss,
}) => {
  const [preview, setPreview] = useState(!edit && existing?.recommended);

  const { toothConditionId, treatmentId, note } = edit ??
    existing ?? {
      toothConditionId: '',
      treatmentId: '',
      note: '',
    };

  const fields = { toothNumber: tooth, toothConditionId, treatmentId, note };

  const options = data.treatments.filter(
    (t) => t.category === 'MEDICAL_SERVICE',
  );

  const save = () => {
    const changed =
      existing?.toothConditionId !== toothConditionId ||
      existing.treatmentId !== treatmentId ||
      existing.note !== note;

    onSave({
      toothNumber: tooth,
      toothConditionId,
      treatmentId,
      note,
      recommended: !changed && existing.recommended,
      approved: changed ? undefined : existing.approved,
      unapprovedReason: changed ? '' : existing.unapprovedReason,
    });
  };

  return (
    <div className="grid gap-3 text-sm">
      <div className="flex gap-2 items-center">
        <strong className="mr-auto">{toothNames[(tooth % 10) - 1]}</strong>
        <span
          className={`rounded border border-primary-300 px-2 py-0.5 text-xs font-bold text-primary-700 ${onDismiss ? '' : 'mr-9'}`}
        >
          Tooth {tooth}
        </span>
        {onDismiss && (
          <button
            type="button"
            aria-label="Close tooth editor"
            onClick={onDismiss}
            className="cursor-pointer rounded-full p-1 text-slate-600 hover:bg-gray-100"
          >
            <X size={16} />
          </button>
        )}
      </div>
      {preview ? (
        <>
          <span className="text-xs font-medium text-amber-800">
            Recommended treatment
          </span>
          <p>{data.conditions.find((c) => c.id === toothConditionId)?.name}</p>
          <strong>{options.find((t) => t.id === treatmentId)?.name}</strong>
          {note && <p className="break-words text-slate-600">{note}</p>}
          <Button variant="secondary" onClick={() => setPreview(false)}>
            Edit
          </Button>
        </>
      ) : (
        <>
          <PlanSelect
            label="Tooth condition"
            options={data.conditions}
            value={toothConditionId}
            onChange={(toothConditionId) =>
              onEdit({ ...fields, toothConditionId })
            }
          />
          <PlanSelect
            label="Treatment"
            options={options}
            value={treatmentId}
            onChange={(treatmentId) => onEdit({ ...fields, treatmentId })}
          />
          <Textarea
            rows={2}
            aria-label="Tooth note"
            maxLength={1000}
            placeholder="Add a note (optional)"
            value={note}
            onChange={(e) =>
              onEdit({ ...fields, note: e.target.value }, 'blur')
            }
          />
          <div className="flex gap-2">
            {edit && (
              <Button type="button" variant="ghost" onClick={() => onEdit()}>
                Discard edit
              </Button>
            )}
            {existing && (
              <Button
                type="button"
                variant="ghost"
                aria-label={`Remove tooth ${tooth}`}
                onClick={() => onSave()}
              >
                <Trash2 size={17} className="text-red-500" />
              </Button>
            )}
            <Button
              type="button"
              className="flex-1"
              variant="primary"
              disabled={
                !toothConditionId || !options.some((t) => t.id === treatmentId)
              }
              onClick={save}
            >
              Save
            </Button>
          </div>
        </>
      )}
    </div>
  );
};

export { ToothEditor };

export default ToothEditor;
