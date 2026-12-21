import { Textarea } from '@repo/ui/components';
import { Check, Clock3 } from 'lucide-react';
import React from 'react';

import ToothIcon from '@/assets/tooth';
import { cn } from '@/lib/utils';

import type { RecordGroup, RecordRow } from './record';

type Props = { group: RecordGroup; update: (rows: RecordRow[]) => void };

const RecordDecisions: React.FC<Props> = ({ group, update }) => {
  const change = (index: number, fields: Partial<RecordRow>) =>
    update(
      group.rows.map((row, i) => (i === index ? { ...row, ...fields } : row)),
    );

  return (
    <section className="rounded-xl bg-white px-4 py-3">
      <h3 className="pb-3 font-semibold text-base break-words">{group.name}</h3>
      {group.rows.map((row, i) => {
        const label = row.area === 'TOOTH' ? 'Tooth ' + row.badge : row.label;

        return (
          <fieldset
            key={row.area + row.serviceId}
            className="min-w-0 space-y-2 border-t py-3 last:pb-1"
          >
            <legend className="sr-only">
              {group.name} · {label}
            </legend>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="flex items-center gap-2 font-medium">
                <span className="flex items-center gap-1 rounded border border-primary/40 px-1.5 py-0.5 text-xs font-semibold text-primary">
                  {row.area === 'TOOTH' && <ToothIcon className="size-3" />}
                  {row.badge}
                </span>
                {row.label}
              </span>
              <div className="inline-flex rounded-md border">
                {[true, false].map((done) => (
                  <button
                    key={String(done)}
                    type="button"
                    aria-pressed={row.done === done}
                    className={cn(
                      'flex cursor-pointer items-center justify-center gap-1 rounded-md px-3 py-2 text-xs font-medium text-slate-500 hover:bg-slate-50',
                      row.done === done &&
                        (done
                          ? 'bg-primary/5 text-primary ring-1 ring-primary'
                          : 'bg-red-50 text-red-700 ring-1 ring-red-400'),
                    )}
                    onClick={() =>
                      change(i, { done, reason: done ? '' : row.reason })
                    }
                  >
                    {done ? <Check size={15} /> : <Clock3 size={14} />}
                    {done ? 'Done' : 'Not Done'}
                  </button>
                ))}
              </div>
            </div>
            {row.done === false && (
              <label className="grid gap-1 text-xs font-medium">
                <span className="flex justify-between">
                  Reason
                  <span className="text-slate-400">
                    {row.reason.length}/200
                  </span>
                </span>
                <Textarea
                  aria-label={'Reason for ' + label}
                  maxLength={200}
                  rows={2}
                  placeholder="Type a reason…"
                  value={row.reason}
                  onChange={(event) =>
                    change(i, { reason: event.target.value })
                  }
                />
              </label>
            )}
          </fieldset>
        );
      })}
    </section>
  );
};

export default RecordDecisions;
