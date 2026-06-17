import { useTRPC } from '@/lib/trpc';
import { zodResolver } from '@hookform/resolvers/zod';
import { Form } from '@repo/ui/components';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from '@tanstack/react-router';
import React from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { invalidatePeripheralInventoryQueries } from '../__common/queries';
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
    mode: 'onSubmit',
    resolver: zodResolver(peripheralProductFormSchema),
    defaultValues: getDefaultCreateValues(initialFileId),
  });

  const sku = form.watch('sku');
  const quantity = form.watch('quantity');

  // Auto-regenerate draft units from [sku, quantity] on create.
  React.useEffect(() => {
    if (mode !== 'create') return;
    const safeQuantity = Math.max(1, Math.floor(Number(quantity) || 0));
    const drafts = buildDraftUnits(sku, safeQuantity);
    form.setValue('units', drafts, { shouldDirty: false });
    form.setValue('quantity', safeQuantity, { shouldDirty: false });
  }, [sku, quantity, mode, form]);

  const [fileId, setFileId] = React.useState<string | null>(initialFileId);
  React.useEffect(() => {
    setFileId(initialFileId);
  }, [initialFileId]);

  const { mutateAsync: createProduct, isPending: isCreating } = useMutation(
    trpc.peripherals.createPeripheralProduct.mutationOptions({
      onSuccess: async () => {
        await invalidatePeripheralInventoryQueries(queryClient, trpc);
      },
    }),
  );

  const formIsBusy = isCreating;

  const handleSubmit = form.handleSubmit(async (values) => {
    try {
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
          onCancel={onCancel}
          isSubmitting={formIsBusy}
          left={
            <LeftColumnPanel
              form={form}
              fileId={fileId}
              onFileChange={setFileId}
              disabled={formIsBusy}
            />
          }
          right={
            <div className="flex flex-col gap-8">
              <section className="flex flex-col gap-4">
                <SectionHeading>Product Details</SectionHeading>
                <ProductDetailsSection form={form} />
              </section>

              <section className="flex flex-col gap-4">
                <SectionHeading>Purchase Details</SectionHeading>
                <PurchaseDetailsSection form={form} />
              </section>

              <section className="flex flex-col gap-4">
                <SectionHeading>Attachment</SectionHeading>
                <AttachmentSection
                  fileId={fileId}
                  onChange={setFileId}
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
