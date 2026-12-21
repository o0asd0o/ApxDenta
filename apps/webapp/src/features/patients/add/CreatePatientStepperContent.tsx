import type {
  PatientBasicInfoFormType,
  PatientOralHygieneFormType,
} from '@repo/schemas';
import { AnimatePresence } from 'motion/react';
import * as motion from 'motion/react-client';
import React from 'react';
import type { FieldValues, UseFormReturn } from 'react-hook-form';

import StepperComponent from '@/components/stepper/StepperComponent';

import type { CreatePatientContextType } from './context/context';
import BasicInfoForm from './forms/BasicInfoForm';
import OralHygieneForm from './forms/OralHygieneForm';

type Props = {
  form: UseFormReturn<FieldValues, unknown, unknown>;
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
      <AnimatePresence mode="wait">
        <motion.div
          key={stepper?.current?.id || 'empty'}
          initial={{ y: 5, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -5, opacity: 0 }}
          transition={{ duration: 0.1 }}
        >
          {stepper?.switch({
            basicInfo: () => (
              <BasicInfoForm
                form={form as UseFormReturn<PatientBasicInfoFormType, any, any>}
              />
            ),
            oralHygiene: () => (
              <OralHygieneForm
                form={
                  form as UseFormReturn<PatientOralHygieneFormType, any, any>
                }
              />
            ),
          })}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

export default CreatePatientStepperContent;
