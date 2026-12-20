'use client';

import {
  LocationAutocomplete,
  LocationMapModal,
  type LocationValue,
  hasValidCoordinates,
} from '@repo/ui/components/location-picker';
import { cn } from '@repo/ui/lib/utils';
import { Expand } from 'lucide-react';
import * as React from 'react';

interface AddressInputProps {
  value?: string;
  lat?: number | null;
  lng?: number | null;
  onChange?: (value: string) => void;
  onLocationChange?: (location: LocationValue | null) => void;
  placeholder?: string;
  disabled?: boolean;
  hasError?: boolean;
  className?: string;
}

const API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '';

function buildLocationValue(
  address?: string,
  lat?: number | null,
  lng?: number | null,
  previous?: LocationValue | null,
): LocationValue | null {
  if (!address) return null;

  const propCandidate: LocationValue = {
    address,
    lat: lat ?? undefined,
    lng: lng ?? undefined,
  };
  if (hasValidCoordinates(propCandidate)) {
    return propCandidate;
  }

  if (previous?.address === address && hasValidCoordinates(previous)) {
    return {
      address,
      placeId: previous.placeId,
      lat: previous.lat,
      lng: previous.lng,
    };
  }

  return { address };
}

export function AddressInput({
  value,
  lat,
  lng,
  onChange,
  onLocationChange,
  placeholder = 'Enter address...',
  disabled,
  hasError,
  className,
}: AddressInputProps) {
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [locationValue, setLocationValue] =
    React.useState<LocationValue | null>(() =>
      buildLocationValue(value, lat, lng),
    );

  // Sync locationValue when value or coordinate props change externally
  React.useEffect(() => {
    setLocationValue((prev) => buildLocationValue(value, lat, lng, prev));
  }, [value, lat, lng]);

  const handleLocationChange = (location: LocationValue | null) => {
    setLocationValue(location);
    onChange?.(location?.address || '');
    onLocationChange?.(location);
  };

  return (
    <div className={cn('relative w-full', className)}>
      <LocationAutocomplete
        apiKey={API_KEY}
        value={locationValue}
        onChange={handleLocationChange}
        placeholder={placeholder}
        disabled={disabled}
        hasError={hasError}
        suffix={
          <button
            type="button"
            onClick={() => setIsModalOpen(true)}
            disabled={disabled}
            aria-label="Open map to pick location"
            className="rounded p-0.5 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600 focus:outline-none focus:ring-2 focus:ring-primary/50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Expand className="size-4" />
          </button>
        }
      />

      <LocationMapModal
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        value={locationValue}
        onChange={handleLocationChange}
        apiKey={API_KEY}
      />
    </div>
  );
}

export default AddressInput;
