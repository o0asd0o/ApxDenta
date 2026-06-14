import LoadingCard from '@/components/LoaderCard';
import { EditInventoryProductForm } from '@/features/peripherals/add/EditInventoryProductForm';
import { useTRPC } from '@/lib/trpc';
import { useQuery } from '@tanstack/react-query';
import { createFileRoute, useRouter } from '@tanstack/react-router';
import React from 'react';
import { toast } from 'sonner';
import z from 'zod';

const InventoryEditPage = () => {
  const { peripheralId } = Route.useParams();
  const trpc = useTRPC();
  const router = useRouter();

  const { data, isLoading, error } = useQuery(
    trpc.peripherals.getPeripheralProduct.queryOptions({
      id: peripheralId,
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
            Failed to load peripheral product
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            {error instanceof Error
              ? error.message
              : 'The product may have been removed or you no longer have access.'}
          </p>
          <button
            type="button"
            onClick={() => void router.navigate({ to: '/peripherals' })}
            className="mt-4 inline-flex items-center justify-center rounded-md border border-destructive/30 bg-white px-3 py-1.5 text-xs font-medium text-destructive transition hover:bg-destructive/10"
          >
            Back to inventory
          </button>
        </div>
      </div>
    );
  }

  const detail = data.data as {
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
    units: Array<{
      id: string;
      identifier: string;
      serialNumber: string | null;
      barcode: string | null;
      isActive: boolean;
      lifecycleStatus: 'DRAFT' | 'ACTIVE' | 'ARCHIVED';
      peripheralSetId: string | null;
    }>;
  };

  return (
    <div className="flex flex-1 flex-col gap-6 px-5 py-5 md:px-6 md:py-6">
      <React.Suspense
        fallback={
          <div className="flex h-[500px] w-full items-center justify-center">
            <LoadingCard />
          </div>
        }
      >
        <EditInventoryProductForm
          productId={peripheralId}
          detail={detail}
          onAfterSave={() => {
            toast.success('Peripheral product updated');
            void router.navigate({ to: '/peripherals' });
          }}
        />
      </React.Suspense>
    </div>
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
