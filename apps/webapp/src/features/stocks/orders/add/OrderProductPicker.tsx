import {
  Command,
  CommandEmpty,
  CommandItem,
  CommandList,
} from '@repo/ui/components';
import { useQuery } from '@tanstack/react-query';
import { Command as CommandPrimitive } from 'cmdk';
import { Plus } from 'lucide-react';
import React, { useEffect, useState } from 'react';

import { AssetThumbnail } from '@/components/inventory/AssetThumbnail';
import { SearchInput } from '@/components/SearchInput';
import { useTRPC } from '@/lib/trpc';

import { formatStockCurrency } from '../../__helpers';
import type { OrderLine } from './order-line';

type Props = {
  onAdd: (line: OrderLine) => void;
  onRequestManualAdd?: (searchText: string) => void;
};

export const OrderProductPicker: React.FC<Props> = ({
  onAdd,
  onRequestManualAdd,
}) => {
  const trpc = useTRPC();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');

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

  const isSettled = search.trim() === query && !isLoading && !isError;
  const hasMatches = Boolean(data?.data.length);

  function selectProduct(item: OrderLine) {
    onAdd(item);
    setOpen(false);
    setSearch('');
  }

  return (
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
            {isSettled &&
              data?.data.map((stock) => (
                <CommandItem
                  key={stock.id}
                  value={stock.id}
                  className="gap-2"
                  onSelect={() =>
                    selectProduct({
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
            {isSettled && !hasMatches && onRequestManualAdd && (
              <div className="border-t border-border p-1">
                <button
                  type="button"
                  className="flex w-full cursor-pointer items-center gap-1.5 rounded-sm px-2 py-2 text-left text-xs font-medium text-primary hover:bg-muted/60"
                  onClick={() => {
                    const seed = search.trim();
                    setOpen(false);
                    setSearch('');
                    onRequestManualAdd(seed);
                  }}
                >
                  <Plus className="size-3.5 shrink-0" aria-hidden />
                  <span className="truncate">
                    {query
                      ? `Enter "${query}" manually`
                      : 'Enter product manually'}
                  </span>
                </button>
              </div>
            )}
          </CommandList>
        )}
      </Command>
    </div>
  );
};

export default OrderProductPicker;
