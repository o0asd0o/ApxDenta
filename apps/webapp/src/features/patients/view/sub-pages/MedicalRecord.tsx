import { Button } from '@repo/ui/components';
import type React from 'react';
import { useState } from 'react';

import Tooth from '@/assets/tooth';
import { getTooth } from '@/components/odontogram/teeth';
import PillTabs from '@/components/PillTabs';
import { cn } from '@/lib/utils';

import type { Checkup } from '../__types';
import Odontogram from './Odontogram';
import { getCosmeticEntries, getMedicalEntries } from './serviceEntries';
import ServiceTimeline from './ServiceTimeline';

type Props = {
  checkups: Checkup[];
};

const MedicalRecord: React.FC<Props> = ({ checkups }) => {
  const [service, setService] = useState<'medical' | 'cosmetic'>('medical');
  const medical = getMedicalEntries(checkups);

  const [selected, setSelected] = useState<number | null>(
    () => medical.find((entry) => entry.tooth)?.toothNumber ?? 11,
  );

  const tooth = getTooth(selected);

  const recorded = new Set(
    medical.flatMap((item) => (item.tooth ? [item.tooth.number] : [])),
  );

  const general = medical.filter((item) => !item.tooth);
  const isMedical = service === 'medical';

  const entries = isMedical
    ? tooth
      ? medical.filter((item) => item.toothNumber === selected)
      : general
    : getCosmeticEntries(checkups);

  return (
    <section className="pb-5">
      <div className="flex items-center gap-4 pt-2 pb-4">
        <h3 className="font-semibold">Service</h3>
        <PillTabs
          selectedTab={service}
          onChangeTab={setService}
          tabs={[
            { value: 'medical', label: <span className="px-3">Medical</span> },
            {
              value: 'cosmetic',
              label: <span className="px-3">Cosmetic</span>,
            },
          ]}
        />
      </div>
      <div
        className={cn(
          'overflow-hidden rounded-lg border',
          isMedical && 'grid lg:grid-cols-[minmax(290px,32%)_1fr]',
        )}
      >
        {isMedical && (
          <div className="border-b lg:border-b-0 lg:border-r">
            <Odontogram
              selected={selected}
              recorded={recorded}
              onSelect={setSelected}
            />
            {general.length > 0 && (
              <Button
                className="mx-auto flex mb-4"
                variant={selected === null ? 'primary' : 'outline'}
                onClick={() => setSelected(null)}
              >
                Other records ({general.length})
              </Button>
            )}
          </div>
        )}
        <div className="min-w-0 bg-slate-50/75 p-4 xl:p-6" aria-live="polite">
          <h3 className="flex items-center gap-3 font-semibold mb-5">
            {isMedical && tooth ? (
              <>
                <span className="flex items-center gap-1 border border-primary/50 rounded px-1.5 text-primary text-xs py-0.5">
                  <Tooth className="size-3.5" />
                  {selected}
                </span>
                {tooth.name}
              </>
            ) : isMedical ? (
              'Other medical records'
            ) : (
              'Cosmetic services'
            )}
          </h3>
          {!entries.length && (
            <p className="text-sm text-muted-foreground">
              {isMedical
                ? `No medical records for tooth ${selected}.`
                : 'No cosmetic services recorded.'}
            </p>
          )}
          <ServiceTimeline entries={entries} />
        </div>
      </div>
    </section>
  );
};

export default MedicalRecord;
