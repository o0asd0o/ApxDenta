import type {
  PatientBasicInfoFormType,
  PatientOralHygieneFormType,
} from '@repo/schemas';
import { Form } from '@repo/ui/components';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { type WritableDraft, produce } from 'immer';
import { PlusIcon } from 'lucide-react';
import React, { useCallback, useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { DialogDrawer } from '@/components/dialog/DialogDrawer';
import { SheetFormActions } from '@/components/dialog/SheetFormActions';
import { useUploadFile } from '@/hooks/upload/useUploadFile';
import { useActiveOrganization } from '@/lib/auth-client';
import { useTRPC } from '@/lib/trpc';

import { invalidatePatientsList } from '../__common/queries';
import {
  buildCreatePatientPayload,
  type CombinedPatientForm,
  createPatientStepResolver,
} from './__helpers';
import type { PatientFormValuesType } from './__types';
import AddPatientTrigger from './AddPatientTrigger';
import {
  useFormStepper,
  useFormValues,
  useStepperSteps,
  useStepperUtils,
} from './context/context';
import CreatePatientStepperContent from './CreatePatientStepperContent';

type Props = {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  onCloseComplete?: () => void;
  hideTrigger?: boolean;
};

const CreatePatient: React.FC<Props> = ({
  open,
  onOpenChange,
  onCloseComplete,
  hideTrigger = false,
}) => {
  const [internalOpen, setInternalOpen] = React.useState(false);
  const drawerOpen = open ?? internalOpen;

  const setDrawerOpen = useCallback(
    (nextOpen: boolean) => {
      if (open === undefined) setInternalOpen(nextOpen);
      onOpenChange?.(nextOpen);
    },
    [open, onOpenChange],
  );

  const [submitting, setSubmitting] = useState<boolean>(false);

  const trpc = useTRPC();
  const queryClient = useQueryClient();
  const [uploadFile] = useUploadFile();

  const stepper = useFormStepper();
  const utils = useStepperUtils();
  const steps = useStepperSteps();
  const [formValues, setFormValues] = useFormValues();

  const form = useForm<CombinedPatientForm>({
    mode: 'onTouched',
    resolver: createPatientStepResolver(() => stepper.current.schema),
  });

  const { data: activeOrg } = useActiveOrganization();

  const { mutateAsync: createPatient, isPending } = useMutation(
    trpc.patients.createPatient.mutationOptions({
      onSuccess: async () => {
        toast.success('Patient created successfully');
        await invalidatePatientsList(queryClient, trpc);

        form.reset();
        setDrawerOpen(false);
        setSubmitting(false);
      },
      onError: (error) => {
        toast.error(
          `Failed to create patient: ${error.message || 'Unknown error'}`,
        );
        setSubmitting(false);
      },
    }),
  );

  const onSubmit = useCallback(
    async (params: {
      id: 'basicInfo' | 'oralHygiene';
      values: CombinedPatientForm;
    }) => {
      const { id, values: _values } = params;

      setFormValues?.(
        produce((_draft) => {
          const draft = _draft as WritableDraft<PatientFormValuesType>;

          if (id === 'basicInfo') {
            draft.basicInfo = _values;
          } else {
            draft.oralHygiene = _values;
          }
        }),
      );

      if (stepper.isLast) {
        setSubmitting(true);
        const basicInfo = formValues?.basicInfo as PatientBasicInfoFormType;
        const oralHygiene: PatientOralHygieneFormType = _values;

        let avatarId: string | undefined;

        if (basicInfo.file && basicInfo.file instanceof File) {
          const savedFile = await uploadFile({ file: basicInfo.file });
          avatarId = savedFile.id;
        }

        await createPatient(
          buildCreatePatientPayload(basicInfo, oralHygiene, avatarId),
        );
      } else {
        stepper.next();
        form.clearErrors();
      }
    },
    [setFormValues, createPatient, formValues, stepper, form, uploadFile],
  );

  const currentIndex =
    utils?.getIndex(stepper?.current.id as 'basicInfo' | 'oralHygiene') || 0;

  return (
    <Form {...form}>
      <DialogDrawer
        open={drawerOpen}
        setOpen={setDrawerOpen}
        onCloseComplete={onCloseComplete}
        trigger={!hideTrigger && activeOrg ? <AddPatientTrigger /> : undefined}
        className="ml-auto max-sm:size-11 max-sm:p-0"
        title="Add new Patient"
        actionText={!hideTrigger && !activeOrg ? 'Add Patient' : undefined}
        disabledTooltip={
          hideTrigger || activeOrg
            ? undefined
            : 'You need to setup an organization first'
        }
        mobileIcon={<PlusIcon aria-hidden="true" className="size-5" />}
        onSubmit={form.handleSubmit((values) =>
          onSubmit({
            id: stepper?.current.id as 'basicInfo' | 'oralHygiene',
            values,
          }),
        )}
        footer={
          <SheetFormActions
            cancelLabel={stepper?.isFirst ? 'Cancel' : 'Back'}
            onCancel={
              stepper?.isFirst
                ? undefined
                : () => {
                    stepper?.prev();
                    form.clearErrors();
                  }
            }
            submitLabel={stepper?.isLast ? 'Save' : 'Next'}
            busy={isPending || submitting}
            loadingText="Saving..."
          />
        }
      >
        <CreatePatientStepperContent
          form={form}
          currentIndex={currentIndex}
          stepper={stepper}
          steps={steps}
        />
      </DialogDrawer>
    </Form>
  );
};

export default CreatePatient;
