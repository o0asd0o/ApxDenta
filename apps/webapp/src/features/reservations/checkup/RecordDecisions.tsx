import { Textarea } from '@repo/ui/components';
import { Check, Clock3 } from 'lucide-react';
import React from 'react';

import ToothIcon from '@/assets/tooth';
import PillTabs from '@/components/PillTabs';

import type { RecordGroup, RecordRow } from './record';

const choices = [
  {
    value: 'done',
    label: (
      <>
        <Check /> Done
      </>
    ),
  },
  {
    value: 'pending',
    label: (
      <>
        <Clock3 /> Not Done
      </>
    ),
  },
];

type Props = {
  group: RecordGroup;
  update: (row: RecordRow, timing?: 'blur') => void;
};

const RecordDecisions: React.FC<Props> = ({ group, update }) => {
  return (
    <section className="rounded-xl bg-white px-4 py-3">
      <h3 className="pb-3 font-semibold text-base break-words">{group.name}</h3>
      {group.rows.map((row) => {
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
              <PillTabs
                activationMode="manual"
                ariaLabel={group.name + ' · ' + label}
                className="rounded-full [&>button]:rounded-full [&>button]:text-xs [&>button]:text-slate-500 [&>button[data-state=active]]:text-primary"
                tabs={choices}
                selectedTab={
                  row.done === undefined ? '' : row.done ? 'done' : 'pending'
                }
                onChangeTab={(value) =>
                  update({ ...row, done: value === 'done', reason: '' })
                }
              />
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
                    update({ ...row, reason: event.target.value }, 'blur')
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
