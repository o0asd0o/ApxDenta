import Tooth from '@/assets/tooth';
import { DIALOG_DRAWER_FOOTER_CLASS } from '@/components/dialog/dialog-drawer-styles';
import StepperComponent from '@/components/stepper/StepperComponent';
import {
  type CheckupProgress,
  type MedicalCheckupInput,
  type SaveCheckupDraftInput,
  medicalCheckupSchema,
  medicalDataSchema,
  oralCheckSchema,
  treatmentPlanSchema,
} from '@repo/schemas';
import { Button, SheetFooter } from '@repo/ui/components';
import { ClipboardCheck, ClipboardList, FileHeart, Info } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { AgreementDocuments } from './AgreementDocuments';
import { MedicalData } from './MedicalData';
import { OralCheck } from './OralCheck';
import { PlanAgreement } from './PlanAgreement';
import { CheckupPages, TreatmentPlan } from './TreatmentPlan';
import { initialDraft } from './__helpers';
import type { CheckupData, Draft } from './__types';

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
  data: CheckupData;
  reservationId: string;
  onCancel: () => void;
  onSaveDraft: (input: SaveCheckupDraftInput) => void;
  draftStatus?: 'idle' | 'pending' | 'success' | 'error';
  onSave: (value: MedicalCheckupInput) => void;
  busy: boolean;
};

