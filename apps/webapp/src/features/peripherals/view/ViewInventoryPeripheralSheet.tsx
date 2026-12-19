import { DialogDrawer } from '@/components/dialog/DialogDrawer';
import { AssetThumbnail } from '@/components/inventory/AssetThumbnail';
import { assetFileUrl } from '@/components/inventory/asset-file-url';
import { useTRPC } from '@/lib/trpc';
import { Skeleton } from '@repo/ui/components';
import { useQuery } from '@tanstack/react-query';
import { Armchair, ArrowUpRight, Paperclip } from 'lucide-react';
import type { ReactNode } from 'react';
import { usePeripheralViewSheetVisibility } from '../__common/context/context';
import {
  PERIPHERAL_CATEGORY_LABELS,
  formatAssetValue,
  formatDetailDate,
} from '../__helpers';
import type { PeripheralViewPayload } from '../__types';
import { PeripheralStatusBadge } from '../components/PeripheralStatusBadge';
import { ReservationPreview } from './ReservationPreview';

function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[min(34%,8rem)_1fr] items-baseline gap-3">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="whitespace-pre-wrap">{children}</dd>
    </div>
  );
}

function FileLink({ url, name }: { url: string; name: string }) {
  return (
    <a
      href={assetFileUrl(url)}
      target="_blank"
      rel="noreferrer"
      className="flex items-center gap-2 py-1 text-sm text-primary hover:underline"
    >
      <Paperclip className="size-4 shrink-0" aria-hidden />
      <span>{name}</span>
      <ArrowUpRight className="size-4 shrink-0" aria-hidden />
    </a>
  );
}

export default function ViewInventoryPeripheralSheet() {
  const [open, setOpen, productId] = usePeripheralViewSheetVisibility();
  const trpc = useTRPC();
  const { data, isLoading, isError } = useQuery({
    ...trpc.peripherals.getPeripheralProductView.queryOptions({
      id: productId ?? '',
    }),
    enabled: open && Boolean(productId),
  });

  return (
    <DialogDrawer open={open} setOpen={setOpen} title="Peripheral details">
      {isLoading ? (
        <div className="space-y-5" aria-busy="true">
          <Skeleton className="h-14 w-full" />
          <Skeleton className="h-48 w-full" />
          <Skeleton className="h-32 w-full" />
        </div>
      ) : isError || !data?.data ? (
        <p role="alert" className="text-sm text-destructive">
          Could not load this peripheral. Close the sheet and try again.
        </p>
      ) : (
        <ViewBody view={data.data} />
      )}
    </DialogDrawer>
  );
}

function ViewBody({ view }: { view: PeripheralViewPayload }) {
  return (
    <div className="min-w-0 divide-y text-sm [overflow-wrap:anywhere] [&>section]:space-y-3 [&>section]:py-5 [&_h3]:font-semibold">
      <div className="flex items-center gap-3 pb-5 pt-1">
        <AssetThumbnail url={view.file?.url} category={view.category} />
        <div className="min-w-0 flex-1 space-y-1">
          <h3 className="text-base leading-snug">{view.name}</h3>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="text-xs text-muted-foreground">
              {PERIPHERAL_CATEGORY_LABELS[view.category]}
            </span>
            <PeripheralStatusBadge status={view.displayStatus} />
          </div>
        </div>
      </div>
      <section>
        <h3>Product details</h3>
        <dl className="space-y-2.5">
          <Detail label="SKU">{view.sku}</Detail>
          {view.series && <Detail label="Series">{view.series}</Detail>}
          <Detail label="Barcode">{view.barcode || '—'}</Detail>
          <Detail label="Weight">{view.weight} lb</Detail>
          <Detail label="Asset value">
            <span className="font-semibold">
              {formatAssetValue(view.assetValue)}
            </span>
            <span className="ml-2 text-xs text-muted-foreground">
              {view.quantity} in stock
            </span>
          </Detail>
          <Detail label="Created">{formatDetailDate(view.createdAt)}</Detail>
          {view.room && <Detail label="Room">{view.room.name}</Detail>}
          {view.staff && (
            <Detail label="Staff">
              {view.staff.firstName} {view.staff.lastName}
            </Detail>
          )}
          {view.tags && <Detail label="Tags">{view.tags}</Detail>}
          {view.description && (
            <Detail label="Description">{view.description}</Detail>
          )}
        </dl>
      </section>
      <section>
        <h3>Units ({view.units.length})</h3>
        {view.units.length === 0 ? (
          <p className="text-muted-foreground">No units added yet.</p>
        ) : (
          <ul className="divide-y divide-gray-100">
            {view.units.map((unit) => (
              <li key={unit.id} className="space-y-1 py-3 first:pt-0 last:pb-0">
                <div className="flex items-start justify-between gap-3">
                  <span className="font-medium">{unit.identifier}</span>
                  <PeripheralStatusBadge status={unit.displayStatus} />
                </div>
                {unit.serialNumber && (
                  <p className="text-xs text-muted-foreground">
                    Serial number {unit.serialNumber}
                  </p>
                )}
                <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                  <Armchair className="size-4 shrink-0" aria-hidden />
                  <span>
                    {unit.assignedSet?.name ?? 'Unassigned'}
                    {unit.assignedSet &&
                      !unit.assignedSet.isActive &&
                      ' (archived)'}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
      <section>
        <h3>Purchase details</h3>
        <dl className="space-y-2.5">
          <Detail label="Vendor">
            {view.vendor?.shortName || view.vendor?.name || '—'}
          </Detail>
          <Detail label="Purchase date">
            {formatDetailDate(view.purchaseDate)}
          </Detail>
          <Detail label="Purchase price">{formatAssetValue(view.price)}</Detail>
          <Detail label="Invoice number">{view.invoiceNumber || '—'}</Detail>
        </dl>
      </section>
      {(view.file || view.attachment) && (
        <section>
          <h3>Attachments</h3>
          <div className="space-y-1">
            {view.file && <FileLink url={view.file.url} name="Product photo" />}
            {view.attachment && <FileLink {...view.attachment} />}
          </div>
        </section>
      )}
      <ReservationPreview
        count={view.reservationCount}
        items={view.reservationPreview}
      />
    </div>
  );
}
