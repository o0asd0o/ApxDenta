import { AssetThumbnail } from '@/components/inventory/AssetThumbnail';
import type { SetUnit } from '../__set-types';
export function SetUnitLabel({ unit }: { unit: SetUnit }) {
  return (
    <span className="flex min-w-0 flex-1 items-center gap-3 text-left [overflow-wrap:anywhere]">
      <AssetThumbnail category={unit.peripheralCategory} url={unit.imageUrl} />
      <span className="min-w-0 space-y-1">
        <span className="block text-sm font-medium">{unit.peripheralName}</span>
        <span className="block text-xs text-muted-foreground">
          {unit.identifier} · SKU {unit.peripheralSku}
        </span>
      </span>
    </span>
  );
}
