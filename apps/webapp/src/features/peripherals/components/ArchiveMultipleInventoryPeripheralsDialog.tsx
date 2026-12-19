import {
  Button,
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@repo/ui/components';
import React from 'react';
import type { PeripheralProductColumnType } from '../__types';

interface ArchiveMultipleInventoryPeripheralsDialogProps {
  open: boolean;
  loading: boolean;
  setOpen: (open: boolean) => void;
  onArchive: () => void;
  products?: PeripheralProductColumnType[];
}

const ArchiveMultipleInventoryPeripheralsDialog: React.FC<
  ArchiveMultipleInventoryPeripheralsDialogProps
> = ({ open, loading, setOpen, onArchive, products }) => {
  const count = products?.length || 0;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent>
        <DialogHeader className="mb-3">
          <DialogTitle>Archive Multiple Peripherals</DialogTitle>
        </DialogHeader>
        <div className="py-2">
          <p className="text-sm text-gray-700">
            Are you sure you want to archive
            {count > 0 ? (
              <span className="font-semibold text-gray-900">
                {' '}
                {count} peripheral{count > 1 ? 's' : ''}
              </span>
            ) : (
              ' these peripherals'
            )}
            ? They will disappear from active lists and selectors, but their
            units and PeripheralSet links stay intact.
          </p>
          {products && products.length > 0 && (
            <ul className="mt-4 text-xs text-gray-600 list-disc list-inside">
              {products.slice(0, 10).map((product) => (
                <li key={product.id} className="py-1">
                  <span className="font-medium text-foreground">
                    {product.name}
                  </span>
                  <span className="ml-2 text-muted-foreground">
                    SKU {product.sku}
                  </span>
                </li>
              ))}
              {products.length > 10 && (
                <li className="py-1 italic text-muted-foreground">
                  +{products.length - 10} more
                </li>
              )}
            </ul>
          )}
        </div>
        <DialogFooter>
          <Button
            disabled={loading}
            variant="outline"
            onClick={() => setOpen(false)}
          >
            Cancel
          </Button>
          <Button isLoading={loading} variant="destructive" onClick={onArchive}>
            Archive All
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ArchiveMultipleInventoryPeripheralsDialog;
