import { Badge } from '@repo/ui/components';
import type React from 'react';

import { AssetThumbnail } from '@/components/inventory/AssetThumbnail';

import type { SetUnit } from '../__set-types';

type Props = {
  unit: SetUnit;
  added?: boolean;
};

export const SetUnitLabel: React.FC<Props> = ({ unit, added = false }) => {
  return (
    <span className="flex min-w-0 flex-1 items-center gap-3 text-left [overflow-wrap:anywhere]">
      <AssetThumbnail category={unit.peripheralCategory} url={unit.imageUrl} />
      <span className="min-w-0 space-y-1">
        <span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm font-medium">
          {unit.peripheralName}
          {added && (
            <Badge className="bg-teal-50 text-teal-800 dark:bg-teal-950 dark:text-teal-200">
              Added
            </Badge>
          )}
        </span>
        <span className="block text-xs text-muted-foreground">
          {unit.identifier} · SKU {unit.peripheralSku}
        </span>
      </span>
    </span>
  );
};

export default SetUnitLabel;
