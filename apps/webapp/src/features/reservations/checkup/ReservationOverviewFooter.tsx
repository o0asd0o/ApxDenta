import { Button } from '@repo/ui/components';
import { CheckCircle2, ClipboardPlus, Info, NotebookPen } from 'lucide-react';
import React from 'react';

import { cn } from '@/lib/utils';

import type { CheckupData } from './__types';

type Props = {
  data: CheckupData;
  fetching: boolean;
  onCheckup: (button: HTMLButtonElement) => void;
};

const ReservationOverviewFooter: React.FC<Props> = ({
  data,
  fetching,
  onCheckup,
}) => {
  return (
    <footer className="space-y-2.5 border-t px-4 py-3 sm:px-6 shadow-[0_-4px_12px_rgb(0_0_0/0.03)]">
      <div className="grid grid-cols-2 gap-2.5">
        <Button
          variant={data.current ? 'success' : 'secondary'}
          disabled={fetching || !data.editable}
          className={cn(
            'gap-2 min-h-10 px-1 max-sm:text-xs whitespace-normal leading-tight',
            !data.current && 'border-dashed border-primary',
          )}
          onClick={(event) => onCheckup(event.currentTarget)}
        >
          <ClipboardPlus className="size-[18px] shrink-0 max-sm:hidden" />
          {data.progress
            ? 'Resume Medical Checkup'
            : data.current
              ? 'Edit Medical Checkup'
              : 'Add Medical Checkup'}
          {data.current && (
            <CheckCircle2 className="size-4 shrink-0 max-sm:hidden" />
          )}
        </Button>
        <Button
          variant="secondary"
          disabled
          className="gap-2 min-h-10 px-1 max-sm:text-xs whitespace-normal leading-tight border-dashed border-primary-300"
        >
          <NotebookPen className="size-[18px] shrink-0 max-sm:hidden" /> Add
          Medical Record
        </Button>
      </div>
      <Button
        disabled
        className="min-h-10 w-full disabled:bg-gray-200 disabled:text-gray-500"
      >
        Finish
      </Button>
      <p className="flex items-center justify-center gap-2 text-center text-xs text-slate-500">
        <Info className="size-4 shrink-0" />{' '}
        {data.current
          ? 'A medical record is required to finish treatment.'
          : 'Add a medical checkup and medical record to finish treatment.'}
      </p>
    </footer>
  );
};

export { ReservationOverviewFooter };

export default ReservationOverviewFooter;
