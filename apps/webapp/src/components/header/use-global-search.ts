import { useQuery } from '@tanstack/react-query';
import { useCallback, useMemo } from 'react';

import { useDebouncedValue } from '@/hooks/use-debounced-value';
import { useTRPC } from '@/lib/trpc';

export type GlobalSearchEntityHit = {
  id: string;
  title: string;
  subtitle: string;
  kind: 'patient' | 'staff' | 'treatment' | 'stock' | 'peripheral';
};

export type GlobalSearchEntityGroup = {
  id: string;
  heading: string;
  items: readonly GlobalSearchEntityHit[];
};

export type GlobalSearchEntityNavigation =
  | { to: '/patients/$patientId'; params: { patientId: string } }
  | { to: '/staff-list/$staffId'; params: { staffId: string } }
  | { to: '/treatments/$treatmentId'; params: { treatmentId: string } }
  | { to: '/stocks' }
  | { to: '/peripherals' };

export const getEntityNavigation = (
  entity: GlobalSearchEntityHit,
): GlobalSearchEntityNavigation => {
  if (entity.kind === 'patient') {
    return { to: '/patients/$patientId', params: { patientId: entity.id } };
  }

  if (entity.kind === 'staff') {
    return { to: '/staff-list/$staffId', params: { staffId: entity.id } };
  }

  if (entity.kind === 'treatment') {
    return {
      to: '/treatments/$treatmentId',
      params: { treatmentId: entity.id },
    };
  }

  if (entity.kind === 'stock') {
    return { to: '/stocks' };
  }

  return { to: '/peripherals' };
};

export type UseGlobalSearchOptions = {
  query: string;
  enabled: boolean;
  includeOwnerEntities: boolean;
};

const SEARCH_RESULT_LIMIT = 5;
const MIN_SERVER_SEARCH_LENGTH = 2;

