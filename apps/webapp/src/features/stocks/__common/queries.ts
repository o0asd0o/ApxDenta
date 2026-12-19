import type { QueryClient } from '@tanstack/react-query';

export const stockListQueryKey = ['stockList'] as const;
export const stockDetailQueryKey = ['stockDetail'] as const;
export const stockVendorOptionsQueryKey = ['stockVendorOptions'] as const;
export const stockOrderListQueryKey = ['stockOrderList'] as const;
export const stockOrderDetailQueryKey = ['stockOrderDetail'] as const;
export const stockOrderReviewQueryKey = ['stockOrderReview'] as const;

const invalidateStockQueryKeys = async (
  queryClient: QueryClient,
  queryKeys: ReadonlyArray<readonly unknown[]>,
) => {
  await Promise.all(
    queryKeys.map((queryKey) =>
      queryClient.invalidateQueries({
        queryKey,
      }),
    ),
  );
};

export const invalidateStockListQueries = async (
  queryClient: QueryClient,
  additionalQueryKeys: ReadonlyArray<readonly unknown[]> = [],
) => {
  await invalidateStockQueryKeys(queryClient, [
    stockListQueryKey,
    stockVendorOptionsQueryKey,
    ...additionalQueryKeys,
  ]);
};

export const invalidateStockDetailQueries = async (
  queryClient: QueryClient,
  additionalQueryKeys: ReadonlyArray<readonly unknown[]> = [],
) => {
  await invalidateStockQueryKeys(queryClient, [
    stockDetailQueryKey,
    ...additionalQueryKeys,
  ]);
};

export const invalidateStockOrderQueries = async (
  queryClient: QueryClient,
  additionalQueryKeys: ReadonlyArray<readonly unknown[]> = [],
) => {
  await invalidateStockQueryKeys(queryClient, [
    stockOrderListQueryKey,
    stockOrderDetailQueryKey,
    stockOrderReviewQueryKey,
    ...additionalQueryKeys,
  ]);
};

export const invalidateStocksFeatureQueries = async (
  queryClient: QueryClient,
  additionalQueryKeys: ReadonlyArray<readonly unknown[]> = [],
) => {
  await Promise.all([
    invalidateStockListQueries(queryClient, additionalQueryKeys),
    invalidateStockDetailQueries(queryClient, additionalQueryKeys),
    invalidateStockOrderQueries(queryClient, additionalQueryKeys),
  ]);
};
