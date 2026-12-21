'use client';

import { Input } from '@repo/ui/components/input';
import { cn } from '@repo/ui/lib/utils';
import { MapPin } from 'lucide-react';
import * as React from 'react';

import type { LocationFallbackInputProps } from './location-picker-types';

type Props = LocationFallbackInputProps;

export const LocationFallbackInput: React.FC<Props> = ({
  value,
  onChange,
  placeholder = 'Enter address manually...',
  disabled,
  hasError,
  className,
}) => {
  const [address, setAddress] = React.useState(value?.address || '');

  React.useEffect(() => {
    setAddress(value?.address || '');
  }, [value?.address]);

  const handleBlur = () => {
    if (address.trim()) {
      onChange?.({
        address: address.trim(),
      });
    } else {
      onChange?.(null);
    }
  };

  return (
    <div className={cn('relative w-full', className)}>
      <Input
        value={address}
        onChange={(e) => setAddress(e.target.value)}
        onBlur={handleBlur}
        placeholder={placeholder}
        disabled={disabled}
        hasError={hasError}
        className="pr-10"
      />
      <div className="pointer-events-none absolute bottom-0 right-3 flex h-full items-center justify-center">
        <MapPin className="size-4 text-gray-400" />
      </div>
    </div>
  );
};
