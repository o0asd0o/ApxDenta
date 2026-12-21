import { Button } from '@repo/ui/components';
import { CheckCircle2, ClipboardPlus, Info, NotebookPen } from 'lucide-react';
import React, { useEffect, useState } from 'react';

import { cn } from '@/lib/utils';

import type { CheckupData } from './__types';
import type { RecordPanel } from './record';

type Props = {
  data: CheckupData;
  fetching: boolean;
  onOpenPanel: (button: HTMLButtonElement, panel: RecordPanel) => void;
};

const ReservationOverviewFooter: React.FC<Props> = ({
  data,
  fetching,
  onOpenPanel,
}) => {
  const start = data.reservation.startTime.getTime();
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    if (start <= now) return;

    const timer = setTimeout(
      () => setNow(Date.now()),
      Math.min(start - now, 2147483647),
    );

    return () => clearTimeout(timer);
  }, [start, now]);
  const recorded = !!data.current?.record;

  const locked =
    !recorded && data.current?.medicalServices.some((s) => s.status === 'DONE');

  const hint = !data.current
    ? 'Add a medical checkup and medical record to finish treatment.'
    : locked
      ? 'This visit has previously completed services.'
      : start > now
        ? 'Add a medical record when the reservation starts.'
        : recorded
          ? 'Medical record saved. Finish to close the reservation.'
          : 'Add a medical record to finish treatment.';

  return (
    <footer className="space-y-2.5 border-t px-4 py-3 sm:px-6 shadow-[0_-4px_12px_rgb(0_0_0/0.03)]">
      <div className="grid grid-cols-2 gap-2.5">
        <Button
          variant={data.current ? 'success' : 'secondary'}
          disabled={fetching || (!data.editable && !data.current)}
          className={cn(
            'gap-2 min-h-10 px-1 max-sm:text-xs whitespace-normal leading-tight',
            !data.current && 'border-dashed border-primary',
          )}
          onClick={(event) => onOpenPanel(event.currentTarget, 'checkup')}
        >
          <ClipboardPlus className="size-[18px] shrink-0 max-sm:hidden" />
          {data.progress
            ? 'Resume Medical Checkup'
            : !data.editable
              ? 'View Medical Checkup'
              : data.current
                ? 'Edit Medical Checkup'
                : 'Add Medical Checkup'}
          {data.current && (
            <CheckCircle2 className="size-4 shrink-0 max-sm:hidden" />
          )}
        </Button>
        <Button
          variant={recorded ? 'success' : 'secondary'}
          disabled={fetching || !data.current || start > now || locked}
          onClick={(event) => onOpenPanel(event.currentTarget, 'record')}
          className={cn(
            'gap-2 min-h-10 px-1 max-sm:text-xs whitespace-normal leading-tight',
            !recorded && 'border-dashed border-primary-300',
          )}
        >
          <NotebookPen className="size-[18px] shrink-0 max-sm:hidden" />
          {data.recordProgress
            ? 'Resume Medical Record'
            : recorded
              ? 'Edit Medical Record'
              : 'Add Medical Record'}
          {recorded && (
            <CheckCircle2 className="size-4 shrink-0 max-sm:hidden" />
          )}
        </Button>
      </div>
      <Button
        disabled={fetching || !recorded || start > now}
        onClick={(event) => onOpenPanel(event.currentTarget, 'finish')}
        className="min-h-10 w-full disabled:bg-gray-200 disabled:text-gray-500"
      >
        Finish
      </Button>
      <p className="flex items-center justify-center gap-2 text-center text-xs text-slate-500">
        <Info className="size-4 shrink-0" /> {hint}
      </p>
    </footer>
  );
};

export { ReservationOverviewFooter };

export default ReservationOverviewFooter;
