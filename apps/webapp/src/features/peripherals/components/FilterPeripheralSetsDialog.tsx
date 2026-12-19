import {
  Button,
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@repo/ui/components';
import { useState } from 'react';
type Props = {
  hasUnits?: boolean;
  onClose: () => void;
  onApply: (hasUnits?: boolean) => void;
};
export function FilterPeripheralSetsDialog({
  hasUnits,
  onClose,
  onApply,
}: Props) {
  const [value, setValue] = useState(
    hasUnits === undefined ? 'all' : hasUnits ? 'with' : 'without',
  );
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Filter Peripheral Sets</DialogTitle>
        </DialogHeader>
        <div className="space-y-2 py-3">
          <label htmlFor="set-assignments" className="text-xs font-medium">
            Unit assignments
          </label>
          <Select value={value} onValueChange={setValue}>
            <SelectTrigger id="set-assignments" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All sets</SelectItem>
              <SelectItem value="with">With units</SelectItem>
              <SelectItem value="without">Without units</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <DialogFooter>
          <Button variant="ghost" onClick={() => onApply()}>
            Reset
          </Button>
          <Button
            onClick={() =>
              onApply(value === 'all' ? undefined : value === 'with')
            }
          >
            Apply filters
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
