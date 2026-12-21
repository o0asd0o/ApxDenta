import { zodResolver } from '@hookform/resolvers/zod';
import { Form } from '@repo/ui/components';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from '@tanstack/react-router';
import React from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { useTRPC } from '@/lib/trpc';

import { invalidatePeripheralUnitMutationQueries } from '../__common/queries';
import { LeftColumnPanel } from './components/LeftColumnPanel';
import { PeripheralFormLayout } from './components/PeripheralFormLayout';
import { SectionHeading } from './components/SectionHeading';
import {
  buildCreatePayload,
  buildDraftUnits,
  getDefaultCreateValues,
} from './form-helpers';
import {
  type PeripheralProductFormValues,
  peripheralProductFormSchema,
} from './form-schema';
import { AttachmentSection } from './sections/AttachmentSection';
import { ProductDetailsSection } from './sections/ProductDetailsSection';
import { PurchaseDetailsSection } from './sections/PurchaseDetailsSection';

type Props = {
  mode: 'create' | 'edit';
  initialFileId?: string | null;
  onAfterSave?: () => void;
  onCancel?: () => void;
};

export const InventoryProductForm: React.FC<Props> = ({
  mode,
  initialFileId = null,
  onAfterSave,
  onCancel,
}) => {
  const trpc = useTRPC();
  const queryClient = useQueryClient();
  const router = useRouter();

  const form = useForm<PeripheralProductFormValues>({
    mode: 'onChange',
    resolver: zodResolver(peripheralProductFormSchema),
    defaultValues: getDefaultCreateValues(initialFileId),
  });

  const sku = form.watch('sku');
  React.useEffect(() => {
    const [draft] = buildDraftUnits(sku, 1);

    if (draft) form.setValue('units.0.identifier', draft.identifier);
  }, [sku, form]);

  const [uploading, setUploading] = React.useState(false);
  const [fileId, setFileId] = React.useState<string | null>(initialFileId);
  React.useEffect(() => {
    setFileId(initialFileId);
  }, [initialFileId]);

  const { mutateAsync: createProduct, isPending: isCreating } = useMutation(
    trpc.peripherals.createPeripheralProduct.mutationOptions({
      onSuccess: async () => {
        await invalidatePeripheralUnitMutationQueries(queryClient, trpc);
      },
    }),
  );

  const formIsBusy = isCreating || uploading;

  const handleSubmit = form.handleSubmit(async (values) => {
    try {
      if (uploading) return;

      if (mode === 'create') {
        const payload = buildCreatePayload(values, fileId);
        const created = await createProduct(payload);
        const productId = created?.data?.id;
        toast.success('Peripheral product created successfully');

        if (onAfterSave) {
          onAfterSave();
        } else if (productId) {
          await router.navigate({
            to: '/peripherals/inventory/$peripheralId/edit',
            params: { peripheralId: productId },
          });
        } else {
          await router.navigate({ to: '/peripherals' });
        }
      }
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'Failed to save peripheral product.';

      toast.error(message);
    }
  });

  return (
    <Form {...form}>
      <form onSubmit={handleSubmit} noValidate>
        <PeripheralFormLayout
          title="New Peripherals"
          canSave={form.formState.isValid}
          onCancel={onCancel}
          isSubmitting={formIsBusy}
          left={
            <LeftColumnPanel
              form={form}
              onUploading={setUploading}
              onFileChange={setFileId}
              disabled={formIsBusy}
            />
          }
          right={
            <div className="flex flex-col gap-8">
              <section className="flex flex-col gap-4">
                <SectionHeading>Product Details</SectionHeading>
                <ProductDetailsSection form={form} showInitialUnit />
              </section>

              <section className="flex flex-col gap-4">
                <SectionHeading>Purchase Details</SectionHeading>
                <PurchaseDetailsSection form={form} />
              </section>

              <section className="flex flex-col gap-4">
                <SectionHeading>Attachment</SectionHeading>
                <AttachmentSection
                  onUploading={setUploading}
                  onChange={(id) =>
                    form.setValue('attachmentId', id, { shouldDirty: true })
                  }
                  disabled={formIsBusy}
                />
              </section>
            </div>
          }
        />
      </form>
    </Form>
  );
};

export default InventoryProductForm;
