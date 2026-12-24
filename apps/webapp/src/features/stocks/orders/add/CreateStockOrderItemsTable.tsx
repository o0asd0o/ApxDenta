import {
  Button,
  Input,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@repo/ui/components';
import { Trash2 } from 'lucide-react';
import type React from 'react';

import { AssetThumbnail } from '@/components/inventory/AssetThumbnail';
import NumberButtonInput from '@/components/NumberButtonInput';

import type { OrderLine } from './order-line';

type Props = {
  items: OrderLine[];
  onChange: (id: string, patch: Partial<OrderLine>) => void;
  onRemove: (id: string) => void;
};

const CreateStockOrderItemsTable: React.FC<Props> = ({
  items,
  onChange,
  onRemove,
}) => {
  return (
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
              <NumberButtonInput
                min={1}
                value={item.quantity}
                onChange={(quantity) => onChange(item.id, { quantity })}
                aria-label={`Quantity for ${item.stockName}`}
                decrementLabel={`Decrease quantity for ${item.stockName}`}
                incrementLabel={`Increase quantity for ${item.stockName}`}
                className="w-28"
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
                  onChange(item.id, {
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
                onClick={() => onRemove(item.id)}
              >
                <Trash2 className="size-4" />
              </Button>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
};

export default CreateStockOrderItemsTable;
