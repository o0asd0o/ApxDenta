import {
  Button,
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@repo/ui/components';
import React from 'react';
import type { PeripheralSetColumnType } from '../__set-types';

interface ArchiveMultiplePeripheralSetsDialogProps {
  open: boolean;
  loading: boolean;
  setOpen: (open: boolean) => void;
  onArchive: () => void;
  sets?: PeripheralSetColumnType[];
}

const ArchiveMultiplePeripheralSetsDialog: React.FC<
  ArchiveMultiplePeripheralSetsDialogProps
> = ({ open, loading, setOpen, onArchive, sets }) => {
  const count = sets?.length || 0;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent>
        <DialogHeader className="mb-3">
          <DialogTitle>Archive Multiple Peripheral Sets</DialogTitle>
        </DialogHeader>
        <div className="py-2">
          <p className="text-sm text-gray-700">
            Are you sure you want to archive
            {count > 0 ? (
              <span className="font-semibold text-gray-900">
                {' '}
                {count} Peripheral Set{count > 1 ? 's' : ''}
              </span>
            ) : (
              ' these Peripheral Sets'
            )}
            ? They will be deactivated and removed from active selectors, but
            existing reservations and unit assignments are preserved.
          </p>
          {sets && sets.length > 0 && (
            <ul className="mt-4 text-xs text-gray-600 list-disc list-inside">
              {sets.slice(0, 10).map((set) => (
                <li key={set.id} className="py-1">
                  <span className="font-medium text-foreground">
                    {set.name}
                  </span>
                  {set.assignedUnitCount !== null &&
                    set.assignedUnitCount > 0 && (
                      <span className="ml-2 text-muted-foreground">
                        {set.assignedUnitCount} unit
                        {set.assignedUnitCount !== 1 ? 's' : ''} assigned
                      </span>
                    )}
                </li>
              ))}
              {sets.length > 10 && (
                <li className="py-1 italic text-muted-foreground">
                  +{sets.length - 10} more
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

export default ArchiveMultiplePeripheralSetsDialog;