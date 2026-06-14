import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  Button,
  Form,
  Separator,
} from '@repo/ui/components';
import { useTRPC } from '@/lib/trpc';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from '@tanstack/react-router';
import { zodResolver } from '@hookform/resolvers/zod';
import { CalendarRange, Loader2, Plug, Save, Tag, X } from 'lucide-react';
import React from 'react';
import { useForm } from 'react-hook-form';
import { Link } from '@tanstack/react-router';
import { toast } from 'sonner';
import { invalidatePeripheralInventoryQueries } from '../__common/queries';
import { FormSectionCard } from './components/FormSectionCard';
import {
  buildDraftUnits,
  buildEditPayload,
  type UnitAssignment,
} from './form-helpers';
import {
  peripheralProductEditFormSchema,
  type PeripheralProductEditFormValues,
  type PeripheralProductFormUnit,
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
    sku: detail.sku,
    barcode: detail.barcode ?? '',
    weight: detail.weight,
    purchaseDate: detail.purchaseDate
      ? new Date(detail.purchaseDate).toISOString().slice(0, 10)
      : new Date().toISOString().slice(0, 10),
    invoiceNumber: detail.invoiceNumber ?? '',
    price: detail.price,
    quantity: detail.quantity,
    vendorId: detail.vendorId,
    roomId: detail.roomId,
    staffId: detail.staffId,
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

  const { minQuantity, assignedActiveUnits } = React.useMemo(
    () =>
      computeQuantityFloorFromDetail(detail.units as ReadonlyArray<UnitAssignment>),
    [detail.units],
  );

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
    const existing = (form.getValues('units') ?? []) as PeripheralProductFormUnit[];
    const existingIdentifiers = new Set(
      existing.map((u) => u.identifier.trim().toLowerCase()),
    );
    const safeSku = form.getValues('sku') || 'UNIT';
    const candidates = buildDraftUnits(safeSku, existing.length + 1);
    const next =
      candidates.find(
        (candidate) => !existingIdentifiers.has(candidate.identifier.toLowerCase()),
      ) ?? candidates[candidates.length - 1];
    if (!next) return;
    form.setValue('units', [...existing, next], { shouldDirty: true });
    form.setValue('quantity', existing.length + 1, { shouldDirty: true });
    await form.trigger(['units', 'quantity']);
  };

  const handleRemoveRow = async (index: number) => {
    const existing = (form.getValues('units') ?? []) as PeripheralProductFormUnit[];
    if (existing.length <= 1) {
      toast.error('At least one unit is required.');
      return;
    }
    const next = existing.filter((_, i) => i !== index);
    form.setValue('units', next, { shouldDirty: true });
    const removed = existing[index];
    const removedAssigned =
      removed && typeof removed.peripheralSetId === 'string' && removed.peripheralSetId.length > 0;
    if (!removedAssigned) {
      form.setValue('quantity', next.length, { shouldDirty: true });
    }
    await form.trigger(['units', 'quantity']);
  };

  const quantityHint = React.useMemo(() => {
    if (assignedActiveUnits > 0) {
      return `Cannot drop below ${assignedActiveUnits} active assigned unit${assignedActiveUnits === 1 ? '' : 's'}.`;
    }
    return 'Quantity in stock stays in sync with the unit count when you add or remove rows.';
  }, [assignedActiveUnits]);

  return (
    <Form {...form}>
      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-6"
        noValidate
      >
        <EditFormPageHeader
          isSubmitting={isSubmitting}
          productName={detail.name}
          onCancel={onCancel}
        />

        <div className="flex flex-col gap-6">
          <FormSectionCard
            icon={Tag}
            eyebrow="Product"
            title="Product Details"
            description="The catalog-level record. Identifiers and category are the primary grouping keys for inventory reporting."
          >
            <ProductDetailsSection
              form={
                form as unknown as React.ComponentProps<
                  typeof ProductDetailsSection
                >['form']
              }
            />
          </FormSectionCard>

          <FormSectionCard
            icon={CalendarRange}
            eyebrow="Purchase"
            title="Purchase Details"
            description="Vendor, room, price, and procurement metadata. Total purchase value is computed live from the unit price and quantity."
            tone="muted"
          >
            <PurchaseDetailsSection
              form={
                form as unknown as React.ComponentProps<
                  typeof PurchaseDetailsSection
                >['form']
              }
              quantityMin={minQuantity}
              quantityHint={quantityHint}
            />
          </FormSectionCard>

          <FormSectionCard
            icon={Save}
            eyebrow="Attachment"
            title="Attachment"
            description="Optional product photo. The existing files upload endpoint is reused for the image; the fileId is stored on the product row."
            tone="muted"
          >
            <AttachmentSection
              fileId={fileId}
              onChange={setFileId}
              disabled={isSubmitting}
            />
          </FormSectionCard>

          <FormSectionCard
            icon={Plug}
            eyebrow="Units"
            title="Unit Management"
            description="Edit unit identifiers, add or remove draft units, and reassign any active unit to a different active Peripheral Set. The server upserts by id, inserts new rows, and soft-archives removed rows so existing unit ids stay stable."
            tone="accent"
            actions={
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-primary-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-primary">
                  <Plug className="size-3" aria-hidden /> {assignedActiveCount} assigned
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-700">
                  {Math.max((form.watch('units') ?? []).length - assignedActiveCount, 0)} unassigned
                </span>
              </div>
            }
          >
            <EditUnitManagementSection
              form={form}
              isSaving={isSubmitting}
              onAppendOne={handleAppendOne}
              onRemoveRow={handleRemoveRow}
            />
          </FormSectionCard>
        </div>

        <EditFormPageFooter
          isSubmitting={isSubmitting}
          onCancel={onCancel}
        />
      </form>
    </Form>
  );
};