export function MedicalCheckup({
  data,
  reservationId,
  onCancel,
  onSaveDraft,
  draftStatus,
  onSave,
  busy,
}: Props) {
  const [expectedUpdatedAt] = useState(data.current?.updatedAt ?? null);
  const form = useForm<CheckupProgress>({
    mode: 'onBlur',
    defaultValues: data.progress ?? { page: 0, fields: initialDraft(data) },
  });
  const { page, fields: draft } = form.watch();
  const [editingText, setEditingText] = useState(false);
  const pending = useRef<(() => void) | undefined>(undefined);
  const flush = () => {
    pending.current?.();
    pending.current = undefined;
  };
  // Escape and backdrop dismissal can unmount a focused input without blur.
  useEffect(() => () => pending.current?.(), []);
  const persist = () => {
    setEditingText(false);
    pending.current = undefined;
    onSaveDraft({
      reservationId,
      expectedUpdatedAt,
      progress: form.getValues(),
    });
  };
  // Treatment Plan and Plan Agreement each contain two pages in the four-step header.
  const index = [0, 1, 1, 2, 3, 3][page];
  const [error, setError] = useState('');
  const current = steps[index];
  const body = useRef<HTMLFieldSetElement>(null);
  useEffect(() => {
    if (error && page === 4) {
      body.current
        ?.querySelector<HTMLElement>('[data-undecided]')
        ?.scrollIntoView?.({ block: 'center' });
    }
  }, [page, error]);

  const values = {
    ...draft,
    bloodPressureMm: Number(draft.bloodPressureMm),
    bloodPressureHg: Number(draft.bloodPressureHg),
  };
  const update = (changes: Partial<Draft>, timing?: 'blur') => {
    form.setValue(
      'fields',
      { ...form.getValues('fields'), ...changes },
      { shouldDirty: true },
    );
    if (timing === 'blur') {
      pending.current = persist;
      setEditingText(true);
    } else persist();
    setError('');
  };
  const validate = async () => {
    let message = '';
    if (index === 0 && !medicalDataSchema.safeParse(values).success)
      message = 'Enter both blood pressure readings as positive whole numbers.';
    if (page === 2) {
      const plan = treatmentPlanSchema.safeParse(draft);
      if (!plan.success) message = plan.error.issues[0].message;
      else if (
        [...draft.medicalServices, ...draft.cosmeticServices].some(
          (s) => !data.treatments.some((t) => t.id === s.treatmentId),
        )
      ) {
        message = 'Replace treatments no longer assigned to this doctor.';
      }
    }
    if (index === 2) {
      if (
        !oralCheckSchema.safeParse(values).success ||
        draft.hasDiastema === undefined ||
        draft.hasAnomaly === undefined
      )
        message = 'Choose an answer for each oral finding.';
      else if (
        (draft.hasDiastema && !draft.diastema.trim()) ||
        (draft.hasAnomaly && !draft.anomalous.trim())
      )
        message = 'Describe each finding marked Yes.';
    }
    setError(message);
    return !message;
  };
  const goTo = (target: number) => {
    if (busy) return;
    if (target > 1 && draft.toothEdits?.length) {
      setError('Save or discard the unfinished tooth edits first.');
      return;
    }
    form.setValue('page', target);
    persist();
    setError('');
  };
  const next = async () => {
    if (busy || !(await validate())) return;
    if (page < 4) return goTo(page + 1);
    const result = medicalCheckupSchema.safeParse({
      ...values,
      reservationId,
      expectedUpdatedAt,
    });
    if (!result.success) {
      setError(
        result.error.issues[0]?.path.includes('approved')
          ? 'Choose Approve or Not now for each treatment.'
          : result.error.issues[0].message,
      );
      return;
    }
    if (page === 4) return goTo(5);
    onSave(result.data);
  };
  return (
    <>
      <div className="grid min-h-0 flex-1 py-4 px-4 sm:px-5 pb-0 gap-3 max-sm:gap-2 max-sm:pt-2 grid-cols-1 grid-rows-[auto_auto_minmax(0,1fr)] overflow-hidden [&_input]:placeholder:text-slate-500 [&_textarea]:placeholder:text-slate-500">
        <div className="pt-1 text-center [&_button[aria-current=step]]:my-1 max-sm:[&_li_span:first-of-type]:hidden max-sm:[&_ol]:gap-1 max-sm:[&_nav]:px-0 [&_li_span:first-of-type]:text-slate-500 [&_nav]:px-3 sm:[&_nav]:px-6 [&_li_span]:text-center [&_li_span]:leading-tight [&_li_span]:text-[11px] max-sm:[&_li_span]:whitespace-normal">
          <StepperComponent
            stepper={{
              current,
              all: steps,
              goTo: (target) => {
                if (target === index) return;
                if (target > index) return goTo(page + 1);
                goTo([0, 1, 3, 4][target]);
              },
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
        <fieldset
          ref={body}
          onBlur={flush}
          key={page}
          disabled={busy}
          className="min-h-0 min-w-0 overflow-y-auto px-1 pb-5 space-y-4 max-sm:space-y-3 max-sm:pb-2 text-sm motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-right-2 duration-200"
        >
          {page === 0 && (
            <MedicalData data={data} draft={draft} update={update} />
          )}
          {index === 1 && (
            <CheckupPages
              labels={['Medical service', 'Cosmetic service']}
              active={page - 1}
              onChange={(i) => goTo(i + 1)}
            />
          )}
          {index === 3 && (
            <CheckupPages
              labels={['Decisions', 'Documents']}
              active={page - 4}
              onChange={(i) => {
                if (i === 0) goTo(4);
                else if (page === 4) void next();
              }}
            />
          )}
          {index === 1 && (
            <TreatmentPlan
              data={data}
              draft={draft}
              update={update}
              cosmetic={page === 2}
            />
          )}
          {page === 3 && (
            <OralCheck data={data} draft={draft} update={update} />
          )}
          {page === 4 && (
            <PlanAgreement data={data} draft={draft} update={update} />
          )}
          {page === 5 && <AgreementDocuments data={data} draft={draft} />}
        </fieldset>
      </div>
      <SheetFooter
        className={`${DIALOG_DRAWER_FOOTER_CLASS} flex-wrap max-sm:px-4 sm:px-5 shadow-[0_-4px_12px_rgb(0_0_0/0.04)]`}
      >
        {draftStatus === 'error' && (
          <div
            role="alert"
            className="flex w-full items-center justify-between text-sm text-red-600"
          >
            Draft not saved.
            <button
              type="button"
              className="underline"
              disabled={busy}
              onClick={persist}
            >
              Retry
            </button>
          </div>
        )}
        {error && (
          <p role="alert" className="w-full text-sm text-red-600">
            {error}
          </p>
        )}
        <Button
          type="button"
          variant="ghost"
          className="flex-1 px-1"
          disabled={busy}
          onClick={onCancel}
        >
          Cancel
        </Button>
        {index > 0 && (
          <Button
            type="button"
            variant="secondary"
            disabled={busy}
            className="flex-1 px-2 border-primary-300 text-primary-700"
            onClick={() => goTo(page - 1)}
          >
            Previous
          </Button>
        )}
        <Button
          type="button"
          className="flex-1 px-2"
          variant="primary"
          disabled={busy}
          isLoading={busy}
          onClick={next}
        >
          {page === 5 ? 'Done' : 'Next'}
        </Button>
      </SheetFooter>
    </>
  );
}
