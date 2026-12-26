import type { PatientOralHygieneFormType } from '@repo/schemas';
import type React from 'react';
import { useFormContext } from 'react-hook-form';

import OralHygieneBrushingFields from './OralHygieneBrushingFields';
import OralHygieneHabitFields from './OralHygieneHabitFields';
import OralHygieneHistoryFields from './OralHygieneHistoryFields';

const OralHygieneForm: React.FC = () => {
  const form = useFormContext<PatientOralHygieneFormType>();

  return (
    <div className="flex flex-col gap-6">
      <OralHygieneHistoryFields form={form} />
      <OralHygieneBrushingFields form={form} />
      <OralHygieneHabitFields form={form} />
    </div>
  );
};

export default OralHygieneForm;
