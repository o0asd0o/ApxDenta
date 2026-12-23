'use client';

import { Button, V2 } from '@repo/ui/components';
import { useNavigate } from '@tanstack/react-router';
import { MoreVertical } from 'lucide-react';
import type React from 'react';
import { toast } from 'sonner';

import type { PurchaseStockOrderRow } from '../__types';

type Props = {
  order: PurchaseStockOrderRow;
  canUpdate: boolean;
  onPay: (order: PurchaseStockOrderRow) => void;
  onMarkSent: (order: PurchaseStockOrderRow) => void;
  onCancel: (order: PurchaseStockOrderRow) => void;
};

const StockOrderRowActions: React.FC<Props> = ({
  order,
  canUpdate,
  onPay,
  onMarkSent,
  onCancel,
}) => {
  const navigate = useNavigate();

  const canPay =
    canUpdate &&
    order.status !== 'CANCELLED' &&
    !order.paidAt &&
    Number(order.totalAmount ?? 0) > 0;

  const canMarkSent = canUpdate && order.status === 'REVIEWED';

  const canCancel =
    canUpdate &&
    !order.paidAt &&
    (order.status === 'REVIEWED' || order.status === 'DRAFT');

  return (
    <V2.DropdownMenu modal={false}>
      <V2.DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          className="size-8 p-0 text-grayish-blue"
          aria-label={`Actions for ${order.orderNumber}`}
        >
          <MoreVertical className="size-4" />
        </Button>
      </V2.DropdownMenuTrigger>
      <V2.DropdownMenuContent align="end">
        <V2.DropdownMenuItem
          onClick={() =>
            void navigate({
              to: '/stocks/orders/$orderId',
              params: { orderId: order.id },
            })
          }
        >
          Review order
        </V2.DropdownMenuItem>
        {canPay && (
          <V2.DropdownMenuItem onClick={() => onPay(order)}>
            Pay from account
          </V2.DropdownMenuItem>
        )}
        {canMarkSent && (
          <V2.DropdownMenuItem onClick={() => onMarkSent(order)}>
            Mark as sent
          </V2.DropdownMenuItem>
        )}
        <V2.DropdownMenuItem
          onClick={() => {
            navigator.clipboard.writeText(order.orderNumber).then(
              () => toast.success('Order number copied'),
              () => toast.error('Unable to copy order number'),
            );
          }}
        >
          Copy order #
        </V2.DropdownMenuItem>
        {canCancel && (
          <V2.DropdownMenuItem onClick={() => onCancel(order)}>
            <span className="text-destructive">Cancel order</span>
          </V2.DropdownMenuItem>
        )}
      </V2.DropdownMenuContent>
    </V2.DropdownMenu>
  );
};

export default StockOrderRowActions;
