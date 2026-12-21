import React from 'react';

import { cn } from '@/lib/utils';

type Props = {
  labels: [string, string];
  active: number;
  onChange: (index: number) => void;
};

const CheckupPages: React.FC<Props> = ({ labels, active, onChange }) => {
  return (
    <div className="flex justify-center gap-2 items-center">
      {labels.map((title, i) => (
        <button
          type="button"
          aria-label={title}
          aria-pressed={active === i}
          key={title}
          onClick={() => onChange(i)}
          className={cn(
            'flex items-center gap-2 text-xs text-slate-500 cursor-pointer',
            active === i && 'font-bold text-primary',
          )}
        >
          {i === 1 && <span className="h-px w-5 bg-gray-300" />}
          <span className="grid size-6 place-items-center rounded-full border border-current">
            {i + 1}
          </span>
          <span>
            {title.split(' ')[0]}
            {title.endsWith(' service') && (
              <span className="sm:hidden"> service</span>
            )}
          </span>
        </button>
      ))}
    </div>
  );
};

export { CheckupPages };

export default CheckupPages;
