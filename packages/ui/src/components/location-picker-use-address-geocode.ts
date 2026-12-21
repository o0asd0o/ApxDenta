import * as React from 'react';

import type { LocationValue } from './location-picker-types';
import { hasValidCoordinates } from './location-picker-utils';

type Params = {
  value?: LocationValue | null;
  geocoder: google.maps.Geocoder | null;
  mapRef: React.RefObject<google.maps.Map | null>;
  onChangeRef: React.RefObject<
    ((location: LocationValue | null) => void) | undefined
  >;
  setMarkerPosition: React.Dispatch<
    React.SetStateAction<{ lat: number; lng: number } | null>
  >;
};

export const useAddressGeocode = ({
  value,
  geocoder,
  mapRef,
  onChangeRef,
  setMarkerPosition,
}: Params) => {
  const geocodedAddressRef = React.useRef<string | null>(null);

  React.useEffect(() => {
    const rawAddress = value?.address;
    const address = rawAddress?.trim();

    if (!rawAddress || !address || hasValidCoordinates(value)) {
      geocodedAddressRef.current = null;

      return;
    }

    if (!geocoder || geocodedAddressRef.current === address) return;

    let cancelled = false;

    geocoder.geocode(
      { address },
      (
        results: google.maps.GeocoderResult[] | null,
        status: google.maps.GeocoderStatus,
      ) => {
        if (cancelled) return;
        geocodedAddressRef.current = address;
        const firstResult = results?.[0];
        const location = firstResult?.geometry?.location;

        if (status === google.maps.GeocoderStatus.OK && location) {
          const pos = {
            lat: location.lat(),
            lng: location.lng(),
          };

          setMarkerPosition(pos);
          mapRef.current?.panTo(pos);
          onChangeRef.current?.({
            address: rawAddress,
            placeId: firstResult.place_id,
            lat: pos.lat,
            lng: pos.lng,
          });
        }
      },
    );

    return () => {
      cancelled = true;
    };
  }, [value, geocoder]);
};
