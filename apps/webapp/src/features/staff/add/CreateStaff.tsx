import { zodResolver } from '@hookform/resolvers/zod';
import { Form } from '@repo/ui/components';
import { PlusIcon } from 'lucide-react';
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';

import { DialogDrawer } from '@/components/dialog/DialogDrawer';
import { SheetFormActions } from '@/components/dialog/SheetFormActions';
import { useActiveOrganization } from '@/lib/auth-client';

import type { CreateStaffFormType } from '../__types';
import {
  useAdditionalDayOff,
  useFormStepper,
  useFormValues,
  useStaffType,
  useStepperSteps,
  useStepperUtls,
} from './context/context';
import CreateStaffDialogTitle from './CreateStaffDialogTitle';
import CreateStaffSteps from './CreateStaffSteps';
import { useCreateStaffSubmit } from './useCreateStaffSubmit';

const CreateStaff: React.FC = () => {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const stepper = useFormStepper();
  const utils = useStepperUtls();
  const steps = useStepperSteps();
  const [formValues, setFormValues] = useFormValues();
  const [additionDayOff] = useAdditionalDayOff();
  const type = useStaffType();

  const form = useForm({
    mode: 'onTouched',
    resolver: stepper.current.schema
      ? // @ts-ignore type mismatch
        zodResolver(stepper.current.schema)
      : undefined,
  });

  const { data: activeOrg } = useActiveOrganization();

  const { onSubmit, isPending, submitting } = useCreateStaffSubmit({
    form,
    onSubmitted: () => setDrawerOpen(false),
    stepper,
    formValues,
    setFormValues,
    additionDayOff,
    type,
  });

  const currentIndex =
    utils?.getIndex(
      stepper?.current.id as
        | 'assignedServices'
        | 'dayOffs'
        | 'workingHours'
        | 'staffInfo',
    ) || 0;

  const staffLabel = type === 'DOCTOR' ? 'Doctor' : 'Staff';

  return (
    <Form {...form}>
      <DialogDrawer
        open={drawerOpen}
        setOpen={setDrawerOpen}
        className="ml-auto"
        title={<CreateStaffDialogTitle type={type} staffLabel={staffLabel} />}
        actionText={`Add ${staffLabel}`}
        disabledTooltip={
          !activeOrg ? 'You need to setup an organization first' : undefined
        }
        mobileIcon={<PlusIcon className="size-5" />}
        onSubmit={form.handleSubmit((values) =>
          onSubmit({
            id: stepper?.current.id as
              | 'assignedServices'
              | 'dayOffs'
              | 'workingHours'
              | 'staffInfo',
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
        <CreateStaffSteps
          form={form as CreateStaffFormType}
          stepper={stepper}
          stepsLength={steps?.length || 0}
          currentIndex={currentIndex}
          type={type}
        />
      </DialogDrawer>
    </Form>
  );
};

export default CreateStaff;
