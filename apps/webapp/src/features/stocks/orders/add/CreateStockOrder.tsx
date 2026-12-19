import { PageFormActions } from '@/components/PageFormActions';
import { SelectField } from '@/components/SelectField';
import { AssetThumbnail } from '@/components/inventory/AssetThumbnail';
import { useTRPC } from '@/lib/trpc';
import {
  type StockOrderItemInput,
  createStockOrderSchema,
} from '@repo/schemas';
import {
  Button,
  Input,
  Label,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Textarea,
} from '@repo/ui/components';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate } from '@tanstack/react-router';
import {
  Building2,
  ChevronLeft,
  PackagePlus,
  Plus,
  Trash2,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { toast } from 'sonner';
import {
  calculateStockOrderTotals,
  formatStockCurrency,
} from '../../__helpers';
import { StockQuantityStepper } from '../../components/StockQuantityStepper';
import {
  AddManualProductSheet,
  getManualOrderLineKey,
} from './AddManualProductSheet';
import { OrderProductPicker } from './OrderProductPicker';

export type OrderLine = StockOrderItemInput & {
  id: string;
  imageUrl?: string | null;
};

export default function CreateStockOrder() {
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
  function openManualSheet(seed = '') {
    setManualSeed(seed);
    setManualOpen(true);
  }
  function addLine(line: OrderLine) {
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
  }
  const { data, isError } = useQuery(
    trpc.stocks.getStockVendors.queryOptions({ search: '' }),
  );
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
  function change(id: string, patch: Partial<OrderLine>) {
    setItems((current) =>
      current.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    );
  }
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
      <section className="col-[1/-1] row-start-2 grid gap-4 rounded-lg border px-5 py-4 text-sm sm:grid-cols-[1fr_1fr_1.5fr] sm:divide-x [&>div]:min-w-0 [&>div]:space-y-1 [&>div]:break-words">
        <div className="space-y-1.5 sm:pr-4">
          <Label htmlFor="vendor" className="text-xs text-muted-foreground">
            Vendor
          </Label>
          <SelectField
            id="vendor"
            value={vendorId}
            onValueChange={setVendor}
            icon={<Building2 className="size-4 shrink-0 text-grayish-blue" />}
            placeholder="Select vendor"
            options={(data?.data ?? []).map((v) => ({
              value: v.id,
              label: v.name,
            }))}
          />
          {isError && <p role="alert">Unable to load vendors.</p>}
          {data && !data.data.length && <p>No vendors available.</p>}
        </div>
        <div className="sm:pr-4">
          <p className="text-xs text-muted-foreground">Address</p>
          <p>{vendor?.address || '—'}</p>
        </div>
        <div>
          <p className="text-xs text-muted-foreground">Contact</p>
          <p>{vendor?.contactPerson || '—'}</p>
          <p className="text-xs">
            {[vendor?.contactNumber, vendor?.email].filter(Boolean).join(' · ')}
          </p>
        </div>
      </section>
      <section className="col-[1/-1] row-start-3 min-w-0 space-y-5 rounded-lg border p-5 sm:p-6">
        <h2 className="text-lg font-semibold">Add product</h2>
        <OrderProductPicker
          onAdd={addLine}
          onRequestManualAdd={(seed) => openManualSheet(seed)}
        />
        {items.length === 0 ? (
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
              onClick={() => openManualSheet()}
            >
              <Plus className="size-4" aria-hidden />
              Enter product manually
            </Button>
          </div>
        ) : (
          <>
            <Table className="[&_th]:h-11 [&_th]:bg-[#f8f9fb] [&_th]:text-xs [&_th]:uppercase [&_th]:text-slate-500 [&_td]:h-16 [&_td]:text-[13px]">
              <TableHeader>
                <TableRow>
                  <TableHead className="rounded-l-md">Product name</TableHead>
                  <TableHead>SKU</TableHead>
                  <TableHead>Order</TableHead>
                  <TableHead>Unit cost</TableHead>
                  <TableHead className="rounded-r-md">
                    <span className="sr-only">Remove</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <AssetThumbnail url={item.imageUrl} />
                        <span>
                          {item.stockName}
                          {item.unit && (
                            <span className="block text-xs text-muted-foreground">
                              {item.unit}
                            </span>
                          )}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>{item.sku}</TableCell>
                    <TableCell>
                      <StockQuantityStepper
                        min={1}
                        value={item.quantity}
                        onChange={(quantity) => change(item.id, { quantity })}
                      />
                    </TableCell>
                    <TableCell>
                      <Input
                        type="number"
                        required
                        aria-label={`Unit cost for ${item.stockName}`}
                        enableStepper={false}
                        min={0}
                        step="0.01"
                        icon={<span>$</span>}
                        className="w-28"
                        inputClassName="h-9 rounded-md border-border pl-6 text-sm"
                        value={item.unitCost}
                        onChange={(event) =>
                          change(item.id, {
                            unitCost: Number(event.target.value),
                          })
                        }
                      />
                    </TableCell>
                    <TableCell>
                      <Button
                        type="button"
                        variant="ghost"
                        aria-label={`Remove ${item.stockName}`}
                        className="size-8 p-0 text-grayish-blue hover:text-destructive"
                        onClick={() =>
                          setItems((current) =>
                            current.filter((i) => i.id !== item.id),
                          )
                        }
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
              <Button
                type="button"
                variant="outline"
                className="gap-1.5 border-border text-primary"
                onClick={() => openManualSheet()}
              >
                <Plus className="size-4" aria-hidden />
                Enter product manually
              </Button>
              <p className="ml-auto flex items-baseline gap-3 text-sm">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="text-base font-semibold tabular-nums text-foreground">
                  {formatStockCurrency(
                    calculateStockOrderTotals(items).subtotal,
                  )}
                </span>
              </p>
            </div>
          </>
        )}
        <AddManualProductSheet
          open={manualOpen}
          onOpenChange={setManualOpen}
          initialName={manualSeed}
          existingKeys={manualKeys}
          onAdd={addLine}
        />
      </section>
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
}
