import { Button, Checkbox, Textarea } from '@repo/ui/components';
import { Plus, Trash2 } from 'lucide-react';
import React from 'react';

import Tooth from '@/assets/tooth';

import type { ArchPlan, CheckupData, Draft } from './__types';
import { PlanSelect } from './PlanSelect';

type Props = {
  data: CheckupData;
  draft: Draft;
  update: (changes: Partial<Draft>, timing?: 'blur') => void;
};

const CosmeticServices: React.FC<Props> = ({ data, draft, update }) => {
  const services = draft.cosmeticServices;

  const options = data.treatments.filter(
    (t) => t.category === 'COSMETIC_SERVICE',
  );

  const change = (index: number, changes: Partial<ArchPlan>, timing?: 'blur') =>
    update(
      {
        cosmeticServices: services.map((s, i) =>
          i === index
            ? { ...s, ...changes, approved: undefined, unapprovedReason: '' }
            : s,
        ),
      },
      timing,
    );

  if (!options.length && !services.length)
    return (
      <p className="text-center text-gray-500">
        No cosmetic treatments assigned to this doctor.
      </p>
    );

  return (
    <>
      {!services.length && (
        <div className="flex flex-col items-center gap-3 py-8 text-slate-500">
          <Tooth className="size-12 text-primary" />
          <span>No cosmetic treatment added</span>
        </div>
      )}
      {services.map((s, i) => (
        <fieldset
          key={s.rowId}
          className="min-w-0 space-y-3 rounded-xl border p-4"
        >
          <div className="flex items-center justify-between gap-2">
            <PlanSelect
              label="Cosmetic treatment"
              value={s.treatmentId}
              options={options}
              onChange={(treatmentId) => change(i, { treatmentId })}
            />
            <Button
              variant="ghost"
              aria-label="Remove cosmetic service"
              onClick={() =>
                update({
                  cosmeticServices: services.filter((_, idx) => idx !== i),
                })
              }
            >
              <Trash2 size={16} className="text-red-500" />
            </Button>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {(['maxilla', 'mandible'] as const).map((key) => (
              <label
                key={key}
                htmlFor={s.rowId + key}
                className="flex items-center gap-2 cursor-pointer rounded-md border p-2 has-[[aria-checked=true]]:border-primary"
              >
                <Checkbox
                  id={s.rowId + key}
                  checked={s[key]}
                  onCheckedChange={(checked) => change(i, { [key]: !!checked })}
                />
                <span>
                  {key === 'maxilla' ? 'Maxilla' : 'Mandible'}
                  <span className="block text-xs text-slate-500">
                    {key === 'maxilla' ? 'Q1 · Q2' : 'Q3 · Q4'}
                  </span>
                </span>
              </label>
            ))}
          </div>
          <div className="flex justify-between text-xs">
            <span>Condition</span>
            <span>{s.condition.length}/200</span>
          </div>
          <Textarea
            rows={2}
            aria-label="Cosmetic condition"
            maxLength={200}
            placeholder="Condition (optional)"
            value={s.condition}
            onChange={(e) => change(i, { condition: e.target.value }, 'blur')}
          />
        </fieldset>
      ))}
      <Button
        type="button"
        variant="secondary"
        className="w-full gap-2 border-dashed"
        onClick={() =>
          update({
            cosmeticServices: [
              ...services,
              {
                rowId: crypto.randomUUID(),
                treatmentId: '',
                maxilla: false,
                mandible: false,
                condition: '',
                unapprovedReason: '',
              },
            ],
          })
        }
      >
        <Plus size={16} />
        Add Cosmetic Treatment
      </Button>
    </>
  );
};

export { CosmeticServices };

export default CosmeticServices;
