import { useEffect, useMemo, useState } from 'react';

import type { PaginationState } from '@/components/__types';

export const useReportPagination = <T>(
  rows: T[],
  resetKey: string,
  initialPageSize = 10,
) => {
  const [pagination, setPagination] = useState<PaginationState>({
    current: 1,
    pageSize: initialPageSize,
  });

  const [mobileVisibleCount, setMobileVisibleCount] = useState(initialPageSize);

  useEffect(() => {
    setPagination((prev) =>
      prev.current === 1 ? prev : { ...prev, current: 1 },
    );
    setMobileVisibleCount(initialPageSize);
  }, [resetKey, initialPageSize]);

  const totalPages = Math.max(1, Math.ceil(rows.length / pagination.pageSize));
  const safeCurrent = Math.min(pagination.current, totalPages);

  const pageRows = useMemo(() => {
    const start = (safeCurrent - 1) * pagination.pageSize;

    return rows.slice(start, start + pagination.pageSize);
  }, [rows, safeCurrent, pagination.pageSize]);

  const mobileRows = useMemo(
    () => rows.slice(0, mobileVisibleCount),
    [rows, mobileVisibleCount],
  );

  const loadMoreMobile = () => {
    setMobileVisibleCount((count) => count + initialPageSize);
  };

  return {
    pageRows,
    mobileRows,
    hasMoreMobile: mobileVisibleCount < rows.length,
    loadMoreMobile,
    totalCount: rows.length,
    pagination: {
      state: { current: safeCurrent, pageSize: pagination.pageSize },
      setState: setPagination,
    },
  };
};