export const useGlobalSearch = (options: UseGlobalSearchOptions) => {
  const { query, enabled, includeOwnerEntities } = options;
  const trpc = useTRPC();

  const trimmed = query.trim();
  const debouncedQuery = useDebouncedValue(trimmed, 220);

  const shouldFetch =
    enabled && debouncedQuery.length >= MIN_SERVER_SEARCH_LENGTH;

  const patientsQuery = useQuery({
    ...trpc.patients.getAllPatients.queryOptions({
      search: debouncedQuery,
      page: 1,
      perPage: SEARCH_RESULT_LIMIT,
      excludeTotalCount: true,
    }),
    enabled: shouldFetch,
    staleTime: 30_000,
    retry: false,
  });

  const doctorsQuery = useQuery({
    ...trpc.staffs.getAllStaffs.queryOptions({
      type: 'DOCTOR',
      search: debouncedQuery,
      page: 1,
      perPage: SEARCH_RESULT_LIMIT,
      excludeTotalCount: true,
    }),
    enabled: shouldFetch,
    staleTime: 30_000,
    retry: false,
  });

  const staffQuery = useQuery({
    ...trpc.staffs.getAllStaffs.queryOptions({
      type: 'STAFF',
      search: debouncedQuery,
      page: 1,
      perPage: SEARCH_RESULT_LIMIT,
      excludeTotalCount: true,
    }),
    enabled: shouldFetch,
    staleTime: 30_000,
    retry: false,
  });

  const treatmentsQuery = useQuery({
    ...trpc.treatments.getAllTreatments.queryOptions({
      status: 'ACTIVE',
      search: debouncedQuery,
      page: 1,
      perPage: SEARCH_RESULT_LIMIT,
      excludeTotalCount: true,
    }),
    enabled: shouldFetch,
    staleTime: 30_000,
    retry: false,
  });

  const stocksQuery = useQuery({
    ...trpc.stocks.getStocks.queryOptions({
      search: debouncedQuery,
      page: 1,
      perPage: SEARCH_RESULT_LIMIT,
      excludeTotalCount: true,
    }),
    enabled: shouldFetch && includeOwnerEntities,
    staleTime: 30_000,
    retry: false,
  });

  const peripheralsQuery = useQuery({
    ...trpc.peripherals.getPeripheralProducts.queryOptions({
      search: debouncedQuery,
      page: 1,
      perPage: SEARCH_RESULT_LIMIT,
      excludeTotalCount: true,
    }),
    enabled: shouldFetch && includeOwnerEntities,
    staleTime: 30_000,
    retry: false,
  });

  const patients = useMemo<GlobalSearchEntityHit[]>(() => {
    if (!shouldFetch) return [];

    return (patientsQuery.data?.data ?? []).map((patient) => ({
      id: patient.id,
      title: `${patient.firstName} ${patient.lastName}`.trim(),
      subtitle: patient.email || patient.phoneNumber || 'Patient record',
      kind: 'patient' as const,
    }));
  }, [shouldFetch, patientsQuery.data?.data]);

  const staff = useMemo<GlobalSearchEntityHit[]>(() => {
    if (!shouldFetch) return [];

    const combined = [
      ...(doctorsQuery.data?.data ?? []),
      ...(staffQuery.data?.data ?? []),
    ];

    const uniqueById = new Map<string, (typeof combined)[number]>();

    for (const member of combined) {
      if (!uniqueById.has(member.id)) {
        uniqueById.set(member.id, member);
      }
    }

    return Array.from(uniqueById.values())
      .slice(0, SEARCH_RESULT_LIMIT)
      .map((member) => ({
        id: member.id,
        title: `${member.firstName} ${member.lastName}`.trim(),
        subtitle:
          member.type === 'DOCTOR'
            ? member.specialistRecord?.title || 'Doctor'
            : 'Staff',
        kind: 'staff' as const,
      }));
  }, [shouldFetch, doctorsQuery.data?.data, staffQuery.data?.data]);

  const treatments = useMemo<GlobalSearchEntityHit[]>(() => {
    if (!shouldFetch) return [];

    return (treatmentsQuery.data?.data ?? []).map((treatment) => ({
      id: treatment.id,
      title: treatment.name,
      subtitle: treatment.category || 'Treatment',
      kind: 'treatment' as const,
    }));
  }, [shouldFetch, treatmentsQuery.data?.data]);

  const stocks = useMemo<GlobalSearchEntityHit[]>(() => {
    if (!shouldFetch || !includeOwnerEntities) return [];

    return (stocksQuery.data?.data ?? []).map((stock) => ({
      id: stock.id,
      title: stock.name,
      subtitle: stock.sku ? `SKU ${stock.sku}` : 'Stock item',
      kind: 'stock' as const,
    }));
  }, [shouldFetch, includeOwnerEntities, stocksQuery.data?.data]);

  const peripherals = useMemo<GlobalSearchEntityHit[]>(() => {
    if (!shouldFetch || !includeOwnerEntities) return [];

    return (peripheralsQuery.data?.data ?? []).map((peripheral) => ({
      id: peripheral.id,
      title: peripheral.name,
      subtitle: peripheral.sku ? `SKU ${peripheral.sku}` : 'Peripheral',
      kind: 'peripheral' as const,
    }));
  }, [shouldFetch, includeOwnerEntities, peripheralsQuery.data?.data]);

  const isDebouncing =
    enabled &&
    trimmed.length >= MIN_SERVER_SEARCH_LENGTH &&
    trimmed !== debouncedQuery;

  const isFetchingAny =
    patientsQuery.isFetching ||
    doctorsQuery.isFetching ||
    staffQuery.isFetching ||
    treatmentsQuery.isFetching ||
    (includeOwnerEntities &&
      (stocksQuery.isFetching || peripheralsQuery.isFetching));

  const hasError =
    shouldFetch &&
    (patientsQuery.isError ||
      doctorsQuery.isError ||
      staffQuery.isError ||
      treatmentsQuery.isError ||
      (includeOwnerEntities &&
        (stocksQuery.isError || peripheralsQuery.isError)));

  const retry = useCallback(() => {
    if (patientsQuery.isError) void patientsQuery.refetch();

    if (doctorsQuery.isError) void doctorsQuery.refetch();

    if (staffQuery.isError) void staffQuery.refetch();

    if (treatmentsQuery.isError) void treatmentsQuery.refetch();

    if (includeOwnerEntities) {
      if (stocksQuery.isError) void stocksQuery.refetch();

      if (peripheralsQuery.isError) void peripheralsQuery.refetch();
    }
  }, [
    patientsQuery,
    doctorsQuery,
    staffQuery,
    treatmentsQuery,
    stocksQuery,
    peripheralsQuery,
    includeOwnerEntities,
  ]);

  const entityGroups = useMemo<GlobalSearchEntityGroup[]>(() => {
    const groups: GlobalSearchEntityGroup[] = [
      { id: 'patients', heading: 'Patients', items: patients },
      { id: 'staff', heading: 'Doctors & Staff', items: staff },
      { id: 'treatments', heading: 'Treatments', items: treatments },
      { id: 'stocks', heading: 'Stocks', items: stocks },
      { id: 'peripherals', heading: 'Peripherals', items: peripherals },
    ];

    return groups.filter((group) => group.items.length > 0);
  }, [patients, staff, treatments, stocks, peripherals]);

  return {
    entityGroups,
    isSearching: isDebouncing || isFetchingAny,
    hasError,
    retry,
  };
};
