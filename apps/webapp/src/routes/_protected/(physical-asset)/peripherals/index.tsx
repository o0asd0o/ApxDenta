import LoadingCard from '@/components/LoaderCard';
import { createFileRoute } from '@tanstack/react-router';
import React from 'react';

const Peripherals = React.lazy(() => import('@/features/peripherals/Peripherals'));

export const Route = createFileRoute('/_protected/(physical-asset)/peripherals/')({
  component: Peripherals,
  pendingComponent: () => (
    <div className="flex h-[500px] w-full items-center justify-center">
      <LoadingCard />
    </div>
  ),
});
