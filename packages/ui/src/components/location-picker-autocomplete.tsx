'use client';

import { APIProvider, Map as GoogleMap } from '@vis.gl/react-google-maps';
import * as React from 'react';

import { LocationAutocompleteContent } from './location-picker-autocomplete-content';
import {
  DEFAULT_CENTER,
  DEFAULT_ZOOM,
  type LocationInputProps,
} from './location-picker-types';

type Props = Omit<LocationInputProps, 'onOpenMap'> & { apiKey: string };

export const LocationAutocomplete: React.FC<Props> = ({ apiKey, ...props }) => {
  return (
    <APIProvider apiKey={apiKey}>
      <div className="hidden">
        <GoogleMap
          defaultCenter={DEFAULT_CENTER}
          defaultZoom={DEFAULT_ZOOM}
          mapId="location-autocomplete-hidden"
        />
      </div>
      <LocationAutocompleteContent {...props} />
    </APIProvider>
  );
};
