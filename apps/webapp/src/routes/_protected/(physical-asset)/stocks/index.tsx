import LoadingCard from '@/components/LoaderCard';
import { createFileRoute } from '@tanstack/react-router';
import React from 'react';

const StockList = React.lazy(() => import('@/features/stocks/list/StockList'));

export const Route = createFileRoute('/_protected/(physical-asset)/stocks/')({
  component: StockList,
  pendingComponent: () => (
    <div className="flex h-[500px] w-full items-center justify-center">
      <LoadingCard />
    </div>
  ),
});