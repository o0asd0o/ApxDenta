import {
  Button,
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@repo/ui/components';
import React from 'react';

interface ArchiveInventoryPeripheralDialogProps {
  open: boolean;
  loading: boolean;
  setOpen: (open: boolean) => void;
  onArchive: () => void;
  productName?: string;
}

const ArchiveInventoryPeripheralDialog: React.FC<
  ArchiveInventoryPeripheralDialogProps
> = ({ open, loading, setOpen, onArchive, productName }) => {
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent>
        <DialogHeader className="mb-3">
          <DialogTitle>Archive Peripheral</DialogTitle>
        </DialogHeader>
        <div className="py-2">
          <p className="text-sm text-gray-700">
            Are you sure you want to archive
            {productName ? (
              <span className="font-semibold text-gray-900"> {productName}</span>
            ) : (
              ' this peripheral'
            )}
            ? This hides the product from active lists and selectors while
            preserving its units and assigned PeripheralSets.
          </p>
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
            Archive
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ArchiveInventoryPeripheralDialog;
