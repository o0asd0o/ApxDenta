import LoadingCard from '@/components/LoaderCard';
import { PeripheralsFormPageShell } from '@/features/peripherals/components/PeripheralsFormPageShell';
import { createFileRoute } from '@tanstack/react-router';
import z from 'zod';

const InventoryEditPage = () => {
  const { peripheralId } = Route.useParams();

  return (
    <PeripheralsFormPageShell
      sectionLabel="Inventory"
      title="Edit Peripheral"
      description="This routed edit page already validates the Peripheral id and prefetches the product detail contract. The full edit form will be mounted in Task 9."
      mode="edit"
      recordLabel={`Peripheral ${peripheralId}`}
    />
  );
};

export const Route = createFileRoute(
  '/_protected/(physical-asset)/peripherals/inventory/$peripheralId/edit',
)({
  params: z.object({ peripheralId: z.string().uuid() }),
  loader: async ({ context, params }) => {
    if (context.trpc) {
      await context.queryClient.ensureQueryData(
        context.trpc.peripherals.getPeripheralProduct.queryOptions({
          id: params.peripheralId,
        }),
      );
    }
  },
  component: InventoryEditPage,
  pendingComponent: () => (
    <div className="flex h-[500px] w-full items-center justify-center">
      <LoadingCard />
    </div>
  ),
});
