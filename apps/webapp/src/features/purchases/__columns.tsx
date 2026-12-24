'use client';

import { Button } from '@repo/ui/components';
import { Link } from '@tanstack/react-router';
import type { ColumnDef } from '@tanstack/react-table';
import { Building2, Paperclip } from 'lucide-react';
import type React from 'react';

import { AssetThumbnail } from '@/components/inventory/AssetThumbnail';

import {
  EQUIPMENT_CATEGORY_LABELS,
  formatPurchaseCurrency,
  formatPurchaseDate,
  PURCHASE_CATEGORY_LABELS,
  STOCK_ORDER_STATUS_LABELS,
} from './__helpers';
import type {
  EquipmentPurchaseRow,
  PurchaseRow,
  PurchaseStockOrderRow,
  VendorRow,
} from './__types';
import PurchaseStatusText from './PurchaseStatusText';

const sortableHeaderClassName =
  'h-auto gap-1 p-0 text-xs uppercase text-slate-500 hover:bg-transparent hover:text-foreground';

export const getPurchaseColumns = ({
  onView,
  renderActions,
}: {
  onView: (purchase: PurchaseRow) => void;
  renderActions: (purchase: PurchaseRow) => React.ReactNode;
}): ColumnDef<PurchaseRow>[] => [
  {
    accessorKey: 'purchaseNumber',
    enableSorting: true,
    header: ({ column }) => (
      <Button
        className={sortableHeaderClassName}
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
      >
        Purchase #
      </Button>
    ),
    cell: ({ row }) => (
      <button
        type="button"
        onClick={() => onView(row.original)}
        className="cursor-pointer text-left text-[13px] font-medium text-primary hover:underline"
      >
        {row.original.purchaseNumber}
      </button>
    ),
  },
  {
    accessorKey: 'title',
    enableSorting: true,
    header: ({ column }) => (
      <Button
        className={sortableHeaderClassName}
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
      >
        Description
      </Button>
    ),
    cell: ({ row }) => {
      const purchase = row.original;

      return (
        <div className="min-w-44">
          <div className="flex items-center gap-1.5">
            <span className="truncate text-[13px] font-medium text-foreground">
              {purchase.title}
            </span>
            {purchase.attachment && (
              <Paperclip
                className="size-3.5 shrink-0 text-muted-foreground"
                aria-label="Has receipt attachment"
              />
            )}
          </div>
          {purchase.vendor && (
            <span className="mt-0.5 inline-flex items-center gap-1 text-xs text-muted-foreground">
              <Building2 className="size-3" />
              <span className="max-w-40 truncate">{purchase.vendor.name}</span>
            </span>
          )}
        </div>
      );
    },
  },
  {
    accessorKey: 'category',
    enableSorting: true,
    header: ({ column }) => (
      <Button
        className={sortableHeaderClassName}
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
      >
        Category
      </Button>
    ),
    cell: ({ row }) => (
      <span className="text-[13px] text-foreground">
        {PURCHASE_CATEGORY_LABELS[row.original.category]}
      </span>
    ),
  },
  {
    accessorKey: 'purchaseDate',
    enableSorting: true,
    header: ({ column }) => (
      <Button
        className={sortableHeaderClassName}
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
      >
        Date / Invoice
      </Button>
    ),
    cell: ({ row }) => (
      <div className="text-[13px]">
        <div className="text-foreground">
          {formatPurchaseDate(row.original.purchaseDate)}
        </div>
        {row.original.invoiceNumber && (
          <div className="text-xs text-muted-foreground">
            {row.original.invoiceNumber}
          </div>
        )}
      </div>
    ),
  },
  {
    accessorKey: 'status',
    enableSorting: true,
    header: ({ column }) => (
      <Button
        className={sortableHeaderClassName}
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
      >
        Status
      </Button>
    ),
    cell: ({ row }) => (
      <div className="space-y-0.5">
        <PurchaseStatusText status={row.original.status} />
        {row.original.account && (
          <div className="max-w-36 truncate text-xs text-muted-foreground">
            {row.original.account.name}
          </div>
        )}
      </div>
    ),
  },
  {
    accessorKey: 'amount',
    enableSorting: true,
    header: ({ column }) => (
      <Button
        className={sortableHeaderClassName}
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
      >
        Amount
      </Button>
    ),
    cell: ({ row }) => (
      <span className="text-[13px] font-medium tabular-nums text-foreground">
        {formatPurchaseCurrency(row.original.amount)}
      </span>
    ),
  },
  {
    id: 'actions',
    size: 52,
    cell: ({ row }) => (
      <div className="flex justify-end">{renderActions(row.original)}</div>
    ),
  },
];

