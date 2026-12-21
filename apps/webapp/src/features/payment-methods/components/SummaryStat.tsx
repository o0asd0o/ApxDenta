import type React from 'react';
import type { ReactNode } from 'react';

type Props = {
  title: string;
  value: number;
  detail?: string;
  icon: ReactNode;
};

export const SummaryStat: React.FC<Props> = ({
  title,
  value,
  detail,
  icon,
}) => {
  return (
    <div className="flex items-start gap-3 @min-[42rem]:px-5 @min-[42rem]:first:pl-0">
      <span
        aria-hidden="true"
        className="mt-0.5 grid size-9 shrink-0 place-items-center rounded-lg bg-slate-50 text-slate-600"
      >
        {icon}
      </span>
      <div className="min-w-0">
        <p className="mb-1 text-xs font-medium uppercase tracking-wide text-slate-500">
          {title}
        </p>
        <div className="flex flex-wrap items-baseline gap-x-2">
          <span className="text-2xl font-bold tracking-tight tabular-nums text-[#233248]">
            {value}
          </span>
          {detail && (
            <span className="text-xs font-medium text-slate-500">{detail}</span>
          )}
        </div>
      </div>
    </div>
  );
};

export default SummaryStat;
