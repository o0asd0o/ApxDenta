import React from 'react';

import { Combobox } from '@/components/Combobox';

import { formatTreatmentDuration } from '../../components/__helpers';
import type { TreatmentOption } from '../../components/__types';

type Props = {
  value?: string;
  onChange?: (value: string) => void;
  treatments: TreatmentOption[];
  placeholder?: string;
};

const TreatmentInput: React.FC<Props> = ({
  value,
  onChange,
  treatments,
  placeholder = 'Select Treatment',
}) => {
  return (
    <Combobox
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      searchPlaceholder="Search treatment..."
      emptyText="No treatment found."
      items={treatments.map((treatment) => ({
        label: (
          <div className="flex w-full min-w-0 items-center justify-between gap-3">
            <span className="min-w-0 flex-1 truncate">{treatment.name}</span>
            <span className="shrink-0 whitespace-nowrap text-xs text-gray-400">
              {formatTreatmentDuration(treatment.duration)}
            </span>
          </div>
        ),
        labelRaw: treatment.name,
        value: treatment.id,
      }))}
    />
  );
};

export default TreatmentInput;