export const getPurchaseStockOrderColumns = ({
  renderActions,
}: {
  renderActions: (order: PurchaseStockOrderRow) => React.ReactNode;
}): ColumnDef<PurchaseStockOrderRow>[] => [
  {
    accessorKey: 'orderNumber',
    enableSorting: true,
    header: ({ column }) => (
      <Button
        className={sortableHeaderClassName}
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
      >
        Order #
      </Button>
    ),
    cell: ({ row }) => (
      <Link
        className="text-[13px] font-medium text-primary hover:underline"
        to="/stocks/orders/$orderId"
        params={{ orderId: row.original.id }}
      >
        {row.original.orderNumber}
      </Link>
    ),
  },
  {
    id: 'vendor',
    enableSorting: true,
    header: ({ column }) => (
      <Button
        className={sortableHeaderClassName}
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
      >
        Vendor
      </Button>
    ),
    cell: ({ row }) =>
      row.original.vendor ? (
        <span className="inline-flex items-center gap-1.5 text-[13px] text-foreground">
          <Building2 className="size-3.5 text-muted-foreground" />
          <span className="max-w-40 truncate">{row.original.vendor.name}</span>
        </span>
      ) : (
        <span className="text-[13px] text-muted-foreground">—</span>
      ),
  },
  {
    accessorKey: 'createdAt',
    enableSorting: true,
    header: ({ column }) => (
      <Button
        className={sortableHeaderClassName}
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
      >
        Date
      </Button>
    ),
    cell: ({ row }) => (
      <div className="text-[13px]">
        <div className="text-foreground">
          {formatPurchaseDate(row.original.createdAt)}
        </div>
        <div className="text-xs text-muted-foreground">
          {row.original.items.length} item
          {row.original.items.length !== 1 && 's'}
        </div>
      </div>
    ),
  },
  {
    accessorKey: 'status',
    enableSorting: true,
    header: ({ column }) => (
      <Button
        className={sortableHeaderClassName}
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
      >
        Order status
      </Button>
    ),
    cell: ({ row }) => (
      <span className="text-[13px] text-foreground">
        {STOCK_ORDER_STATUS_LABELS[row.original.status]}
      </span>
    ),
  },
  {
    id: 'payment',
    header: () => (
      <span className="text-xs uppercase text-slate-500">Payment</span>
    ),
    cell: ({ row }) => {
      const order = row.original;

      if (order.status === 'CANCELLED') {
        return <PurchaseStatusText status="CANCELLED" />;
      }

      return (
        <div className="space-y-0.5">
          <PurchaseStatusText status={order.paidAt ? 'PAID' : 'UNPAID'} />
          {order.account && (
            <div className="max-w-36 truncate text-xs text-muted-foreground">
              {order.account.name}
            </div>
          )}
        </div>
      );
    },
  },
  {
    id: 'total',
    enableSorting: true,
    header: ({ column }) => (
      <Button
        className={sortableHeaderClassName}
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
      >
        Total
      </Button>
    ),
    cell: ({ row }) => (
      <span className="text-[13px] font-medium tabular-nums text-foreground">
        {formatPurchaseCurrency(row.original.totalAmount)}
      </span>
    ),
  },
  {
    id: 'actions',
    size: 52,
    cell: ({ row }) => (
      <div className="flex justify-end">{renderActions(row.original)}</div>
    ),
  },
];

