import { createStockOrderSchema } from '@repo/schemas';
import { Button, Label, Textarea } from '@repo/ui/components';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate } from '@tanstack/react-router';
import { ChevronLeft } from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { toast } from 'sonner';

import { PageFormActions } from '@/components/PageFormActions';
import { useTRPC } from '@/lib/trpc';

import { getManualOrderLineKey } from './AddManualProductSheet';
import CreateStockOrderItemsSection from './CreateStockOrderItemsSection';
import CreateStockOrderVendorSection from './CreateStockOrderVendorSection';
import type { OrderLine } from './order-line';
import { usePrefillStockOrder } from './usePrefillStockOrder';

export type { OrderLine } from './order-line';

const CreateStockOrder: React.FC = () => {
  const trpc = useTRPC();
  const client = useQueryClient();
  const navigate = useNavigate();
  const [vendorId, setVendor] = useState('');
  const [note, setNote] = useState('');
  const [items, setItems] = useState<OrderLine[]>([]);
  const [manualOpen, setManualOpen] = useState(false);
  const [manualSeed, setManualSeed] = useState('');

  const manualKeys = useMemo(
    () =>
      new Set(
        items
          .filter((item) => !item.stockId)
          .map((item) => getManualOrderLineKey(item.sku, item.stockName)),
      ),
    [items],
  );

  const openManualSheet = (seed = '') => {
    setManualSeed(seed);
    setManualOpen(true);
  };

  const addLine = (line: OrderLine) => {
    setItems((current) => {
      const existing = current.find((item) => item.id === line.id);

      return existing
        ? current.map((item) =>
            item.id === line.id
              ? { ...item, quantity: item.quantity + line.quantity }
              : item,
          )
        : [...current, line];
    });
  };

  const { data, isError } = useQuery(
    trpc.stocks.getStockVendors.queryOptions({ search: '' }),
  );

  const { isPrefilling } = usePrefillStockOrder({
    vendorOptions: data?.data,
    onPrefillItem: (line) => {
      setItems((current) =>
        current.some((item) => item.id === line.id)
          ? current
          : [...current, line],
      );
    },
    onPrefillVendor: (nextVendorId) => {
      setVendor((current) => current || nextVendorId);
    },
  });

  const vendor = data?.data.find((v) => v.id === vendorId);

  const create = useMutation(
    trpc.stocks.createStockOrder.mutationOptions({
      onSuccess: ({ data: order }) => {
        client.invalidateQueries({
          queryKey: trpc.stocks.getStockOrders.queryKey(),
          refetchType: 'all',
        });
        toast.success('Order created', { description: 'Ready for review.' });
        void navigate({
          to: '/stocks/orders/$orderId',
          params: { orderId: order.id },
        });
      },
      onError: (error) => toast.error(error.message),
    }),
  );

  const change = (id: string, patch: Partial<OrderLine>) => {
    setItems((current) =>
      current.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    );
  };

  const removeLine = (id: string) => {
    setItems((current) => current.filter((item) => item.id !== id));
  };

  return (
    <form
      className="mx-auto grid w-full max-w-[888px] grid-cols-[minmax(0,1fr)] gap-x-3 gap-y-7 px-5 pt-8 pb-[calc(2rem+env(safe-area-inset-bottom))] sm:px-8 md:grid-cols-[minmax(0,1fr)_auto] md:pb-8"
      onSubmit={(event) => {
        event.preventDefault();

        if (create.isPending) return;

        const result = createStockOrderSchema.safeParse({
          items,
          vendorId,
          note: note.trim() || undefined,
        });

        if (!result.success) {
          toast.error(
            result.error.issues[0]?.message ?? 'Check the order details.',
          );

          return;
        }

        create.mutate(result.data);
      }}
    >
      <div className="col-start-1 row-start-1 flex items-center gap-3 md:self-center">
        <Button
          asChild
          variant="light"
          className="size-8 rounded-full bg-muted p-0"
        >
          <Link to="/stocks" aria-label="Back to stocks">
            <ChevronLeft className="size-4" />
          </Link>
        </Button>
        <h1 className="text-xl font-semibold">New stock order</h1>
      </div>
      <CreateStockOrderVendorSection
        vendorId={vendorId}
        vendorOptions={data?.data ?? []}
        vendor={vendor}
        isError={isError}
        showEmptyState={Boolean(data && !data.data.length)}
        onVendorChange={setVendor}
      />
      <CreateStockOrderItemsSection
        items={items}
        isPrefilling={isPrefilling}
        manualKeys={manualKeys}
        manualOpen={manualOpen}
        manualSeed={manualSeed}
        onAdd={addLine}
        onChange={change}
        onManualOpenChange={setManualOpen}
        onOpenManualSheet={() => openManualSheet()}
        onRemove={removeLine}
        onRequestManualAdd={(seed) => openManualSheet(seed)}
      />
      <div className="col-[1/-1] row-start-4 space-y-2">
        <Label htmlFor="note">Note</Label>
        <Textarea
          id="note"
          className="min-h-28 rounded-md border-border"
          placeholder="Add a note"
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />
      </div>
      <PageFormActions
        className="col-start-1 row-start-5 md:col-start-2 md:row-start-1"
        cancel={{ asChild: true, children: <Link to="/stocks">Cancel</Link> }}
        submit={{
          children: 'Review Order',
          className: 'px-6',
          disabled: !vendor || !items.length,
          isLoading: create.isPending,
        }}
      />
    </form>
  );
};

export default CreateStockOrder;
