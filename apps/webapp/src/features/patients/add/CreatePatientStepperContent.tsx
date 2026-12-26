import React from 'react';
import type { UseFormReturn } from 'react-hook-form';

import StepperComponent from '@/components/stepper/StepperComponent';
import StepperPanel from '@/components/stepper/StepperPanel';

import type { CombinedPatientForm } from './__helpers';
import type { CreatePatientContextType } from './context/context';
import BasicInfoForm from './forms/BasicInfoForm';
import OralHygieneForm from './forms/OralHygieneForm';

type Props = {
  form: UseFormReturn<CombinedPatientForm>;
  currentIndex: number;
  stepper: CreatePatientContextType['stepper'];
  steps: CreatePatientContextType['steps'] | undefined;
};

const CreatePatientStepperContent: React.FC<Props> = ({
  form,
  currentIndex,
  stepper,
  steps,
}) => {
  return (
    <div className="flex flex-col gap-6">
      <StepperComponent
        form={form}
        currentIndex={currentIndex}
        stepper={stepper}
        stepsLength={steps?.length || 0}
      />
      <StepperPanel stepId={stepper?.current?.id || 'empty'}>
        {stepper?.switch({
          basicInfo: () => <BasicInfoForm />,
          oralHygiene: () => <OralHygieneForm />,
        })}
      </StepperPanel>
    </div>
  );
};

export default CreatePatientStepperContent;
