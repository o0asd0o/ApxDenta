import type { StaffType } from '@repo/domain/db';
import { AnimatePresence } from 'motion/react';
import * as motion from 'motion/react-client';
import React from 'react';

import StepperComponent from '@/components/stepper/StepperComponent';

import type { CreateStaffFormType } from '../__types';
import type { CreateStaffContextType } from './context/context';
import { AssignedServicesForm } from './forms/AssignedServicesForm';
import { DaysOffForm } from './forms/DaysOffForm';
import { StaffInfoForm } from './forms/StaffInfoForm';
import { WorkingHoursForm } from './forms/WorkingHoursForm';

type Props = {
  form: CreateStaffFormType;
  stepper: CreateStaffContextType['stepper'];
  stepsLength: number;
  currentIndex: number;
  type: StaffType;
};

const CreateStaffSteps: React.FC<Props> = ({
  form,
  stepper,
  stepsLength,
  currentIndex,
  type,
}) => {
  return (
    <div className="flex flex-col gap-6">
      <StepperComponent
        form={form}
        currentIndex={currentIndex}
        stepper={stepper}
        stepsLength={stepsLength}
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
            assignedServices: () => (
              <AssignedServicesForm form={form as CreateStaffFormType} />
            ),
            dayOffs: () => <DaysOffForm form={form as CreateStaffFormType} />,
            staffInfo: () => (
              <StaffInfoForm type={type} form={form as CreateStaffFormType} />
            ),
            workingHours: () => (
              <WorkingHoursForm form={form as CreateStaffFormType} />
            ),
          })}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

export default CreateStaffSteps;
