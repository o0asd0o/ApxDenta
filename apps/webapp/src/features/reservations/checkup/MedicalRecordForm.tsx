import type {
  RecordProgress,
  SaveMedicalRecordInput,
  SaveRecordDraftInput,
} from '@repo/schemas';
import { Button, SheetFooter } from '@repo/ui/components';
import { useQuery } from '@tanstack/react-query';
import { ClipboardCheck, ClipboardList } from 'lucide-react';
import React from 'react';

import { DIALOG_DRAWER_FOOTER_CLASS } from '@/components/dialog/dialog-drawer-styles';
import StepperComponent from '@/components/stepper/StepperComponent';
import StepperPanel from '@/components/stepper/StepperPanel';
import { useViewer } from '@/hooks/use-viewer';
import { useTRPC } from '@/lib/trpc';

import type { SubmittedCheckup } from './record';
import RecordOutcomes from './RecordOutcomes';
import TreatmentSummary from './TreatmentSummary';
import { useRecordForm } from './useRecordForm';

const steps = [
  { id: 0 as const, label: 'Treatment Outcomes', icon: <ClipboardCheck /> },
  { id: 1 as const, label: 'Treatment Summary', icon: <ClipboardList /> },
];

type Props = {
  reservationId: string;
  checkup: SubmittedCheckup;
  busy: boolean;
  error?: string;
  progress?: RecordProgress;
  draftStatus: 'idle' | 'pending' | 'success' | 'error';
  onSaveDraft: (input: SaveRecordDraftInput) => void;
  onCancel: () => void;
  onSave: (input: SaveMedicalRecordInput) => void;
};

const MedicalRecordForm: React.FC<Props> = (props) => {
  const { busy, error, onCancel, onSave, draftStatus, progress } = props;
  const trpc = useTRPC();
  const viewer = useViewer();
  const options = useQuery(trpc.reservations.getRecordOptions.queryOptions());

  const canViewPrices = Boolean(
    viewer?.permissions.billing && options.data?.data.canViewPrices,
  );

  const {
    step,
    groups,
    completed,
    incomplete,
    invalidPrice,
    changeOutcome,
    changeUsage,
    goTo,
    flush,
    persist,
    editingText,
    record,
  } = useRecordForm({
    ...props,
    options: options.data?.data,
    canViewPrices,
  });

  const review = step === 1;
  const ready = !busy && !incomplete && !!options.data && !!viewer;

  const saved =
    progress && (draftStatus === 'success' || draftStatus === 'idle');

  return (
    <>
      <div className="shrink-0 px-4 py-4 text-center [&_button[aria-current=step]]:my-1 [&_li]:max-w-none [&_li]:w-32 [&_li_span:first-of-type]:text-slate-500 [&_li_span]:text-[11px] [&_li_span]:leading-tight [&_nav]:px-0 sm:[&_nav]:px-5">
        <StepperComponent
          ariaLabel="Medical record steps"
          stepper={{
            current: steps[step],
            all: steps,
            goTo: (target) => {
              if (!busy) goTo(target);
            },
          }}
          form={{ trigger: async () => ready }}
          currentIndex={step}
          stepsLength={steps.length}
        />
      </div>
      <StepperPanel
        stepId={step}
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain bg-slate-50"
      >
        <fieldset
          onBlur={flush}
          disabled={busy}
          className="min-w-0 space-y-4 p-4 text-sm text-slate-800 sm:p-5"
        >
          {review ? (
            options.data ? (
              <TreatmentSummary
                groups={completed}
                summary={record.summary}
                options={options.data.data}
                canViewPrices={canViewPrices}
                update={changeUsage}
              />
            ) : (
              options.isPending && <output>Loading treatment supplies…</output>
            )
          ) : (
            <RecordOutcomes groups={groups} changeOutcome={changeOutcome} />
          )}
        </fieldset>
      </StepperPanel>
      <SheetFooter
        className={DIALOG_DRAWER_FOOTER_CLASS + ' flex-wrap max-sm:px-4'}
      >
        <div className="flex min-h-4 w-full items-center justify-between gap-2 text-xs text-slate-500">
          {incomplete && (
            <p>Choose Done or Not Done for each tooth and arch.</p>
          )}
          {draftStatus === 'error' ? (
            <p role="alert" className="shrink-0 text-red-600">
              Draft not saved.{' '}
              <button disabled={busy} className="underline" onClick={persist}>
                Retry
              </button>
            </p>
          ) : (
            <output className="ml-auto shrink-0">
              {!editingText &&
                (draftStatus === 'pending'
                  ? 'Saving…'
                  : saved && 'Draft saved')}
            </output>
          )}
        </div>
        {options.isError && (
          <p role="alert" className="w-full text-sm text-red-600">
            Could not load treatment supplies.{' '}
            <button
              type="button"
              className="underline"
              onClick={() => options.refetch()}
            >
              Retry
            </button>
          </p>
        )}
        {error && (
          <p role="alert" className="w-full text-sm text-red-600">
            {error}
          </p>
        )}
        <Button
          className="flex-1 px-1"
          variant="ghost"
          disabled={busy}
          onClick={onCancel}
        >
          Cancel
        </Button>
        {review && (
          <Button
            className="flex-1 px-2"
            variant="secondary"
            disabled={busy}
            onClick={() => goTo(0)}
          >
            Previous
          </Button>
        )}
        <Button
          className="flex-1 px-2"
          disabled={!ready || (review && invalidPrice)}
          isLoading={busy}
          onClick={() => (review ? onSave(record) : goTo(1))}
        >
          {review ? 'Save' : 'Next'}
        </Button>
      </SheetFooter>
    </>
  );
};

export default MedicalRecordForm;
