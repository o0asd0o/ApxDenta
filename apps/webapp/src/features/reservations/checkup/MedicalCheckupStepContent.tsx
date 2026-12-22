import React from 'react';

import type { CheckupData, Draft } from './__types';
import { AgreementDocuments } from './AgreementDocuments';
import { MedicalData } from './MedicalData';
import { OralCheck } from './OralCheck';
import { PlanAgreement } from './PlanAgreement';
import { CheckupPages } from './TreatmentPlan';
import { TreatmentPlan } from './TreatmentPlan';

type Props = {
  reservationId: string;
  data: CheckupData;
  draft: Draft;
  update: (changes: Partial<Draft>, timing?: 'blur') => void;
  page: number;
  index: number;
  goTo: (target: number) => void;
  next: () => Promise<void>;
};

const MedicalCheckupStepContent: React.FC<Props> = ({
  reservationId,
  data,
  draft,
  update,
  page,
  index,
  goTo,
  next,
}) => {
  return (
    <>
      {page === 0 && <MedicalData data={data} draft={draft} update={update} />}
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
      {page === 3 && <OralCheck data={data} draft={draft} update={update} />}
      {page === 4 && (
        <PlanAgreement data={data} draft={draft} update={update} />
      )}
      {page === 5 && data.recordProgress && (
        <p className="text-sm text-amber-800">
          Saving this checkup replaces the treatment plan and clears your
          medical record draft.
        </p>
      )}
      {page === 5 && (
        <AgreementDocuments
          reservationId={reservationId}
          data={data}
          draft={draft}
        />
      )}
    </>
  );
};

export { MedicalCheckupStepContent };

export default MedicalCheckupStepContent;
