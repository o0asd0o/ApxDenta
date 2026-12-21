'use client';

import { Button, V2 } from '@repo/ui/components';
import { MoreVertical } from 'lucide-react';
import type React from 'react';
import { toast } from 'sonner';

import type { StockColumnType } from '../__types';

type Props = {
  stock: StockColumnType;
  onFilterVendor: (vendorId: string) => void;
};

const StockListRowActions: React.FC<Props> = ({ stock, onFilterVendor }) => (
  <V2.DropdownMenu modal={false}>
    <V2.DropdownMenuTrigger asChild>
      <Button
        variant="ghost"
        className="size-8 p-0 text-grayish-blue"
        aria-label={`Actions for ${stock.name}`}
      >
        <MoreVertical className="size-4" />
      </Button>
    </V2.DropdownMenuTrigger>
    <V2.DropdownMenuContent align="end">
      <V2.DropdownMenuItem
        onClick={() => {
          navigator.clipboard.writeText(stock.sku).then(
            () => toast.success('SKU copied'),
            () => toast.error('Unable to copy SKU'),
          );
        }}
      >
        Copy SKU
      </V2.DropdownMenuItem>
      {stock.vendors.map((vendor) => (
        <V2.DropdownMenuItem
          key={vendor.id}
          onClick={() => onFilterVendor(vendor.id)}
        >
          Filter by {vendor.name}
        </V2.DropdownMenuItem>
      ))}
    </V2.DropdownMenuContent>
  </V2.DropdownMenu>
);

export default StockListRowActions;
