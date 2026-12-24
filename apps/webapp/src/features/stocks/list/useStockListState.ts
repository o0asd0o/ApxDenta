import { useNavigate, useSearch } from '@tanstack/react-router';
import type { SortingState } from '@tanstack/react-table';
import { debounce } from 'lodash';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import type { PaginationState } from '@/components/__types';

import type { StockListFilterType } from '../__types';

const ORDERABLE_FIELDS = [
  'name',
  'category',
  'sku',
  'vendor',
  'assetValue',
  'quantity',
  'status',
  'createdAt',
  'updatedAt',
] as const;

const isOrderableField = (
  field: string,
): field is (typeof ORDERABLE_FIELDS)[number] => {
  return (ORDERABLE_FIELDS as readonly string[]).includes(field);
};

export const useStockListState = () => {
  const navigate = useNavigate();

  const urlStatusIn = useSearch({
    strict: false,
    select: (search) => search.statusIn,
  });

  const [pagination, setPagination] = useState<PaginationState>({
    current: 1,
    pageSize: 10,
  });

  const [filters, setFilters] = useState<Omit<StockListFilterType, 'statusIn'>>(
    {},
  );

  const [searchInput, setSearchInput] = useState<string>('');
  const [sorting, setSorting] = useState<SortingState>([]);

  const statusInKey = urlStatusIn?.join(',') ?? '';
  const prevStatusInKeyRef = useRef(statusInKey);

  useEffect(() => {
    if (prevStatusInKeyRef.current === statusInKey) return;

    prevStatusInKeyRef.current = statusInKey;
    setPagination((prev) => ({ ...prev, current: 1 }));
  }, [statusInKey]);

  const activeFilters = useMemo<StockListFilterType>(
    () => ({ ...filters, statusIn: urlStatusIn }),
    [filters, urlStatusIn],
  );

  const handleSearchChange = useCallback(
    debounce((value: string) => {
      setFilters((prev) => ({ ...prev, search: value }));
      setPagination((prev) => ({ ...prev, current: 1 }));
    }, 300),
    [],
  );

  const onSearch = (value: string) => {
    setSearchInput(value);
    handleSearchChange(value);
  };

  const onFilterVendor = (vendorId: string) => {
    setFilters((prev) => ({ ...prev, vendorId }));
    setPagination((prev) => ({ ...prev, current: 1 }));
  };

  const applyFilters = (next: StockListFilterType) => {
    setFilters({
      search: searchInput,
      categoryIn: next.categoryIn,
      vendorId: next.vendorId,
    });
    void navigate({
      to: '/stocks',
      search: next.statusIn?.length ? { statusIn: next.statusIn } : {},
      replace: true,
    });
    setPagination((prev) => ({ ...prev, current: 1 }));
  };

  const sort = sorting[0];
  const orderByField = sort && isOrderableField(sort.id) ? sort.id : null;

  const baseQueryInput = {
    search: activeFilters.search,
    categoryIn: activeFilters.categoryIn,
    statusIn: activeFilters.statusIn,
    vendorId: activeFilters.vendorId,
    perPage: pagination.pageSize,
    page: pagination.current,
  };

  const queryInput = orderByField
    ? {
        ...baseQueryInput,
        orderBy: {
          field: orderByField,
          direction: sort?.desc ? ('desc' as const) : ('asc' as const),
        },
      }
    : baseQueryInput;

  const hasFilters = Boolean(
    activeFilters.statusIn?.length ||
    activeFilters.categoryIn?.length ||
    activeFilters.vendorId,
  );

  return {
    activeFilters,
    applyFilters,
    hasFilters,
    onFilterVendor,
    onSearch,
    pagination,
    queryInput,
    searchInput,
    setPagination,
    setSorting,
    sorting,
  };
};
