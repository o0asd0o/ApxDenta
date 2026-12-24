import { Button, Skeleton } from '@repo/ui/components';
import { PackagePlus, Plus } from 'lucide-react';
import type React from 'react';

import {
  calculateStockOrderTotals,
  formatStockCurrency,
} from '../../__helpers';
import { AddManualProductSheet } from './AddManualProductSheet';
import CreateStockOrderItemsTable from './CreateStockOrderItemsTable';
import type { OrderLine } from './order-line';
import { OrderProductPicker } from './OrderProductPicker';

type Props = {
  items: OrderLine[];
  isPrefilling?: boolean;
  manualKeys: ReadonlySet<string>;
  manualOpen: boolean;
  manualSeed: string;
  onAdd: (line: OrderLine) => void;
  onChange: (id: string, patch: Partial<OrderLine>) => void;
  onManualOpenChange: (open: boolean) => void;
  onOpenManualSheet: () => void;
  onRemove: (id: string) => void;
  onRequestManualAdd: (searchText: string) => void;
};

const CreateStockOrderItemsSection: React.FC<Props> = ({
  items,
  isPrefilling = false,
  manualKeys,
  manualOpen,
  manualSeed,
  onAdd,
  onChange,
  onManualOpenChange,
  onOpenManualSheet,
  onRemove,
  onRequestManualAdd,
}) => {
  return (
    <section className="col-[1/-1] row-start-3 min-w-0 space-y-5 rounded-lg border p-5 sm:p-6">
      <h2 className="text-lg font-semibold">Add product</h2>
      <OrderProductPicker
        onAdd={onAdd}
        onRequestManualAdd={onRequestManualAdd}
      />
      {items.length === 0 && isPrefilling ? (
        <div
          className="space-y-3 rounded-lg border border-border p-4"
          aria-busy="true"
        >
          <Skeleton className="h-5 w-44" />
          <Skeleton className="h-10 w-full" />
        </div>
      ) : items.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed border-border bg-[#f8f9fb]/70 px-5 py-8 text-center">
          <div className="flex size-10 items-center justify-center rounded-full bg-white text-grayish-blue ring-1 ring-border">
            <PackagePlus className="size-5" aria-hidden />
          </div>
          <div className="space-y-1">
            <p className="text-sm font-medium text-foreground">
              No products in this order yet
            </p>
            <p className="text-xs text-muted-foreground">
              Search existing stock above, or add a product manually.
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            className="mt-1 gap-1.5 border-border bg-white text-primary"
            onClick={onOpenManualSheet}
          >
            <Plus className="size-4" aria-hidden />
            Enter product manually
          </Button>
        </div>
      ) : (
        <>
          <CreateStockOrderItemsTable
            items={items}
            onChange={onChange}
            onRemove={onRemove}
          />
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
            <Button
              type="button"
              variant="outline"
              className="gap-1.5 border-border text-primary"
              onClick={onOpenManualSheet}
            >
              <Plus className="size-4" aria-hidden />
              Enter product manually
            </Button>
            <p className="ml-auto flex items-baseline gap-3 text-sm">
              <span className="text-muted-foreground">Subtotal</span>
              <span className="text-base font-semibold tabular-nums text-foreground">
                {formatStockCurrency(calculateStockOrderTotals(items).subtotal)}
              </span>
            </p>
          </div>
        </>
      )}
      <AddManualProductSheet
        open={manualOpen}
        onOpenChange={onManualOpenChange}
        initialName={manualSeed}
        existingKeys={manualKeys}
        onAdd={onAdd}
      />
    </section>
  );
};

export default CreateStockOrderItemsSection;
