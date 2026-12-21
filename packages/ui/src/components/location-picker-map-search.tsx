'use client';

import { Loader2, MapPin, X } from 'lucide-react';
import * as React from 'react';

import type { LocationValue, PlacePrediction } from './location-picker-types';
import { usePlacesAutocomplete } from './location-picker-use-places';

type Props = {
  onSelect: (location: LocationValue) => void;
  currentValue?: LocationValue | null;
};

export const MapSearch: React.FC<Props> = ({ onSelect, currentValue }) => {
  const [query, setQuery] = React.useState(currentValue?.address || '');
  const [isOpen, setIsOpen] = React.useState(false);
  const [hasEdited, setHasEdited] = React.useState(false);

  const { predictions, isLoading, getPlaceDetails } = usePlacesAutocomplete(
    query,
    isOpen,
  );

  const containerRef = React.useRef<HTMLDivElement>(null);
  const lastSelectedRef = React.useRef<string | null>(null);

  React.useEffect(() => {
    const nextAddress = currentValue?.address || '';

    if (nextAddress !== lastSelectedRef.current) {
      setQuery(nextAddress);
      setHasEdited(false);
      setIsOpen(false);
    }
  }, [currentValue?.address]);

  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);

    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = async (prediction: PlacePrediction) => {
    const details = await getPlaceDetails(prediction.place_id);

    if (details) {
      lastSelectedRef.current = details.address;
      setQuery(details.address);
      setIsOpen(false);
      setHasEdited(false);
      onSelect(details);
    }
  };

  return (
    <div
      ref={containerRef}
      className="absolute left-4 right-4 top-4 z-10 sm:left-4 sm:right-auto sm:w-[350px]"
    >
      <div className="rounded-lg border bg-background shadow-lg">
        <div className="flex items-center gap-2 px-3 py-2">
          {isLoading ? (
            <Loader2 className="size-4 shrink-0 animate-spin text-muted-foreground" />
          ) : (
            <MapPin className="size-4 shrink-0 text-muted-foreground" />
          )}
          <input
            type="text"
            placeholder="Search locations..."
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setHasEdited(true);
              setIsOpen(true);
              lastSelectedRef.current = null;
            }}
            onFocus={() => {
              if (hasEdited && query.trim()) {
                setIsOpen(true);
              }
            }}
            className="flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
          />
          {query && !isLoading && (
            <X
              className="size-4 shrink-0 cursor-pointer text-muted-foreground transition-colors hover:text-foreground"
              onClick={() => {
                setQuery('');
                setIsOpen(false);
                setHasEdited(false);
                lastSelectedRef.current = null;
              }}
            />
          )}
        </div>
        {isOpen && query.trim() && (
          <div className="border-t">
            {isLoading ? (
              <div className="flex items-center justify-center py-6">
                <Loader2 className="size-5 animate-spin text-muted-foreground" />
              </div>
            ) : predictions.length === 0 ? (
              <div className="py-6 text-center">
                <p className="text-sm font-medium">No locations found</p>
                <p className="text-xs text-muted-foreground">
                  Try a different search term
                </p>
              </div>
            ) : (
              <ul className="max-h-60 overflow-y-auto py-1">
                {predictions.map((prediction) => (
                  <li
                    key={prediction.place_id}
                    onClick={() => handleSelect(prediction)}
                    onKeyDown={(e) =>
                      e.key === 'Enter' && handleSelect(prediction)
                    }
                    className="flex cursor-pointer items-center gap-2 px-3 py-2 hover:bg-accent"
                  >
                    <div className="rounded-full bg-primary/10 p-1.5">
                      <MapPin className="size-3 text-primary" />
                    </div>
                    <div className="flex flex-col overflow-hidden">
                      <span className="truncate text-sm font-medium">
                        {prediction.structured_formatting.main_text}
                      </span>
                      <span className="truncate text-xs text-muted-foreground">
                        {prediction.structured_formatting.secondary_text}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
