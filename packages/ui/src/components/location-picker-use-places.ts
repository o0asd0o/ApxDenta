import { useMap, useMapsLibrary } from '@vis.gl/react-google-maps';
import * as React from 'react';

import type { LocationValue, PlacePrediction } from './location-picker-types';

export function usePlacesAutocomplete(inputValue: string, enabled = true) {
  const map = useMap();
  const placesLib = useMapsLibrary('places');
  const [predictions, setPredictions] = React.useState<PlacePrediction[]>([]);
  const [isLoading, setIsLoading] = React.useState(false);

  const autocompleteService = React.useMemo(
    () => (placesLib ? new placesLib.AutocompleteService() : null),
    [placesLib],
  );

  React.useEffect(() => {
    if (!enabled || !autocompleteService || !inputValue.trim()) {
      setPredictions([]);
      setIsLoading(false);

      return;
    }

    let cancelled = false;
    setIsLoading(true);

    const request: google.maps.places.AutocompletionRequest = {
      input: inputValue,
      componentRestrictions: { country: 'ph' },
    };

    autocompleteService.getPlacePredictions(
      request,
      (
        results: google.maps.places.AutocompletePrediction[] | null,
        status: google.maps.places.PlacesServiceStatus,
      ) => {
        if (cancelled) return;
        setIsLoading(false);

        if (status === google.maps.places.PlacesServiceStatus.OK && results) {
          setPredictions(results);
        } else {
          setPredictions([]);
        }
      },
    );

    return () => {
      cancelled = true;
    };
  }, [inputValue, enabled, autocompleteService]);

  const getPlaceDetails = React.useCallback(
    async (placeId: string): Promise<LocationValue | null> => {
      if (!placesLib) return null;

      const serviceTarget =
        map ??
        (typeof document !== 'undefined'
          ? document.createElement('div')
          : null);

      if (!serviceTarget) return null;

      const service = new placesLib.PlacesService(serviceTarget);

      return new Promise((resolve) => {
        service.getDetails(
          {
            placeId,
            fields: ['formatted_address', 'geometry', 'place_id'],
          },
          (
            result: google.maps.places.PlaceResult | null,
            status: google.maps.places.PlacesServiceStatus,
          ) => {
            if (
              status === google.maps.places.PlacesServiceStatus.OK &&
              result?.geometry?.location
            ) {
              resolve({
                address: result.formatted_address || '',
                placeId: result.place_id,
                lat: result.geometry.location.lat(),
                lng: result.geometry.location.lng(),
              });
            } else {
              resolve(null);
            }
          },
        );
      });
    },
    [placesLib, map],
  );

  return { predictions, isLoading, getPlaceDetails };
}
