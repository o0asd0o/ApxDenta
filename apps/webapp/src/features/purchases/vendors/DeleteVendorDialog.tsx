'use client';

import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@repo/ui/components';
import { useMutation } from '@tanstack/react-query';
import type React from 'react';
import { toast } from 'sonner';

import { useTRPC } from '@/lib/trpc';

import { useRefreshPurchases } from '../__common/queries';
import type { VendorRow } from '../__types';

type Props = {
  vendor: VendorRow | null;
  onClose: () => void;
};

const DeleteVendorDialog: React.FC<Props> = ({ vendor, onClose }) => {
  const trpc = useTRPC();
  const refresh = useRefreshPurchases();

  const deleteMutation = useMutation(
    trpc.purchases.deleteVendor.mutationOptions({
      onSuccess: async () => {
        await refresh();
        toast.success('Vendor deleted');
        onClose();
      },
      onError: (error) => toast.error(error.message),
    }),
  );

  return (
    <Dialog open={Boolean(vendor)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[420px]">
        <DialogHeader>
          <DialogTitle>Delete vendor</DialogTitle>
          <DialogDescription>
            Remove {vendor?.name} from your supplier directory? Vendors linked
            to existing orders, equipment, or purchases cannot be deleted.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            disabled={deleteMutation.isPending}
            onClick={onClose}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="destructive"
            isLoading={deleteMutation.isPending}
            onClick={() => vendor && deleteMutation.mutate({ id: vendor.id })}
          >
            Delete
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default DeleteVendorDialog;
