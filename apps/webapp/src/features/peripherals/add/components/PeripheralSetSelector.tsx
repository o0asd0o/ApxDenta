import { Combobox } from '@/components/Combobox';
import { useTRPC } from '@/lib/trpc';
import { useQuery } from '@tanstack/react-query';
import { Armchair } from 'lucide-react';
import { useMemo } from 'react';

type PeripheralSetOption = {
  id: string;
  name: string;
  isActive: boolean;
};

type Props = {
  value: string;
  onChange: (value: string) => void;
  savedSet?: { name: string; isActive: boolean } | null;
  id?: string;
  disabled?: boolean;
};

const normalizeSets = (
  rows: ReadonlyArray<{ id: string; name: string; isActive: boolean }>,
): PeripheralSetOption[] => {
  return rows
    .filter((set) => set.isActive)
    .map((set) => ({
      id: set.id,
      name: set.name,
      isActive: set.isActive,
    }))
    .sort((a, b) => a.name.localeCompare(b.name));
};

export function PeripheralSetSelector({
  value,
  onChange,
  savedSet,
  disabled,
  ...props
}: Props) {
  const { sets, isLoading } = useActivePeripheralSetLookup();
  const items = useMemo(
    () => [
      { value: 'none', label: 'Unassigned', labelRaw: 'Unassigned' },
      ...sets.map((set) => ({
        value: set.id,
        label: set.name,
        labelRaw: set.name,
      })),
    ],
    [sets],
  );
  const selected = items.find((item) => item.value === (value || 'none'));
  const fallback = savedSet
    ? savedSet.name + (savedSet.isActive ? '' : ' (archived)')
    : isLoading
      ? 'Loading assignment…'
      : 'Unavailable set';

  return (
    <Combobox
      {...props}
      className="gap-2 rounded-md border-border px-2.5 text-left font-normal focus-visible:outline-none focus-visible:ring-primary-200 focus-visible:ring-offset-0 [&>svg]:size-4.5 [&>svg]:shrink-0"
      items={items}
      value={value || 'none'}
      disabled={disabled || isLoading}
      triggerLabel={
        <span className="flex min-w-0 flex-1 items-center gap-2">
          <Armchair className="size-4 shrink-0 text-grayish-blue" aria-hidden />
          <span className="truncate">{selected?.label ?? fallback}</span>
        </span>
      }
      onChange={(next) => onChange(next === 'none' ? '' : next)}
      searchPlaceholder="Search peripheral sets…"
      emptyText="No matching sets."
    />
  );
}

export const useActivePeripheralSetLookup = (): {
  sets: PeripheralSetOption[];
  isLoading: boolean;
} => {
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
