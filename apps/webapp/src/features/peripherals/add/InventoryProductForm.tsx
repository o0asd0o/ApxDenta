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
import { CalendarRange, Loader2, Save, Tag, Trash2, X } from 'lucide-react';
import React from 'react';
import { useForm } from 'react-hook-form';
import { Link } from '@tanstack/react-router';
import { toast } from 'sonner';
import { invalidatePeripheralInventoryQueries } from '../__common/queries';
import { FormSectionCard } from './components/FormSectionCard';
import {
  buildCreatePayload,
  buildDraftUnits,
} from './form-helpers';
import {
  peripheralProductFormSchema,
  type PeripheralProductFormValues,
} from './form-schema';
import { AttachmentSection } from './sections/AttachmentSection';
import { ProductDetailsSection } from './sections/ProductDetailsSection';
import { PurchaseDetailsSection } from './sections/PurchaseDetailsSection';
import { UnitManagementSection } from './sections/UnitManagementSection';

type Props = {
  mode: 'create' | 'edit';
  /** Existing file id (edit mode) or null/undefined (create mode). */
  initialFileId?: string | null;
  onAfterSave?: () => void;
  onCancel?: () => void;
};

const defaultCreateValues = (
  existingFileId: string | null,
): PeripheralProductFormValues => {
  return {
    name: '',
    category: 'MAIN_EQUIPMENT',
    sku: '',
    barcode: '',
    weight: 0,
    purchaseDate: new Date().toISOString().slice(0, 10),
    invoiceNumber: '',
    price: 0,
    quantity: 1,
    vendorId: '',
    roomId: '',
    staffId: '',
    fileId: existingFileId ?? '',
    units: buildDraftUnits('', 1),
  };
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
    defaultValues: defaultCreateValues(initialFileId),
  });

  const sku = form.watch('sku');
  const quantity = form.watch('quantity');

  React.useEffect(() => {
    // Regenerate identifiers when the SKU changes — only on units that still
    // carry the auto-generated form. We compare against the previous SKU
    // and re-build only when the user has not customized the identifiers.
    const currentUnits = form.getValues('units') ?? [];
    const autoTag = `__auto__${sku.toUpperCase()}`;
    const lastTag = (currentUnits[0] as { __autoTag?: string } | undefined)
      ?.__autoTag;
    if (lastTag === autoTag || currentUnits.length === 0) {
      const drafts = buildDraftUnits(sku, currentUnits.length || 1);
      (drafts as Array<{ __autoTag?: string }>).forEach((d) => {
        d.__autoTag = autoTag;
      });
      form.setValue('units', drafts, { shouldDirty: false });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sku]);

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
      } else {
        // The edit page uses its own submission wrapper; create is the
        // only mode this component runs in the multi-section layout.
      }
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'Failed to save peripheral product.';
      toast.error(message);
    }
  });

  const assignedActiveCount = (form.watch('units') ?? []).filter(
    (u) => typeof u.peripheralSetId === 'string' && u.peripheralSetId.length > 0,
  ).length;

  const quantityHint = React.useMemo(() => {
    if (assignedActiveCount > 0) {
      return `At least ${assignedActiveCount} unit${
        assignedActiveCount === 1 ? ' is' : 's are'
      } already assigned to an active Peripheral Set, so quantity cannot drop below ${assignedActiveCount}.`;
    }
    return `Drafts auto-generate as <SKU>-NNN when you change the SKU or quantity.`;
  }, [assignedActiveCount]);

  return (
    <Form {...form}>
      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-6"
        noValidate
      >
        <FormPageHeader
          mode={mode}
          quantity={Number(quantity) || 0}
          isSubmitting={formIsBusy}
          onCancel={onCancel}
        />

        <div className="flex flex-col gap-6">
          <FormSectionCard
            icon={Tag}
            eyebrow="Product"
            title="Product Details"
            description="The catalog-level record. Identifiers and category are the primary grouping keys for inventory reporting."
          >
            <ProductDetailsSection form={form as unknown as React.ComponentProps<typeof ProductDetailsSection>['form']} />
          </FormSectionCard>

          <FormSectionCard
            icon={CalendarRange}
            eyebrow="Purchase"
            title="Purchase Details"
            description="Vendor, room, price, and procurement metadata. Total purchase value is computed live from the unit price and quantity."
            tone="muted"
          >
            <PurchaseDetailsSection
              form={form as unknown as React.ComponentProps<typeof PurchaseDetailsSection>['form']}
              quantityMin={1}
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
              disabled={formIsBusy}
            />
          </FormSectionCard>

          <FormSectionCard
            icon={Trash2}
            eyebrow="Units"
            title="Unit Management"
            description="Generate draft units from the quantity in stock, edit identifiers, and assign each active unit to at most one active Peripheral Set."
            tone="accent"
          >
            <UnitManagementSection form={form as unknown as React.ComponentProps<typeof UnitManagementSection>['form']} isSaving={formIsBusy} />
          </FormSectionCard>
        </div>

        <FormPageFooter
          mode={mode}
          isSubmitting={formIsBusy}
          onCancel={onCancel}
        />
      </form>
    </Form>
  );
};

