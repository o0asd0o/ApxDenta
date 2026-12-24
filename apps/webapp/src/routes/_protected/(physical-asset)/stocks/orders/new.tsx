import { createFileRoute } from '@tanstack/react-router';
import React from 'react';
import { z } from 'zod';

import LoadingCard from '@/components/LoaderCard';

const CreateStockOrder = React.lazy(
  () => import('@/features/stocks/orders/add/CreateStockOrder'),
);

const createStockOrderSearchSchema = z.object({
  stockId: z.string().uuid().optional().catch(undefined),
});

export const Route = createFileRoute(
  '/_protected/(physical-asset)/stocks/orders/new',
)({
  validateSearch: createStockOrderSearchSchema,
  component: CreateStockOrder,
  pendingComponent: () => (
    <div className="flex h-[500px] w-full items-center justify-center">
      <LoadingCard />
    </div>
  ),
});
