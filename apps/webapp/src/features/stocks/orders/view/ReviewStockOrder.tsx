'use client';

import {
  createStockOrderPdf,
  formatStockOrderDate,
  formatStockOrderStatus,
} from '@repo/domain/stock-order';
import { Button, V2 } from '@repo/ui/components';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useParams } from '@tanstack/react-router';
import { ChevronLeft, Download, MoreVertical } from 'lucide-react';
import React, { useState } from 'react';
import { toast } from 'sonner';

import { useTRPC } from '@/lib/trpc';

import { calculateStockOrderTotals } from '../../__helpers';
import ReviewStockOrderArticle from './ReviewStockOrderArticle';
import { SendStockOrderDialog } from './SendStockOrderDialog';

const ReviewStockOrder: React.FC = () => {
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

  const refreshOrders = async () => {
    await Promise.all([
      queryClient.invalidateQueries({
        queryKey: trpc.stocks.getStockOrder.queryKey({ id: orderId }),
      }),
      queryClient.invalidateQueries({
        queryKey: trpc.stocks.getStockOrders.queryKey(),
        refetchType: 'all',
      }),
    ]);
  };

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
      <ReviewStockOrderArticle
        orderNumber={order.orderNumber}
        status={status}
        date={date}
        vendor={vendor}
        items={items}
        subtotal={totals.subtotal}
        note={order.note}
      />
    </div>
  );
};

export default ReviewStockOrder;
