'use client';

import { Button } from '@repo/ui/components/button';
import { Crosshair, Loader2 } from 'lucide-react';
import * as React from 'react';

import type { LocationValue } from './location-picker-types';
import { hasValidCoordinates } from './location-picker-utils';

type Props = {
  onLocate: (location: LocationValue) => void;
  isGeolocating: boolean;
  setIsGeolocating: (value: boolean) => void;
  currentValue?: LocationValue | null;
  geocoderRef: React.RefObject<google.maps.Geocoder | null>;
  map: google.maps.Map | null;
};

export const CurrentLocationButton: React.FC<Props> = ({
  onLocate,
  isGeolocating,
  setIsGeolocating,
  currentValue,
  geocoderRef,
  map,
}) => {
  const [userLocation, setUserLocation] = React.useState<{
    lat: number;
    lng: number;
  } | null>(null);

  const isAtCurrentLocation = React.useMemo(() => {
    if (!userLocation || !hasValidCoordinates(currentValue)) return false;
    const latDiff = Math.abs(userLocation.lat - currentValue.lat);
    const lngDiff = Math.abs(userLocation.lng - currentValue.lng);

    return latDiff < 0.001 && lngDiff < 0.001;
  }, [userLocation, currentValue]);

  const handleGetCurrentLocation = React.useCallback(() => {
    if (!navigator.geolocation || isGeolocating) return;

    setIsGeolocating(true);

    const timeoutId = setTimeout(() => {
      setIsGeolocating(false);
    }, 10000);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        clearTimeout(timeoutId);

        const pos = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        };

        setUserLocation(pos);
        map?.panTo(pos);

        if (geocoderRef.current) {
          geocoderRef.current.geocode(
            { location: pos },
            (
              results: google.maps.GeocoderResult[] | null,
              status: google.maps.GeocoderStatus,
            ) => {
              setIsGeolocating(false);

              if (status === google.maps.GeocoderStatus.OK && results?.[0]) {
                onLocate({
                  address: results[0].formatted_address,
                  placeId: results[0].place_id,
                  lat: pos.lat,
                  lng: pos.lng,
                });
              } else {
                onLocate({
                  address: `${pos.lat.toFixed(6)}, ${pos.lng.toFixed(6)}`,
                  lat: pos.lat,
                  lng: pos.lng,
                });
              }
            },
          );
        } else {
          setIsGeolocating(false);
          onLocate({
            address: `${pos.lat.toFixed(6)}, ${pos.lng.toFixed(6)}`,
            lat: pos.lat,
            lng: pos.lng,
          });
        }
      },
      () => {
        clearTimeout(timeoutId);
        setIsGeolocating(false);
      },
      { timeout: 10000, enableHighAccuracy: false },
    );
  }, [isGeolocating, setIsGeolocating, map, geocoderRef, onLocate]);

  return (
    <aside className="absolute bottom-8 left-4 z-10">
      <Button
        variant="outline"
        className="gap-2 bg-background shadow-lg"
        onClick={handleGetCurrentLocation}
        disabled={isGeolocating || isAtCurrentLocation}
        type="button"
      >
        {isGeolocating ? (
          <Loader2 className="size-4 animate-spin" />
        ) : (
          <Crosshair className="size-4" />
        )}
        <span className="text-sm">
          {isAtCurrentLocation ? 'At current location' : 'Current location'}
        </span>
      </Button>
    </aside>
  );
};
