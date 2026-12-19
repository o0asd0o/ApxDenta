import { SearchInput } from '@/components/SearchInput';
import { AssetThumbnail } from '@/components/inventory/AssetThumbnail';
import { useTRPC } from '@/lib/trpc';
import type { StockCategory } from '@repo/schemas';
import {
  Button,
  Command,
  CommandEmpty,
  CommandItem,
  CommandList,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@repo/ui/components';
import { useQuery } from '@tanstack/react-query';
import { Command as CommandPrimitive } from 'cmdk';
import { useEffect, useState } from 'react';
import { STOCK_CATEGORY_OPTIONS, formatStockCurrency } from '../../__helpers';
import type { OrderLine } from './CreateStockOrder';

export function OrderProductPicker({
  onAdd,
}: { onAdd: (line: OrderLine) => void }) {
  const trpc = useTRPC();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [manual, setManual] = useState(false);
  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [unit, setUnit] = useState('');
  const [category, setCategory] = useState<StockCategory>();
  useEffect(() => {
    const timer = setTimeout(() => setQuery(search.trim()), 200);
    return () => clearTimeout(timer);
  }, [search]);
  const { data, isLoading, isError } = useQuery({
    ...trpc.stocks.getStocks.queryOptions({
      search: query,
      perPage: 12,
      excludeTotalCount: true,
    }),
    enabled: open,
  });
  function add(item: OrderLine) {
    onAdd(item);
    setOpen(false);
    setSearch('');
    setManual(false);
    setName('');
    setSku('');
    setUnit('');
    setCategory(undefined);
  }
  return (
    <div className="space-y-2">
      <div
        className="relative"
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
        }}
      >
        <Command
          shouldFilter={false}
          className="overflow-visible bg-transparent"
          label="Search by product name or SKU"
          onKeyDown={(e) => {
            if (e.key === 'Escape' && open) {
              e.preventDefault();
              setOpen(false);
            }
          }}
        >
          <CommandPrimitive.Input
            asChild
            value={search}
            onFocus={() => setOpen(true)}
            onClick={() => setOpen(true)}
            onValueChange={(value) => {
              setSearch(value);
              setOpen(true);
            }}
          >
            <SearchInput
              aria-expanded={open}
              placeholder="Search by product name or SKU"
            />
          </CommandPrimitive.Input>
          {open && (
            <CommandList
              className="absolute inset-x-0 top-full z-10 mt-1 rounded-md border bg-white p-1 shadow-md"
              onMouseDown={(e) => e.preventDefault()}
            >
              <CommandEmpty>
                {isError
                  ? 'Unable to load products.'
                  : isLoading || search.trim() !== query
                    ? 'Searching…'
                    : 'No matching products.'}
              </CommandEmpty>
              {search.trim() === query &&
                data?.data.map((stock) => (
                  <CommandItem
                    key={stock.id}
                    value={stock.id}
                    className="gap-2"
                    onSelect={() =>
                      add({
                        id: stock.id,
                        stockId: stock.id,
                        stockName: stock.name,
                        sku: stock.sku,
                        category: stock.category,
                        unit: stock.unit || undefined,
                        quantity: 1,
                        unitCost: stock.unitPrice,
                        imageUrl: stock.imageUrl,
                      })
                    }
                  >
                    <AssetThumbnail url={stock.imageUrl} />
                    {stock.name}
                    <span className="text-xs text-muted-foreground">
                      {stock.sku}
                    </span>
                    <span className="ml-auto">
                      {formatStockCurrency(stock.unitPrice)}
                    </span>
                  </CommandItem>
                ))}
            </CommandList>
          )}
        </Command>
      </div>
      <button
        className="text-xs font-medium text-primary"
        type="button"
        onClick={() => setManual(!manual)}
      >
        {manual ? 'Close manual entry' : '+ Enter product manually'}
      </button>
      {manual && (
        <div className="grid gap-2 sm:grid-cols-2">
          <Input
            placeholder="Product name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
          <Input
            placeholder="SKU"
            value={sku}
            onChange={(e) => setSku(e.target.value)}
          />
          <Select
            value={category}
            onValueChange={(v) => setCategory(v as StockCategory)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              {STOCK_CATEGORY_OPTIONS.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Input
            placeholder="Unit (optional)"
            value={unit}
            onChange={(e) => setUnit(e.target.value)}
          />
          <Button
            type="button"
            variant="secondary"
            disabled={!name.trim() || !sku.trim() || !category}
            onClick={() =>
              category &&
              add({
                id: crypto.randomUUID(),
                stockName: name.trim(),
                sku: sku.trim(),
                unit: unit.trim() || undefined,
                category,
                quantity: 1,
                unitCost: 0,
              })
            }
          >
            Add product
          </Button>
        </div>
      )}
    </div>
  );
}
