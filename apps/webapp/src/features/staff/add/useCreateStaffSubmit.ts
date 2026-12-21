import type {
  AssignedServicesFormType,
  DayOffsFormType,
  StaffInfoFormType,
  WorkingHoursFormType,
} from '@repo/schemas';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { produce } from 'immer';
import {
  type Dispatch,
  type SetStateAction,
  useCallback,
  useState,
} from 'react';
import { toast } from 'sonner';
import type { z } from 'zod';

import type { DayOffType } from '@/components/AddOffDay';
import { useUploadFile } from '@/hooks/upload/useUploadFile';
import { useTRPC } from '@/lib/trpc';

import { invalidateStaffList } from '../__common/queries';
import {
  extractSpecialistIdFromValue,
  getExcludedAdditionalDayOffs,
} from '../__helpers';
import type { AllFormsType } from '../__types';
import type { useFormStepper, useStaffType } from './context/context';

type Stepper = ReturnType<typeof useFormStepper>;

type StaffType = ReturnType<typeof useStaffType>;

const setFormValue = <TKey extends keyof AllFormsType>(
  draft: AllFormsType,
  id: TKey,
  value: AllFormsType[TKey],
) => {
  draft[id] = value;
};

type CreateStaffForm = {
  reset: () => void;
  clearErrors: () => void;
};

export type CreateStaffSubmitOptions = {
  form: CreateStaffForm;
  onSubmitted: () => void;
  stepper: Stepper;
  formValues: AllFormsType | undefined;
  setFormValues: Dispatch<SetStateAction<AllFormsType>> | undefined;
  additionDayOff: DayOffType[];
  type: StaffType;
};

export type CreateStaffSubmitParams = {
  id: keyof AllFormsType;
  values: z.infer<Stepper['current']['schema']>;
};

export const useCreateStaffSubmit = ({
  form,
  onSubmitted,
  stepper,
  formValues,
  setFormValues,
  additionDayOff,
  type,
}: CreateStaffSubmitOptions) => {
  const [submitting, setSubmitting] = useState<boolean>(false);
  const trpc = useTRPC();
  const queryClient = useQueryClient();
  const [uploadFile] = useUploadFile();

  const { mutateAsync: saveStaff, isPending } = useMutation(
    trpc.staffs.createStaff.mutationOptions({
      onSuccess: async () => {
        form.reset();
        onSubmitted();
        toast.success('Staff created successfully!');

        await invalidateStaffList(queryClient, trpc);
      },
      onError: (error) => {
        toast.error(
          error.message ||
            'There was an error while creating the staff. Please try again.',
        );
        setSubmitting(false);
      },
    }),
  );

  const onSubmit = useCallback(
    async (params: CreateStaffSubmitParams) => {
      const { id, values: _values } = params;

      const currentValues = _values as AllFormsType[keyof AllFormsType];
      setFormValues?.(
        produce((_draft) => {
          const draft = _draft as AllFormsType;
          setFormValue(draft, id, currentValues);
        }),
      );

      if (stepper.isLast) {
        setSubmitting(true);
        const avatar = formValues?.staffInfo?.file as File;
        const savedFile = await uploadFile({ file: avatar });

        const dayOffs = getExcludedAdditionalDayOffs(
          additionDayOff,
          (currentValues as DayOffsFormType).dayOffs,
        );

        await saveStaff({
          type,
          staffInfo: {
            ...(formValues?.staffInfo as StaffInfoFormType),
            file: { id: savedFile.id },
            ...(type === 'DOCTOR' && {
              specialistId: extractSpecialistIdFromValue(formValues?.staffInfo),
            }),
          },
          assignedServices:
            formValues?.assignedServices as AssignedServicesFormType,
          dayOffs: { dayOffs },
          extraDayOffs: additionDayOff,
          workingHours: formValues?.workingHours as WorkingHoursFormType,
        });
        setSubmitting(false);
      } else {
        stepper.next();
        form.clearErrors();
      }
    },
    [
      setFormValues,
      saveStaff,
      uploadFile,
      type,
      formValues,
      additionDayOff,
      stepper,
      form,
    ],
  );

  return { onSubmit, isPending, submitting };
};
