import { Button } from '@repo/ui/components';
import { Trash2 } from 'lucide-react';
import type React from 'react';
import { useId } from 'react';

import { SelectField } from '@/components/SelectField';
import TreatmentInput from '@/features/reservations/add/components/TreatmentInput';
import type { TreatmentOption } from '@/features/reservations/components/__types';

import { field, treatmentLine } from './__helpers';
import type { Line } from './__types';

type Props = {
  treatments: TreatmentOption[];
  lines: Line[];
  change: (lines: Line[]) => void;
};

const LineEditor: React.FC<Props> = ({ lines, change, treatments }) => {
  const id = useId();

  const update = (index: number, patch: Partial<Line>) =>
    change(
      lines.map((line, i) => (i === index ? { ...line, ...patch } : line)),
    );

  return (
    <div className="grid gap-3">
      {lines.map((line, index) => (
        <div
          key={index}
          className="grid grid-cols-2 gap-2 rounded-xl border p-3"
        >
          {index === 0 ? (
            <div className="col-span-2">
              <p className="text-xs text-slate-500">Reservation treatment</p>
              <p className="mt-1 font-medium wrap-anywhere">{line.name}</p>
            </div>
          ) : (
            <>
              <div className="col-span-2 flex items-end gap-2">
                <div className="grid min-w-0 flex-1 gap-1">
                  <label htmlFor={id + '-category-' + index}>Category</label>
                  <SelectField<Line['category']>
                    id={id + '-category-' + index}
                    value={line.category}
                    onValueChange={(category) => {
                      if (category !== line.category)
                        update(index, {
                          category,
                          treatmentId: undefined,
                          name: '',
                          amount: '',
                          quantity: 1,
                        });
                    }}
                    options={[
                      { value: 'Treatment', label: 'Treatment' },
                      { value: 'Component', label: 'Component' },
                      { value: 'Medicine', label: 'Medicine' },
                    ]}
                  />
                </div>
                <button
                  type="button"
                  aria-label="Remove item"
                  className="grid size-10 shrink-0 cursor-pointer place-items-center rounded-md text-slate-500 hover:bg-slate-50"
                  onClick={() => change(lines.filter((_, i) => i !== index))}
                >
                  <Trash2 size={17} />
                </button>
              </div>
              {line.category === 'Treatment' ? (
                <div className="col-span-2 grid min-w-0 gap-1">
                  <label htmlFor={id + '-treatment-' + index}>Treatment</label>
                  <TreatmentInput
                    id={id + '-treatment-' + index}
                    treatments={treatments}
                    value={line.treatmentId}
                    onChange={(id) => {
                      const selected = treatments.find(
                        (item) => item.id === id,
                      );

                      if (selected)
                        update(index, treatmentLine(selected, line.quantity));
                    }}
                  />
                </div>
              ) : (
                <label className="col-span-2">
                  Item name
                  <input
                    className={field}
                    required
                    value={line.name}
                    maxLength={200}
                    onChange={(event) =>
                      update(index, { name: event.target.value })
                    }
                  />
                </label>
              )}
            </>
          )}
          <label>
            Quantity
            <input
              className={field}
              required
              type="number"
              min="1"
              max="9999"
              value={line.quantity || ''}
              onChange={(event) => {
                const quantity = Number(event.target.value);

                const selected = treatments.find(
                  (item) => item.id === line.treatmentId,
                );

                update(
                  index,
                  selected ? treatmentLine(selected, quantity) : { quantity },
                );
              }}
            />
          </label>
          <label>
            Line total (₱)
            <input
              required
              className={field}
              type="number"
              min="0"
              step="0.01"
              value={line.amount}
              onChange={(event) =>
                update(index, { amount: event.target.value })
              }
            />
          </label>
        </div>
      ))}
      <Button
        variant="outline"
        type="button"
        disabled={lines.length >= 100}
        onClick={() =>
          change([
            ...lines,
            { category: 'Treatment', name: '', quantity: 1, amount: '' },
          ])
        }
      >
        Add item
      </Button>
    </div>
  );
};

export default LineEditor;
