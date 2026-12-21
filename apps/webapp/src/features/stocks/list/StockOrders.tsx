import { Button } from '@repo/ui/components';
import { useQuery } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import { Plus } from 'lucide-react';
import React, { useState } from 'react';

import { DataTable } from '@/components/data-table/DataTable';
import Paginate from '@/components/Paginate';
import { useTRPC } from '@/lib/trpc';

import {
  calculateStockOrderTotals,
  formatStockCurrency,
  formatStockOrderStatusLabel,
} from '../__helpers';

const StockOrders: React.FC = () => {
  const trpc = useTRPC();
  const [pagination, setPagination] = useState({ current: 1, pageSize: 10 });

  const { data, isLoading, isError } = useQuery(
    trpc.stocks.getStockOrders.queryOptions({
      page: pagination.current,
      perPage: pagination.pageSize,
    }),
  );

  return (
    <div className="flex flex-col gap-5">
      <Button className="self-end" asChild>
        <Link to="/stocks/orders/new">
          <Plus className="mr-1 size-4" />
          Order Stock
        </Link>
      </Button>
      <DataTable
        variant="inventory"
        loading={isLoading}
        data={data?.data ?? []}
        emptyMessage={
          isError ? 'Unable to load orders.' : 'No stock orders yet.'
        }
        columns={[
          {
            accessorKey: 'orderNumber',
            header: 'Order',
            cell: ({ row }) => (
              <Link
                className="text-primary hover:underline"
                to="/stocks/orders/$orderId"
                params={{ orderId: row.original.id }}
              >
                {row.original.orderNumber}
              </Link>
            ),
          },
          {
            id: 'vendor',
            header: 'Vendor',
            cell: ({ row }) => row.original.vendor?.name ?? '—',
          },
          {
            accessorKey: 'createdAt',
            header: 'Date',
            cell: ({ row }) =>
              new Date(row.original.createdAt).toLocaleDateString(),
          },
          {
            accessorKey: 'status',
            header: 'Status',
            cell: ({ row }) => formatStockOrderStatusLabel(row.original.status),
          },
          {
            id: 'total',
            header: 'Total',
            cell: ({ row }) =>
              formatStockCurrency(
                calculateStockOrderTotals(row.original.items).subtotal,
              ),
          },
        ]}
      />
      {!!data?.count && (
        <Paginate
          listCount={data.count}
          pagination={{ state: pagination, setState: setPagination }}
        />
      )}
    </div>
  );
};

export default StockOrders;
