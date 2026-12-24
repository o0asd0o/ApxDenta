import type { GlobalSearchGroup, GlobalSearchHit } from '@repo/schemas';
import { useQuery } from '@tanstack/react-query';
import { useCallback, useMemo } from 'react';

import { useDebouncedValue } from '@/hooks/use-debounced-value';
import { useTRPC } from '@/lib/trpc';

export type GlobalSearchEntityHit = GlobalSearchHit;

export type GlobalSearchEntityGroup = GlobalSearchGroup;

export type GlobalSearchEntityNavigation =
  | { to: '/patients/$patientId'; params: { patientId: string } }
  | { to: '/staff-list/$staffId'; params: { staffId: string } }
  | { to: '/bills/$billId'; params: { billId: string } }
  | {
      to: '/reservations';
      search?: { patientId?: string; doctorId?: string };
    }
  | { to: '/treatments/$treatmentId'; params: { treatmentId: string } }
  | { to: '/stocks' }
  | { to: '/stocks/orders/$orderId'; params: { orderId: string } }
  | {
      to: '/peripherals/inventory/$peripheralId/edit';
      params: { peripheralId: string };
    }
  | {
      to: '/peripherals/peripheral-sets/$peripheralSetId/edit';
      params: { peripheralSetId: string };
    }
  | { to: '/expenses' }
  | { to: '/purchases' }
  | { to: '/accounts' }
  | { to: '/payment-methods' };

export const getEntityNavigation = (
  entity: GlobalSearchEntityHit,
): GlobalSearchEntityNavigation => {
  switch (entity.kind) {
    case 'patient':
      return { to: '/patients/$patientId', params: { patientId: entity.id } };
    case 'doctor':
    case 'staff':
      return { to: '/staff-list/$staffId', params: { staffId: entity.id } };
    case 'bill':
      return { to: '/bills/$billId', params: { billId: entity.id } };
    case 'reservation':
      return {
        to: '/reservations',
        search: {
          patientId: entity.patientId,
          doctorId: entity.doctorId,
        },
      };
    case 'treatment':
      return {
        to: '/treatments/$treatmentId',
        params: { treatmentId: entity.id },
      };
    case 'stock':
      return { to: '/stocks' };
    case 'stockOrder':
      return { to: '/stocks/orders/$orderId', params: { orderId: entity.id } };
    case 'peripheral':
      return {
        to: '/peripherals/inventory/$peripheralId/edit',
        params: { peripheralId: entity.id },
      };
    case 'peripheralSet':
      return {
        to: '/peripherals/peripheral-sets/$peripheralSetId/edit',
        params: { peripheralSetId: entity.id },
      };
    case 'expense':
      return { to: '/expenses' };
    case 'purchase':
    case 'vendor':
      return { to: '/purchases' };
    case 'clinicAccount':
      return { to: '/accounts' };
    case 'paymentMethod':
      return { to: '/payment-methods' };
  }
};

export type UseGlobalSearchOptions = {
  query: string;
  enabled: boolean;
};

const SEARCH_RESULT_LIMIT = 5;
const MIN_SERVER_SEARCH_LENGTH = 2;

export const useGlobalSearch = (options: UseGlobalSearchOptions) => {
  const { query, enabled } = options;
  const trpc = useTRPC();

  const trimmed = query.trim();
  const debouncedQuery = useDebouncedValue(trimmed, 220);

  const shouldFetch =
    enabled &&
    trimmed.length >= MIN_SERVER_SEARCH_LENGTH &&
    debouncedQuery.length >= MIN_SERVER_SEARCH_LENGTH;

  const searchQuery = useQuery({
    ...trpc.search.global.queryOptions({
      query: debouncedQuery,
      limitPerGroup: SEARCH_RESULT_LIMIT,
    }),
    enabled: shouldFetch,
    staleTime: 30_000,
    retry: false,
  });

  const entityGroups = useMemo<GlobalSearchEntityGroup[]>(() => {
    if (!shouldFetch) {
      return [];
    }

    return searchQuery.data?.data.groups ?? [];
  }, [shouldFetch, searchQuery.data?.data.groups]);

  const isDebouncing =
    enabled &&
    trimmed.length >= MIN_SERVER_SEARCH_LENGTH &&
    trimmed !== debouncedQuery;

  const retry = useCallback(() => {
    void searchQuery.refetch();
  }, [searchQuery]);

  return {
    entityGroups,
    isSearching: isDebouncing || searchQuery.isFetching,
    hasError: shouldFetch && searchQuery.isError,
    retry,
  };
};
