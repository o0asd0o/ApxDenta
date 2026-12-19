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
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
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
import { Building2, ChevronLeft, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import {
  calculateStockOrderTotals,
  formatStockCurrency,
} from '../../__helpers';
import { StockQuantityStepper } from '../../components/StockQuantityStepper';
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
      className="mx-auto flex w-full max-w-[888px] flex-col gap-7 px-5 py-8 sm:px-8"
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
      <div className="flex items-center gap-3">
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
      <section className="grid gap-4 rounded-lg border px-5 py-4 text-sm sm:grid-cols-[1fr_1fr_1.5fr] sm:divide-x [&>div]:min-w-0 [&>div]:space-y-1 [&>div]:break-words">
        <div className="sm:pr-4">
          <Label htmlFor="vendor" className="text-xs text-muted-foreground">
            Vendor
          </Label>
          <Select value={vendorId} onValueChange={setVendor}>
            <SelectTrigger
              id="vendor"
              icon={<Building2 className="size-4 shrink-0 text-grayish-blue" />}
              className="h-8 w-full gap-2 border-transparent px-0 shadow-none"
            >
              <SelectValue placeholder="Select vendor" />
            </SelectTrigger>
            <SelectContent>
              {data?.data.map((v) => (
                <SelectItem key={v.id} value={v.id}>
                  {v.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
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
      <section className="min-w-0 space-y-5 rounded-lg border p-5 sm:p-6">
        <h2 className="text-lg font-semibold">Add product</h2>
        <OrderProductPicker
          onAdd={(line) =>
            setItems((current) => {
              const existing = current.find((item) => item.id === line.id);
              return existing
                ? current.map((item) =>
                    item.id === line.id
                      ? { ...item, quantity: item.quantity + 1 }
                      : item,
                  )
                : [...current, line];
            })
          }
        />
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
                      change(item.id, { unitCost: Number(event.target.value) })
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
            {!items.length && (
              <TableRow>
                <TableCell
                  colSpan={5}
                  className="text-center text-muted-foreground"
                >
                  Search for a product to add it to this order.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
        {!!items.length && (
          <p className="text-right text-sm font-medium">
            Subtotal　
            {formatStockCurrency(calculateStockOrderTotals(items).subtotal)}
          </p>
        )}
      </section>
      <div className="space-y-2">
        <Label htmlFor="note">Note</Label>
        <Textarea
          id="note"
          className="min-h-28 rounded-md border-border"
          placeholder="Add a note"
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />
      </div>
      <div className="flex justify-end gap-4">
        <Button asChild variant="ghost">
          <Link to="/stocks">Cancel</Link>
        </Button>
        <Button
          type="submit"
          className="px-6"
          disabled={!vendor || !items.length}
          isLoading={create.isPending}
        >
          Review Order
        </Button>
      </div>
    </form>
  );
}
