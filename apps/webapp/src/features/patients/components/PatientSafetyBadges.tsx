import { Badge } from '@repo/ui/components';
import { AlertTriangle } from 'lucide-react';
import type React from 'react';

import { cn } from '@/lib/utils';

type Props = {
  allergies?: string[] | null;
  particularSickness?: string[] | null;
  compact?: boolean;
  className?: string;
};

const PatientSafetyBadges: React.FC<Props> = ({
  allergies,
  particularSickness,
  compact = false,
  className,
}) => {
  const allergyList = (allergies ?? []).filter(Boolean);
  const conditionList = (particularSickness ?? []).filter(Boolean);

  if (allergyList.length === 0 && conditionList.length === 0) return null;

  return (
    <div
      className={cn('flex flex-wrap items-center gap-1.5', className)}
      role="status"
      aria-label="Clinical safety alerts"
    >
      {allergyList.length > 0 && (
        <Badge
          variant="outline"
          className={cn(
            'border-red-200 bg-red-50 text-red-700 gap-1',
            compact && 'text-[11px] px-1.5 py-0',
          )}
        >
          <AlertTriangle className="size-3 shrink-0" />
          <span className={cn(compact && 'truncate max-w-[180px]')}>
            Allergies: {allergyList.join(', ')}
          </span>
        </Badge>
      )}
      {conditionList.length > 0 && (
        <Badge
          variant="outline"
          className={cn(
            'border-amber-200 bg-amber-50 text-amber-800 gap-1',
            compact && 'text-[11px] px-1.5 py-0',
          )}
        >
          <AlertTriangle className="size-3 shrink-0" />
          <span className={cn(compact && 'truncate max-w-[180px]')}>
            Conditions: {conditionList.join(', ')}
          </span>
        </Badge>
      )}
    </div>
  );
};

export default PatientSafetyBadges;
