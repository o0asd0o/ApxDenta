import { ClipboardCheck, ClipboardList, FileHeart, Info } from 'lucide-react';
import React from 'react';

import Tooth from '@/assets/tooth';
import StepperComponent from '@/components/stepper/StepperComponent';

import type { CheckupData } from './__types';

const steps = [
  { id: 0, label: 'Medical Data', icon: <FileHeart /> },
  {
    id: 1,
    label: 'Treatment Plan',
    icon: <ClipboardList />,
  },
  { id: 2, label: 'Oral Check', icon: <Tooth /> },
  {
    id: 3,
    label: 'Plan Agreement',
    icon: <ClipboardCheck />,
  },
];

type Props = {
  index: number;
  onNavigate: (target: number) => void;
  validate: () => Promise<boolean>;
  data: CheckupData;
  editingText: boolean;
  draftStatus?: 'idle' | 'pending' | 'success' | 'error';
};

const MedicalCheckupTopBar: React.FC<Props> = ({
  index,
  onNavigate,
  validate,
  data,
  editingText,
  draftStatus,
}) => {
  const current = steps[index];

  return (
    <>
      <div className="pt-1 text-center [&_button[aria-current=step]]:my-1 max-sm:[&_li_span:first-of-type]:hidden max-sm:[&_ol]:gap-1 max-sm:[&_nav]:px-0 [&_li_span:first-of-type]:text-slate-500 [&_nav]:px-3 sm:[&_nav]:px-6 [&_li_span]:text-center [&_li_span]:leading-tight [&_li_span]:text-[11px] max-sm:[&_li_span]:whitespace-normal">
        <StepperComponent
          stepper={{
            current,
            all: steps,
            goTo: onNavigate,
          }}
          form={{ trigger: validate }}
          currentIndex={index}
          stepsLength={steps.length}
        />
      </div>
      <div className="flex gap-2 items-center rounded-lg bg-primary/10 px-3 py-1.5 text-xs leading-5 text-slate-700">
        <Info className="size-4 shrink-0 text-primary" />
        <span>
          <strong>
            {data.reservation.firstName} {data.reservation.lastName}
          </strong>
          {!data.current && data.history && ' · Review prior checkup data.'}
        </span>
        <output className="ml-auto shrink-0 text-xs text-slate-600">
          {!editingText && draftStatus === 'pending' && 'Saving…'}
          {!editingText &&
            (draftStatus === 'success' ||
              (data.progress && draftStatus === 'idle')) &&
            'Draft saved'}
        </output>
      </div>
    </>
  );
};

export { MedicalCheckupTopBar };

export default MedicalCheckupTopBar;
