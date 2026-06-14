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
import { Loader2, Plug, Save, X } from 'lucide-react';
import React from 'react';
import { useForm } from 'react-hook-form';
import { Link } from '@tanstack/react-router';
import { toast } from 'sonner';
import { invalidatePeripheralSetActivityQueries } from '../__common/queries';
import { FormSectionCard } from '../add/components/FormSectionCard';
import { PeripheralSetUnitAssignment } from './PeripheralSetUnitAssignment';
import { z } from 'zod';

const peripheralSetCreateSchema = z.object({
  name: z.string().trim().min(1, 'Name is required'),
  description: z.string().trim().optional().default(''),
});

type PeripheralSetCreateFormValues = z.input<typeof peripheralSetCreateSchema>;

type Props = {
  mode: 'create';
  onAfterSave?: () => void;
};

export const PeripheralSetForm: React.FC<Props> = ({ onAfterSave }) => {
  const trpc = useTRPC();
  const queryClient = useQueryClient();
  const router = useRouter();

  const form = useForm<PeripheralSetCreateFormValues>({
    mode: 'onSubmit',
    resolver: zodResolver(peripheralSetCreateSchema),
    defaultValues: {
      name: '',
      description: '',
    },
  });

  const [selectedUnitIds, setSelectedUnitIds] = React.useState<string[]>([]);

  const { mutateAsync: createSet, isPending: isCreating } = useMutation(
    trpc.peripherals.createPeripheralSet.mutationOptions({
      onSuccess: async () => {
        await invalidatePeripheralSetActivityQueries(queryClient, trpc);
      },
    }),
  );

  const handleSubmit = form.handleSubmit(async (values) => {
    try {
      await createSet({
        name: values.name,
        description: values.description || undefined,
        unitIds: selectedUnitIds.length > 0 ? selectedUnitIds : undefined,
      });
      toast.success('Peripheral Set created successfully');
      if (onAfterSave) {
        onAfterSave();
      } else {
        await router.navigate({ to: '/peripherals', search: { tab: 'peripheral-sets' } });
      }
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'Failed to create Peripheral Set.';
      toast.error(message);
    }
  });

  const isBusy = isCreating;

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
                  <BreadcrumbPage>Create Peripheral Set</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>

            <div className="space-y-2">
              <div className="inline-flex rounded-full border border-primary-200 bg-white/80 px-3 py-1 text-[11px] font-semibold tracking-[0.18em] text-primary uppercase">
                Create route
              </div>
              <h1 className="text-2xl font-semibold tracking-tight text-foreground md:text-3xl">
                Create Peripheral Set
              </h1>
              <p className="max-w-3xl text-sm leading-6 text-muted-foreground md:text-base">
                Set up a new bookable Peripheral Set. Assign active unassigned units to compose the set. The set becomes the reservation conflict boundary once units are assigned.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Separator orientation="vertical" className="hidden h-10 lg:block" />
            <Button
              type="button"
              variant="secondary"
              onClick={() => router.navigate({ to: '/peripherals', search: { tab: 'peripheral-sets' } })}
              disabled={isBusy}
            >
              <X className="mr-1.5 size-4" aria-hidden />
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isBusy}
              isLoading={isBusy}
              loadingText="Creating..."
            >
              {!isBusy ? (
                <Save className="mr-1.5 size-4" aria-hidden />
              ) : (
                <Loader2 className="mr-1.5 size-4 animate-spin" aria-hidden />
              )}
              Save set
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
                        placeholder="Optional description shown in selectors"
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
            description="Assign active unassigned units to this set. Each unit can belong to at most one active Peripheral Set. Inactive sets are hidden from selectors."
            tone="accent"
          >
            <PeripheralSetUnitAssignment
              selectedUnitIds={selectedUnitIds}
              onSelectionChange={setSelectedUnitIds}
              disabled={isBusy}
            />
          </FormSectionCard>
        </div>

        <div className="sticky bottom-0 z-10 -mx-5 flex items-center justify-between gap-3 border-t border-primary-100 bg-white/95 px-5 py-3 shadow-sm backdrop-blur md:-mx-6 md:px-6">
          <p className="text-xs text-muted-foreground">
            Save creates the set and assigns selected units in a single transaction.
          </p>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => router.navigate({ to: '/peripherals', search: { tab: 'peripheral-sets' } })}
              disabled={isBusy}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isBusy}
              isLoading={isBusy}
              loadingText="Creating..."
            >
              Save set
            </Button>
          </div>
        </div>
      </form>
    </Form>
  );
};
