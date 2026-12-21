import React from 'react';

import type { CheckupData, Draft } from './__types';
import { CosmeticServices } from './CosmeticServices';
import { ToothChart } from './ToothChart';

export { CheckupPages } from './CheckupPages';

type Props = {
  data: CheckupData;
  draft: Draft;
  update: (changes: Partial<Draft>, timing?: 'blur') => void;
  cosmetic: boolean;
};

const TreatmentPlan: React.FC<Props> = ({ data, draft, update, cosmetic }) => {
  const medical = data.treatments.some((t) => t.category === 'MEDICAL_SERVICE');

  return (
    <>
      <div className="space-y-1 text-center max-sm:sr-only">
        <h2 className="text-lg font-bold">
          {cosmetic ? 'Cosmetic service' : 'Medical service'}
        </h2>
        <p className="text-gray-500">
          {cosmetic
            ? 'Choose a treatment and the affected arches.'
            : 'Select a tooth to add or edit a finding.'}
        </p>
      </div>
      {cosmetic ? (
        <CosmeticServices data={data} draft={draft} update={update} />
      ) : (!medical && !draft.medicalServices.length) ||
        !data.conditions.length ? (
        <p className="text-center text-gray-500">
          {medical
            ? 'No tooth conditions configured.'
            : 'No medical treatments assigned to this doctor.'}
        </p>
      ) : (
        <ToothChart data={data} draft={draft} update={update} />
      )}
    </>
  );
};

export { TreatmentPlan };

export default TreatmentPlan;
