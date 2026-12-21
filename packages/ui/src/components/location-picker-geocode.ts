import type { LocationValue } from './location-picker-types';

export const geocodeMapPosition = (
  geocoder: google.maps.Geocoder | null,
  pos: { lat: number; lng: number },
  onResolved: (location: LocationValue) => void,
) => {
  if (geocoder) {
    geocoder.geocode(
      { location: pos },
      (
        results: google.maps.GeocoderResult[] | null,
        status: google.maps.GeocoderStatus,
      ) => {
        if (status === google.maps.GeocoderStatus.OK && results?.[0]) {
          onResolved({
            address: results[0].formatted_address,
            placeId: results[0].place_id,
            lat: pos.lat,
            lng: pos.lng,
          });
        } else {
          onResolved({
            address: `${pos.lat.toFixed(6)}, ${pos.lng.toFixed(6)}`,
            lat: pos.lat,
            lng: pos.lng,
          });
        }
      },
    );
  } else {
    onResolved({
      address: `${pos.lat.toFixed(6)}, ${pos.lng.toFixed(6)}`,
      lat: pos.lat,
      lng: pos.lng,
    });
  }
};
