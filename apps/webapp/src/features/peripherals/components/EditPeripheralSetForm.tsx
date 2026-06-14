import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  Button,
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  Input,
  Separator,
  Textarea,
} from '@repo/ui/components';
import { useTRPC } from '@/lib/trpc';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from '@tanstack/react-router';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2, Plug, Save, Unplug, X } from 'lucide-react';
import React from 'react';
import { useForm } from 'react-hook-form';
import { Link } from '@tanstack/react-router';
import { toast } from 'sonner';
import {
  invalidatePeripheralInventoryQueries,
  invalidatePeripheralSetActivityQueries,
} from '../__common/queries';
import { FormSectionCard } from '../add/components/FormSectionCard';
import { PeripheralSetUnitAssignment } from './PeripheralSetUnitAssignment';
import type { PeripheralSetDetailType } from '../__set-types';
import { z } from 'zod';

const peripheralSetEditSchema = z.object({
  name: z.string().trim().min(1, 'Name is required'),
  description: z.string().trim().optional().default(''),
});

type PeripheralSetEditFormValues = z.input<typeof peripheralSetEditSchema>;

type Props = {
  setId: string;
  detail: PeripheralSetDetailType;
  onAfterSave?: () => void;
  onCancel?: () => void;
};

export const EditPeripheralSetForm: React.FC<Props> = ({
  setId,
  detail,
  onAfterSave,
  onCancel,
}) => {
  const trpc = useTRPC();
  const queryClient = useQueryClient();
  const router = useRouter();

  // The detail query's `assignedUnits` is already filtered to the units
  // currently assigned to this set, so the initial selection is the
  // full list of unit ids in `assignedUnits`.
  const initialAssignedIds = React.useMemo(
    () => detail.assignedUnits.map((u) => u.id),
    [detail.assignedUnits],
  );

  const [selectedUnitIds, setSelectedUnitIds] = React.useState<string[]>(initialAssignedIds);

  const form = useForm<PeripheralSetEditFormValues>({
    mode: 'onSubmit',
    resolver: zodResolver(peripheralSetEditSchema),
    defaultValues: {
      name: detail.name,
      description: detail.description ?? '',
    },
  });

  React.useEffect(() => {
    form.reset({
      name: detail.name,
      description: detail.description ?? '',
    });
  }, [detail.name, detail.description, form]);

  const { mutateAsync: updateSet, isPending: isUpdating } = useMutation(
    trpc.peripherals.updatePeripheralSet.mutationOptions({
      onSuccess: async () => {
        await invalidatePeripheralSetActivityQueries(queryClient, trpc);
      },
    }),
  );

  const { mutateAsync: assignUnit, isPending: isAssigning } = useMutation(
    trpc.peripherals.assignPeripheralUnitToSet.mutationOptions({}),
  );

  const { mutateAsync: unassignUnit, isPending: isUnassigning } = useMutation(
    trpc.peripherals.unassignPeripheralUnit.mutationOptions({}),
  );

  const isSubmitting = isUpdating || isAssigning || isUnassigning;

  const assignedCount = selectedUnitIds.length;
  const unassignedCount = Math.max(
    initialAssignedIds.length - assignedCount,
    0,
  );

  const handleSubmit = form.handleSubmit(async (values) => {
    try {
      // 1. Update set metadata
      await updateSet({
        id: setId,
        name: values.name,
        description: values.description || undefined,
      });

      // 2. Reconcile unit assignments: assigned = newly in selection;
      // unassigned = newly removed from selection (was assigned to set).
      const initialById = new Set(initialAssignedIds);
      const nextById = new Set(selectedUnitIds);

      for (const unitId of nextById) {
        if (!initialById.has(unitId)) {
          await assignUnit({ unitId, peripheralSetId: setId });
        }
      }

      for (const unitId of initialById) {
        if (!nextById.has(unitId)) {
          await unassignUnit({ unitId });
        }
      }

      toast.success('Peripheral Set updated successfully');
      if (onAfterSave) {
        onAfterSave();
      } else {
        await invalidatePeripheralInventoryQueries(queryClient, trpc);
        await router.navigate({
          to: '/peripherals',
          search: { tab: 'peripheral-sets' },
        });
      }
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'Failed to update Peripheral Set.';
      toast.error(message);
    }
  });

  return (
    <Form {...form}>
      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-6"
        noValidate
      >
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
                    <Link to="/peripherals" search={{ tab: 'peripheral-sets' }}>
                      Peripheral Sets
                    </Link>
                  </BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbPage>Edit · {detail.name}</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>

            <div className="space-y-2">
              <div className="inline-flex rounded-full border border-primary-200 bg-white/80 px-3 py-1 text-[11px] font-semibold tracking-[0.18em] text-primary uppercase">
                Edit route
              </div>
              <h1 className="text-2xl font-semibold tracking-tight text-foreground md:text-3xl">
                Edit {detail.name}
              </h1>
              <p className="max-w-3xl text-sm leading-6 text-muted-foreground md:text-base">
                Update set metadata and unit assignments. Removing a unit from the set unassigns it but does not archive it.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Separator orientation="vertical" className="hidden h-10 lg:block" />
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-primary-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-primary">
                <Plug className="size-3" aria-hidden /> {assignedCount} selected
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-700">
                <Unplug className="size-3" aria-hidden /> {unassignedCount} removed
              </span>
            </div>
            <Button
              type="button"
              variant="secondary"
              onClick={() => onCancel ?? router.navigate({ to: '/peripherals', search: { tab: 'peripheral-sets' } })}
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

        <div className="flex flex-col gap-6">
          <FormSectionCard
            icon={Plug}
            eyebrow="Set"
            title="Set Details"
            description="The name and description of the bookable Peripheral Set. This is what appears in reservation selectors."
          >
            <div className="grid gap-4 md:grid-cols-2">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      Name
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder="e.g. Treatment Room A Setup"
                        autoComplete="off"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                      Description
                    </FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Optional description"
                        className="min-h-[80px] resize-y"
                        {...field}
                        value={field.value ?? ''}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </FormSectionCard>

          <FormSectionCard
            icon={Plug}
            eyebrow="Units"
            title="Unit Assignments"
            description="Manage which units are assigned to this set. Removing a unit unassigns it but does not archive it. Inactive sets are hidden from selectors."
            tone="accent"
            actions={
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-primary-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-primary">
                  <Plug className="size-3" aria-hidden /> {assignedCount} selected
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-amber-700">
                  <Unplug className="size-3" aria-hidden /> {unassignedCount} removed
                </span>
              </div>
            }
          >
            <PeripheralSetUnitAssignment
              selectedUnitIds={selectedUnitIds}
              onSelectionChange={setSelectedUnitIds}
              disabled={isSubmitting}
              initiallyAssignedUnitIds={initialAssignedIds}
            />
          </FormSectionCard>
        </div>

        <div className="sticky bottom-0 z-10 -mx-5 flex items-center justify-between gap-3 border-t border-primary-100 bg-white/95 px-5 py-3 shadow-sm backdrop-blur md:-mx-6 md:px-6">
          <p className="text-xs text-muted-foreground">
            Save commits metadata and unit assignments in sequence. The list and detail views are invalidated on success.
          </p>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => onCancel ?? router.navigate({ to: '/peripherals', search: { tab: 'peripheral-sets' } })}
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
      </form>
    </Form>
  );
};
