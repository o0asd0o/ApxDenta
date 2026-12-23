'use client';

import { Button, Skeleton } from '@repo/ui/components';
import { useQuery } from '@tanstack/react-query';
import { Pencil, Wallet } from 'lucide-react';
import type React from 'react';

import { DialogDrawer } from '@/components/dialog/DialogDrawer';
import { useSheetDismiss } from '@/components/dialog/use-sheet-dismiss';
import { useTRPC } from '@/lib/trpc';

import type { PurchaseRow } from '../__types';
import PurchaseDetailBody from './PurchaseDetailBody';

type Props = {
  purchaseId: string;
  canUpdate: boolean;
  onEdit: (purchase: PurchaseRow) => void;
  onPay: (purchase: PurchaseRow) => void;
  onCancel: (purchase: PurchaseRow) => void;
  onClose: () => void;
};

const PurchaseDetailDrawer: React.FC<Props> = ({
  purchaseId,
  canUpdate,
  onEdit,
  onPay,
  onCancel,
  onClose,
}) => {
  const trpc = useTRPC();
  const { drawerProps } = useSheetDismiss(onClose);

  const query = useQuery({
    ...trpc.purchases.getPurchase.queryOptions({ id: purchaseId }),
    gcTime: 0,
  });

  const purchase = query.data?.data;
  const canModify = Boolean(canUpdate && purchase?.status === 'UNPAID');

  return (
    <DialogDrawer
      {...drawerProps}
      title={purchase?.purchaseNumber ?? 'Purchase details'}
      contentClassName="bg-white text-[#233248]"
      headerAction={
        canModify && purchase ? (
          <Button
            variant="outline"
            aria-label="Edit purchase"
            className="mr-3 size-8 p-0 text-slate-500 hover:text-primary"
            onClick={() => onEdit(purchase)}
          >
            <Pencil className="size-4" />
          </Button>
        ) : undefined
      }
      footer={
        canModify && purchase ? (
          <div className="flex w-full items-center justify-between gap-2">
            <Button
              type="button"
              variant="outline"
              className="border-red-200 text-destructive hover:bg-red-50"
              onClick={() => onCancel(purchase)}
            >
              Cancel purchase
            </Button>
            <Button
              type="button"
              className="gap-1.5"
              onClick={() => onPay(purchase)}
            >
              <Wallet className="size-4" />
              Pay from account
            </Button>
          </div>
        ) : undefined
      }
    >
      {query.isPending && <Skeleton className="h-56" />}
      {query.isError && (
        <div role="alert" className="py-8 text-center text-sm text-destructive">
          Unable to load purchase details.
        </div>
      )}
      {purchase && <PurchaseDetailBody purchase={purchase} />}
    </DialogDrawer>
  );
};

export default PurchaseDetailDrawer;
