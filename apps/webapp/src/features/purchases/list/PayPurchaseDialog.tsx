'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  Input,
} from '@repo/ui/components';
import { useMutation } from '@tanstack/react-query';
import { Hash } from 'lucide-react';
import type React from 'react';
import { useEffect } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { toast } from 'sonner';

import { useTRPC } from '@/lib/trpc';

import { useRefreshPurchases } from '../__common/queries';
import { formatPurchaseCurrency } from '../__helpers';
import type { PurchaseAccountOption, SettlementTarget } from '../__types';
import { payFormSchema, type PayFormValues } from './purchase-form-schema';
import PurchaseAccountSelectField from './PurchaseAccountSelectField';

type Props = {
  target: SettlementTarget | null;
  accounts: PurchaseAccountOption[];
  onClose: () => void;
};

const PayPurchaseDialog: React.FC<Props> = ({ target, accounts, onClose }) => {
  const trpc = useTRPC();
  const refresh = useRefreshPurchases();

  const form = useForm<PayFormValues>({
    mode: 'onTouched',
    resolver: zodResolver(payFormSchema),
    defaultValues: {
      assetId: accounts[0]?.id ?? '',
      paymentReference: '',
    },
  });

  useEffect(() => {
    if (target) {
      form.reset({
        assetId: accounts[0]?.id ?? '',
        paymentReference: '',
      });
    }
  }, [target, accounts, form]);

  const assetId = useWatch({ control: form.control, name: 'assetId' });

  const payPurchase = useMutation(
    trpc.purchases.payPurchase.mutationOptions({
      onSuccess: async () => {
        await refresh();
        toast.success('Purchase paid', {
          description: 'Clinic account balance updated.',
        });
        onClose();
      },
      onError: (error) => toast.error(error.message),
    }),
  );

  const payStockOrder = useMutation(
    trpc.purchases.payStockOrder.mutationOptions({
      onSuccess: async () => {
        await refresh();
        toast.success('Stock order paid', {
          description: 'Clinic account balance updated.',
        });
        onClose();
      },
      onError: (error) => toast.error(error.message),
    }),
  );

  const pending = payPurchase.isPending || payStockOrder.isPending;
  const selectedAccount = accounts.find((account) => account.id === assetId);

  const insufficient =
    Boolean(selectedAccount && target) &&
    Number(selectedAccount?.currentAmount ?? 0) < (target?.amount ?? 0);

  const handleSubmit = form.handleSubmit((values) => {
    if (!target || pending || insufficient) return;

    const payload = {
      id: target.id,
      assetId: values.assetId,
      paymentReference: values.paymentReference?.trim() || undefined,
    };

    if (target.kind === 'purchase') {
      payPurchase.mutate(payload);
    } else {
      payStockOrder.mutate(payload);
    }
  });

  return (
    <Dialog open={Boolean(target)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[440px]">
        <DialogHeader>
          <DialogTitle>Record payment</DialogTitle>
          <DialogDescription>
            Deduct {formatPurchaseCurrency(target?.amount ?? 0)} for{' '}
            {target?.referenceNumber} from an active clinic account.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form className="flex flex-col gap-4 py-2" onSubmit={handleSubmit}>
            <div className="rounded-lg border bg-slate-50 px-3.5 py-3 text-sm">
              <div className="font-medium text-foreground">{target?.title}</div>
              <div className="mt-1 flex items-center justify-between text-xs text-muted-foreground">
                <span>{target?.referenceNumber}</span>
                <strong className="text-sm text-foreground tabular-nums">
                  {formatPurchaseCurrency(target?.amount ?? 0)}
                </strong>
              </div>
            </div>
            <FormField
              control={form.control}
              name="assetId"
              render={({ field, fieldState }) => (
                <PurchaseAccountSelectField
                  value={field.value}
                  onValueChange={field.onChange}
                  hasError={fieldState.invalid}
                  accounts={accounts}
                  insufficient={insufficient}
                />
              )}
            />
            <FormField
              control={form.control}
              name="paymentReference"
              render={({ field, fieldState }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>Reference number</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Enter check #, transfer ref, or OR #"
                      icon={<Hash className="size-4" />}
                      hasError={fieldState.invalid}
                      value={field.value ?? ''}
                      onChange={(event) => field.onChange(event.target.value)}
                      onBlur={field.onBlur}
                      name={field.name}
                      ref={field.ref}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter className="pt-2">
              <Button
                type="button"
                variant="ghost"
                className="min-w-[100px]"
                disabled={pending}
                onClick={onClose}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                className="min-w-[120px]"
                isLoading={pending}
                disabled={insufficient || accounts.length === 0}
              >
                Confirm payment
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export default PayPurchaseDialog;
