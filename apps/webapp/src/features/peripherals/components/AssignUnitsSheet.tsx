import { Button, Checkbox } from '@repo/ui/components';
import { useQuery } from '@tanstack/react-query';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type React from 'react';
import { useState } from 'react';

import { DialogDrawer } from '@/components/dialog/DialogDrawer';
import { SheetFormActions } from '@/components/dialog/SheetFormActions';
import { useSheetDismiss } from '@/components/dialog/use-sheet-dismiss';
import { SearchInput } from '@/components/SearchInput';
import { useDebouncedValue } from '@/hooks/use-debounced-value';
import { useTRPC } from '@/lib/trpc';

import type { SetUnit } from '../__set-types';
import { SetUnitLabel } from './SetUnitLabel';

type Props = {
  selected: Set<string>;
  onAdd: (units: SetUnit[]) => void;
  onClose: () => void;
};

export const AssignUnitsSheet: React.FC<Props> = ({
  selected,
  onAdd,
  onClose,
}) => {
  const trpc = useTRPC();
  const { drawerProps } = useSheetDismiss(onClose);

  const [input, setInput] = useState('');
  const [page, setPage] = useState(1);
  const [pending, setPending] = useState<SetUnit[]>([]);
  const search = useDebouncedValue(input.trim(), 250);

  const { data, isLoading, isError, refetch } = useQuery({
    ...trpc.peripherals.getAssignablePeripheralUnits.queryOptions({
      page,
      search,
    }),
    refetchOnMount: 'always',
  });

  const loading = isLoading || search !== input.trim();

  return (
    <DialogDrawer
      {...drawerProps}
      title="Assign units"
      footer={
        <SheetFormActions
          submitLabel={`Assign${pending.length > 0 ? ` (${pending.length})` : ''}`}
          submitType="button"
          submitDisabled={!pending.length}
          onSubmitClick={() => onAdd(pending)}
        />
      }
    >
      <div className="flex min-w-0 flex-col gap-4 py-2">
        <SearchInput
          placeholder="Search product, SKU or identifier"
          aria-label="Search units"
          value={input}
          onKeyDown={(event) => {
            if (event.key === 'Enter') event.preventDefault();
          }}
          onChange={(event) => {
            setInput(event.target.value);
            setPage(1);
          }}
        />
        <p className="text-xs text-muted-foreground">
          Select available units, then save the set to apply changes.
        </p>
        {loading ? (
          <output className="text-sm text-muted-foreground">
            Loading units…
          </output>
        ) : isError ? (
          <div role="alert" className="text-sm">
            Could not load units.{' '}
            <Button
              variant="ghost"
              type="button"
              onClick={() => void refetch()}
            >
              Retry
            </Button>
          </div>
        ) : !data?.data.length ? (
          <p className="py-6 text-center text-sm text-muted-foreground">
            {search ? 'No matching units.' : 'No available units.'}
          </p>
        ) : (
          <ul className="divide-y">
            {data.data.map((unit) => {
              const assigned = selected.has(unit.id);

              const checked =
                assigned || pending.some((item) => item.id === unit.id);

              return (
                <li key={unit.id}>
                  <label
                    htmlFor={`available-${unit.id}`}
                    className="flex cursor-pointer items-center gap-3 py-3 has-disabled:cursor-default has-disabled:opacity-60"
                  >
                    <Checkbox
                      id={`available-${unit.id}`}
                      aria-label={unit.identifier}
                      checked={checked}
                      disabled={assigned}
                      onCheckedChange={(next) =>
                        setPending((prev) =>
                          next
                            ? [...prev, unit]
                            : prev.filter((item) => item.id !== unit.id),
                        )
                      }
                    />
                    <SetUnitLabel unit={unit} />
                    {assigned && (
                      <span className="text-xs text-muted-foreground">
                        Added
                      </span>
                    )}
                  </label>
                </li>
              );
            })}
          </ul>
        )}
        {(page > 1 || data?.hasNextPage) && (
          <div className="flex items-center justify-center gap-3 text-xs">
            <Button
              type="button"
              variant="outline"
              aria-label="Previous page"
              disabled={page === 1 || loading}
              onClick={() => setPage(page - 1)}
            >
              <ChevronLeft className="size-4" />
            </Button>
            Page {page}
            <Button
              type="button"
              variant="outline"
              aria-label="Next page"
              disabled={!data?.hasNextPage || loading}
              onClick={() => setPage(page + 1)}
            >
              <ChevronRight className="size-4" />
            </Button>
          </div>
        )}
      </div>
    </DialogDrawer>
  );
};

export default AssignUnitsSheet;
