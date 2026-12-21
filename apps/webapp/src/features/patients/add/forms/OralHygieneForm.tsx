import type { PatientOralHygieneFormType } from '@repo/schemas';
import type React from 'react';
import type { UseFormReturn } from 'react-hook-form';

import OralHygieneBrushingFields from './OralHygieneBrushingFields';
import OralHygieneHabitFields from './OralHygieneHabitFields';
import OralHygieneHistoryFields from './OralHygieneHistoryFields';

type Props = {
  form: UseFormReturn<PatientOralHygieneFormType, any, any>;
};

const OralHygieneForm: React.FC<Props> = ({ form }) => {
  return (
    <div className="flex flex-col gap-6">
      <OralHygieneHistoryFields form={form} />
      <OralHygieneBrushingFields form={form} />
      <OralHygieneHabitFields form={form} />
    </div>
  );
};

export default OralHygieneForm;
