import { Button } from '@repo/ui/components';
import { ArrowRight, Plug, Plus, Unplug } from 'lucide-react';
import React from 'react';
import { type UseFormReturn, useFieldArray } from 'react-hook-form';
import {
  type UnitAssignment,
  buildDraftUnits,
  computeQuantityFloor,
  findDuplicateIdentifierIndices,
  generateIdentifierSuggestions,
} from '../form-helpers';
import type {
  PeripheralProductFormUnit,
  PeripheralProductFormValues,
} from '../form-schema';
import { UnitRow } from './UnitRow';

type Props = {
  form: UseFormReturn<PeripheralProductFormValues>;
  isSaving?: boolean;
  /**
   * Optional override for the "regenerate from quantity" floor. Edit
   * mode passes `assignedActiveUnits` so the user cannot drop below
   * the number of units that are still scheduled.
   */
  regenFloor?: number;
};

export const UnitManagementSection: React.FC<Props> = ({
  form,
  isSaving,
  regenFloor = 1,
}) => {
  const { control, getValues, setValue, watch, trigger } = form;
  const { fields, append, remove, replace } = useFieldArray({
    control,
    name: 'units',
  });

  const units = watch('units') ?? [];
  const quantity = watch('quantity');
  const sku = watch('sku');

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

  const handleRegenerate = async () => {
    const safeQuantity = Math.max(0, Math.floor(Number(quantity) || 0));
    if (safeQuantity < regenFloor) {
      return;
    }
    const drafts = buildDraftUnits(sku, safeQuantity);
    replace(drafts);
    await trigger('units');
  };

  const handleAppendOne = async () => {
    const existing = (getValues('units') ?? []) as PeripheralProductFormUnit[];
    const existingIdentifiers = new Set(
      existing.map((u) => u.identifier.trim().toLowerCase()),
    );
    const safeSku = sku || 'UNIT';
    const candidates = generateIdentifierSuggestions(
      safeSku,
      existing.length + 1,
    );
    const nextIdentifier =
      candidates.find(
        (candidate) => !existingIdentifiers.has(candidate.toLowerCase()),
      ) ?? `${safeSku}-${String(existing.length + 1).padStart(3, '0')}`;
    append({
      identifier: nextIdentifier,
      serialNumber: '',
      barcode: '',
      peripheralSetId: '',
    });
    setValue('quantity', existing.length + 1, { shouldDirty: true });
    await trigger(['units', 'quantity']);
  };

  const handleRemoveRow = async (index: number) => {
    remove(index);
    const remaining = (getValues('units') ?? []).length;
    setValue('quantity', remaining, { shouldDirty: true });
    await trigger(['units', 'quantity']);
  };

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
            {units.length} unit{units.length === 1 ? '' : 's'} drafted
          </p>
          <p className="text-xs text-muted-foreground">
            {assignedCount} assigned · {unassignedCount} unassigned · quantity
            in stock stays in sync with the draft count
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="secondary"
            onClick={handleRegenerate}
            disabled={
              isSaving || Math.floor(Number(quantity) || 0) < regenFloor
            }
          >
            <Plug className="mr-1.5 size-4" aria-hidden />
            Regenerate from quantity (
            {Math.max(0, Math.floor(Number(quantity) || 0))})
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={handleAppendOne}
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
            No draft units yet
          </p>
          <p className="max-w-sm text-xs text-muted-foreground">
            Generate identifiers from the quantity, or append a single unit.
            Each unit needs a unique identifier inside this product.
          </p>
          <Button
            type="button"
            variant="secondary"
            onClick={handleAppendOne}
            disabled={isSaving}
          >
            <Plus className="mr-1.5 size-4" aria-hidden />
            Add first unit
            <ArrowRight className="ml-1.5 size-4" aria-hidden />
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
                onRemove={() => handleRemoveRow(index)}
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
        underscores. Active units can be assigned to at most one active
        Peripheral Set. Inactive sets are hidden from the selector.
      </p>
    </div>
  );
};

export const buildUnitAssignmentFloor = (
  units: ReadonlyArray<UnitAssignment>,
) => {
  return computeQuantityFloor(units);
};
