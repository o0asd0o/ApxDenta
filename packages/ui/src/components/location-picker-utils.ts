import type { LocationValue } from './location-picker-types';

export function hasValidCoordinates(
  location?: LocationValue | null,
): location is LocationValue & { lat: number; lng: number } {
  return (
    location != null &&
    Number.isFinite(location.lat) &&
    Number.isFinite(location.lng) &&
    !(location.lat === 0 && location.lng === 0)
  );
}
