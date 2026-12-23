'use client';

import { Building2, ExternalLink, Paperclip } from 'lucide-react';
import type React from 'react';

import { assetFileUrl } from '@/components/inventory/asset-file-url';

import {
  formatPurchaseCurrency,
  formatPurchaseDate,
  PURCHASE_CATEGORY_LABELS,
} from '../__helpers';
import type { PurchaseRow } from '../__types';
import PurchaseStatusText from '../PurchaseStatusText';

type Props = {
  purchase: PurchaseRow & { actorName: string | null };
};

const PurchaseDetailBody: React.FC<Props> = ({ purchase }) => {
  return (
    <div className="space-y-5 text-sm">
      <div className="rounded-lg border bg-slate-50 p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-base font-semibold text-foreground">
              {purchase.title}
            </p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {PURCHASE_CATEGORY_LABELS[purchase.category]}
            </p>
          </div>
          <PurchaseStatusText status={purchase.status} />
        </div>
        <p className="mt-3 text-2xl font-bold tabular-nums text-foreground">
          {formatPurchaseCurrency(purchase.amount)}
        </p>
      </div>

      <dl className="grid grid-cols-2 gap-4">
        <div>
          <dt className="text-xs font-medium text-muted-foreground">
            Purchase date
          </dt>
          <dd className="mt-1 font-medium">
            {formatPurchaseDate(purchase.purchaseDate)}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-medium text-muted-foreground">
            Invoice #
          </dt>
          <dd className="mt-1 font-medium">{purchase.invoiceNumber || '—'}</dd>
        </div>
        <div>
          <dt className="text-xs font-medium text-muted-foreground">Vendor</dt>
          <dd className="mt-1 flex items-center gap-1.5 font-medium">
            {purchase.vendor ? (
              <>
                <Building2 className="size-3.5 text-muted-foreground" />
                <span>{purchase.vendor.name}</span>
              </>
            ) : (
              '—'
            )}
          </dd>
        </div>
        <div>
          <dt className="text-xs font-medium text-muted-foreground">
            Recorded by
          </dt>
          <dd className="mt-1 font-medium">{purchase.actorName || '—'}</dd>
        </div>
      </dl>

      {purchase.status === 'PAID' && (
        <div className="space-y-2 rounded-lg border border-teal-100 bg-teal-50/50 p-3.5">
          <p className="text-xs font-semibold uppercase tracking-wide text-teal-700">
            Settlement
          </p>
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div>
              <span className="text-muted-foreground">Clinic account</span>
              <p className="mt-0.5 font-medium text-foreground">
                {purchase.account?.name ?? '—'}
              </p>
            </div>
            <div>
              <span className="text-muted-foreground">Paid on</span>
              <p className="mt-0.5 font-medium text-foreground">
                {formatPurchaseDate(purchase.paidAt)}
              </p>
            </div>
            {purchase.paymentReference && (
              <div className="col-span-2">
                <span className="text-muted-foreground">Reference</span>
                <p className="mt-0.5 font-medium text-foreground">
                  {purchase.paymentReference}
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {purchase.attachment && (
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-muted-foreground">
            Receipt / Invoice attachment
          </p>
          <a
            href={assetFileUrl(purchase.attachment.url)}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 rounded-md border px-3 py-2 text-sm font-medium text-primary hover:bg-slate-50"
          >
            <Paperclip className="size-4" />
            <span className="max-w-56 truncate">
              {purchase.attachment.name}
            </span>
            <ExternalLink className="size-3.5" />
          </a>
        </div>
      )}

      {purchase.note && (
        <div className="space-y-1">
          <p className="text-xs font-medium text-muted-foreground">Note</p>
          <p className="whitespace-pre-wrap rounded-md border bg-slate-50/60 p-3 text-sm text-foreground">
            {purchase.note}
          </p>
        </div>
      )}
    </div>
  );
};

export default PurchaseDetailBody;
