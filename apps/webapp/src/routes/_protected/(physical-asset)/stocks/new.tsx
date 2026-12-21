import { createFileRoute } from '@tanstack/react-router';
import React from 'react';

import LoadingCard from '@/components/LoaderCard';

const CreateStock = React.lazy(
  () => import('@/features/stocks/add/CreateStock'),
);

export const Route = createFileRoute('/_protected/(physical-asset)/stocks/new')(
  {
    component: CreateStock,
    pendingComponent: () => (
      <div className="flex h-[500px] w-full items-center justify-center">
        <LoadingCard />
      </div>
    ),
  },
);
