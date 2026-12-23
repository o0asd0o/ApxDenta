'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { type CreateVendorInput, createVendorSchema } from '@repo/schemas';
import { Form } from '@repo/ui/components';
import { useMutation } from '@tanstack/react-query';
import type React from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { DialogDrawer } from '@/components/dialog/DialogDrawer';
import { SheetFormActions } from '@/components/dialog/SheetFormActions';
import { useSheetDismiss } from '@/components/dialog/use-sheet-dismiss';
import { useTRPC } from '@/lib/trpc';

import { useRefreshPurchases } from '../__common/queries';
import type { VendorRow } from '../__types';
import VendorFormFields from './VendorFormFields';

type Props = {
  vendor?: VendorRow;
  onClose: () => void;
};

const SaveVendorSheet: React.FC<Props> = ({ vendor, onClose }) => {
  const trpc = useTRPC();
  const refresh = useRefreshPurchases();
  const { drawerProps, dismiss } = useSheetDismiss(onClose);
  const isEdit = Boolean(vendor);

  const form = useForm<CreateVendorInput>({
    mode: 'onTouched',
    resolver: zodResolver(createVendorSchema),
    defaultValues: {
      name: vendor?.name ?? '',
      shortName: vendor?.shortName ?? '',
      contactPerson: vendor?.contactPerson ?? '',
      contactNumber: vendor?.contactNumber ?? '',
      email: vendor?.email ?? '',
      address: vendor?.address ?? '',
    },
  });

  const createMutation = useMutation(
    trpc.purchases.createVendor.mutationOptions({
      onSuccess: async () => {
        await refresh();
        toast.success('Vendor added');
        dismiss();
      },
      onError: (error) => toast.error(error.message),
    }),
  );

  const updateMutation = useMutation(
    trpc.purchases.updateVendor.mutationOptions({
      onSuccess: async () => {
        await refresh();
        toast.success('Vendor updated');
        dismiss();
      },
      onError: (error) => toast.error(error.message),
    }),
  );

  const pending = createMutation.isPending || updateMutation.isPending;

  const handleSubmit = form.handleSubmit((values) => {
    if (pending) return;

    if (vendor) {
      updateMutation.mutate({ id: vendor.id, ...values });

      return;
    }

    createMutation.mutate(values);
  });

  return (
    <Form {...form}>
      <DialogDrawer
        {...drawerProps}
        busy={pending}
        noValidate
        title={isEdit ? 'Edit Vendor' : 'Add new Vendor'}
        onSubmit={handleSubmit}
        footer={
          <SheetFormActions
            submitLabel={isEdit ? 'Save changes' : 'Save'}
            loadingText="Saving..."
            busy={pending}
            onCancel={dismiss}
          />
        }
      >
        <VendorFormFields form={form} />
      </DialogDrawer>
    </Form>
  );
};

export default SaveVendorSheet;
