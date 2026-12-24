import { Loader, Separator, Skeleton } from '@repo/ui/components';
import type React from 'react';
import InfiniteScroll from 'react-infinite-scroll-component';

import ReportEmptyState from './ReportEmptyState';
import ReportErrorState from './ReportErrorState';

type Props = {
  itemCount: number;
  hasMore: boolean;
  isLoading: boolean;
  isError: boolean;
  errorMessage: string;
  emptyTitle: string;
  emptyDescription: string;
  hasActiveFilters: boolean;
  onClearFilters: () => void;
  onLoadMore: () => void;
  onRetry: () => void;
  children: React.ReactNode;
};

const ReportInfiniteList: React.FC<Props> = ({
  itemCount,
  hasMore,
  isLoading,
  isError,
  errorMessage,
  emptyTitle,
  emptyDescription,
  hasActiveFilters,
  onClearFilters,
  onLoadMore,
  onRetry,
  children,
}) => {
  if (isLoading) {
    return (
      <div className="space-y-3">
        <Skeleton className="h-24 w-full rounded-lg" />
        <Skeleton className="h-24 w-full rounded-lg" />
        <Skeleton className="h-24 w-full rounded-lg" />
      </div>
    );
  }

  if (isError && itemCount === 0) {
    return <ReportErrorState message={errorMessage} onRetry={onRetry} />;
  }

  if (itemCount === 0) {
    return (
      <ReportEmptyState
        title={emptyTitle}
        description={emptyDescription}
        actionLabel={hasActiveFilters ? 'Clear filters' : undefined}
        onAction={hasActiveFilters ? onClearFilters : undefined}
      />
    );
  }

  return (
    <InfiniteScroll
      dataLength={itemCount}
      next={onLoadMore}
      hasMore={hasMore}
      loader={
        <div className="flex h-16 items-center justify-center">
          <Loader className="[&>svg]:size-8 [&>svg]:text-slate-400" />
        </div>
      }
      endMessage={
        <div className="relative mt-6 mb-2 flex items-center justify-center overflow-hidden">
          <Separator />
          <div className="whitespace-nowrap bg-white px-4 text-center text-xs text-slate-600">
            Nothing follows
          </div>
          <Separator />
        </div>
      }
      pullDownToRefresh={false}
    >
      <div className="space-y-3">{children}</div>
    </InfiniteScroll>
  );
};

export default ReportInfiniteList;
