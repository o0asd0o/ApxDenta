import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';

import { useTRPC } from '@/lib/trpc';

import type { SettlementTarget } from '../__types';
import { useRefreshPurchases } from './queries';

type SettlementPayload = {
  id: string;
  assetId: string;
  paymentReference?: string;
};

export function useSettlePurchase(onSettled: () => void) {
  const trpc = useTRPC();
  const refresh = useRefreshPurchases();

  const onSuccess = (title: string) => async () => {
    await refresh();
    toast.success(title, {
      description: 'Clinic account balance updated.',
    });
    onSettled();
  };

  const payPurchase = useMutation(
    trpc.purchases.payPurchase.mutationOptions({
      onSuccess: onSuccess('Purchase paid'),
      onError: (error) => toast.error(error.message),
    }),
  );

  const payStockOrder = useMutation(
    trpc.purchases.payStockOrder.mutationOptions({
      onSuccess: onSuccess('Stock order paid'),
      onError: (error) => toast.error(error.message),
    }),
  );

  const payEquipmentPurchase = useMutation(
    trpc.purchases.payEquipmentPurchase.mutationOptions({
      onSuccess: onSuccess('Equipment paid'),
      onError: (error) => toast.error(error.message),
    }),
  );

  const pending =
    payPurchase.isPending ||
    payStockOrder.isPending ||
    payEquipmentPurchase.isPending;

  const settle = (
    kind: SettlementTarget['kind'],
    payload: SettlementPayload,
  ) => {
    if (kind === 'purchase') {
      payPurchase.mutate(payload);
    } else if (kind === 'stockOrder') {
      payStockOrder.mutate(payload);
    } else {
      payEquipmentPurchase.mutate(payload);
    }
  };

  return { pending, settle };
}
