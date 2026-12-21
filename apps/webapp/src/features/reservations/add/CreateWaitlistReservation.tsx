import { Form } from '@repo/ui/components';
import { AnimatePresence } from 'motion/react';
import * as motion from 'motion/react-client';
import React from 'react';
import type { UseFormReturn } from 'react-hook-form';

import { DialogDrawer } from '@/components/dialog/DialogDrawer';
import { SheetFormActions } from '@/components/dialog/SheetFormActions';
import StepperComponent from '@/components/stepper/StepperComponent';

import type {
  BasicInformationFormValues,
  OralHygieneHabitsFormValues,
  PeripheralSetOption,
  ReservationAddSlot,
  TreatmentAndDentistFormValues,
  TreatmentOption,
  WaitlistReservationInput,
} from '../components/__types';
import type { Doctor, Patient, Reservation } from '../components/types';
import BasicInformationForm from './forms/BasicInformationForm';
import OralHygieneHabitsForm from './forms/OralHygieneHabitsForm';
import { TreatmentAndDentistForm } from './forms/TreatmentAndDentistForm';
import { useCreateWaitlistForm } from './useCreateWaitlistForm';

type Props = {
  open: boolean;
  setOpen: (open: boolean) => void;
  slot: ReservationAddSlot;
  doctors: Doctor[];
  patients: Patient[];
  initialPatient?: Patient;
  treatments: TreatmentOption[];
  peripheralSets: PeripheralSetOption[];
  reservations: Reservation[];
  onCreateReservation: (
    input: WaitlistReservationInput,
  ) => Promise<void> | void;
  isSaving?: boolean;
};

const CreateWaitlistReservation: React.FC<Props> = ({
  open,
  setOpen,
  slot,
  doctors,
  patients,
  initialPatient,
  treatments,
  peripheralSets,
  reservations,
  onCreateReservation,
  isSaving = false,
}) => {
  const {
    form,
    stepper,
    steps,
    currentIndex,
    rangeError,
    onSubmit,
    prefillOralHygieneHabits,
  } = useCreateWaitlistForm({
    setOpen,
    slot,
    patients,
    initialPatient,
    treatments,
    reservations,
    onCreateReservation,
  });

  return (
    <Form {...form}>
      <DialogDrawer
        open={open}
        setOpen={setOpen}
        title="Add patient to waitlist"
        onSubmit={form.handleSubmit(onSubmit)}
        bodyClassName="grid-cols-1 max-xs:px-4"
        footer={
          <SheetFormActions
            cancelLabel={stepper.isFirst ? 'Cancel' : 'Back'}
            onCancel={
              stepper.isFirst
                ? undefined
                : () => {
                    stepper.prev();
                    form.clearErrors();
                  }
            }
            submitLabel={stepper.isLast ? 'Save' : 'Next'}
            busy={isSaving}
          />
        }
      >
        <div className="flex flex-col gap-6">
          <StepperComponent
            form={form}
            currentIndex={currentIndex}
            stepper={stepper}
            stepsLength={steps?.length ?? 0}
          />
          <AnimatePresence mode="wait">
            <motion.div
              key={stepper.current.id}
              initial={{ y: 5, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -5, opacity: 0 }}
              transition={{ duration: 0.1 }}
            >
              {stepper.switch({
                treatmentAndDentist: () => (
                  <TreatmentAndDentistForm
                    form={form as UseFormReturn<TreatmentAndDentistFormValues>}
                    slot={slot}
                    doctors={doctors}
                    treatments={treatments}
                    peripheralSets={peripheralSets}
                    rangeError={rangeError}
                  />
                ),
                basicInformation: () => (
                  <BasicInformationForm
                    form={form as UseFormReturn<BasicInformationFormValues>}
                    patients={patients}
                    onPatientPrefill={prefillOralHygieneHabits}
                  />
                ),
                oralHygieneHabits: () => (
                  <OralHygieneHabitsForm
                    form={form as UseFormReturn<OralHygieneHabitsFormValues>}
                  />
                ),
              })}
            </motion.div>
          </AnimatePresence>
        </div>
      </DialogDrawer>
    </Form>
  );
};

export { CreateWaitlistReservation };

export default CreateWaitlistReservation;
