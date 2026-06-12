import LoadingCard from '@/components/LoaderCard';
import { PeripheralsFormPageShell } from '@/features/peripherals/components/PeripheralsFormPageShell';
import { createFileRoute } from '@tanstack/react-router';
import z from 'zod';

const PeripheralSetEditPage = () => {
  const { peripheralSetId } = Route.useParams();

  return (
    <PeripheralsFormPageShell
      sectionLabel="Peripheral Sets"
      title="Edit Peripheral Set"
      description="This routed edit page validates the managed PeripheralSet id and prefetches its detail contract so the real edit form can plug in cleanly during Task 10."
      mode="edit"
      recordLabel={`PeripheralSet ${peripheralSetId}`}
    />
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
