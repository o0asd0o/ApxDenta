import { recordPriceSchema, type TreatmentUsage } from '@repo/schemas';
import { Input } from '@repo/ui/components';
import { Info } from 'lucide-react';
import React from 'react';

import DisclosureSection from '@/components/DisclosureSection';

import type { RecordGroup, RecordOptions } from './record';
import RecordSupplies from './RecordSupplies';

type Props = {
  groups: RecordGroup[];
  summary: TreatmentUsage[];
  options: RecordOptions;
  canViewPrices: boolean;
  update: (usage: TreatmentUsage, timing?: 'blur') => void;
};

const TreatmentSummary: React.FC<Props> = ({
  groups,
  summary,
  options,
  canViewPrices,
  update,
}) => {
  return (
    <>
      <p className="flex items-start gap-2 rounded-lg bg-primary/5 p-3 text-xs text-slate-700">
        <Info className="size-4 shrink-0 text-primary" />
        {canViewPrices
          ? 'Review prices and quantities. Saving locks the plan and clears unfinished checkup edits.'
          : 'Review supplies and quantities. Saving locks the plan and clears unfinished checkup edits.'}
      </p>
      {!groups.length && (
        <p>No treatments completed. Save this outcome, then select Finish.</p>
      )}
      {groups.map((group, index) => (
        <DisclosureSection
          key={group.treatmentId}
          title={group.name}
          defaultOpen
        >
          <div className="mt-1 space-y-3 rounded-xl border bg-white px-4 py-3">
            {canViewPrices && (
              <>
                <label className="flex flex-wrap items-center justify-between gap-2 font-medium">
                  Treatment price
                  <Input
                    aria-label={group.name + ' price'}
                    inputMode="decimal"
                    maxLength={64}
                    className="w-32 text-right"
                    value={summary[index].price ?? ''}
                    onChange={(event) =>
                      update(
                        { ...summary[index], price: event.target.value },
                        'blur',
                      )
                    }
                  />
                </label>
                {!recordPriceSchema.safeParse(summary[index].price).success && (
                  <p role="alert" className="text-xs text-red-600">
                    Enter a nonnegative price with up to two decimal places.
                  </p>
                )}
              </>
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
                canViewPrices={canViewPrices}
                update={(rows) => update({ ...summary[index], [kind]: rows })}
              />
            ))}
          </div>
        </DisclosureSection>
      ))}
    </>
  );
};

export default TreatmentSummary;
