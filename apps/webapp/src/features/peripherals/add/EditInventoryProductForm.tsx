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
import { type ProductDetail, detailToFormValues } from './edit-form-helpers';
import { buildEditPayload } from './form-helpers';
import {
  type PeripheralProductEditFormValues,
  peripheralProductEditFormSchema,
} from './form-schema';
import { AttachmentSection } from './sections/AttachmentSection';
import { EditUnitManagementSection } from './sections/EditUnitManagementSection';
import { ProductDetailsSection } from './sections/ProductDetailsSection';
import { PurchaseDetailsSection } from './sections/PurchaseDetailsSection';

type Props = {
  productId: string;
  detail: ProductDetail;
  onCancel?: () => void;
  onAfterSave?: () => void;
};

const EditInventoryProductForm: React.FC<Props> = ({
  productId,
  detail,
  onCancel,
  onAfterSave,
}) => {
  const trpc = useTRPC();
  const queryClient = useQueryClient();
  const router = useRouter();

  const initialFormValues = React.useMemo(
    () => detailToFormValues(detail),
    [detail],
  );

  const [fileId, setFileId] = React.useState<string | null>(detail.fileId);
  React.useEffect(() => {
    setFileId(detail.fileId);
  }, [detail.fileId]);

  const form = useForm<PeripheralProductEditFormValues>({
    mode: 'onSubmit',
    resolver: zodResolver(peripheralProductEditFormSchema),
    defaultValues: initialFormValues,
  });

  React.useEffect(() => {
    form.reset(initialFormValues);
  }, [initialFormValues, form]);

  const { mutateAsync: updateProduct, isPending: isUpdatingProduct } =
    useMutation(
      trpc.peripherals.updatePeripheralProduct.mutationOptions({
        onSuccess: async () => {
          await invalidatePeripheralUnitMutationQueries(queryClient, trpc);
        },
      }),
    );

  const [uploading, setUploading] = React.useState(false);
  const isSubmitting = isUpdatingProduct || uploading;

  const changedUnits = !!form.formState.dirtyFields.units;

  const handleSubmit = form.handleSubmit(async (values) => {
    try {
      if (uploading) return;
      const { units, quantity, ...payload } = buildEditPayload(values, fileId);

      const updateInput = changedUnits
        ? { id: productId, ...payload, units, quantity }
        : { id: productId, ...payload };

      await updateProduct(updateInput);

      toast.success('Peripheral product updated successfully');

      if (onAfterSave) {
        onAfterSave();
      } else {
        await router.navigate({ to: '/peripherals' });
      }
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'Failed to update peripheral product.';

      toast.error(message);
    }
  });

  const handleRemoveRow = async (index: number) => {
    const existing = form.getValues('units');

    if (existing.length <= 1) {
      toast.error('At least one unit is required.');

      return;
    }

    const next = existing.filter((_, i) => i !== index);
    form.setValue('units', next, { shouldDirty: true });
    const removed = existing[index];

    const removedAssigned = Boolean(removed?.peripheralSetId);

    if (!removed?.id || !removedAssigned) {
      form.setValue('quantity', next.length, { shouldDirty: true });
    }

    await form.trigger(['units', 'quantity']);
  };

  return (
    <Form {...form}>
      <form onSubmit={handleSubmit} noValidate>
        <PeripheralFormLayout
          title={`Edit ${detail.name}`}
          onCancel={onCancel}
          isSubmitting={isSubmitting}
          left={
            <LeftColumnPanel
              form={form}
              initial={detail.file}
              onUploading={setUploading}
              onFileChange={setFileId}
              disabled={isSubmitting}
            />
          }
          right={
            <div className="flex flex-col gap-8">
              <section className="flex flex-col gap-4">
                <SectionHeading>Product Details</SectionHeading>
                <ProductDetailsSection form={form} />
              </section>

              <EditUnitManagementSection
                form={form}
                units={detail.units}
                isSaving={isSubmitting}
                onRemoveRow={handleRemoveRow}
              />

              <section className="flex flex-col gap-4">
                <SectionHeading>Purchase Details</SectionHeading>
                <PurchaseDetailsSection form={form} />
              </section>

              <section className="flex flex-col gap-4">
                <SectionHeading>Attachment</SectionHeading>
                <AttachmentSection
                  initial={detail.attachment}
                  onUploading={setUploading}
                  onChange={(id) =>
                    form.setValue('attachmentId', id, { shouldDirty: true })
                  }
                  disabled={isSubmitting}
                />
              </section>
            </div>
          }
        />
      </form>
    </Form>
  );
};

export default EditInventoryProductForm;

export { EditInventoryProductForm };
