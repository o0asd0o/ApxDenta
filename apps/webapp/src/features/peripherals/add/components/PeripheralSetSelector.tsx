import { useQuery } from '@tanstack/react-query';
import { Armchair } from 'lucide-react';
import React, { useMemo } from 'react';

import { Combobox } from '@/components/Combobox';
import {
  type PeripheralSetUnitSummary,
  formatPeripheralSetSubtitle,
  formatPeripheralSetTriggerMeta,
  formatPeripheralSetUnitsList,
  getAmbiguousPeripheralSetIds,
  getPeripheralSetSearchKeywords,
} from '@/lib/peripheral-set-display';
import { useTRPC } from '@/lib/trpc';

type PeripheralSetOption = {
  id: string;
  name: string;
  description?: string | null;
  isActive: boolean;
  assignedUnits: PeripheralSetUnitSummary[];
};

type Props = {
  value: string;
  onChange: (value: string) => void;
  savedSet?: { name: string; isActive: boolean } | null;
  id?: string;
  disabled?: boolean;
};

const normalizeSets = (
  rows: ReadonlyArray<{
    id: string;
    name: string;
    description?: string | null;
    isActive: boolean;
    assignedUnits?: ReadonlyArray<{
      id: string;
      identifier: string;
      peripheralName: string;
      peripheralSku?: string | null;
    }> | null;
  }>,
): PeripheralSetOption[] => {
  return rows
    .flatMap((set) =>
      set.isActive
        ? [
            {
              id: set.id,
              name: set.name,
              description: set.description ?? null,
              isActive: set.isActive,
              assignedUnits: (set.assignedUnits ?? []).map((unit) => ({
                id: unit.id,
                identifier: unit.identifier,
                peripheralName: unit.peripheralName,
                peripheralSku: unit.peripheralSku ?? undefined,
              })),
            },
          ]
        : [],
    )
    .sort((a, b) => a.name.localeCompare(b.name) || a.id.localeCompare(b.id));
};

export const PeripheralSetSelector: React.FC<Props> = ({
  value,
  onChange,
  savedSet,
  disabled,
  ...props
}) => {
  const { sets, isLoading } = useActivePeripheralSetLookup();

  const ambiguousIds = useMemo(
    () => getAmbiguousPeripheralSetIds(sets),
    [sets],
  );

  const items = useMemo(
    () => [
      { value: 'none', label: 'Unassigned', labelRaw: 'Unassigned' },
      ...sets.map((set) => {
        const showShortId = ambiguousIds.has(set.id);
        const subtitle = formatPeripheralSetSubtitle(set, { showShortId });

        const fullUnitsTitle =
          set.assignedUnits.length > 0
            ? formatPeripheralSetUnitsList(set.assignedUnits)
            : subtitle;

        return {
          value: set.id,
          labelRaw: set.name,
          keywords: getPeripheralSetSearchKeywords(set, {
            includeShortId: showShortId,
          }),
          label: (
            <div className="flex w-full min-w-0 flex-col gap-0.5">
              <span className="truncate font-medium text-gray-900">
                {set.name}
              </span>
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
    ],
    [ambiguousIds, sets],
  );

  const selectedSet = sets.find((set) => set.id === value);

  const selectedMeta = selectedSet
    ? formatPeripheralSetTriggerMeta(selectedSet, {
        showShortId: ambiguousIds.has(selectedSet.id),
      })
    : undefined;

  const triggerText = !value
    ? 'Unassigned'
    : selectedSet
      ? selectedMeta
        ? `${selectedSet.name} (${selectedMeta})`
        : selectedSet.name
      : savedSet
        ? savedSet.name + (savedSet.isActive ? '' : ' (archived)')
        : isLoading
          ? 'Loading assignment…'
          : 'Unavailable set';

  return (
    <Combobox
      {...props}
      className="gap-2 rounded-md border-border px-3 text-left font-normal focus-visible:outline-none focus-visible:ring-primary-200 focus-visible:ring-offset-0 [&>svg]:size-4.5 [&>svg]:shrink-0"
      itemClassName="items-start py-2"
      checkClassName="mt-0.5"
      items={items}
      value={value || 'none'}
      disabled={disabled || isLoading}
      triggerLabel={
        <span className="flex min-w-0 flex-1 items-center gap-2">
          <Armchair className="size-4 shrink-0 text-grayish-blue" aria-hidden />
          <span className="truncate">{triggerText}</span>
        </span>
      }
      onChange={(next) => onChange(next === 'none' ? '' : next)}
      searchPlaceholder="Search peripheral set or unit…"
      emptyText="No matching sets."
    />
  );
};

export default PeripheralSetSelector;

type ActivePeripheralSetLookup = {
  sets: PeripheralSetOption[];
  isLoading: boolean;
};

export const useActivePeripheralSetLookup = (): ActivePeripheralSetLookup => {
  const trpc = useTRPC();

  const { data, isLoading } = useQuery({
    ...trpc.peripherals.getPeripheralSets.queryOptions({}),
    staleTime: 30_000,
  });

  const sets = useMemo(() => {
    return normalizeSets(data?.data ?? []);
  }, [data?.data]);

  return { sets, isLoading };
};
