import { zodResolver } from '@hookform/resolvers/zod';
import React from 'react';
import { type Resolver, useForm } from 'react-hook-form';
import { toast } from 'sonner';
import type { ZodType } from 'zod';

import {
  addMinutes,
  formatTimeValue,
  getDateAtTime,
  getDateKey,
  getDurationInMinutes,
  getReservationConflict,
  isReservationRangeAvailable,
} from '../components/__helpers';
import type {
  BasicInformationFormValues,
  OralHygieneHabitsFormValues,
  ReservationAddSlot,
  TreatmentAndDentistFormValues,
  TreatmentOption,
  WaitlistFormValues,
  WaitlistReservationInput,
} from '../components/__types';
import type { Patient, Reservation } from '../components/types';
import {
  useFormStepper,
  useFormValues,
  useStepperSteps,
  useStepperUtils,
} from './context/context';

type FormFieldValues = Partial<
  TreatmentAndDentistFormValues &
    BasicInformationFormValues &
    OralHygieneHabitsFormValues
>;

type UseCreateWaitlistFormArgs = {
  setOpen: (open: boolean) => void;
  slot: ReservationAddSlot;
  patients: Patient[];
  initialPatient?: Patient;
  treatments: TreatmentOption[];
  reservations: Reservation[];
  onCreateReservation: (
    input: WaitlistReservationInput,
  ) => Promise<void> | void;
};

const getDefaultFormValues = (
  slot: ReservationAddSlot,
  patient?: Patient,
): FormFieldValues => ({
  doctorId: slot.doctor.id,
  date: getDateKey(slot.date),
  startTime: formatTimeValue(slot.startTime),
  endTime: formatTimeValue(slot.endTime),
  treatmentId: '',
  peripheralSetId: '',
  note: '',
  attachedFiles: [],
  patientId: patient?.id ?? '',
  patientName: patient?.name ?? '',
  email: patient?.email ?? '',
  phoneNumber: patient?.phoneNumber ?? '',
  age: patient?.age,
  gender: patient?.gender,
  lastDentalVisit: '',
  dentalCareStart: '',
  washTeethFrequency: '',
  oralHygieneDuration: '',
  changeToothBrushFrequency: '',
  usingMouthWash: true,
  usingDentalFloss: true,
  ...patient?.oralHygieneHabits,
});

