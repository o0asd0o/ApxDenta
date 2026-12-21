import { Button } from '@repo/ui/components';
import { Plus, Undo2, Unlink } from 'lucide-react';
import type React from 'react';

import type { SetUnit } from '../__set-types';
import { SectionHeading } from '../add/components/SectionHeading';
import { SetUnitLabel } from './SetUnitLabel';

type Props = {
  units: SetUnit[];
  original: SetUnit[];
  onAssign: () => void;
  onChange: (units: SetUnit[]) => void;
  disabled: boolean;
};

export const PeripheralSetUnitAssignment: React.FC<Props> = ({
  units,
  original,
  onChange,
  onAssign,
  disabled,
}) => {
  const selected = new Set(units.map((unit) => unit.id));
  const saved = new Set(original.map((unit) => unit.id));
  const added = units.filter((unit) => !saved.has(unit.id));
  const rows = [...original, ...added];

  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <SectionHeading>Unit Management</SectionHeading>
          <p className="text-xs text-muted-foreground" aria-live="polite">
            {units.length === 0
              ? 'No units assigned'
              : `${units.length} ${units.length === 1 ? 'unit' : 'units'} assigned`}
            {added.length > 0 && (
              <span className="block font-medium text-teal-700 dark:text-teal-300">
                {added.length} added · Unsaved
              </span>
            )}
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          className="gap-1.5"
          disabled={disabled}
          onClick={onAssign}
        >
          <Plus className="size-4" />
          Assign units
        </Button>
      </div>
      {rows.length > 0 && (
        <ul className="divide-y">
          {rows.map((unit) => {
            const assigned = selected.has(unit.id);

            return (
              <li
                key={unit.id}
                className="flex items-center gap-2 py-3 first:pt-0 last:pb-0"
              >
                <div
                  className={
                    assigned
                      ? 'min-w-0 flex-1'
                      : 'min-w-0 flex-1 opacity-60 line-through'
                  }
                >
                  <SetUnitLabel unit={unit} added={!saved.has(unit.id)} />
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  disabled={disabled}
                  className="shrink-0 gap-1.5 px-2 text-xs text-muted-foreground"
                  aria-label={`${assigned ? 'Unassign' : 'Restore'} ${unit.identifier}`}
                  onClick={() =>
                    onChange(
                      assigned
                        ? units.filter((row) => row.id !== unit.id)
                        : [...units, unit],
                    )
                  }
                >
                  {assigned ? (
                    <>
                      <Unlink className="size-3.5" />
                      Unassign
                    </>
                  ) : (
                    <>
                      <Undo2 className="size-3.5" />
                      Undo
                    </>
                  )}
                </Button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
};

export default PeripheralSetUnitAssignment;
