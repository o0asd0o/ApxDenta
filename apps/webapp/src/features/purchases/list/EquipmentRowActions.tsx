'use client';

import { Button, V2 } from '@repo/ui/components';
import { useNavigate } from '@tanstack/react-router';
import { MoreVertical } from 'lucide-react';
import type React from 'react';
import { toast } from 'sonner';

import { assetFileUrl } from '@/components/inventory/asset-file-url';

import type { EquipmentPurchaseRow } from '../__types';

type Props = {
  item: EquipmentPurchaseRow;
};

const EquipmentRowActions: React.FC<Props> = ({ item }) => {
  const navigate = useNavigate();

  return (
    <V2.DropdownMenu modal={false}>
      <V2.DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          className="size-8 p-0 text-grayish-blue"
          aria-label={`Actions for ${item.name}`}
        >
          <MoreVertical className="size-4" />
        </Button>
      </V2.DropdownMenuTrigger>
      <V2.DropdownMenuContent align="end">
        <V2.DropdownMenuItem
          onClick={() => void navigate({ to: '/peripherals' })}
        >
          View in Peripherals
        </V2.DropdownMenuItem>
        <V2.DropdownMenuItem
          onClick={() =>
            void navigate({
              to: '/peripherals/inventory/$peripheralId/edit',
              params: { peripheralId: item.id },
            })
          }
        >
          Edit equipment
        </V2.DropdownMenuItem>
        {item.attachment && (
          <V2.DropdownMenuItem
            onClick={() =>
              window.open(
                assetFileUrl(item.attachment!.url),
                '_blank',
                'noopener,noreferrer',
              )
            }
          >
            View receipt
          </V2.DropdownMenuItem>
        )}
        <V2.DropdownMenuItem
          onClick={() => {
            navigator.clipboard.writeText(item.invoiceNumber).then(
              () => toast.success('Invoice number copied'),
              () => toast.error('Unable to copy invoice number'),
            );
          }}
        >
          Copy invoice #
        </V2.DropdownMenuItem>
      </V2.DropdownMenuContent>
    </V2.DropdownMenu>
  );
};

export default EquipmentRowActions;
