import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
  Input,
} from '@repo/ui/components';
import React from 'react';

import { answerOptions } from '../add/forms/OralHygieneHabitsForm';
import type { CheckupData, Draft } from './__types';
import { HistoryList } from './HistoryList';

const habits = {
  lastDentalVisit: 'Last dental visit',
  dentalCareStart: 'Started dental care',
  washTeethFrequency: 'Daily brushing',
  oralHygieneDuration: 'Brushing duration',
  changeToothBrushFrequency: 'Brush replacement',
} as const;

type Props = {
  data: CheckupData;
  draft: Draft;
  update: (changes: Partial<Draft>, timing?: 'blur') => void;
};

const MedicalData: React.FC<Props> = ({
  data: { reservation },
  draft,
  update,
}) => {
  return (
    <>
      <Dialog>
        <DialogTrigger asChild>
          <button
            type="button"
            className="flex min-h-9 items-center gap-2 rounded-sm py-1 text-xs font-medium text-primary hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          >
            <svg
              aria-hidden="true"
              className="size-[18px]"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M4 4h18l-2 5H4a2.5 2.5 0 1 1 0-5ZM4 9v10m4-10v10m4-10v10m4-10v10M2 19h16" />
            </svg>
            View Oral Hygiene Habits
          </button>
        </DialogTrigger>
        <DialogContent className="max-h-[85dvh] overflow-y-auto rounded-2xl sm:max-w-md gap-1">
          <DialogTitle className="pr-8">Oral Hygiene Habits</DialogTitle>
          <DialogDescription className="break-words">
            {reservation.firstName} {reservation.lastName}
          </DialogDescription>
          <dl className="mt-3 divide-y text-sm [&>div]:flex [&>div]:justify-between [&>div]:gap-3 [&>div]:py-3 [&_dt]:text-slate-500 [&_dd]:text-right [&_dd]:font-medium">
            {(Object.keys(habits) as (keyof typeof habits)[]).map((key) => (
              <div key={key}>
                <dt>{habits[key]}</dt>
                <dd>
                  {answerOptions[key].find(
                    ([value]) => value === reservation[key],
                  )?.[1] ??
                    (reservation[key] === 'THRICE'
                      ? 'Three times'
                      : 'Not recorded')}
                </dd>
              </div>
            ))}
            <div>
              <dt>Mouthwash</dt>
              <dd>{reservation.usingMouthWash ? 'Yes' : 'No'}</dd>
            </div>
            <div>
              <dt>Dental floss</dt>
              <dd>{reservation.usingDentalFloss ? 'Yes' : 'No'}</dd>
            </div>
          </dl>
        </DialogContent>
      </Dialog>
      <fieldset>
        <legend className="mb-2 font-semibold">Blood pressure (mmHg)</legend>
        <div className="grid grid-cols-2 gap-3">
          {(['bloodPressureMm', 'bloodPressureHg'] as const).map((key, i) => (
            <label key={key} htmlFor={key} className="text-xs text-slate-600">
              {i ? 'Diastolic' : 'Systolic'}
              <Input
                id={key}
                className="mt-1"
                aria-label={i ? 'Diastolic' : 'Systolic'}
                placeholder="Enter value"
                inputMode="numeric"
                maxLength={3}
                value={draft[key]}
                onChange={(e) =>
                  update({ [key]: e.target.value.replace(/\D/g, '') }, 'blur')
                }
              />
            </label>
          ))}
        </div>
      </fieldset>
      <HistoryList
        title="Particular sickness"
        options={[
          'Heart disease',
          'COVID-19',
          'Haemophilia',
          'Hepatitis',
          'Gastritis',
        ]}
        selected={draft.particularSickness}
        other={draft.otherSickness ?? ''}
        onOtherChange={(otherSickness) => update({ otherSickness }, 'blur')}
        onChange={(particularSickness) =>
          update({ particularSickness, otherSickness: '' })
        }
      />
      <HistoryList
        title="Allergies"
        options={['Medication', 'Food', 'Latex']}
        selected={draft.allergies}
        other={draft.otherAllergy ?? ''}
        onOtherChange={(otherAllergy) => update({ otherAllergy }, 'blur')}
        onChange={(allergies) => update({ allergies, otherAllergy: '' })}
      />
    </>
  );
};

export { MedicalData };

export default MedicalData;
