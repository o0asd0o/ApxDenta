import type { useTRPC } from '@/lib/trpc';
import type { QueryClient } from '@tanstack/react-query';

export const peripheralInventoryListQueryKey = [
  'peripheralInventoryList',
] as const;
export const managedPeripheralSetListQueryKey = [
  'managedPeripheralSetList',
] as const;

type PeripheralTRPC = ReturnType<typeof useTRPC>;

const invalidateQueryKeys = async (
  queryClient: QueryClient,
  queryKeys: ReadonlyArray<readonly unknown[]>,
) => {
  await Promise.all(
    queryKeys.map((queryKey) =>
      queryClient.invalidateQueries({
        queryKey,
        // The app disables refetchOnMount, including lists behind routed forms.
        refetchType: 'all',
      }),
    ),
  );
};

export const invalidatePeripheralInventoryList = async (
  queryClient: QueryClient,
  trpc: PeripheralTRPC,
) => {
  await invalidateQueryKeys(queryClient, [
    trpc.peripherals.getPeripheralProducts.queryKey(),
    trpc.peripherals.getAssignablePeripheralUnits.queryKey(),
    trpc.peripherals.getPeripheralProductSummary.queryKey(),
    peripheralInventoryListQueryKey,
  ]);
};

export const invalidatePeripheralInventoryDetail = async (
  queryClient: QueryClient,
  trpc: PeripheralTRPC,
) => {
  await invalidateQueryKeys(queryClient, [
    trpc.peripherals.getPeripheralProduct.queryKey(),
  ]);
};

export const invalidatePeripheralInventoryView = async (
  queryClient: QueryClient,
  trpc: PeripheralTRPC,
) => {
  await invalidateQueryKeys(queryClient, [
    trpc.peripherals.getPeripheralProductView.queryKey(),
  ]);
};

export const invalidatePeripheralInventoryQueries = async (
  queryClient: QueryClient,
  trpc: PeripheralTRPC,
) => {
  await Promise.all([
    invalidatePeripheralInventoryList(queryClient, trpc),
    invalidatePeripheralInventoryDetail(queryClient, trpc),
    invalidatePeripheralInventoryView(queryClient, trpc),
  ]);
};

export const invalidateManagedPeripheralSetQueries = async (
  queryClient: QueryClient,
  trpc: PeripheralTRPC,
) => {
  await invalidateQueryKeys(queryClient, [
    trpc.peripherals.getManagedPeripheralSets.queryKey(),
    trpc.peripherals.getManagedPeripheralSet.queryKey(),
    managedPeripheralSetListQueryKey,
  ]);
};

export const invalidateActivePeripheralSetSelectorQueries = async (
  queryClient: QueryClient,
  trpc: PeripheralTRPC,
) => {
  await invalidateQueryKeys(queryClient, [
    trpc.peripherals.getPeripheralSets.queryKey(),
    trpc.peripherals.getAvailablePeripheralSets.queryKey(),
  ]);
};

export const invalidatePeripheralUnitMutationQueries = async (
  queryClient: QueryClient,
  trpc: PeripheralTRPC,
) => {
  await Promise.all([
    invalidatePeripheralInventoryQueries(queryClient, trpc),
    invalidateManagedPeripheralSetQueries(queryClient, trpc),
  ]);
};

export const invalidatePeripheralSetActivityQueries = async (
  queryClient: QueryClient,
  trpc: PeripheralTRPC,
) => {
  await Promise.all([
    invalidatePeripheralInventoryQueries(queryClient, trpc),
    invalidateManagedPeripheralSetQueries(queryClient, trpc),
    invalidateActivePeripheralSetSelectorQueries(queryClient, trpc),
  ]);
};
