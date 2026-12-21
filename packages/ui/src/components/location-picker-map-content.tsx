'use client';

import type { MapMouseEvent } from '@vis.gl/react-google-maps';
import {
  AdvancedMarker,
  Map as GoogleMap,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import { Loader2, MapPin } from 'lucide-react';
import * as React from 'react';

import { CurrentLocationButton } from './location-picker-current-location-button';
import { geocodeMapPosition } from './location-picker-geocode';
import { MapControls } from './location-picker-map-controls';
import { MapSearch } from './location-picker-map-search';
import {
  DEFAULT_CENTER,
  DEFAULT_ZOOM,
  type LocationValue,
} from './location-picker-types';
import { useAddressGeocode } from './location-picker-use-address-geocode';
import { hasValidCoordinates } from './location-picker-utils';

type Props = {
  value?: LocationValue | null;
  onChange?: (location: LocationValue | null) => void;
  defaultCenter?: { lat: number; lng: number };
  defaultZoom?: number;
};

export const MapContent: React.FC<Props> = ({
  value,
  onChange,
  defaultCenter = DEFAULT_CENTER,
  defaultZoom = DEFAULT_ZOOM,
}) => {
  const map = useMap();
  const geocodingLib = useMapsLibrary('geocoding');

  const geocoder = React.useMemo(() => {
    if (geocodingLib) {
      return new geocodingLib.Geocoder();
    }

    if (typeof window !== 'undefined' && window.google?.maps?.Geocoder) {
      return new window.google.maps.Geocoder();
    }

    return null;
  }, [geocodingLib]);

  const geocoderRef = React.useRef<google.maps.Geocoder | null>(null);
  geocoderRef.current = geocoder;
  const mapRef = React.useRef(map);
  mapRef.current = map;

  const [markerPosition, setMarkerPosition] = React.useState<{
    lat: number;
    lng: number;
  } | null>(
    hasValidCoordinates(value) ? { lat: value.lat, lng: value.lng } : null,
  );

  const [isGeolocating, setIsGeolocating] = React.useState(false);
  const onChangeRef = React.useRef(onChange);
  onChangeRef.current = onChange;

  useAddressGeocode({
    value,
    geocoder,
    mapRef,
    onChangeRef,
    setMarkerPosition,
  });

  React.useEffect(() => {
    if (hasValidCoordinates(value)) {
      const pos = { lat: value.lat, lng: value.lng };
      setMarkerPosition((prev) =>
        prev && prev.lat === pos.lat && prev.lng === pos.lng ? prev : pos,
      );
      map?.panTo(pos);
    } else if (!value) {
      setMarkerPosition(null);
    }
  }, [value, map]);

  const handleMapClick = React.useCallback(
    (e: MapMouseEvent) => {
      const detail = e.detail;

      if (!detail?.latLng) return;

      const pos = {
        lat: detail.latLng.lat,
        lng: detail.latLng.lng,
      };

      setMarkerPosition(pos);
      geocodeMapPosition(geocoderRef.current, pos, (location) => {
        onChange?.(location);
      });
    },
    [onChange],
  );

  const handleSearchSelect = React.useCallback(
    (location: LocationValue) => {
      if (hasValidCoordinates(location)) {
        const pos = { lat: location.lat, lng: location.lng };
        setMarkerPosition(pos);
        map?.panTo(pos);
      }

      onChange?.(location);
    },
    [map, onChange],
  );

  return (
    <>
      <GoogleMap
        defaultCenter={
          hasValidCoordinates(value)
            ? { lat: value.lat, lng: value.lng }
            : defaultCenter
        }
        defaultZoom={defaultZoom}
        gestureHandling="greedy"
        disableDefaultUI
        onClick={handleMapClick}
        mapId="location-picker-map"
        className="h-full w-full"
      >
        {markerPosition && (
          <AdvancedMarker position={markerPosition}>
            <div className="flex size-10 transform cursor-pointer items-center justify-center rounded-full bg-primary text-white shadow-lg transition-all duration-200 hover:scale-110">
              <MapPin className="size-5 stroke-[2.5px]" />
            </div>
          </AdvancedMarker>
        )}
      </GoogleMap>
      <MapSearch onSelect={handleSearchSelect} currentValue={value} />
      <MapControls />
      <CurrentLocationButton
        onLocate={handleSearchSelect}
        isGeolocating={isGeolocating}
        setIsGeolocating={setIsGeolocating}
        currentValue={value}
        geocoderRef={geocoderRef}
        map={map}
      />
      {isGeolocating && (
        <div className="absolute inset-0 z-20 flex items-center justify-center bg-background/80">
          <div className="flex items-center gap-2">
            <Loader2 className="size-5 animate-spin" />
            <span className="text-sm">Getting your location...</span>
          </div>
        </div>
      )}
    </>
  );
};
