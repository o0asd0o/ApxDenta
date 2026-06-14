import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@repo/ui/components';
import { useTRPC } from '@/lib/trpc';
import { useQuery } from '@tanstack/react-query';
import {
  Building2,
  CalendarDays,
  CircleDollarSign,
  FileText,
  Hash,
  Layers,
  User as UserIcon,
} from 'lucide-react';
import React, { useMemo } from 'react';
import type { UseFormReturn } from 'react-hook-form';
import type {
  PeripheralProductEditFormValues,
  PeripheralProductFormValues,
} from '../form-schema';

type FormValues =
  | PeripheralProductFormValues
  | PeripheralProductEditFormValues;

type StaffOption = {
  id: string;
  firstName: string;
  lastName: string;
  position: string;
  type: 'DOCTOR' | 'STAFF';
};

const formatStaffLabel = (staff: StaffOption) => {
  const fullName = `${staff.firstName} ${staff.lastName}`.trim();
  return fullName || staff.id;
};

const formatCurrency = (value: number) => {
  if (!Number.isFinite(value)) return '$0.00';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
  }).format(value);
};

type Props = {
  form: UseFormReturn<FormValues>;
  /** Optional floor for the quantity field. Edit mode passes the
   * computed value from `computeQuantityFloor` to prevent orphaning
   * active assigned units. */
  quantityMin?: number;
  quantityHint?: string;
};

export const PurchaseDetailsSection: React.FC<Props> = ({
  form,
  quantityMin = 1,
  quantityHint,
}) => {
  const trpc = useTRPC();

  const { data: staffList } = useQuery(
    trpc.staffs.getAllStaffs.queryOptions({ type: 'STAFF' as const, perPage: 100, page: 1 }),
  );

  const staffOptions = useMemo<StaffOption[]>(() => {
    const rawRows = (staffList?.data ?? []) as ReadonlyArray<{
      id: string;
      firstName?: string | null;
      lastName?: string | null;
      position?: string | null;
      type?: 'DOCTOR' | 'STAFF' | null;
    }>;
    return rawRows
      .map((row) => ({
        id: row.id,
        firstName: row.firstName ?? '',
        lastName: row.lastName ?? '',
        position: row.position ?? '',
        type: (row.type ?? 'STAFF') as 'DOCTOR' | 'STAFF',
      }))
      .sort((a, b) => formatStaffLabel(a).localeCompare(formatStaffLabel(b)));
  }, [staffList?.data]);

  const watchedPrice = form.watch('price');
  const watchedQuantity = form.watch('quantity');
  const purchaseValue =
    (Number(watchedPrice) || 0) * (Number(watchedQuantity) || 0);

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <FormField
        control={form.control}
        name="price"
        render={({ field }) => (
          <FormItem>
            <FormLabel className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              <CircleDollarSign className="size-3.5 text-primary" aria-hidden />
              Unit price
            </FormLabel>
            <FormControl>
              <Input
                type="number"
                min={0}
                step="0.01"
                placeholder="0.00"
                value={
                  Number.isFinite(field.value as number)
                    ? String(field.value as number)
                    : ''
                }
                onChange={(event) => {
                  const next = event.target.value;
                  field.onChange(next === '' ? 0 : Number(next));
                }}
                onBlur={field.onBlur}
                name={field.name}
                ref={field.ref}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="quantity"
        render={({ field }) => {
          const helperId = `${field.name}-helper`;
          return (
            <FormItem>
              <FormLabel className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                <Layers className="size-3.5 text-primary" aria-hidden />
                Quantity in stock
              </FormLabel>
              <FormControl>
                <Input
                  type="number"
                  min={quantityMin}
                  step="1"
                  placeholder="1"
                  aria-describedby={quantityHint ? helperId : undefined}
                  value={
                    Number.isFinite(field.value as number)
                      ? String(field.value as number)
                      : ''
                  }
                  onChange={(event) => {
                    const next = event.target.value;
                    const parsed = next === '' ? 0 : Number(next);
                    field.onChange(
                      Number.isNaN(parsed) ? 0 : Math.max(0, Math.floor(parsed)),
                    );
                  }}
                  onBlur={field.onBlur}
                  name={field.name}
                  ref={field.ref}
                />
              </FormControl>
              {quantityHint ? (
                <p
                  id={helperId}
                  className="text-[11px] text-muted-foreground"
                >
                  {quantityHint}
                </p>
              ) : null}
              <FormMessage />
            </FormItem>
          );
        }}
      />

      <div className="rounded-xl border border-dashed border-primary-100 bg-white/70 px-4 py-3">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
          Computed total purchase value
        </p>
        <p className="mt-1 text-base font-semibold text-foreground">
          {formatCurrency(purchaseValue)}
        </p>
        <p className="mt-0.5 text-[11px] text-muted-foreground">
          Unit price × quantity in stock.
        </p>
      </div>

      <FormField
        control={form.control}
        name="purchaseDate"
        render={({ field }) => (
          <FormItem>
            <FormLabel className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              <CalendarDays className="size-3.5 text-primary" aria-hidden />
              Purchase date
            </FormLabel>
            <FormControl>
              <Input
                type="date"
                value={
                  typeof field.value === 'string'
                    ? field.value.slice(0, 10)
                    : ''
                }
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

      <FormField
        control={form.control}
        name="invoiceNumber"
        render={({ field }) => (
          <FormItem>
            <FormLabel className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              <FileText className="size-3.5 text-primary" aria-hidden />
              Invoice number
            </FormLabel>
            <FormControl>
              <Input
                placeholder="Optional"
                autoComplete="off"
                {...field}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="vendorId"
        render={({ field }) => (
          <FormItem>
            <FormLabel className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              <Building2 className="size-3.5 text-primary" aria-hidden />
              Vendor UUID
            </FormLabel>
            <FormControl>
              <Input
                placeholder="00000000-0000-0000-0000-000000000000"
                autoComplete="off"
                className="font-mono"
                {...field}
              />
            </FormControl>
            <p className="text-[11px] text-muted-foreground">
              Vendor list endpoints are not modeled yet — paste a valid UUID.
            </p>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="roomId"
        render={({ field }) => (
          <FormItem>
            <FormLabel className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              <Hash className="size-3.5 text-primary" aria-hidden />
              Room UUID
            </FormLabel>
            <FormControl>
              <Input
                placeholder="00000000-0000-0000-0000-000000000000"
                autoComplete="off"
                className="font-mono"
                {...field}
              />
            </FormControl>
            <p className="text-[11px] text-muted-foreground">
              Room list endpoints are not modeled yet — paste a valid UUID.
            </p>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="staffId"
        render={({ field }) => (
          <FormItem className="md:col-span-2">
            <FormLabel className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              <UserIcon className="size-3.5 text-primary" aria-hidden />
              Created by
            </FormLabel>
            <Select
              onValueChange={field.onChange}
              value={(field.value as string) || undefined}
            >
              <FormControl>
                <SelectTrigger>
                  <SelectValue placeholder="Select a staff member" />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                {staffOptions.length === 0 ? (
                  <SelectItem value="__empty__" disabled>
                    No staff members found
                  </SelectItem>
                ) : (
                  staffOptions.map((staff) => (
                    <SelectItem key={staff.id} value={staff.id}>
                      <span className="flex w-full items-center gap-2">
                        <span className="truncate font-medium">
                          {formatStaffLabel(staff)}
                        </span>
                        <span className="ml-auto text-[10px] uppercase tracking-wide text-muted-foreground">
                          {staff.type}
                        </span>
                      </span>
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
            <FormMessage />
          </FormItem>
        )}
      />
    </div>
  );
};
