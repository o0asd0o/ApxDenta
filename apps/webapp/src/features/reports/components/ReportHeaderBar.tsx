import type { ReportDocument } from '@repo/domain/reports';
import {
  Button,
  type DateRange,
  type DateRangePreset,
  DateRangePicker,
} from '@repo/ui/components';
import type React from 'react';

import type { ReportRange } from '../__types';
import ReportExportActions from './ReportExportActions';

type Props = {
  clinicName?: string;
  periodLabel: string;
  today: Date;
  presets: DateRangePreset[];
  range: ReportRange;
  isCustomRange: boolean;
  activeDocument: ReportDocument | null;
  timeZone: string;
  exportDisabled: boolean;
  onRangeChange: (next: DateRange | undefined) => void;
  onResetRange: () => void;
};

const ReportHeaderBar: React.FC<Props> = ({
  clinicName,
  periodLabel,
  today,
  presets,
  range,
  isCustomRange,
  activeDocument,
  timeZone,
  exportDisabled,
  onRangeChange,
  onResetRange,
}) => {
  return (
    <div className="border-b border-gray-200 bg-white px-4 py-3 sm:px-6 sm:py-3.5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <p className="min-w-0 text-sm text-slate-600">
          {clinicName ? (
            <>
              <span className="font-semibold text-slate-900">{clinicName}</span>
              {' · '}
              <span>{periodLabel}</span>
            </>
          ) : (
            periodLabel
          )}
        </p>

        <div className="flex flex-wrap items-center gap-2">
          <DateRangePicker
            aria-label="Report date range"
            placeholder="Select date range"
            className="w-full sm:w-auto min-h-11 sm:min-h-9 bg-white"
            align="end"
            disabledDays={{ after: today }}
            presets={presets}
            value={range}
            onChange={onRangeChange}
          />
          {isCustomRange && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="min-h-11 sm:min-h-9 shrink-0 text-slate-700"
              onClick={onResetRange}
            >
              Reset
            </Button>
          )}
          <ReportExportActions
            document={activeDocument}
            timeZone={timeZone}
            disabled={exportDisabled}
          />
        </div>
      </div>
    </div>
  );
};

export default ReportHeaderBar;
