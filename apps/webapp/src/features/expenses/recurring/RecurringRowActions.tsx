'use client';

import { Button, V2 } from '@repo/ui/components';
import { MoreVertical } from 'lucide-react';
import type React from 'react';

import type { RecurringExpenseRow } from '../__types';

type Props = {
  rule: RecurringExpenseRow;
  canUpdate: boolean;
  onEdit: (rule: RecurringExpenseRow) => void;
  onGenerateNow: (rule: RecurringExpenseRow) => void;
  onToggleStatus: (
    rule: RecurringExpenseRow,
    status: 'ACTIVE' | 'PAUSED',
  ) => void;
  onDelete: (rule: RecurringExpenseRow) => void;
};

const RecurringRowActions: React.FC<Props> = ({
  rule,
  canUpdate,
  onEdit,
  onGenerateNow,
  onToggleStatus,
  onDelete,
}) => {
  if (!canUpdate) return null;

  return (
    <V2.DropdownMenu modal={false}>
      <V2.DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          className="size-8 p-0 text-grayish-blue"
          aria-label={`Actions for ${rule.title}`}
        >
          <MoreVertical className="size-4" />
        </Button>
      </V2.DropdownMenuTrigger>
      <V2.DropdownMenuContent align="end">
        <V2.DropdownMenuItem onClick={() => onEdit(rule)}>
          Edit schedule
        </V2.DropdownMenuItem>
        {rule.status !== 'COMPLETED' && (
          <V2.DropdownMenuItem onClick={() => onGenerateNow(rule)}>
            Generate bill now
          </V2.DropdownMenuItem>
        )}
        {rule.status === 'ACTIVE' && (
          <V2.DropdownMenuItem onClick={() => onToggleStatus(rule, 'PAUSED')}>
            Pause schedule
          </V2.DropdownMenuItem>
        )}
        {rule.status === 'PAUSED' && (
          <V2.DropdownMenuItem onClick={() => onToggleStatus(rule, 'ACTIVE')}>
            Resume schedule
          </V2.DropdownMenuItem>
        )}
        <V2.DropdownMenuItem onClick={() => onDelete(rule)}>
          <span className="text-destructive">Delete schedule</span>
        </V2.DropdownMenuItem>
      </V2.DropdownMenuContent>
    </V2.DropdownMenu>
  );
};

export default RecurringRowActions;
