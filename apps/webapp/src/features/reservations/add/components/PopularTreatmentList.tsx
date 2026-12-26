import React from 'react';

import { useViewer } from '@/hooks/use-viewer';

import { formatTreatmentDuration } from '../../components/__helpers';
import type { TreatmentOption } from '../../components/__types';

type Props = {
  treatments: TreatmentOption[];
  onSelect: (treatmentId: string) => void;
};

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('en-PH', {
    style: 'currency',
    currency: 'PHP',
    maximumFractionDigits: 0,
  }).format(value);
};

const PopularTreatmentList: React.FC<Props> = ({ treatments, onSelect }) => {
  const showPrices = useViewer()?.permissions.billing;

  if (treatments.length === 0) return null;

  return (
    <div className="flex flex-col gap-2">
      <p className="text-xs font-medium uppercase text-gray-400">
        Popular Treatments
      </p>
      <div className="flex flex-col gap-2">
        {treatments.slice(0, 3).map((treatment) => (
          <button
            key={treatment.id}
            type="button"
            className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-3 gap-y-1 rounded-md bg-gray-50 px-4 py-3 text-left transition-colors hover:bg-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary xs:flex"
            onClick={() => onSelect(treatment.id)}
          >
            <span className="row-span-2 h-6 w-1 shrink-0 rounded-full bg-primary" />
            <span className="min-w-0 flex-1 wrap-anywhere text-sm font-semibold text-gray-900 xs:max-w-[211px] xs:truncate">
              {treatment.name}
            </span>
            <span className="col-start-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm xs:flex-nowrap">
              <span className="whitespace-nowrap text-gray-700">
                {formatTreatmentDuration(treatment.duration)}
              </span>
              {showPrices && (
                <>
                  <span className="hidden h-5 w-px shrink-0 bg-gray-200 xs:block" />
                  <span className="text-gray-400 xs:whitespace-nowrap">
                    Start from{' '}
                    <span className="font-semibold text-gray-900">
                      {formatCurrency(treatment.pricePerDuration)}
                    </span>
                  </span>
                </>
              )}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default PopularTreatmentList;
