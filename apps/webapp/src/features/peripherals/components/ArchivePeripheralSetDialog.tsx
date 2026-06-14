import {
  Button,
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@repo/ui/components';
import React from 'react';

interface ArchivePeripheralSetDialogProps {
  open: boolean;
  loading: boolean;
  setOpen: (open: boolean) => void;
  onArchive: () => void;
  setName?: string;
}

const ArchivePeripheralSetDialog: React.FC<
  ArchivePeripheralSetDialogProps
> = ({ open, loading, setOpen, onArchive, setName }) => {
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent>
        <DialogHeader className="mb-3">
          <DialogTitle>Archive Peripheral Set</DialogTitle>
        </DialogHeader>
        <div className="py-2">
          <p className="text-sm text-gray-700">
            Are you sure you want to archive
            {setName ? (
              <span className="font-semibold text-gray-900"> {setName}</span>
            ) : (
              ' this Peripheral Set'
            )}
            ? This deactivates the set and removes it from active selectors while
            preserving existing reservations and unit assignments.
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

export default ArchivePeripheralSetDialog;