'use client';

import { Input } from '@repo/ui/components/input';
import { cn } from '@repo/ui/lib/utils';
import { MapPin } from 'lucide-react';
import * as React from 'react';

import type { LocationInputProps } from './location-picker-types';

type Props = LocationInputProps;

export const LocationInput: React.FC<Props> = ({
  value,
  onChange,
  placeholder = 'Enter location...',
  disabled,
  hasError,
  className,
  onOpenMap,
}) => {
  return (
    <div className={cn('relative w-full', className)}>
      <Input
        value={value?.address || ''}
        onChange={(e) => {
          if (!e.target.value) {
            onChange?.(null);
          }
        }}
        placeholder={placeholder}
        disabled={disabled}
        hasError={hasError}
        readOnly
        className="cursor-pointer pr-10"
        onClick={onOpenMap}
      />
      <div className="pointer-events-none absolute bottom-0 right-3 flex h-full items-center justify-center">
        <MapPin className="size-4 text-gray-400" />
      </div>
    </div>
  );
};