export const useCreateWaitlistForm = ({
  setOpen,
  slot,
  patients,
  initialPatient,
  treatments,
  reservations,
  onCreateReservation,
}: UseCreateWaitlistFormArgs) => {
  const stepper = useFormStepper();
  const utils = useStepperUtils();
  const steps = useStepperSteps();
  const [formValues, setFormValues] = useFormValues();

  const form = useForm<FormFieldValues>({
    mode: 'onTouched',
    resolver: zodResolver(
      stepper.current.schema as ZodType<FormFieldValues>,
    ) as Resolver<FormFieldValues>,
    defaultValues: getDefaultFormValues(slot, initialPatient),
  });

  const startTimeValue = form.watch('startTime');
  const endTimeValue = form.watch('endTime');
  const peripheralSetIdValue = form.watch('peripheralSetId');

  const rangeError = React.useMemo(() => {
    if (!startTimeValue || !endTimeValue) return undefined;

    const startTime = getDateAtTime(slot.date, startTimeValue);
    const endTime = getDateAtTime(slot.date, endTimeValue);

    if (endTime <= startTime) return 'End time must be after start time.';

    const conflict = getReservationConflict({
      doctorId: slot.doctor.id,
      startTime,
      endTime,
      reservations,
      peripheralSetId: peripheralSetIdValue || undefined,
    });

    if (conflict) {
      return `This time overlaps ${conflict.patient.name}'s appointment.`;
    }

    if (
      !isReservationRangeAvailable({
        doctorId: slot.doctor.id,
        startTime,
        endTime,
        reservations,
        peripheralSetId: peripheralSetIdValue || undefined,
      })
    ) {
      return 'This time is not available for appointments.';
    }

    return undefined;
  }, [
    endTimeValue,
    peripheralSetIdValue,
    reservations,
    slot.date,
    slot.doctor.id,
    startTimeValue,
  ]);

  const currentIndex =
    utils?.getIndex(
      stepper.current.id as
        | 'treatmentAndDentist'
        | 'basicInformation'
        | 'oralHygieneHabits',
    ) ?? 0;

  const createReservationInput = (
    values: WaitlistFormValues,
  ): WaitlistReservationInput | null => {
    const treatmentAndDentist = values.treatmentAndDentist;
    const basicInformation = values.basicInformation;

    if (!treatmentAndDentist || !basicInformation) return null;

    const treatment = treatments.find(
      (item) => item.id === treatmentAndDentist.treatmentId,
    );

    if (!treatment) return null;

    if (!treatmentAndDentist.peripheralSetId) return null;

    const startTime = getDateAtTime(slot.date, treatmentAndDentist.startTime);
    const endTime = addMinutes(startTime, treatment.duration);

    const existingPatient = patients.find(
      (patient) => patient.id === basicInformation.patientId,
    );

    if (!existingPatient) return null;

    return {
      slot,
      treatment,
      patient: existingPatient,
      startTime,
      endTime,
      duration: getDurationInMinutes(startTime, endTime),
      peripheralSetId: treatmentAndDentist.peripheralSetId,
      note: treatmentAndDentist.note,
      oralHygieneHabits: values.oralHygieneHabits,
    };
  };

  const prefillOralHygieneHabits = (patient: Patient) => {
    if (!patient.oralHygieneHabits) return;

    const basicInformation: BasicInformationFormValues = {
      patientId: patient.id,
      patientName: patient.name,
      email: patient.email ?? '',
      phoneNumber: patient.phoneNumber ?? '',
      age: patient.age,
      gender: patient.gender,
    };

    form.setValue(
      'lastDentalVisit',
      patient.oralHygieneHabits.lastDentalVisit,
      {
        shouldDirty: true,
        shouldValidate: true,
      },
    );
    form.setValue(
      'dentalCareStart',
      patient.oralHygieneHabits.dentalCareStart,
      {
        shouldDirty: true,
        shouldValidate: true,
      },
    );
    form.setValue(
      'washTeethFrequency',
      patient.oralHygieneHabits.washTeethFrequency,
      {
        shouldDirty: true,
        shouldValidate: true,
      },
    );
    form.setValue(
      'oralHygieneDuration',
      patient.oralHygieneHabits.oralHygieneDuration,
      {
        shouldDirty: true,
        shouldValidate: true,
      },
    );
    form.setValue(
      'changeToothBrushFrequency',
      patient.oralHygieneHabits.changeToothBrushFrequency,
      {
        shouldDirty: true,
        shouldValidate: true,
      },
    );
    form.setValue('usingMouthWash', patient.oralHygieneHabits.usingMouthWash, {
      shouldDirty: true,
      shouldValidate: true,
    });
    form.setValue(
      'usingDentalFloss',
      patient.oralHygieneHabits.usingDentalFloss,
      {
        shouldDirty: true,
        shouldValidate: true,
      },
    );

    setFormValues?.((currentValues) => ({
      ...currentValues,
      basicInformation,
      oralHygieneHabits: patient.oralHygieneHabits,
    }));
    form.clearErrors();
    stepper.goTo('oralHygieneHabits');
  };

  const onSubmit = async (values: FormFieldValues) => {
    const stepId = stepper.current.id as keyof WaitlistFormValues;

    const nextValues = {
      ...formValues,
      [stepId]: values,
    } as WaitlistFormValues;

    setFormValues?.(nextValues);

    if (!stepper.isLast) {
      if (stepId === 'treatmentAndDentist' && rangeError) {
        form.setError('endTime', { message: rangeError });

        return;
      }

      stepper.next();
      form.clearErrors();

      return;
    }

    const input = createReservationInput(nextValues);

    if (!input) {
      toast.error('Please select an existing patient and peripheral set.');

      return;
    }

    if (
      !slot.doctor.isAvailable ||
      !isReservationRangeAvailable({
        doctorId: slot.doctor.id,
        startTime: input.startTime,
        endTime: input.endTime,
        reservations,
        peripheralSetId: input.peripheralSetId,
      })
    ) {
      toast.error('This time is no longer available.');

      return;
    }

    try {
      await onCreateReservation(input);
      form.reset(getDefaultFormValues(slot, initialPatient));
      setOpen(false);
      toast.success(`${input.patient.name} - successfully registered`, {
        description: '#RSVA001 is waiting for payment',
      });
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : 'Failed to create reservation. Please try again.',
      );
    }
  };

  return {
    form,
    stepper,
    steps,
    currentIndex,
    rangeError,
    onSubmit,
    prefillOralHygieneHabits,
  };
};
