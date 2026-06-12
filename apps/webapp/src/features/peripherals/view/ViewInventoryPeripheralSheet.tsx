import { useTRPC } from '@/lib/trpc';
import { useQuery } from '@tanstack/react-query';
import { Skeleton } from '@repo/ui/components';
import {
  Boxes,
  CalendarRange,
  CircleDollarSign,
  FileText,
  Hash,
  MapPin,
  Receipt,
  Tag,
  Truck,
  User,
  UsersRound,
} from 'lucide-react';
import React, { useMemo } from 'react';
import { usePeripheralViewSheetVisibility } from '../__common/context/context';
import {
  PERIPHERAL_CATEGORY_LABELS,
  formatAssetValue,
  formatCompactAssetValue,
  peripheralDisplayStatusLabel,
  peripheralDisplayStatusTone,
  peripheralUnitDisplayStatusLabel,
  peripheralUnitDisplayStatusTone,
} from '../__helpers';
import type { PeripheralViewPayload } from '../__types';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@repo/ui/components';

const STATUS_BADGE_CLASS: Record<
  ReturnType<typeof peripheralDisplayStatusTone>,
  string
> = {
  green: 'bg-green-100 text-green-600',
  blue: 'bg-blue-100 text-blue-600',
  outline: 'border border-gray-200 text-gray-600 bg-white',
};

const UNIT_STATUS_BADGE_CLASS: Record<
  ReturnType<typeof peripheralUnitDisplayStatusTone>,
  string
> = {
  green: 'bg-green-100 text-green-600',
  blue: 'bg-blue-100 text-blue-600',
  outline: 'border border-gray-200 text-gray-600 bg-white',
  gray: 'bg-gray-100 text-gray-600',
};

const formatDateOrDash = (date: Date | string | null | undefined) => {
  if (!date) {
    return '—';
  }
  const value = date instanceof Date ? date : new Date(date);
  if (Number.isNaN(value.getTime())) {
    return '—';
  }
  return new Intl.DateTimeFormat('en-US', {
    dateStyle: 'medium',
  }).format(value);
};

