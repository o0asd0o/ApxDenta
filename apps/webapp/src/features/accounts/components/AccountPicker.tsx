import { type AssetDetails, assetColors, assetIcons } from '@repo/schemas';
import { Popover, PopoverContent, PopoverTrigger } from '@repo/ui/components';
import { Check, ChevronDown } from 'lucide-react';
import type React from 'react';
import { useRef } from 'react';

import {
  CLINIC_ACCOUNT_COLORS,
  ClinicAccountIcon,
} from '@/components/ClinicAccountIcon';

type Appearance = Pick<AssetDetails, 'icon' | 'color'>;

type Props = {
  value: Appearance;
  onChange: (value: Appearance) => void;
};

export const AccountPicker: React.FC<Props> = ({ value, onChange }) => {
  const selectedColor = useRef<HTMLButtonElement>(null);

  return (
    <Popover>
      <PopoverTrigger
        aria-label="Choose account color and icon"
        className="group flex cursor-pointer items-center gap-2 rounded-lg p-1 -m-1 focus-visible:outline-2 focus-visible:outline-primary-500"
      >
        <ClinicAccountIcon account={value} className="size-11" />
        <ChevronDown className="size-4 text-slate-500 transition-transform duration-200 group-data-[state=open]:rotate-180" />
      </PopoverTrigger>
      <PopoverContent
        align="start"
        onOpenAutoFocus={(event) => {
          if (!selectedColor.current) return;
          event.preventDefault();
          selectedColor.current.focus();
        }}
        className="w-40 bg-white p-3 text-xs font-medium text-slate-500 shadow-xl data-[state=closed]:animate-none!"
      >
        Colors
        <div className="mt-2 mb-4 grid grid-cols-5 gap-1">
          {assetColors.map((color) => (
            <button
              type="button"
              key={color}
              ref={color === value.color ? selectedColor : undefined}
              aria-label={color}
              aria-pressed={color === value.color}
              className="grid aspect-square cursor-pointer place-items-center rounded-md focus-visible:outline-2 focus-visible:outline-primary-500"
              style={CLINIC_ACCOUNT_COLORS[color]}
              onClick={() => onChange({ ...value, color })}
            >
              {color === value.color && (
                <Check className="size-4" strokeWidth={3} />
              )}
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
              className="group flex aspect-square cursor-pointer rounded-[20%] focus-visible:outline-2 focus-visible:outline-primary-500"
              onClick={() => onChange({ ...value, icon })}
            >
              <ClinicAccountIcon
                account={{ icon, color: value.color }}
                muted={icon !== value.icon}
                className="size-full group-hover:inset-ring-1 group-aria-pressed:inset-ring-2"
              />
            </button>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
};

export default AccountPicker;
