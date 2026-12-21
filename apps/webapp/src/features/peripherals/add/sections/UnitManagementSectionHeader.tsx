import { Button } from '@repo/ui/components';
import { Plug, Plus } from 'lucide-react';
import type React from 'react';

type Props = {
  unitCount: number;
  assignedCount: number;
  unassignedCount: number;
  quantity: number;
  isSaving?: boolean;
  regenFloor: number;
  onRegenerate: () => void;
  onAppendOne: () => void;
};

const UnitManagementSectionHeader: React.FC<Props> = ({
  unitCount,
  assignedCount,
  unassignedCount,
  quantity,
  isSaving,
  regenFloor,
  onRegenerate,
  onAppendOne,
}) => {
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-dashed border-primary-100 bg-white/70 px-4 py-3 md:flex-row md:items-center md:justify-between">
      <div className="flex flex-col gap-1">
        <p className="text-sm font-medium text-foreground">
          {unitCount} unit{unitCount === 1 ? '' : 's'} drafted
        </p>
        <p className="text-xs text-muted-foreground">
          {assignedCount} assigned · {unassignedCount} unassigned · quantity in
          stock stays in sync with the draft count
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button
          type="button"
          variant="secondary"
          onClick={onRegenerate}
          disabled={isSaving || Math.floor(Number(quantity) || 0) < regenFloor}
        >
          <Plug className="mr-1.5 size-4" aria-hidden />
          Regenerate from quantity (
          {Math.max(0, Math.floor(Number(quantity) || 0))})
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={onAppendOne}
          disabled={isSaving}
        >
          <Plus className="mr-1.5 size-4" aria-hidden />
          Add unit
        </Button>
      </div>
    </div>
  );
};

export default UnitManagementSectionHeader;