type HeaderProps = {
  mode: 'create' | 'edit';
  quantity: number;
  isSubmitting: boolean;
  onCancel?: () => void;
};

const FormPageHeader: React.FC<HeaderProps> = ({
  mode,
  quantity,
  isSubmitting,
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
              <BreadcrumbPage>
                {mode === 'create' ? 'Create Peripheral' : 'Edit Peripheral'}
              </BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        <div className="space-y-2">
          <div className="inline-flex rounded-full border border-primary-200 bg-white/80 px-3 py-1 text-[11px] font-semibold tracking-[0.18em] text-primary uppercase">
            {mode === 'create' ? 'Create route' : 'Edit route'}
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground md:text-3xl">
            {mode === 'create'
              ? 'Create Peripheral Product'
              : 'Edit Peripheral Product'}
          </h1>
          <p className="max-w-3xl text-sm leading-6 text-muted-foreground md:text-base">
            {mode === 'create'
              ? 'Set up a new peripheral product and its identifiable units. Required fields, unique identifiers, and unit assignments are all validated client-side before the server write.'
              : 'Update product metadata, attachment, and per-unit Peripheral Set assignments. Identifiers, the unit row set, and the in-stock quantity are read-only here — only the assignment field changes.'}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="rounded-xl border border-primary-100 bg-white/85 px-3 py-2 text-right">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
            Draft units
          </p>
          <p className="text-base font-semibold text-foreground">{quantity}</p>
        </div>
        <Separator
          orientation="vertical"
          className="hidden h-10 lg:block"
        />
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
          loadingText={mode === 'create' ? 'Creating...' : 'Saving...'}
        >
          {!isSubmitting ? (
            <Save className="mr-1.5 size-4" aria-hidden />
          ) : (
            <Loader2 className="mr-1.5 size-4 animate-spin" aria-hidden />
          )}
          {mode === 'create' ? 'Save peripheral' : 'Save changes'}
        </Button>
      </div>
    </div>
  );
};

type FooterProps = {
  mode: 'create' | 'edit';
  isSubmitting: boolean;
  onCancel?: () => void;
};

const FormPageFooter: React.FC<FooterProps> = ({
  mode,
  isSubmitting,
  onCancel,
}) => {
  return (
    <div className="sticky bottom-0 z-10 -mx-5 flex items-center justify-between gap-3 border-t border-primary-100 bg-white/95 px-5 py-3 shadow-sm backdrop-blur md:-mx-6 md:px-6">
      <p className="text-xs text-muted-foreground">
        Save commits the product and its units in a single transaction. The
        list and detail views are invalidated on success.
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
          loadingText={mode === 'create' ? 'Creating...' : 'Saving...'}
        >
          {mode === 'create' ? 'Save peripheral' : 'Save changes'}
        </Button>
      </div>
    </div>
  );
};
