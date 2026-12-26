import { Input } from '@repo/ui/components';
import React from 'react';

import type { CheckupData, Draft } from './__types';
import { HistoryList } from './HistoryList';
import OralHygieneDialog from './OralHygieneDialog';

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
      <OralHygieneDialog reservation={reservation} />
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
