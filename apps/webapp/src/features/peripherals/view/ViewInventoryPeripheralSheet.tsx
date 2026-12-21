'use client';

import { Skeleton } from '@repo/ui/components';
import { useQuery } from '@tanstack/react-query';
import type React from 'react';

import { DialogDrawer } from '@/components/dialog/DialogDrawer';
import { useTRPC } from '@/lib/trpc';

import { usePeripheralViewSheetVisibility } from '../__common/context/context';
import ViewBody from './ViewBody';

const ViewInventoryPeripheralSheet: React.FC = () => {
  const [open, setOpen, productId] = usePeripheralViewSheetVisibility();
  const trpc = useTRPC();

  const { data, isLoading, isError } = useQuery({
    ...trpc.peripherals.getPeripheralProductView.queryOptions({
      id: productId ?? '',
    }),
    enabled: open && Boolean(productId),
  });

  return (
    <DialogDrawer open={open} setOpen={setOpen} title="Peripheral details">
      {isLoading ? (
        <div className="space-y-5" aria-busy="true">
          <Skeleton className="h-14 w-full" />
          <Skeleton className="h-48 w-full" />
          <Skeleton className="h-32 w-full" />
        </div>
      ) : isError || !data?.data ? (
        <p role="alert" className="text-sm text-destructive">
          Could not load this peripheral. Close the sheet and try again.
        </p>
      ) : (
        <ViewBody view={data.data} />
      )}
    </DialogDrawer>
  );
};

export default ViewInventoryPeripheralSheet;
