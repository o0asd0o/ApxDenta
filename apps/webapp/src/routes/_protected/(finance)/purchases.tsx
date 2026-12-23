import { createFileRoute } from '@tanstack/react-router';
import React from 'react';

import LoadingCard from '@/components/LoaderCard';

const Purchases = React.lazy(() => import('@/features/purchases/Purchases'));

export const Route = createFileRoute('/_protected/(finance)/purchases')({
  component: Purchases,
  pendingComponent: () => (
    <div className="flex h-[500px] w-full items-center justify-center">
      <LoadingCard />
    </div>
  ),
});
