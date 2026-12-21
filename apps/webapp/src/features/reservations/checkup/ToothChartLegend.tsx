import React from 'react';

import type { ToothEdit } from './__types';

type Props = {
  edits: ToothEdit[];
  readOnly: boolean;
  onSelect: (toothNumber: number) => void;
};

const ToothChartLegend: React.FC<Props> = ({ edits, readOnly, onSelect }) => {
  return (
    <>
      {!readOnly && edits.length > 0 && (
        <div className="flex flex-wrap items-center justify-center gap-2 text-xs">
          Unfinished edits
          {edits.map(({ toothNumber }) => (
            <button
              key={toothNumber}
              type="button"
              className="text-primary underline"
              onClick={() => onSelect(toothNumber)}
            >
              Tooth {toothNumber}
            </button>
          ))}
        </div>
      )}
      <div className="flex flex-wrap justify-center items-center gap-x-4 gap-y-2 text-xs max-sm:text-[11px] max-sm:gap-x-2 text-gray-600">
        <span className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-sm bg-red-500" />
          Recent findings
        </span>
        {!readOnly && (
          <span className="flex items-center gap-1.5">
            <span className="size-2.5 rounded-sm bg-primary" />
            Previously treated
          </span>
        )}
        <span className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-sm bg-yellow-400" />
          Recommended
        </span>
      </div>
    </>
  );
};

export { ToothChartLegend };

export default ToothChartLegend;
