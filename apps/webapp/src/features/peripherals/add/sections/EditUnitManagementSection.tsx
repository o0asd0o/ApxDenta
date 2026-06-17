import { Button } from '@repo/ui/components';
import { Plug, Plus, Unplug } from 'lucide-react';
import React from 'react';
import { type UseFormReturn, useFieldArray } from 'react-hook-form';
import {
  type PeripheralProductFormUnit,
  findDuplicateIdentifierIndices,
} from '../form-helpers';
import type { PeripheralProductEditFormValues } from '../form-schema';
import { UnitRow } from './UnitRow';

type Props = {
  form: UseFormReturn<PeripheralProductEditFormValues>;
  isSaving?: boolean;
  onAppendOne: () => Promise<void> | void;
  onRemoveRow: (index: number) => Promise<void> | void;
};

export const EditUnitManagementSection: React.FC<Props> = ({
  form,
  isSaving,
  onAppendOne,
  onRemoveRow,
}) => {
  const { control, setValue, trigger, watch } = form;
  const { fields } = useFieldArray({
    control,
    name: 'units',
  });

  const units = (watch('units') ?? []) as PeripheralProductFormUnit[];

  const duplicates = React.useMemo(
    () =>
      findDuplicateIdentifierIndices(
        units as ReadonlyArray<{ identifier: string }>,
      ),
    [units],
  );

  const duplicateIndexSet = React.useMemo(
    () => new Set(duplicates.map((d) => d.index)),
    [duplicates],
  );

  const assignedCount = units.filter(
    (u) =>
      typeof u.peripheralSetId === 'string' && u.peripheralSetId.length > 0,
  ).length;
  const unassignedCount = Math.max(units.length - assignedCount, 0);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 rounded-xl border border-dashed border-primary-100 bg-white/70 px-4 py-3 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-col gap-1">
          <p className="text-sm font-medium text-foreground">
            {units.length} unit{units.length === 1 ? '' : 's'} tracked
          </p>
          <p className="text-xs text-muted-foreground">
            {assignedCount} assigned · {unassignedCount} unassigned · add or
            remove units and edit identifiers below
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => void onAppendOne()}
            disabled={isSaving}
          >
            <Plus className="mr-1.5 size-4" aria-hidden />
            Add unit
          </Button>
        </div>
      </div>

      {fields.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-primary-100 bg-white/70 px-6 py-10 text-center">
          <Unplug className="size-6 text-muted-foreground" aria-hidden />
          <p className="text-sm font-medium text-foreground">
            No units tracked
          </p>
          <p className="max-w-sm text-xs text-muted-foreground">
            Add a unit to start managing identifiers and Peripheral Set
            assignments.
          </p>
          <Button
            type="button"
            variant="secondary"
            onClick={() => void onAppendOne()}
            disabled={isSaving}
          >
            <Plus className="mr-1.5 size-4" aria-hidden />
            Add first unit
          </Button>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {fields.map((field, index) => {
            return (
              <UnitRow
                key={field.id}
                form={
                  form as unknown as React.ComponentProps<
                    typeof UnitRow
                  >['form']
                }
                index={index}
                isDuplicate={duplicateIndexSet.has(index)}
                disabled={isSaving}
                onRemove={() => void onRemoveRow(index)}
                onClearAssignment={async () => {
                  setValue(`units.${index}.peripheralSetId`, '', {
                    shouldDirty: true,
                  });
                  await trigger(`units.${index}.peripheralSetId`);
                }}
              />
            );
          })}
        </div>
      )}

      {duplicates.length > 0 ? (
        <div className="rounded-xl border border-destructive/40 bg-destructive/5 px-4 py-3 text-xs text-destructive">
          <p className="font-semibold">
            Duplicate identifier{duplicates.length > 1 ? 's' : ''} detected
          </p>
          <p className="mt-0.5">
            Each unit must have a unique identifier inside this product. The
            highlighted rows below share an identifier with at least one other
            unit.
          </p>
        </div>
      ) : null}

      <p className="text-[11px] text-muted-foreground">
        Identifiers must be 1–64 characters of letters, numbers, hyphens, or
        underscores. Existing unit ids are preserved on save; new rows receive
        fresh ids; removed rows are soft-archived. Active units can be assigned
        to at most one active Peripheral Set. Inactive sets are hidden from the
        selector.
        <span className="mt-1 block">
          <Plug className="mr-1 inline size-3 align-text-bottom" aria-hidden />
          {units.filter((u) => u.id && u.id.length > 0).length} existing ·{' '}
          {units.filter((u) => !u.id || u.id.length === 0).length} new
        </span>
      </p>
    </div>
  );
};
