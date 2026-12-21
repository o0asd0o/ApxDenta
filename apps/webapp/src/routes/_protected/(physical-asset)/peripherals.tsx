import { createFileRoute } from '@tanstack/react-router';
import { lazy } from 'react';

import LoadingCard from '@/components/LoaderCard';

export const Route = createFileRoute(
  '/_protected/(physical-asset)/peripherals',
)({
  component: lazy(() => import('@/features/peripherals/Peripherals')),
  pendingComponent: () => (
    <div className="flex h-[500px] w-full items-center justify-center">
      <LoadingCard />
    </div>
  ),
});
