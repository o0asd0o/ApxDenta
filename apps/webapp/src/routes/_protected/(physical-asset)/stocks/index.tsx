import { stockStatusSchema } from '@repo/schemas';
import { createFileRoute } from '@tanstack/react-router';
import React from 'react';
import { z } from 'zod';

import LoadingCard from '@/components/LoaderCard';

const StockList = React.lazy(() => import('@/features/stocks/list/StockList'));

const stocksSearchSchema = z.object({
  statusIn: z
    .union([z.array(stockStatusSchema), stockStatusSchema])
    .transform((value) => {
      const items = Array.isArray(value) ? value : [value];
      const unique = [...new Set(items)];

      return unique.length > 0 ? unique : undefined;
    })
    .optional()
    .catch(undefined),
});

export const Route = createFileRoute('/_protected/(physical-asset)/stocks/')({
  validateSearch: stocksSearchSchema,
  component: StockList,
  pendingComponent: () => (
    <div className="flex h-[500px] w-full items-center justify-center">
      <LoadingCard />
    </div>
  ),
});
