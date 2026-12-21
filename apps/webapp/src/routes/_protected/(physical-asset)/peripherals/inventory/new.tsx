import { createFileRoute, useRouter } from '@tanstack/react-router';
import React from 'react';

import LoadingCard from '@/components/LoaderCard';
import { InventoryProductForm } from '@/features/peripherals/add/InventoryProductForm';

const InventoryCreatePage = () => {
  const router = useRouter();

  return (
    <div className="flex flex-1 flex-col gap-6 px-5 py-5 md:px-6 md:py-6">
      <React.Suspense
        fallback={
          <div className="flex h-[500px] w-full items-center justify-center">
            <LoadingCard />
          </div>
        }
      >
        <InventoryProductForm
          mode="create"
          onAfterSave={() => {
            void router.navigate({ to: '/peripherals' });
          }}
        />
      </React.Suspense>
    </div>
  );
};

export const Route = createFileRoute(
  '/_protected/(physical-asset)/peripherals/inventory/new',
)({
  component: InventoryCreatePage,
});
