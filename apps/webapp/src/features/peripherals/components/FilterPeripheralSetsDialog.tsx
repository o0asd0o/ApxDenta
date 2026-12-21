import {
  Button,
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@repo/ui/components';
import type React from 'react';
import { useState } from 'react';

import { SelectField } from '@/components/SelectField';

type Props = {
  hasUnits?: boolean;
  onClose: () => void;
  onApply: (hasUnits?: boolean) => void;
};

export const FilterPeripheralSetsDialog: React.FC<Props> = ({
  hasUnits,
  onClose,
  onApply,
}) => {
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
          <SelectField
            id="set-assignments"
            value={value}
            onValueChange={setValue}
            options={[
              { value: 'all', label: 'All sets' },
              { value: 'with', label: 'With units' },
              { value: 'without', label: 'Without units' },
            ]}
          />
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
};

export default FilterPeripheralSetsDialog;
