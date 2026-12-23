'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Form } from '@repo/ui/components';
import { useMutation } from '@tanstack/react-query';
import type React from 'react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { DialogDrawer } from '@/components/dialog/DialogDrawer';
import { SheetFormActions } from '@/components/dialog/SheetFormActions';
import { useSheetDismiss } from '@/components/dialog/use-sheet-dismiss';
import { useTRPC } from '@/lib/trpc';

import { useRefreshPurchases } from '../__common/queries';
import { toDateInputValue } from '../__helpers';
import type {
  PurchaseAccountOption,
  PurchaseRow,
  PurchaseVendorOption,
} from '../__types';
import {
  type PurchaseFormOutput,
  purchaseFormSchema,
  type PurchaseFormValues,
} from './purchase-form-schema';
import PurchaseFormFields from './PurchaseFormFields';
import PurchasePaymentFields from './PurchasePaymentFields';

type Props = {
  purchase?: PurchaseRow;
  vendors: PurchaseVendorOption[];
  accounts: PurchaseAccountOption[];
  onClose: () => void;
};

const SavePurchaseSheet: React.FC<Props> = ({
  purchase,
  vendors,
  accounts,
  onClose,
}) => {
  const trpc = useTRPC();
  const refresh = useRefreshPurchases();
  const { drawerProps, dismiss } = useSheetDismiss(onClose);
  const isEdit = Boolean(purchase);
  const [uploading, setUploading] = useState(false);

  const form = useForm<PurchaseFormValues, unknown, PurchaseFormOutput>({
    mode: 'onTouched',
    resolver: zodResolver(purchaseFormSchema),
    defaultValues: {
      title: purchase?.title ?? '',
      category: purchase?.category ?? 'SUPPLIES',
      amount: purchase?.amount ?? '',
      purchaseDate: toDateInputValue(purchase?.purchaseDate ?? null),
      invoiceNumber: purchase?.invoiceNumber ?? '',
      vendorId: purchase?.vendorId ?? null,
      note: purchase?.note ?? '',
      attachmentId: purchase?.attachmentId ?? null,
      markAsPaid: false,
      assetId: accounts[0]?.id ?? null,
      paymentReference: '',
    },
  });

  const createMutation = useMutation(
    trpc.purchases.createPurchase.mutationOptions({
      onSuccess: async () => {
        await refresh();
        toast.success('Purchase recorded');
        dismiss();
      },
      onError: (error) => toast.error(error.message),
    }),
  );

  const updateMutation = useMutation(
    trpc.purchases.updatePurchase.mutationOptions({
      onSuccess: async () => {
        await refresh();
        toast.success('Purchase updated');
        dismiss();
      },
      onError: (error) => toast.error(error.message),
    }),
  );

  const pending =
    createMutation.isPending || updateMutation.isPending || uploading;

  const handleSubmit = form.handleSubmit((values) => {
    if (pending) return;

    const common = {
      title: values.title,
      category: values.category,
      amount: values.amount,
      purchaseDate: values.purchaseDate,
      invoiceNumber: values.invoiceNumber?.trim() || null,
      vendorId: values.vendorId ?? null,
      note: values.note?.trim() || null,
      attachmentId: values.attachmentId ?? null,
    };

    if (purchase) {
      updateMutation.mutate({ id: purchase.id, ...common });

      return;
    }

    createMutation.mutate({
      ...common,
      markAsPaid: values.markAsPaid,
      assetId: values.markAsPaid ? (values.assetId ?? null) : null,
      paymentReference: values.markAsPaid
        ? values.paymentReference?.trim() || null
        : null,
    });
  });

  return (
    <Form {...form}>
      <DialogDrawer
        {...drawerProps}
        busy={pending}
        noValidate
        title={isEdit ? 'Edit Purchase' : 'Add new Purchase'}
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
        <div className="@container flex flex-col gap-4">
          <PurchaseFormFields
            form={form}
            vendors={vendors}
            initialAttachment={purchase?.attachment ?? null}
            disabled={pending}
            onUploading={setUploading}
          />
          {!isEdit && <PurchasePaymentFields form={form} accounts={accounts} />}
        </div>
      </DialogDrawer>
    </Form>
  );
};

export default SavePurchaseSheet;
