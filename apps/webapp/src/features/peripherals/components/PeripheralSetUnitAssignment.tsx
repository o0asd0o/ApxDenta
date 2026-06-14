import { useTRPC } from '@/lib/trpc';
import { useQuery } from '@tanstack/react-query';
import { Check, Loader2, Plug, Unplug } from 'lucide-react';
import React, { useMemo } from 'react';

type Props = {
  selectedUnitIds: string[];
  onSelectionChange: (ids: string[]) => void;
  disabled?: boolean;
  /**
   * In edit mode, the current set's assigned unit ids. The picker will
   * include these units (pre-selected) so the user can unassign by
   * unchecking. Unused on the create page.
   */
  initiallyAssignedUnitIds?: string[];
};

type AvailableUnit = {
  id: string;
  identifier: string;
  peripheralSetId: string | null;
  isActive: boolean;
  lifecycleStatus: string;
  productName: string;
  productSku: string;
};

export const PeripheralSetUnitAssignment: React.FC<Props> = ({
  selectedUnitIds,
  onSelectionChange,
  disabled = false,
  initiallyAssignedUnitIds = [],
}) => {
  const trpc = useTRPC();

  const { data: productsData, isLoading } = useQuery(
    trpc.peripherals.getPeripheralProducts.queryOptions({
      perPage: 100,
      page: 1,
      excludeTotalCount: true,
    }),
  );

  // Active units from the inventory list. The list query returns both
  // unassigned and assigned units, so we can show both pools in the
  // picker — currently-assigned-to-this-set units are pre-selected, and
  // unchecking one will unassign it on save.
  const activeUnits = useMemo<AvailableUnit[]>(() => {
    const products = (productsData?.data ?? []) as Array<Record<string, unknown>>;
    const units: AvailableUnit[] = [];
    for (const product of products) {
      const productName = (product.name as string) ?? '';
      const productSku = (product.sku as string) ?? '';
      const productUnits = (product.units as Array<Record<string, unknown>>) ?? [];
      for (const unit of productUnits) {
        if (unit.isActive === true || unit.isActive === 1) {
          units.push({
            id: unit.id as string,
            identifier: (unit.identifier as string) ?? '',
            peripheralSetId: (unit.peripheralSetId as string) ?? null,
            isActive: unit.isActive as boolean,
            lifecycleStatus: (unit.lifecycleStatus as string) ?? 'ACTIVE',
            productName,
            productSku,
          });
        }
      }
    }
    return units;
  }, [productsData?.data]);

  const initialAssignedSet = useMemo(
    () => new Set(initiallyAssignedUnitIds),
    [initiallyAssignedUnitIds],
  );

  // Units eligible to be (or already) assigned to this set:
  //  - unassigned units (peripheralSetId === null)
  //  - units already assigned to this set (pre-selected)
  const eligibleUnits = useMemo(
    () =>
      activeUnits.filter(
        (u) => u.peripheralSetId === null || initialAssignedSet.has(u.id),
      ),
    [activeUnits, initialAssignedSet],
  );

  const toggleUnit = (unitId: string) => {
    if (disabled) return;
    if (selectedUnitIds.includes(unitId)) {
      onSelectionChange(selectedUnitIds.filter((id) => id !== unitId));
    } else {
      onSelectionChange([...selectedUnitIds, unitId]);
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-24 items-center justify-center text-sm text-muted-foreground">
        <Loader2 className="mr-2 size-4 animate-spin" aria-hidden />
        Loading available units...
      </div>
    );
  }

  if (eligibleUnits.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-primary-100 bg-white/70 px-6 py-10 text-center">
        <Unplug className="size-6 text-muted-foreground" aria-hidden />
        <p className="text-sm font-medium text-foreground">
          No available units
        </p>
        <p className="max-w-sm text-xs text-muted-foreground">
          All active units are currently assigned to other Peripheral Sets. Create or unassign units first.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          {selectedUnitIds.length} unit{selectedUnitIds.length !== 1 ? 's' : ''} selected
        </p>
      </div>

      <div className="flex flex-col gap-1.5 max-h-[320px] overflow-y-auto rounded-xl border border-primary-100/60 bg-white/70 p-2">
        {eligibleUnits.map((unit) => {
          const isSelected = selectedUnitIds.includes(unit.id);
          const isCurrentAssignment = initialAssignedSet.has(unit.id);
          return (
            <button
              key={unit.id}
              type="button"
              disabled={disabled}
              onClick={() => toggleUnit(unit.id)}
              className={`flex items-center gap-3 rounded-lg px-3 py-2 text-left transition hover:bg-primary-50/60 disabled:pointer-events-none disabled:opacity-50 ${
                isSelected ? 'bg-primary-50/80 ring-1 ring-primary-200' : ''
              }`}
            >
              <div
                className={`flex size-5 shrink-0 items-center justify-center rounded border ${
                  isSelected
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'border-gray-300 bg-white'
                }`}
              >
                {isSelected && <Check className="size-3" />}
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-medium text-foreground">
                  {unit.identifier}
                </span>
                <span className="text-[11px] text-muted-foreground">
                  {unit.productName} · {unit.productSku}
                </span>
              </div>
              <Plug className="ml-auto size-3.5 text-muted-foreground" aria-hidden />
              {isCurrentAssignment ? (
                <span className="ml-1 inline-flex items-center rounded-full bg-primary-50 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-primary">
                  current
                </span>
              ) : null}
            </button>
          );
        })}
      </div>

      <p className="text-[11px] text-muted-foreground">
        Only active unassigned units and units currently assigned to this set are shown. Each unit can belong to at most one Peripheral Set.
      </p>
    </div>
  );
};