const computeQuantityFloorFromDetail = (
  units: ReadonlyArray<UnitAssignment>,
) => {
  const assignedActiveUnits = units.filter(
    (u) =>
      u.peripheralSetId != null &&
      u.isActive &&
      u.lifecycleStatus === 'ACTIVE',
  ).length;
  return {
    minQuantity: Math.max(1, assignedActiveUnits),
    assignedActiveUnits,
  };
};

type HeaderProps = {
  isSubmitting: boolean;
  productName: string;
  onCancel?: () => void;
};

const EditFormPageHeader: React.FC<HeaderProps> = ({
  isSubmitting,
  productName,
  onCancel,
}) => {
  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-primary-100 bg-linear-to-r from-white via-primary-50/25 to-white p-6 shadow-sm lg:flex-row lg:items-end lg:justify-between">
      <div className="space-y-3">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link to="/peripherals">Peripherals</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link to="/peripherals" search={{ tab: 'inventory' }}>
                  Inventory
                </Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>Edit · {productName}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        <div className="space-y-2">
          <div className="inline-flex rounded-full border border-primary-200 bg-white/80 px-3 py-1 text-[11px] font-semibold tracking-[0.18em] text-primary uppercase">
            Edit route
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground md:text-3xl">
            Edit {productName}
          </h1>
          <p className="max-w-3xl text-sm leading-6 text-muted-foreground md:text-base">
            Update product metadata, attachment, identifiers, and per-unit
            Peripheral Set assignments. Adding, removing, and renaming units
            are all supported; the server upserts in place and soft-archives
            removed rows so unit ids stay stable.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Separator orientation="vertical" className="hidden h-10 lg:block" />
        <Button
          type="button"
          variant="secondary"
          onClick={() => (onCancel ? onCancel() : undefined)}
          disabled={isSubmitting}
        >
          <X className="mr-1.5 size-4" aria-hidden />
          Cancel
        </Button>
        <Button
          type="submit"
          disabled={isSubmitting}
          isLoading={isSubmitting}
          loadingText="Saving..."
        >
          {!isSubmitting ? (
            <Save className="mr-1.5 size-4" aria-hidden />
          ) : (
            <Loader2 className="mr-1.5 size-4 animate-spin" aria-hidden />
          )}
          Save changes
        </Button>
      </div>
    </div>
  );
};

const EditFormPageFooter: React.FC<{
  isSubmitting: boolean;
  onCancel?: () => void;
}> = ({ isSubmitting, onCancel }) => {
  return (
    <div className="sticky bottom-0 z-10 -mx-5 flex items-center justify-between gap-3 border-t border-primary-100 bg-white/95 px-5 py-3 shadow-sm backdrop-blur md:-mx-6 md:px-6">
      <p className="text-xs text-muted-foreground">
        Save commits metadata, unit identifiers, additions, and removals in
        a single transaction. Removed units are soft-archived, not deleted.
      </p>
      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="secondary"
          onClick={() => (onCancel ? onCancel() : undefined)}
          disabled={isSubmitting}
        >
          Cancel
        </Button>
        <Button
          type="submit"
          disabled={isSubmitting}
          isLoading={isSubmitting}
          loadingText="Saving..."
        >
          Save changes
        </Button>
      </div>
    </div>
  );
};
