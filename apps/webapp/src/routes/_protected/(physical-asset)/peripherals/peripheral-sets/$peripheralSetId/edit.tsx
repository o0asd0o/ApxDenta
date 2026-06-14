import LoadingCard from '@/components/LoaderCard';
import { EditPeripheralSetForm } from '@/features/peripherals/components/EditPeripheralSetForm';
import { useTRPC } from '@/lib/trpc';
import { useQuery } from '@tanstack/react-query';
import { createFileRoute, useRouter } from '@tanstack/react-router';
import React from 'react';
import { toast } from 'sonner';
import z from 'zod';

const PeripheralSetEditPage = () => {
  const { peripheralSetId } = Route.useParams();
  const trpc = useTRPC();
  const router = useRouter();

  const { data, isLoading, error } = useQuery(
    trpc.peripherals.getManagedPeripheralSet.queryOptions({
      id: peripheralSetId,
    }),
  );

  if (isLoading) {
    return (
      <div className="flex h-[500px] w-full items-center justify-center">
        <LoadingCard />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="flex flex-1 items-center justify-center px-5 py-10">
        <div className="max-w-md rounded-2xl border border-destructive/40 bg-destructive/5 px-6 py-5 text-center">
          <p className="text-sm font-semibold text-destructive">
            Failed to load Peripheral Set
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {error instanceof Error
              ? error.message
              : 'The set may have been removed or you no longer have access.'}
          </p>
          <button
            type="button"
            onClick={() => void router.navigate({ to: '/peripherals', search: { tab: 'peripheral-sets' } })}
            className="mt-4 inline-flex items-center justify-center rounded-md border border-destructive/30 bg-white px-3 py-1.5 text-xs font-medium text-destructive transition hover:bg-destructive/10"
          >
            Back to Peripheral Sets
          </button>
        </div>
      </div>
    );
  }

  // The decorated detail payload includes assignedUnits, assignedUnitCount,
  // groupedAssignedUnits, reservationCount, and recentReservations. The
  // edit form only consumes id/name/description/isActive and assignedUnits
  // for the unit assignment reconciliation, so a narrow cast is safe.
  const detail = data.data as unknown as React.ComponentProps<
    typeof EditPeripheralSetForm
  >['detail'];

  return (
    <div className="flex flex-1 flex-col gap-6 px-5 py-5 md:px-6 md:py-6">
      <React.Suspense
        fallback={
          <div className="flex h-[500px] w-full items-center justify-center">
            <LoadingCard />
          </div>
        }
      >
        <EditPeripheralSetForm
          setId={peripheralSetId}
          detail={detail}
          onAfterSave={() => {
            toast.success('Peripheral Set updated');
            void router.navigate({ to: '/peripherals', search: { tab: 'peripheral-sets' } });
          }}
        />
      </React.Suspense>
    </div>
  );
};

export const Route = createFileRoute(
  '/_protected/(physical-asset)/peripherals/peripheral-sets/$peripheralSetId/edit',
)({
  params: z.object({ peripheralSetId: z.string().uuid() }),
  loader: async ({ context, params }) => {
    if (context.trpc) {
      await context.queryClient.ensureQueryData(
        context.trpc.peripherals.getManagedPeripheralSet.queryOptions({
          id: params.peripheralSetId,
        }),
      );
    }
  },
  component: PeripheralSetEditPage,
  pendingComponent: () => (
    <div className="flex h-[500px] w-full items-center justify-center">
      <LoadingCard />
    </div>
  ),
});
