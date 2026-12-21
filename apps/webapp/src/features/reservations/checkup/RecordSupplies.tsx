import type { TreatmentUsage } from '@repo/schemas';
import { Button } from '@repo/ui/components';
import { Minus, Pill, Plus, Trash2 } from 'lucide-react';
import React from 'react';

import Tooth from '@/assets/tooth';
import { SelectField } from '@/components/SelectField';

import type { RecordOptions } from './record';

type Props = {
  kind: 'components' | 'medicines';
  usage: TreatmentUsage;
  options: RecordOptions;
  update: (rows: TreatmentUsage['components']) => void;
};

const RecordSupplies: React.FC<Props> = ({ kind, usage, options, update }) => {
  const rows = usage[kind];
  const medicine = kind === 'medicines';
  const label = medicine ? 'medicine' : 'component';

  const choices = options[kind].flatMap((item) =>
    rows.some((row) => row.id === item.id)
      ? []
      : [{ value: item.id, label: item.name }],
  );

  return (
    <div className="space-y-3 border-t py-4 last:pb-1">
      <h4 className="flex items-center gap-2 font-semibold">
        {medicine ? <Pill size={18} /> : <Tooth className="size-5" />}
        {medicine ? 'Medicine' : 'Components used'}
      </h4>
      {rows.map(({ id, quantity }, index) => {
        const name =
          options[kind].find((o) => o.id === id)?.name ??
          'Unavailable ' + label;

        const preset =
          !medicine &&
          options.defaults.find(
            (o) => o.id === id && o.treatmentId === usage.treatmentId,
          );

        const change = (value: number) =>
          update(
            rows.map((item, i) =>
              i === index ? { id, quantity: value } : item,
            ),
          );

        return (
          <div key={id} className="flex items-center gap-2">
            <div className="mr-auto min-w-0 break-words">
              {name}
              {preset && preset.free && (
                <p className="text-xs text-slate-500">
                  {preset.freeUpTo
                    ? 'Free up to ' + preset.freeUpTo
                    : 'Included in service'}
                </p>
              )}
            </div>
            <div className="inline-flex items-center rounded-md border">
              <Button
                type="button"
                variant="ghost"
                className="size-8 p-0"
                aria-label={'Decrease ' + name}
                disabled={quantity <= 1}
                onClick={() => change(quantity - 1)}
              >
                <Minus size={14} />
              </Button>
              <span className="min-w-6 text-center tabular-nums">
                {quantity}
              </span>
              <Button
                type="button"
                variant="ghost"
                className="size-8 p-0 text-primary"
                aria-label={'Increase ' + name}
                disabled={quantity >= 9999}
                onClick={() => change(quantity + 1)}
              >
                <Plus size={14} />
              </Button>
            </div>
            <Button
              variant="ghost"
              type="button"
              className="size-8 p-0 text-slate-500"
              aria-label={'Remove ' + name}
              onClick={() => update(rows.filter((item) => item.id !== id))}
            >
              <Trash2 size={15} />
            </Button>
          </div>
        );
      })}
      {choices.length > 0 ? (
        <SelectField
          key={rows.length}
          value=""
          options={choices}
          aria-label={'Add ' + label}
          placeholder={'Add ' + label}
          icon={<Plus size={15} />}
          contentClassName="z-[70]"
          onValueChange={(id) => update([...rows, { id, quantity: 1 }])}
        />
      ) : (
        !rows.length && (
          <p className="text-xs text-slate-500">No {kind} available.</p>
        )
      )}
    </div>
  );
};

export default RecordSupplies;
