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
import { buildDraftUnits, buildEditPayload } from './form-helpers';
import {
  type PeripheralProductEditFormValues,
  type PeripheralProductFormUnit,
  peripheralProductEditFormSchema,
} from './form-schema';
import { AttachmentSection } from './sections/AttachmentSection';
import { EditUnitManagementSection } from './sections/EditUnitManagementSection';
import { ProductDetailsSection } from './sections/ProductDetailsSection';
import { PurchaseDetailsSection } from './sections/PurchaseDetailsSection';

type DetailUnit = {
  id: string;
  identifier: string;
  serialNumber: string | null;
  barcode: string | null;
  isActive: boolean;
  lifecycleStatus: 'DRAFT' | 'ACTIVE' | 'ARCHIVED';
  peripheralSetId: string | null;
};

type ProductDetail = {
  id: string;
  name: string;
  category: 'MAIN_EQUIPMENT' | 'SUPPORT_EQUIPMENT' | 'DIAGNOSTIC_EQUIPMENT';
  sku: string;
  barcode: string | null;
  weight: number;
  purchaseDate: Date | null;
  invoiceNumber: string | null;
  price: number;
  quantity: number;
  vendorId: string;
  roomId: string;
  staffId: string;
  fileId: string | null;
  units: DetailUnit[];
};

type Props = {
  productId: string;
  detail: ProductDetail;
  onCancel?: () => void;
  onAfterSave?: () => void;
};

const detailToFormValues = (
  detail: ProductDetail,
): PeripheralProductEditFormValues => {
  return {
    name: detail.name,
    category: detail.category,
    series: '',
    sku: detail.sku,
    barcode: detail.barcode ?? '',
    weight: detail.weight,
    description: '',
    purchaseDate: detail.purchaseDate
      ? new Date(detail.purchaseDate).toISOString().slice(0, 10)
      : new Date().toISOString().slice(0, 10),
    invoiceNumber: detail.invoiceNumber ?? '',
    price: detail.price,
    quantity: detail.quantity,
    vendorId: detail.vendorId,
    roomId: detail.roomId,
    staffId: detail.staffId,
    vendorName: '',
    tags: '',
    status: 'DRAFT',
    assignTo: '',
    fileId: detail.fileId ?? '',
    units: detail.units.map((unit) => ({
      id: unit.id,
      identifier: unit.identifier,
      serialNumber: unit.serialNumber ?? '',
      barcode: unit.barcode ?? '',
      peripheralSetId: unit.peripheralSetId ?? '',
    })),
  };
};

export const EditInventoryProductForm: React.FC<Props> = ({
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
          await invalidatePeripheralInventoryQueries(queryClient, trpc);
        },
      }),
    );

  const isSubmitting = isUpdatingProduct;

  const assignedActiveCount = React.useMemo(() => {
    const units = (form.watch('units') ?? []) as PeripheralProductFormUnit[];
    return units.filter(
      (u) =>
        typeof u.peripheralSetId === 'string' && u.peripheralSetId.length > 0,
    ).length;
  }, [form]);

  const handleSubmit = form.handleSubmit(async (values) => {
    try {
      const payload = buildEditPayload(values, fileId);
      await updateProduct({ id: productId, ...payload });

      toast.success('Peripheral product updated successfully');
      if (onAfterSave) {
        onAfterSave();
      } else {
        await invalidatePeripheralInventoryQueries(queryClient, trpc);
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

  const handleAppendOne = async () => {
    const existing = (form.getValues('units') ??
      []) as PeripheralProductFormUnit[];
    const existingIdentifiers = new Set(
      existing.map((u) => u.identifier.trim().toLowerCase()),
    );
    const safeSku = form.getValues('sku') || 'UNIT';
    const candidates = buildDraftUnits(safeSku, existing.length + 1);
    const next =
      candidates.find(
        (candidate) =>
          !existingIdentifiers.has(candidate.identifier.toLowerCase()),
      ) ?? candidates[candidates.length - 1];
    if (!next) return;
    form.setValue('units', [...existing, next], { shouldDirty: true });
    form.setValue('quantity', existing.length + 1, { shouldDirty: true });
    await form.trigger(['units', 'quantity']);
  };

  const handleRemoveRow = async (index: number) => {
    const existing = (form.getValues('units') ??
      []) as PeripheralProductFormUnit[];
    if (existing.length <= 1) {
      toast.error('At least one unit is required.');
      return;
    }
    const next = existing.filter((_, i) => i !== index);
    form.setValue('units', next, { shouldDirty: true });
    const removed = existing[index];
    const removedAssigned =
      removed &&
      typeof removed.peripheralSetId === 'string' &&
      removed.peripheralSetId.length > 0;
    if (!removedAssigned) {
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
              fileId={fileId}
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

              <section className="flex flex-col gap-4">
                <SectionHeading>Purchase Details</SectionHeading>
                <PurchaseDetailsSection form={form} />
              </section>

              <section className="flex flex-col gap-4">
                <SectionHeading>Attachment</SectionHeading>
                <AttachmentSection
                  fileId={fileId}
                  onChange={setFileId}
                  disabled={isSubmitting}
                />
              </section>
            </div>
          }
          belowGrid={
            <section className="flex flex-col gap-4 rounded-2xl border border-primary-100 bg-white/95 p-5 shadow-sm md:p-6">
              <div className="flex items-center justify-between">
                <SectionHeading>Unit Management</SectionHeading>
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-primary-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-primary">
                    {assignedActiveCount} assigned
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-700">
                    {Math.max(
                      (form.watch('units') ?? []).length - assignedActiveCount,
                      0,
                    )}{' '}
                    unassigned
                  </span>
                </div>
              </div>
              <EditUnitManagementSection
                form={form}
                isSaving={isSubmitting}
                onAppendOne={handleAppendOne}
                onRemoveRow={handleRemoveRow}
              />
            </section>
          }
        />
      </form>
    </Form>
  );
};