export const getEquipmentPurchaseColumns = ({
  renderActions,
}: {
  renderActions: (item: EquipmentPurchaseRow) => React.ReactNode;
}): ColumnDef<EquipmentPurchaseRow>[] => [
  {
    accessorKey: 'name',
    enableSorting: true,
    header: ({ column }) => (
      <Button
        className={sortableHeaderClassName}
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
      >
        Equipment
      </Button>
    ),
    cell: ({ row }) => {
      const item = row.original;

      return (
        <div className="flex min-w-44 items-center gap-3">
          <AssetThumbnail url={item.imageUrl} />
          <div className="min-w-0">
            <div className="truncate text-[13px] font-medium text-foreground">
              {item.name}
            </div>
            <div className="text-xs text-muted-foreground">{item.sku}</div>
          </div>
        </div>
      );
    },
  },
  {
    accessorKey: 'category',
    enableSorting: true,
    header: ({ column }) => (
      <Button
        className={sortableHeaderClassName}
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
      >
        Category
      </Button>
    ),
    cell: ({ row }) => (
      <span className="text-[13px] text-foreground">
        {EQUIPMENT_CATEGORY_LABELS[row.original.category]}
      </span>
    ),
  },
  {
    id: 'vendor',
    enableSorting: true,
    header: ({ column }) => (
      <Button
        className={sortableHeaderClassName}
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
      >
        Vendor
      </Button>
    ),
    cell: ({ row }) =>
      row.original.vendor ? (
        <span className="inline-flex items-center gap-1.5 text-[13px] text-foreground">
          <Building2 className="size-3.5 text-muted-foreground" />
          <span className="max-w-36 truncate">{row.original.vendor.name}</span>
        </span>
      ) : (
        <span className="text-[13px] text-muted-foreground">—</span>
      ),
  },
  {
    accessorKey: 'purchaseDate',
    enableSorting: true,
    header: ({ column }) => (
      <Button
        className={sortableHeaderClassName}
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
      >
        Purchase date
      </Button>
    ),
    cell: ({ row }) => (
      <div className="text-[13px]">
        <div className="text-foreground">
          {formatPurchaseDate(row.original.purchaseDate)}
        </div>
        <div className="text-xs text-muted-foreground">
          {row.original.invoiceNumber}
        </div>
      </div>
    ),
  },
  {
    id: 'unitPrice',
    header: () => (
      <span className="text-xs uppercase text-slate-500">Qty × Price</span>
    ),
    cell: ({ row }) => (
      <span className="text-[13px] text-muted-foreground tabular-nums">
        {row.original.quantity} × {formatPurchaseCurrency(row.original.price)}
      </span>
    ),
  },
  {
    id: 'payment',
    header: () => (
      <span className="text-xs uppercase text-slate-500">Payment</span>
    ),
    cell: ({ row }) => {
      const item = row.original;

      return (
        <div className="space-y-0.5">
          <PurchaseStatusText status={item.paidAt ? 'PAID' : 'UNPAID'} />
          {item.account && (
            <div className="max-w-36 truncate text-xs text-muted-foreground">
              {item.account.name}
            </div>
          )}
        </div>
      );
    },
  },
  {
    id: 'totalCost',
    enableSorting: true,
    header: ({ column }) => (
      <Button
        className={sortableHeaderClassName}
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
      >
        Total cost
      </Button>
    ),
    cell: ({ row }) => (
      <span className="text-[13px] font-medium tabular-nums text-foreground">
        {formatPurchaseCurrency(row.original.totalCost)}
      </span>
    ),
  },
  {
    id: 'actions',
    size: 52,
    cell: ({ row }) => (
      <div className="flex justify-end">{renderActions(row.original)}</div>
    ),
  },
];

export const getVendorColumns = ({
  renderActions,
}: {
  renderActions: (vendor: VendorRow) => React.ReactNode;
}): ColumnDef<VendorRow>[] => [
  {
    accessorKey: 'name',
    enableSorting: true,
    header: ({ column }) => (
      <Button
        className={sortableHeaderClassName}
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
      >
        Vendor
      </Button>
    ),
    cell: ({ row }) => (
      <div className="min-w-44">
        <div className="flex items-center gap-2">
          <span className="truncate text-[13px] font-medium text-foreground">
            {row.original.name}
          </span>
          <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-medium text-slate-600">
            {row.original.shortName}
          </span>
        </div>
        <div className="max-w-64 truncate text-xs text-muted-foreground">
          {row.original.address}
        </div>
      </div>
    ),
  },
  {
    accessorKey: 'contactPerson',
    enableSorting: true,
    header: ({ column }) => (
      <Button
        className={sortableHeaderClassName}
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === 'asc')}
      >
        Contact
      </Button>
    ),
    cell: ({ row }) => (
      <div className="text-[13px]">
        <div className="text-foreground">{row.original.contactPerson}</div>
        <div className="text-xs text-muted-foreground">
          {row.original.contactNumber}
        </div>
      </div>
    ),
  },
  {
    accessorKey: 'email',
    header: () => (
      <span className="text-xs uppercase text-slate-500">Email</span>
    ),
    cell: ({ row }) => (
      <span className="text-[13px] text-muted-foreground">
        {row.original.email}
      </span>
    ),
  },
  {
    id: 'activity',
    header: () => (
      <span className="text-xs uppercase text-slate-500">Records</span>
    ),
    cell: ({ row }) => {
      const vendor = row.original;

      const summary = [
        vendor.purchaseCount > 0 ? `${vendor.purchaseCount} purch.` : null,
        vendor.expenseCount > 0 ? `${vendor.expenseCount} exp.` : null,
        vendor.stockOrderCount > 0 ? `${vendor.stockOrderCount} orders` : null,
        vendor.equipmentCount > 0 ? `${vendor.equipmentCount} equip.` : null,
      ]
        .filter(Boolean)
        .join(' · ');

      return (
        <span className="text-[13px] text-muted-foreground">
          {summary || 'No activity'}
        </span>
      );
    },
  },
  {
    id: 'totalSpend',
    header: () => (
      <span className="text-xs uppercase text-slate-500">Total spend</span>
    ),
    cell: ({ row }) => (
      <span className="text-[13px] font-medium tabular-nums text-foreground">
        {formatPurchaseCurrency(row.original.totalSpend)}
      </span>
    ),
  },
  {
    id: 'actions',
    size: 52,
    cell: ({ row }) => (
      <div className="flex justify-end">{renderActions(row.original)}</div>
    ),
  },
];
