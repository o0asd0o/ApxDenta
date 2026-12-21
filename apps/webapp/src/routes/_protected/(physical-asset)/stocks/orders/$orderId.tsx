import { createFileRoute } from '@tanstack/react-router';
import React from 'react';

import LoadingCard from '@/components/LoaderCard';

const ReviewStockOrder = React.lazy(
  () => import('@/features/stocks/orders/view/ReviewStockOrder'),
);

export const Route = createFileRoute(
  '/_protected/(physical-asset)/stocks/orders/$orderId',
)({
  component: ReviewStockOrder,
  pendingComponent: () => (
    <div className="flex h-[500px] w-full items-center justify-center">
      <LoadingCard />
    </div>
  ),
});
