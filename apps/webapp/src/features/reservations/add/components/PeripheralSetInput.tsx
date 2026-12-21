import { Lock } from 'lucide-react';
import React from 'react';

import { Combobox } from '@/components/Combobox';
import {
  formatPeripheralSetSubtitle,
  formatPeripheralSetTriggerMeta,
  formatPeripheralSetUnitsList,
  formatPeripheralUnitLabel,
  getAmbiguousPeripheralSetIds,
  getPeripheralSetSearchKeywords,
} from '@/lib/peripheral-set-display';
import { cn } from '@/lib/utils';

import type { PeripheralSetOption } from '../../components/__types';

type Props = {
  id?: string;
  value?: string;
  onChange?: (value: string) => void;
  peripheralSets: PeripheralSetOption[];
  placeholder?: string;
  'aria-invalid'?: React.AriaAttributes['aria-invalid'];
  'aria-describedby'?: string;
};

const PeripheralSetInput: React.FC<Props> = ({
  id,
  value,
  onChange,
  peripheralSets,
  placeholder = 'Select Peripheral Set',
  'aria-invalid': ariaInvalid,
  'aria-describedby': ariaDescribedBy,
}) => {
  const ambiguousIds = React.useMemo(
    () => getAmbiguousPeripheralSetIds(peripheralSets),
    [peripheralSets],
  );

  const selectedSet = React.useMemo(
    () => peripheralSets.find((set) => set.id === value),
    [peripheralSets, value],
  );

  const items = React.useMemo(
    () =>
      peripheralSets.map((set) => {
        const showShortId = ambiguousIds.has(set.id);
        const units = set.assignedUnits ?? [];
        const subtitle = formatPeripheralSetSubtitle(set, { showShortId });

        const triggerMeta = formatPeripheralSetTriggerMeta(set, {
          showShortId,
        });

        const fullUnitsTitle =
          units.length > 0 ? formatPeripheralSetUnitsList(units) : subtitle;

        return {
          value: set.id,
          labelRaw: set.name,
          keywords: getPeripheralSetSearchKeywords(set, {
            includeShortId: showShortId,
          }),
          triggerLabel: (
            <div className="flex w-full min-w-0 items-center justify-between gap-3">
              <span className="flex min-w-0 flex-1 items-center gap-1.5">
                <span className="truncate text-gray-900">{set.name}</span>
                {triggerMeta && (
                  <span className="shrink-0 text-xs text-muted-foreground">
                    ({triggerMeta})
                  </span>
                )}
              </span>
              <span
                className={cn(
                  'inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-xs font-medium',
                  set.isAvailable ? 'text-green-600' : 'text-gray-400',
                )}
              >
                {!set.isAvailable && (
                  <Lock className="size-3 shrink-0" aria-hidden="true" />
                )}
                {set.isAvailable ? 'Available' : 'Occupied'}
              </span>
            </div>
          ),
          label: (
            <div className="flex w-full min-w-0 flex-col gap-0.5">
              <div className="flex w-full min-w-0 items-center justify-between gap-3">
                <span className="min-w-0 flex-1 truncate font-medium text-gray-900">
                  {set.name}
                </span>
                <span
                  data-peripheral-set-status
                  className={cn(
                    'inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-xs font-medium',
                    set.isAvailable ? 'text-green-600' : 'text-gray-400',
                  )}
                >
                  {!set.isAvailable && (
                    <Lock className="size-3 shrink-0" aria-hidden="true" />
                  )}
                  {set.isAvailable ? 'Available' : 'Occupied'}
                </span>
              </div>
              <span
                className="truncate text-xs text-muted-foreground"
                title={fullUnitsTitle}
              >
                {subtitle}
              </span>
            </div>
          ),
        };
      }),
    [ambiguousIds, peripheralSets],
  );

  const selectedUnits = selectedSet?.assignedUnits ?? [];

  return (
    <div className="flex flex-col gap-2">
      <Combobox
        id={id}
        value={value}
        onChange={onChange}
        aria-invalid={ariaInvalid}
        aria-describedby={ariaDescribedBy}
        placeholder={placeholder}
        searchPlaceholder="Search peripheral set or unit..."
        emptyText={
          peripheralSets.length === 0
            ? 'No peripheral set available for this time slot.'
            : 'No peripheral set found.'
        }
        itemClassName="items-start py-2"
        checkClassName="mt-0.5"
        items={items}
      />

      {selectedSet &&
        (selectedUnits.length > 0 ? (
          <div
            className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground"
            data-testid="selected-peripheral-set-units"
          >
            <span className="font-medium text-gray-600">Units:</span>
            {selectedUnits.map((unit) => (
              <span
                key={unit.id}
                className="inline-flex max-w-full items-center rounded border border-gray-200 bg-gray-50 px-2 py-0.5 text-xs text-gray-700"
              >
                <span className="truncate">
                  {formatPeripheralUnitLabel(unit)}
                </span>
              </span>
            ))}
          </div>
        ) : (
          <p
            className="text-xs text-muted-foreground"
            data-testid="selected-peripheral-set-units"
          >
            No units assigned to this set.
            {selectedSet.description ? ` ${selectedSet.description}` : ''}
          </p>
        ))}
    </div>
  );
};

export default PeripheralSetInput;
