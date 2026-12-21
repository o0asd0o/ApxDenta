import type React from 'react';
import { type UseFormReturn, useFieldArray, useWatch } from 'react-hook-form';

import { SectionHeading } from '../components/SectionHeading';
import { findDuplicateIdentifierIndices } from '../form-helpers';
import type { PeripheralProductEditFormValues } from '../form-schema';
import { AddUnitSheet } from './AddUnitSheet';
import { UnitRow } from './UnitRow';

type Props = {
  form: UseFormReturn<PeripheralProductEditFormValues>;
  units: ReadonlyArray<{
    identifier: string;
    peripheralSetId: string | null;
    assignedSet?: { name: string; isActive: boolean } | null;
  }>;
  isSaving?: boolean;
  onRemoveRow: (index: number) => void;
};

export const EditUnitManagementSection: React.FC<Props> = ({
  form,
  units: savedUnits,
  isSaving,
  onRemoveRow,
}) => {
  const { control } = form;
  const { fields, append } = useFieldArray({ control, name: 'units' });
  const units = useWatch({ control, name: 'units' });

  const duplicates = new Set(
    findDuplicateIdentifierIndices(units).map((issue) => issue.index),
  );

  const assigned = units.filter((unit) => unit.peripheralSetId).length;

  const savedSets = new Map(
    savedUnits.map((unit) => [unit.peripheralSetId, unit.assignedSet]),
  );

  return (
    <section className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <SectionHeading>Unit Management</SectionHeading>
          <p className="text-xs text-muted-foreground" aria-live="polite">
            {units.length === 0
              ? 'No units added yet'
              : `${assigned} of ${units.length} ${units.length === 1 ? 'unit' : 'units'} assigned`}
          </p>
        </div>
        <AddUnitSheet
          productForm={form}
          savedUnits={savedUnits}
          disabled={isSaving}
          onAdd={(unit) => {
            append(unit, { shouldFocus: false });
            form.setValue('quantity', fields.length + 1, { shouldDirty: true });
            void form.trigger(['units', 'quantity']);
          }}
        />
      </div>
      {fields.map((field, index) => (
        <UnitRow
          key={field.id}
          index={index}
          savedSet={savedSets.get(units[index]?.peripheralSetId ?? '')}
          isDuplicate={duplicates.has(index)}
          disabled={isSaving}
          onRemove={fields.length > 1 ? () => onRemoveRow(index) : undefined}
        />
      ))}
    </section>
  );
};

export default EditUnitManagementSection;
