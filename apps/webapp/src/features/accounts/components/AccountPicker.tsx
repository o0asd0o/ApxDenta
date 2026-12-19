import { cn } from '@/lib/utils';
import { type AssetDetails, assetColors, assetIcons } from '@repo/schemas';
import { Popover, PopoverContent, PopoverTrigger } from '@repo/ui/components';
import { Check, ChevronDown } from 'lucide-react';
import { colors } from '../__constants';
import { AccountIcon } from './AccountIcon';

type Appearance = Pick<AssetDetails, 'icon' | 'color'>;
export function AccountPicker({
  value,
  onChange,
}: { value: Appearance; onChange: (value: Appearance) => void }) {
  return (
    <Popover>
      <PopoverTrigger
        aria-label="Choose account color and icon"
        className="group flex items-center gap-2"
      >
        <AccountIcon account={value} className="size-11" />
        <ChevronDown className="size-4 text-slate-500 group-data-[state=open]:rotate-180" />
      </PopoverTrigger>
      <PopoverContent
        align="start"
        className="w-40 bg-white p-3 text-xs font-medium text-slate-500 shadow-xl"
      >
        Colors
        <div className="mt-2 mb-4 grid grid-cols-5 gap-1">
          {assetColors.map((color) => (
            <button
              type="button"
              key={color}
              aria-label={color}
              aria-pressed={color === value.color}
              className="grid aspect-square place-items-center rounded-md"
              style={{ backgroundColor: colors[color] }}
              onClick={() => onChange({ ...value, color })}
            >
              {color === value.color && <Check className="size-4 text-white" />}
            </button>
          ))}
        </div>
        Icons
        <div className="mt-2 grid grid-cols-3 gap-1">
          {assetIcons.map((icon) => (
            <button
              type="button"
              key={icon}
              aria-label={icon}
              aria-pressed={icon === value.icon}
              className={cn(
                'rounded-lg hover:ring-1 hover:ring-primary-200',
                icon === value.icon && 'ring-1 ring-primary-400',
              )}
              onClick={() => onChange({ ...value, icon })}
            >
              <AccountIcon
                account={{ icon, color: value.color }}
                muted={icon !== value.icon}
                className="size-10"
              />
            </button>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}
