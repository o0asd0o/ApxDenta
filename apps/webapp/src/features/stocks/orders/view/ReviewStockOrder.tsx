'use client';

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Separator,
} from '@repo/ui/components';
import { useTRPC } from '@/lib/trpc';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useParams } from '@tanstack/react-router';
import { CheckCircle2, FileText, Package, Send, XCircle, ArrowLeft } from 'lucide-react';
import React from 'react';
import type { StockOrderStatus } from '@repo/schemas';
import {
  STOCK_ORDER_STATUS_LABELS,
  formatStockCurrency,
  calculateStockOrderTotals,
} from '../../__helpers';
import { getStockOrderItemColumns } from '../../__columns';
import { DataTable } from '@/components/data-table/DataTable';

const OrderStatusBadge: React.FC<{ status: StockOrderStatus }> = ({ status }) => {
  const styles: Record<StockOrderStatus, { bg: string; text: string; border: string }> = {
    DRAFT: { bg: 'bg-gray-50', text: 'text-gray-700', border: 'border-gray-200' },
    REVIEWED: { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200' },
    SENT: { bg: 'bg-green-50', text: 'text-green-700', border: 'border-green-200' },
    CANCELLED: { bg: 'bg-red-50', text: 'text-red-700', border: 'border-red-200' },
  };
  const s = styles[status] ?? styles.REVIEWED;
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] ${s.bg} ${s.text} ${s.border}`}>
      {status === 'SENT' && <CheckCircle2 className="size-3" />}
      {status === 'CANCELLED' && <XCircle className="size-3" />}
      {STOCK_ORDER_STATUS_LABELS[status]}
    </span>
  );
};

const ReviewStockOrder: React.FC = () => {
  const trpc = useTRPC();
  const queryClient = useQueryClient();
  const { orderId } = useParams({ from: '/_protected/(physical-asset)/stocks/orders/$orderId' });

  const { data: orderData, isLoading } = useQuery(
    trpc.stocks.getStockOrder.queryOptions({ id: orderId }),
  );

  const order = orderData?.data;

  const markSentMutation = useMutation(
    trpc.stocks.markStockOrderSent.mutationOptions({
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: trpc.stocks.getStockOrder.queryKey({ id: orderId }),
        });
        queryClient.invalidateQueries({
          queryKey: trpc.stocks.getStockOrders.queryKey(),
        });
      },
    }),
  );

  const cancelMutation = useMutation(
    trpc.stocks.cancelStockOrder.mutationOptions({
      onSuccess: () => {
        queryClient.invalidateQueries({
          queryKey: trpc.stocks.getStockOrder.queryKey({ id: orderId }),
        });
        queryClient.invalidateQueries({
          queryKey: trpc.stocks.getStockOrders.queryKey(),
        });
      },
    }),
  );

  const handleMarkSent = async () => {
    await markSentMutation.mutateAsync({ id: orderId, status: 'SENT' });
  };

  const handleCancel = async () => {
    await cancelMutation.mutateAsync({ id: orderId, status: 'CANCELLED' });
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

  const formatDate = (date: Date | string | null) => {
    if (!date) return '—';
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="flex flex-1 flex-col gap-6 px-5 py-5 md:px-6 md:py-6">
      <div className="flex flex-col gap-4">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link to="/stocks">Stocks</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>Order {order.orderNumber}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        <div className="flex flex-col gap-4 rounded-2xl border border-primary-100 bg-linear-to-r from-white via-primary-50/25 to-white p-6 shadow-sm lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="inline-flex rounded-full border border-primary-200 bg-white/80 px-3 py-1 text-[11px] font-semibold tracking-[0.18em] text-primary uppercase">
                Stock Order
              </div>
              <OrderStatusBadge status={order.status as StockOrderStatus} />
            </div>
            <div className="space-y-2">
              <h1 className="text-2xl font-semibold tracking-tight text-foreground md:text-3xl">
                {order.orderNumber}
              </h1>
              <p className="max-w-3xl text-sm leading-6 text-muted-foreground md:text-base">
                Created {formatDate(order.createdAt)}
                {order.vendor && ` · ${order.vendor.name}`}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Button asChild variant="secondary">
              <Link to="/stocks">
                <ArrowLeft className="size-4 mr-1" />
                Back to Stocks
              </Link>
            </Button>
            {order.status === 'REVIEWED' && (
              <Button
                onClick={handleMarkSent}
                isLoading={markSentMutation.isPending}
              >
                <Send className="size-4 mr-1" />
                Mark as Sent
              </Button>
            )}
            {(order.status === 'REVIEWED' || order.status === 'DRAFT') && (
              <Button
                variant="destructive"
                onClick={handleCancel}
                isLoading={cancelMutation.isPending}
              >
                <XCircle className="size-4 mr-1" />
                Cancel Order
              </Button>
            )}
          </div>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.5fr)_minmax(18rem,1fr)]">
        <Card className="border-primary-100/80 shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Package className="size-5 text-primary" />
              Order Items
            </CardTitle>
            <CardDescription>
              {items.length} item{items.length !== 1 ? 's' : ''} in this order
            </CardDescription>
          </CardHeader>
          <CardContent>
            <DataTable
              data={items}
              columns={getStockOrderItemColumns()}
              loading={isLoading}
            />
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card className="border-primary-100/80 shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <FileText className="size-5 text-primary" />
                Order Summary
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Order Number</span>
                  <span className="font-medium text-foreground">{order.orderNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Status</span>
                  <OrderStatusBadge status={order.status as StockOrderStatus} />
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Created</span>
                  <span className="text-foreground">{formatDate(order.createdAt)}</span>
                </div>
                {order.reviewedAt && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Reviewed</span>
                    <span className="text-foreground">{formatDate(order.reviewedAt)}</span>
                  </div>
                )}
                {order.sentAt && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Sent</span>
                    <span className="text-foreground">{formatDate(order.sentAt)}</span>
                  </div>
                )}
                {order.cancelledAt && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Cancelled</span>
                    <span className="text-foreground">{formatDate(order.cancelledAt)}</span>
                  </div>
                )}
                {order.note && (
                  <div className="flex flex-col gap-1">
                    <span className="text-muted-foreground">Notes</span>
                    <span className="text-foreground">{order.note}</span>
                  </div>
                )}
              </div>
              <Separator />
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Total Items</span>
                  <span className="text-foreground">{totals.totalItems}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Total Quantity</span>
                  <span className="text-foreground">{totals.totalQuantity}</span>
                </div>
                <Separator />
                <div className="flex justify-between font-semibold text-foreground">
                  <span>Subtotal</span>
                  <span>{formatStockCurrency(totals.subtotal)}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {order.vendor && (
            <Card className="border-primary-100/80 shadow-sm">
              <CardHeader>
                <CardTitle className="text-lg">Vendor</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Name</span>
                  <span className="font-medium text-foreground">{order.vendor.name}</span>
                </div>
                {order.vendor.shortName && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Short Name</span>
                    <span className="text-foreground">{order.vendor.shortName}</span>
                  </div>
                )}
                {order.vendor.contactPerson && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Contact</span>
                    <span className="text-foreground">{order.vendor.contactPerson}</span>
                  </div>
                )}
                {order.vendor.contactNumber && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Phone</span>
                    <span className="text-foreground">{order.vendor.contactNumber}</span>
                  </div>
                )}
                {order.vendor.email && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Email</span>
                    <span className="text-foreground">{order.vendor.email}</span>
                  </div>
                )}
                {order.vendor.address && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Address</span>
                    <span className="text-foreground">{order.vendor.address}</span>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};

export default ReviewStockOrder;