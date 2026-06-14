import { Combobox } from '@/components/Combobox';
import { useTRPC } from '@/lib/trpc';
import { useQuery } from '@tanstack/react-query';
import { Loader2, Plug } from 'lucide-react';
import React, { useMemo } from 'react';

type PeripheralSetOption = {
  id: string;
  name: string;
  isActive: boolean;
};

type Props = {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  emptyMessage?: string;
  className?: string;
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

export const PeripheralSetSelector: React.FC<Props> = ({
  value,
  onChange,
  placeholder = 'Assign to active Peripheral Set',
  emptyMessage = 'No active Peripheral Set available yet.',
  className,
  disabled = false,
}) => {
  const trpc = useTRPC();

  const { data, isLoading } = useQuery({
    ...trpc.peripherals.getManagedPeripheralSets.queryOptions({
      perPage: 100,
      page: 1,
      excludeTotalCount: true,
    }),
    staleTime: 30_000,
  });

  const sets = useMemo(() => {
    const rows = (data?.data ?? []) as ReadonlyArray<{
      id: string;
      name: string;
      isActive: boolean;
    }>;
    return normalizeSets(rows);
  }, [data?.data]);

  const items = useMemo(
    () =>
      sets.map((set) => ({
        value: set.id,
        label: (
          <span className="flex w-full items-center gap-2">
            <Plug className="size-3.5 text-primary" aria-hidden />
            <span className="truncate font-medium">{set.name}</span>
            <span className="ml-auto inline-flex items-center rounded-full bg-green-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-green-700">
              Active
            </span>
          </span>
        ),
        labelRaw: set.name,
      })),
    [sets],
  );

  if (isLoading) {
    return (
      <div
        className={`flex h-10 items-center gap-2 rounded-sm border border-dashed border-primary-100 bg-white/70 px-3 text-xs text-muted-foreground ${className ?? ''}`}
      >
        <Loader2 className="size-3.5 animate-spin" aria-hidden />
        Loading active Peripheral Sets...
      </div>
    );
  }

  return (
    <div className={disabled ? 'pointer-events-none opacity-50' : undefined}>
      <Combobox
        items={items}
        value={value || undefined}
        onChange={(next) => onChange(next)}
        placeholder={placeholder}
        searchPlaceholder="Search active Peripheral Sets..."
        emptyText={
          sets.length === 0
            ? emptyMessage
            : 'No matching Peripheral Set found.'
        }
      />
    </div>
  );
};

export const useActivePeripheralSetLookup = (): {
  sets: PeripheralSetOption[];
  isLoading: boolean;
} => {
  const trpc = useTRPC();
  const { data, isLoading } = useQuery({
    ...trpc.peripherals.getManagedPeripheralSets.queryOptions({
      perPage: 100,
      page: 1,
      excludeTotalCount: true,
    }),
    staleTime: 30_000,
  });

  const sets = useMemo(() => {
    const rows = (data?.data ?? []) as ReadonlyArray<{
      id: string;
      name: string;
      isActive: boolean;
    }>;
    return normalizeSets(rows);
  }, [data?.data]);

  return { sets, isLoading };
};
