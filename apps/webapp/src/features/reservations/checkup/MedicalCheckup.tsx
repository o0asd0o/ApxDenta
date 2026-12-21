import {
  type CheckupProgress,
  type MedicalCheckupInput,
  type SaveCheckupDraftInput,
  medicalCheckupSchema,
} from '@repo/schemas';
import React, { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';

import { initialDraft } from './__helpers';
import type { CheckupData, Draft } from './__types';
import MedicalCheckupFooter from './MedicalCheckupFooter';
import MedicalCheckupStepContent from './MedicalCheckupStepContent';
import MedicalCheckupTopBar from './MedicalCheckupTopBar';
import {
  toMedicalCheckupValues,
  validateCheckupStep,
} from './medicalCheckupValidation';

type Props = {
  data: CheckupData;
  reservationId: string;
  onCancel: () => void;
  onSaveDraft: (input: SaveCheckupDraftInput) => void;
  draftStatus?: 'idle' | 'pending' | 'success' | 'error';
  onSave: (value: MedicalCheckupInput) => void;
  busy: boolean;
};

const MedicalCheckup: React.FC<Props> = ({
  data,
  reservationId,
  onCancel,
  onSaveDraft,
  draftStatus,
  onSave,
  busy,
}) => {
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

  const index = [0, 1, 1, 2, 3, 3][page];
  const [error, setError] = useState('');
  const body = useRef<HTMLFieldSetElement>(null);
  useEffect(() => {
    if (error && page === 4) {
      body.current
        ?.querySelector<HTMLElement>('[data-undecided]')
        ?.scrollIntoView?.({ block: 'center' });
    }
  }, [page, error]);

  const values = toMedicalCheckupValues(draft);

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
    const message = validateCheckupStep({ index, page, values, draft, data });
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

  const navigate = (target: number) => {
    if (target === index) return;

    if (target > index) return goTo(page + 1);
    goTo([0, 1, 3, 4][target]);
  };

  return (
    <>
      <div className="grid min-h-0 flex-1 py-4 px-4 sm:px-5 pb-0 gap-3 max-sm:gap-2 max-sm:pt-2 grid-cols-1 grid-rows-[auto_auto_minmax(0,1fr)] overflow-hidden [&_input]:placeholder:text-slate-500 [&_textarea]:placeholder:text-slate-500">
        <MedicalCheckupTopBar
          index={index}
          onNavigate={navigate}
          validate={validate}
          data={data}
          editingText={editingText}
          draftStatus={draftStatus}
        />
        <fieldset
          ref={body}
          onBlur={flush}
          key={page}
          disabled={busy}
          className="min-h-0 min-w-0 overflow-y-auto px-1 pb-5 space-y-4 max-sm:space-y-3 max-sm:pb-2 text-sm motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-right-2 duration-200"
        >
          <MedicalCheckupStepContent
            data={data}
            draft={draft}
            update={update}
            page={page}
            index={index}
            goTo={goTo}
            next={next}
          />
        </fieldset>
      </div>
      <MedicalCheckupFooter
        draftStatus={draftStatus}
        error={error}
        busy={busy}
        index={index}
        page={page}
        onCancel={onCancel}
        onRetry={persist}
        onPrevious={() => goTo(page - 1)}
        onNext={() => void next()}
      />
    </>
  );
};

export { MedicalCheckup };

export default MedicalCheckup;
