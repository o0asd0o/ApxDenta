'use client';

import { DataTable } from '@/components/data-table/DataTable';
import { useTRPC } from '@/lib/trpc';
import {
  createStockOrderPdf,
  formatStockOrderDate,
  formatStockOrderStatus,
} from '@repo/domain/stock-order';
import { Button, V2 } from '@repo/ui/components';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useParams } from '@tanstack/react-router';
import { Building2, ChevronLeft, Download, MoreVertical } from 'lucide-react';
import { type FC, useState } from 'react';
import { toast } from 'sonner';
import { getStockOrderItemColumns } from '../../__columns';
import {
  calculateStockOrderTotals,
  formatStockCurrency,
} from '../../__helpers';
import { SendStockOrderDialog } from './SendStockOrderDialog';

const ReviewStockOrder: FC = () => {
  const [downloading, setDownloading] = useState(false);
  const trpc = useTRPC();
  const queryClient = useQueryClient();
  const { orderId } = useParams({
    from: '/_protected/(physical-asset)/stocks/orders/$orderId',
  });

  const { data: orderData, isLoading } = useQuery(
    trpc.stocks.getStockOrder.queryOptions({ id: orderId }),
  );

  const order = orderData?.data;

  const refreshOrders = () =>
    Promise.all([
      queryClient.invalidateQueries({
        queryKey: trpc.stocks.getStockOrder.queryKey({ id: orderId }),
      }),
      queryClient.invalidateQueries({
        queryKey: trpc.stocks.getStockOrders.queryKey(),
        refetchType: 'all',
      }),
    ]);

  const markSentMutation = useMutation(
    trpc.stocks.markStockOrderSent.mutationOptions({
      onError: (error) => toast.error(error.message),
      onSuccess: refreshOrders,
    }),
  );

  const cancelMutation = useMutation(
    trpc.stocks.cancelStockOrder.mutationOptions({
      onError: (error) => toast.error(error.message),
      onSuccess: refreshOrders,
    }),
  );

  const handleMarkSent = () => {
    markSentMutation.mutate({ id: orderId, status: 'SENT' });
  };

  const handleCancel = () => {
    if (!window.confirm('Cancel this stock order?')) return;
    cancelMutation.mutate({ id: orderId, status: 'CANCELLED' });
  };

  if (isLoading) {
    return (
      <div className="flex h-[500px] w-full items-center justify-center">
        <div className="text-muted-foreground">Loading order...</div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="flex h-[500px] w-full items-center justify-center">
        <div className="text-muted-foreground">Order not found</div>
      </div>
    );
  }

  const items = order.items ?? [];
  const totals = calculateStockOrderTotals(items);

  const vendor = order.vendor;
  const date = formatStockOrderDate(order.createdAt);
  const status = formatStockOrderStatus(order);
  const download = async () => {
    setDownloading(true);
    try {
      const pdf = await createStockOrderPdf(order);
      await pdf.download(`${order.orderNumber}.pdf`);
    } catch {
      toast.error('Unable to download the order PDF. Please try again.');
    } finally {
      setDownloading(false);
    }
  };
  const pending = markSentMutation.isPending || cancelMutation.isPending;
  return (
    <div className="mx-auto flex w-full max-w-[940px] flex-col gap-7 px-5 py-8 sm:px-8">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Button
            variant="light"
            className="size-8 rounded-full bg-muted p-0"
            asChild
          >
            <Link to="/stocks" aria-label="Back to stocks">
              <ChevronLeft className="size-4" />
            </Link>
          </Button>
          <h1 className="text-xl font-semibold">Review Order</h1>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button
            variant="outline"
            className="gap-2 border-border text-primary"
            title="Download PDF"
            isLoading={downloading}
            loadingText="Preparing PDF…"
            onClick={download}
          >
            <Download className="size-4" />
            Download
          </Button>
          {order.status !== 'CANCELLED' && vendor?.email?.trim() && (
            <SendStockOrderDialog
              key={`${orderId}:${vendor.email}:${order.sentAt}`}
              orderId={orderId}
              orderNumber={order.orderNumber}
              email={vendor.email.trim()}
              sentAt={order.sentAt}
              disabled={pending}
              onSent={refreshOrders}
            />
          )}
          {(order.status === 'REVIEWED' || order.status === 'DRAFT') && (
            <V2.DropdownMenu modal={false}>
              <V2.DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  disabled={pending}
                  aria-label="Order actions"
                  className="size-10 p-0"
                >
                  <MoreVertical className="size-4" />
                </Button>
              </V2.DropdownMenuTrigger>
              <V2.DropdownMenuContent align="end">
                {order.status === 'REVIEWED' && (
                  <V2.DropdownMenuItem onClick={handleMarkSent}>
                    Mark as sent
                  </V2.DropdownMenuItem>
                )}
                <V2.DropdownMenuItem onClick={handleCancel}>
                  <span className="text-destructive">Cancel order</span>
                </V2.DropdownMenuItem>
              </V2.DropdownMenuContent>
            </V2.DropdownMenu>
          )}
        </div>
      </header>
      <div className="min-w-0 rounded-lg bg-[#f3f5f7] p-3 sm:p-10">
        <article className="min-w-0 space-y-6 rounded-md border bg-white p-4 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="break-all text-xl font-semibold sm:text-2xl">
              #{order.orderNumber}
            </h2>
            <span className="text-sm text-muted-foreground">{status}</span>
          </div>
          <div className="flex flex-wrap items-end justify-between gap-4 text-sm text-muted-foreground">
            <div className="min-w-0 space-y-1 break-words">
              <p className="flex items-center gap-2 font-semibold text-foreground">
                <Building2 className="size-4 text-grayish-blue" />
                {vendor?.name}
              </p>
              <p>{vendor?.contactPerson}</p>
              <p>{vendor?.address}</p>
              <p>
                {[vendor?.contactNumber, vendor?.email]
                  .filter(Boolean)
                  .join(' · ')}
              </p>
            </div>
            <time>{date}</time>
          </div>
          <div className="[&_th]:bg-white [&_th]:text-[13px] [&_th]:font-semibold [&_th]:normal-case [&_th]:text-foreground [&_thead_tr]:border-b! [&_td]:h-14 [&_td]:text-[13px] [&_td:last-child]:text-right [&_th:last-child>div]:justify-end">
            <DataTable columns={getStockOrderItemColumns()} data={items} />
          </div>
          <div className="ml-auto w-full max-w-80 space-y-4 text-sm">
            <p className="flex justify-between">
              <span>Subtotal</span>
              {formatStockCurrency(totals.subtotal)}
            </p>
            <p className="flex justify-between border-t border-dashed pt-4 text-base font-semibold">
              <span>Total</span>
              {formatStockCurrency(totals.subtotal)}
            </p>
          </div>
          {order.note && (
            <p className="whitespace-pre-wrap break-words border-t pt-4 text-sm">
              {order.note}
            </p>
          )}
        </article>
      </div>
    </div>
  );
};
export default ReviewStockOrder;
