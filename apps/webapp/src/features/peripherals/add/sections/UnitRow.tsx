import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  Input,
} from '@repo/ui/components';
import { cn } from '@/lib/utils';
import { Barcode, Hash, Plug, Trash2, Unplug } from 'lucide-react';
import React from 'react';
import type { UseFormReturn } from 'react-hook-form';
import { PeripheralSetSelector } from '../components/PeripheralSetSelector';
import type { PeripheralProductFormValues } from '../form-schema';

type Props = {
  form: UseFormReturn<PeripheralProductFormValues>;
  index: number;
  isDuplicate: boolean;
  disabled?: boolean;
  onRemove: () => void;
  onClearAssignment: () => void;
};

export const UnitRow: React.FC<Props> = ({
  form,
  index,
  isDuplicate,
  disabled,
  onRemove,
  onClearAssignment,
}) => {
  return (
    <div
      className={cn(
        'flex flex-col gap-3 rounded-2xl border bg-white/95 px-4 py-4 shadow-sm transition',
        isDuplicate
          ? 'border-destructive/50 ring-1 ring-destructive/30'
          : 'border-primary-100/80',
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex size-7 items-center justify-center rounded-full bg-primary-50 text-xs font-semibold text-primary">
            {index + 1}
          </span>
          <span className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
            Unit {index + 1}
          </span>
        </div>
        <button
          type="button"
          onClick={onRemove}
          disabled={disabled}
          className="inline-flex items-center gap-1.5 rounded-md border border-transparent px-2 py-1 text-xs font-medium text-destructive transition hover:border-destructive/30 hover:bg-destructive/5 disabled:pointer-events-none disabled:opacity-50"
        >
          <Trash2 className="size-3.5" aria-hidden />
          Remove
        </button>
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        <FormField
          control={form.control}
          name={`units.${index}.identifier`}
          render={({ field }) => (
            <FormItem>
              <FormLabel className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                <Hash className="size-3.5 text-primary" aria-hidden />
                Identifier
              </FormLabel>
              <FormControl>
                <Input
                  placeholder="e.g. DRL-001-001"
                  autoComplete="off"
                  className={cn(
                    'font-mono',
                    isDuplicate &&
                      'border-destructive/60 ring-1 ring-destructive/30 focus-visible:ring-destructive/40',
                  )}
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name={`units.${index}.serialNumber`}
          render={({ field }) => (
            <FormItem>
              <FormLabel className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                Serial number
              </FormLabel>
              <FormControl>
                <Input
                  placeholder="Optional"
                  autoComplete="off"
                  {...field}
                  value={(field.value as string) ?? ''}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name={`units.${index}.barcode`}
          render={({ field }) => (
            <FormItem>
              <FormLabel className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                <Barcode className="size-3.5 text-primary" aria-hidden />
                Barcode
              </FormLabel>
              <FormControl>
                <Input
                  placeholder="Optional"
                  autoComplete="off"
                  {...field}
                  value={(field.value as string) ?? ''}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      </div>

      <FormField
        control={form.control}
        name={`units.${index}.peripheralSetId`}
        render={({ field }) => (
          <FormItem>
            <FormLabel className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
              <Plug className="size-3.5 text-primary" aria-hidden />
              Assign to active Peripheral Set
            </FormLabel>
            <div className="flex flex-col gap-2 md:flex-row md:items-center">
              <FormControl>
                <div className="flex-1">
                  <PeripheralSetSelector
                    value={(field.value as string) ?? ''}
                    onChange={(value) => field.onChange(value)}
                    disabled={disabled}
                  />
                </div>
              </FormControl>
              {(field.value as string) ? (
                <button
                  type="button"
                  onClick={onClearAssignment}
                  disabled={disabled}
                  className="inline-flex items-center gap-1.5 self-start rounded-md border border-transparent px-2 py-1.5 text-xs font-medium text-muted-foreground transition hover:border-primary-200 hover:bg-primary-50/40 disabled:pointer-events-none disabled:opacity-50 md:self-auto"
                >
                  <Unplug className="size-3.5" aria-hidden />
                  Unassign
                </button>
              ) : null}
            </div>
            <FormMessage />
          </FormItem>
        )}
      />
    </div>
  );
};
