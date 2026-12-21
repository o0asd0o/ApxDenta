'use client';

import * as React from 'react';

import { LocationInput } from './location-picker-input';
import { LocationMapModal } from './location-picker-map-modal';
import {
  DEFAULT_CENTER,
  DEFAULT_ZOOM,
  type LocationPickerProps,
} from './location-picker-types';

type Props = LocationPickerProps;

export const LocationPicker: React.FC<Props> = ({
  value,
  onChange,
  placeholder = 'Select location...',
  disabled,
  hasError,
  className,
  apiKey,
  defaultCenter = DEFAULT_CENTER,
  defaultZoom = DEFAULT_ZOOM,
}) => {
  const [isMapOpen, setIsMapOpen] = React.useState(false);

  return (
    <>
      <LocationInput
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        disabled={disabled}
        hasError={hasError}
        className={className}
        onOpenMap={() => !disabled && setIsMapOpen(true)}
      />
      <LocationMapModal
        open={isMapOpen}
        onOpenChange={setIsMapOpen}
        value={value}
        onChange={onChange}
        defaultCenter={defaultCenter}
        defaultZoom={defaultZoom}
        apiKey={apiKey}
      />
    </>
  );
};

export { LocationAutocomplete } from './location-picker-autocomplete';

export { LocationFallbackInput } from './location-picker-fallback-input';

export { LocationInput } from './location-picker-input';

export { LocationMapModal } from './location-picker-map-modal';

export {
  type LocationInputProps,
  type LocationMapModalProps,
  type LocationPickerProps,
  type LocationValue,
} from './location-picker-types';

export { hasValidCoordinates } from './location-picker-utils';