const formatDateTimeOrDash = (date: Date | string | null | undefined) => {
  if (!date) {
    return '—';
  }
  const value = date instanceof Date ? date : new Date(date);
  if (Number.isNaN(value.getTime())) {
    return '—';
  }
  return new Intl.DateTimeFormat('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(value);
};

const formatDuration = (minutes: number | null | undefined) => {
  if (!minutes || minutes <= 0) {
    return '—';
  }
  if (minutes < 60) {
    return `${minutes} min`;
  }
  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;
  if (remainder === 0) {
    return `${hours} hr`;
  }
  return `${hours} hr ${remainder} min`;
};

type SectionProps = {
  title: string;
  description?: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
};

const Section: React.FC<SectionProps> = ({
  title,
  description,
  icon,
  children,
}) => {
  return (
    <section className="flex flex-col gap-3 rounded-2xl border border-primary-100/80 bg-white/85 p-4 shadow-sm">
      <header className="flex items-center gap-2">
        {icon ? (
          <span className="inline-flex size-8 items-center justify-center rounded-lg bg-primary-50 text-primary">
            {icon}
          </span>
        ) : null}
        <div className="flex flex-col">
          <h3 className="text-sm font-semibold text-foreground">{title}</h3>
          {description ? (
            <p className="text-[11px] text-muted-foreground">{description}</p>
          ) : null}
        </div>
      </header>
      <div className="flex flex-col">{children}</div>
    </section>
  );
};

type RowProps = {
  label: string;
  value: React.ReactNode;
  icon?: React.ReactNode;
};

const Row: React.FC<RowProps> = ({ label, value, icon }) => {
  return (
    <div className="grid grid-cols-[minmax(7rem,10rem)_1fr] items-start gap-3 border-b border-dashed border-gray-100 py-2 last:border-b-0">
      <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
        {icon}
        <span>{label}</span>
      </div>
      <div className="text-sm text-foreground">{value}</div>
    </div>
  );
};

const usePeripheralProductView = (productId: string | undefined) => {
  const trpc = useTRPC();

  return useQuery({
    ...trpc.peripherals.getPeripheralProductView.queryOptions({
      id: productId ?? '',
    }),
    enabled: Boolean(productId),
  });
};

type Props = Record<never, never>;

const ViewInventoryPeripheralSheet: React.FC<Props> = () => {
  const [open, setOpen, productId] = usePeripheralViewSheetVisibility();
  const { data, isLoading, isError } = usePeripheralProductView(productId);

  const view = useMemo<PeripheralViewPayload | null>(() => {
    if (!data?.data) {
      return null;
    }
    return data.data as unknown as PeripheralViewPayload;
  }, [data]);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetContent
        side="right"
        className="w-full gap-0 overflow-y-auto bg-sidebar p-0 sm:max-w-xl"
      >
        <SheetHeader className="border-b border-border bg-white px-5 py-4">
          <SheetTitle className="text-lg">
            {view ? view.name : 'Peripheral details'}
          </SheetTitle>
          <SheetDescription>
            Read-only summary of this peripheral product, its units,
            references, and recent reservations.
          </SheetDescription>
        </SheetHeader>

        <div className="flex flex-col gap-4 p-5">
          {isLoading ? (
            <div className="flex flex-col gap-4">
              {Array.from({ length: 4 }).map((_, index) => (
                <Skeleton
                  key={`view-skeleton-${index}`}
                  className="h-32 w-full rounded-2xl"
                />
              ))}
            </div>
          ) : isError || !view ? (
            <div className="rounded-2xl border border-red-100 bg-red-50/40 p-4 text-sm text-red-700">
              We could not load this peripheral. Close the sheet and try again.
            </div>
          ) : (
            <ViewBody view={view} />
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
};

const ViewBody: React.FC<{ view: PeripheralViewPayload }> = ({ view }) => {
  const statusTone = peripheralDisplayStatusTone(view.displayStatus);
  return (
    <>
      <Section
        title="Product details"
        icon={<Boxes className="size-4" />}
        description="Catalog metadata, asset value, and aggregate status."
      >
        <Row
          label="Status"
          icon={<Tag className="size-3.5" />}
          value={
            <span
              className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                STATUS_BADGE_CLASS[statusTone]
              }`}
            >
              {peripheralDisplayStatusLabel(view.displayStatus)}
            </span>
          }
        />
        <Row
          label="SKU"
          icon={<Hash className="size-3.5" />}
          value={view.sku}
        />
        <Row
          label="Category"
          icon={<Tag className="size-3.5" />}
          value={PERIPHERAL_CATEGORY_LABELS[view.category]}
        />
        <Row
          label="Barcode"
          icon={<Hash className="size-3.5" />}
          value={view.barcode ?? '—'}
        />
        <Row
          label="Asset value"
          icon={<CircleDollarSign className="size-3.5" />}
          value={
            <div className="flex flex-col">
              <span className="font-medium">
                {formatAssetValue(view.assetValue)}
              </span>
              <span className="text-[11px] text-muted-foreground">
                {formatCompactAssetValue(view.assetValue)} ·{' '}
                {view.quantity} in stock
              </span>
            </div>
          }
        />
        <Row
          label="Weight"
          icon={<Tag className="size-3.5" />}
          value={`${view.weight} kg`}
        />
        <Row
          label="Created"
          icon={<CalendarRange className="size-3.5" />}
          value={formatDateOrDash(view.createdAt)}
        />
      </Section>

      <Section
        title="Purchase & assignment"
        description="Vendor, room, and accountable staff from the catalog record."
      >
        <Row
          label="Vendor"
          icon={<Truck className="size-3.5" />}
          value={
            view.vendor
              ? view.vendor.shortName ?? view.vendor.name
              : '—'
          }
        />
        <Row
          label="Room"
          icon={<MapPin className="size-3.5" />}
          value={view.room ? view.room.name : '—'}
        />
        <Row
          label="Staff"
          icon={<User className="size-3.5" />}
          value={
            view.staff
              ? `${view.staff.firstName} ${view.staff.lastName}`
              : '—'
          }
        />
        <Row
          label="Purchase date"
          icon={<CalendarRange className="size-3.5" />}
          value={formatDateOrDash(view.purchaseDate)}
        />
        <Row
          label="Invoice"
          icon={<Receipt className="size-3.5" />}
          value={view.invoiceNumber ?? '—'}
        />
      </Section>

      <Section
        title={`Units (${view.units.length})`}
        description="Identifiable units with lifecycle status and assigned PeripheralSet."
        icon={<Boxes className="size-4" />}
      >
        {view.units.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            This product has no tracked units yet.
          </p>
        ) : (
          <div className="overflow-hidden rounded-xl border border-gray-100">
            <table className="w-full text-sm">
              <thead className="bg-muted/40 text-[11px] uppercase tracking-wide text-muted-foreground">
                <tr>
                  <th className="px-3 py-2 text-left font-medium">Identifier</th>
                  <th className="px-3 py-2 text-left font-medium">Status</th>
                  <th className="px-3 py-2 text-left font-medium">
                    PeripheralSet
                  </th>
                </tr>
              </thead>
              <tbody>
                {view.units.map((unit) => {
                  const unitTone = peripheralUnitDisplayStatusTone(
                    unit.displayStatus,
                  );
                  return (
                    <tr
                      key={unit.id}
                      className="border-t border-gray-100 first:border-t-0"
                    >
                      <td className="px-3 py-2 align-top">
                        <div className="flex flex-col">
                          <span className="font-medium text-foreground">
                            {unit.identifier}
                          </span>
                          {unit.serialNumber ? (
                            <span className="text-[11px] text-muted-foreground">
                              SN {unit.serialNumber}
                            </span>
                          ) : null}
                        </div>
                      </td>
                      <td className="px-3 py-2 align-top">
                        <span
                          className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                            UNIT_STATUS_BADGE_CLASS[unitTone]
                          }`}
                        >
                          {peripheralUnitDisplayStatusLabel(unit.displayStatus)}
                        </span>
                      </td>
                      <td className="px-3 py-2 align-top">
                        {unit.assignedSet ? (
                          <div className="flex flex-col">
                            <span className="text-sm">
                              {unit.assignedSet.name}
                            </span>
                            <span className="text-[11px] text-muted-foreground">
                              {unit.assignedSet.isActive
                                ? 'Active'
                                : 'Archived'}
                            </span>
                          </div>
                        ) : (
                          <span className="text-[11px] text-muted-foreground">
                            Unassigned
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Section>

      <Section
        title="Attachments"
        description="File and image references stored on the product."
        icon={<FileText className="size-4" />}
      >
        {view.file ? (
          <div className="flex flex-col gap-1">
            <span className="text-sm font-medium text-foreground">
              {view.file.thumb ?? view.file.url}
            </span>
            <a
              href={view.file.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[12px] text-primary underline-offset-2 hover:underline"
            >
              Open file
            </a>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">
            No file attachment on this product.
          </p>
        )}
      </Section>

      <Section
        title="Reservations"
        description="Recent and upcoming reservations through the assigned PeripheralSets."
        icon={<UsersRound className="size-4" />}
      >
        <div className="flex items-center justify-between">
          <div className="flex flex-col">
            <span className="text-[11px] uppercase tracking-wide text-muted-foreground">
              Total non-archived reservations
            </span>
            <span className="text-lg font-semibold text-foreground">
              {view.reservationCount}
            </span>
          </div>
          <div className="text-right">
            <span className="text-[11px] uppercase tracking-wide text-muted-foreground">
              Showing latest
            </span>
            <span className="ml-1 text-sm font-medium text-foreground">
              {view.reservationPreview.length}
            </span>
          </div>
        </div>

        {view.reservationPreview.length === 0 ? (
          <p className="rounded-lg bg-muted/20 p-3 text-sm text-muted-foreground">
            No recent reservations on the assigned PeripheralSets.
          </p>
        ) : (
          <ul className="flex flex-col gap-3">
            {view.reservationPreview.map((reservation) => {
              const doctorName = reservation.doctor
                ? `${reservation.doctor.firstName} ${reservation.doctor.lastName}`
                : '—';
              return (
                <li
                  key={reservation.id}
                  className="rounded-xl border border-gray-100 bg-white p-3 text-sm"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-foreground">
                      {reservation.patient?.name ?? '—'}
                    </span>
                    <span className="text-[11px] uppercase tracking-wide text-muted-foreground">
                      {reservation.status}
                    </span>
                  </div>
                  <div className="text-[12px] text-muted-foreground">
                    {formatDateTimeOrDash(reservation.startTime)} ·{' '}
                    {formatDuration(reservation.duration)}
                  </div>
                  <div className="text-[12px] text-muted-foreground">
                    {reservation.treatment?.name ?? 'No treatment'} ·{' '}
                    Dr. {doctorName}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </Section>
    </>
  );
};

export default ViewInventoryPeripheralSheet;
