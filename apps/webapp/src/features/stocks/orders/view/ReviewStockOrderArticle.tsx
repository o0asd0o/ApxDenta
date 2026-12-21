'use client';

import { Building2 } from 'lucide-react';
import type React from 'react';

import { DataTable } from '@/components/data-table/DataTable';

import { getStockOrderItemColumns } from '../../__columns';
import { formatStockCurrency } from '../../__helpers';
import type { StockOrderItemColumnType } from '../../__types';

type OrderVendor = {
  name: string | null;
  contactPerson: string | null;
  address: string | null;
  contactNumber: string | null;
  email: string | null;
};

type Props = {
  orderNumber: string;
  status: string;
  date: string;
  vendor: OrderVendor | null | undefined;
  items: StockOrderItemColumnType[];
  subtotal: number;
  note?: string | null;
};

const ReviewStockOrderArticle: React.FC<Props> = ({
  orderNumber,
  status,
  date,
  vendor,
  items,
  subtotal,
  note,
}) => {
  return (
    <div className="min-w-0 rounded-lg bg-[#f3f5f7] p-3 sm:p-10">
      <article className="min-w-0 space-y-6 rounded-md border bg-white p-4 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="break-all text-xl font-semibold sm:text-2xl">
            #{orderNumber}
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
            {formatStockCurrency(subtotal)}
          </p>
          <p className="flex justify-between border-t border-dashed pt-4 text-base font-semibold">
            <span>Total</span>
            {formatStockCurrency(subtotal)}
          </p>
        </div>
        {note && (
          <p className="whitespace-pre-wrap break-words border-t pt-4 text-sm">
            {note}
          </p>
        )}
      </article>
    </div>
  );
};

export default ReviewStockOrderArticle;
