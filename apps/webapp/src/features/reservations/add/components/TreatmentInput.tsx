import React from 'react';

import { Combobox } from '@/components/Combobox';
import { useIsMobile } from '@/hooks/use-mobile';

import { formatTreatmentDuration } from '../../components/__helpers';
import type { TreatmentOption } from '../../components/__types';

type Props = {
  id?: string;
  value?: string;
  onChange?: (value: string) => void;
  treatments: TreatmentOption[];
  placeholder?: string;
};

const TreatmentInput: React.FC<Props> = ({
  id,
  value,
  onChange,
  treatments,
  placeholder = 'Select treatment',
}) => {
  const mobile = useIsMobile();

  return (
    <Combobox
      id={id}
      dialogTitle={mobile ? 'Select treatment' : undefined}
      itemClassName="aria-[current=true]:bg-gray-100 aria-[current=true]:font-semibold dark:aria-[current=true]:bg-gray-900"
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      searchPlaceholder="Search treatment..."
      emptyText="No treatment found."
      items={treatments.map((treatment) => ({
        label: (
          <div className="flex w-full min-w-0 items-center justify-between gap-3">
            <span className="min-w-0 flex-1 whitespace-normal wrap-anywhere">
              {treatment.name}
            </span>
            <span className="shrink-0 whitespace-nowrap text-xs text-slate-500">
              {formatTreatmentDuration(treatment.duration)}
            </span>
          </div>
        ),
        triggerLabel: (
          <span className="whitespace-normal wrap-anywhere">
            {treatment.name}
          </span>
        ),
        labelRaw: treatment.name,
        value: treatment.id,
      }))}
    />
  );
};

export default TreatmentInput;
