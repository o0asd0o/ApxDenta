import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@repo/ui/components';
import type React from 'react';

import type { PeripheralSetColumnType } from '../__set-types';

type Props = {
  open: boolean;
  loading: boolean;
  setOpen: (open: boolean) => void;
  onArchive: () => void;
  sets: PeripheralSetColumnType[];
};

const ArchivePeripheralSetDialog: React.FC<Props> = ({
  open,
  loading,
  setOpen,
  onArchive,
  sets,
}) => {
  const multiple = sets.length > 1;

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!loading) setOpen(next);
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {multiple
              ? `Archive ${sets.length} Peripheral Sets?`
              : 'Archive Peripheral Set?'}
          </DialogTitle>
          <DialogDescription>
            {multiple ? 'These sets will' : 'This set will'} no longer appear
            for new reservations. Existing reservations and unit assignments
            will stay in place.
          </DialogDescription>
        </DialogHeader>
        <ul className="max-h-56 divide-y overflow-y-auto">
          {sets.map((set) => (
            <li
              key={set.id}
              className="flex items-center justify-between gap-3 py-3 text-sm"
            >
              <span className="min-w-0 font-medium [overflow-wrap:anywhere]">
                {set.name}
              </span>
              <span className="shrink-0 text-xs text-muted-foreground">
                {Number(set.assignedUnitCount)}{' '}
                {Number(set.assignedUnitCount) === 1 ? 'unit' : 'units'}
              </span>
            </li>
          ))}
        </ul>
        <DialogFooter>
          <Button
            variant="outline"
            disabled={loading}
            onClick={() => setOpen(false)}
          >
            Cancel
          </Button>
          <Button
            isLoading={loading}
            disabled={!sets.length}
            variant="destructive"
            onClick={onArchive}
          >
            {multiple ? 'Archive all' : 'Archive'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ArchivePeripheralSetDialog;
