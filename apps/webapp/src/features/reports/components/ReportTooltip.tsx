import type React from 'react';

type TooltipEntry = {
  name?: string;
  value?: number;
  color?: string;
  payload?: {
    rangeLabel?: string;
    label?: string;
  };
};

type Props = {
  active?: boolean;
  label?: string;
  payload?: TooltipEntry[];
  formatValue?: (value: number) => string;
};

const ReportTooltip: React.FC<Props> = ({
  active,
  label,
  payload,
  formatValue,
}) => {
  if (!active || !payload?.length) return null;

  const heading = payload[0]?.payload?.rangeLabel ?? label ?? '';

  return (
    <div className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs shadow-sm">
      {heading && (
        <p className="mb-1.5 font-semibold text-slate-900">{heading}</p>
      )}
      <div className="space-y-1">
        {payload.map((entry) => {
          const val = entry.value ?? 0;

          return (
            <div
              key={`${entry.name ?? 'series'}-${entry.color ?? 'default'}`}
              className="flex items-center justify-between gap-4"
            >
              <span className="inline-flex items-center gap-1.5 text-slate-600">
                <span
                  className="size-2 rounded-full shrink-0"
                  style={{ backgroundColor: entry.color ?? '#4258EB' }}
                />
                {entry.name}
              </span>
              <span className="font-semibold text-slate-900 tabular-nums">
                {formatValue ? formatValue(val) : val.toLocaleString()}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default ReportTooltip;
