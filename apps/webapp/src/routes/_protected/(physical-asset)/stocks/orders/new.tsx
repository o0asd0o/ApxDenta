import LoadingCard from '@/components/LoaderCard';
import { createFileRoute } from '@tanstack/react-router';
import React from 'react';

const CreateStockOrder = React.lazy(() => import('@/features/stocks/orders/add/CreateStockOrder'));

export const Route = createFileRoute('/_protected/(physical-asset)/stocks/orders/new')({
  component: CreateStockOrder,
  pendingComponent: () => (
    <div className="flex h-[500px] w-full items-center justify-center">
      <LoadingCard />
    </div>
  ),
});