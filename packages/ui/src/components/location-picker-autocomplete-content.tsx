'use client';

import { inputStyles } from '@repo/ui/components/input';
import { cn } from '@repo/ui/lib/utils';
import { Loader2, MapPin } from 'lucide-react';
import * as React from 'react';

import type {
  LocationInputProps,
  PlacePrediction,
} from './location-picker-types';
import { usePlacesAutocomplete } from './location-picker-use-places';

type Props = Omit<LocationInputProps, 'onOpenMap'>;

export const LocationAutocompleteContent: React.FC<Props> = ({
  value,
  onChange,
  placeholder = 'Search location...',
  disabled,
  hasError,
  className,
  suffix,
}) => {
  const [query, setQuery] = React.useState(value?.address || '');
  const [isOpen, setIsOpen] = React.useState(false);

  const { predictions, isLoading, getPlaceDetails } = usePlacesAutocomplete(
    query,
    isOpen,
  );

  const containerRef = React.useRef<HTMLDivElement>(null);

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

  React.useEffect(() => {
    setQuery(value?.address || '');
  }, [value?.address]);

  const handleSelect = async (prediction: PlacePrediction) => {
    const details = await getPlaceDetails(prediction.place_id);

    if (details) {
      onChange?.(details);
      setQuery(details.address);
      setIsOpen(false);
    }
  };

  return (
    <div ref={containerRef} className={cn('relative w-full', className)}>
      <div className="relative">
        <input
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);

            if (!e.target.value) {
              onChange?.(null);
            }
          }}
          onFocus={() => query && setIsOpen(true)}
          placeholder={placeholder}
          disabled={disabled}
          className={cn(
            inputStyles({ hasError }),
            suffix ? 'pr-16' : 'pr-10',
            disabled && 'cursor-not-allowed opacity-50',
          )}
        />
        <div className="absolute bottom-0 right-0 flex h-full items-center gap-1 pr-3">
          {isLoading ? (
            <Loader2 className="size-4 animate-spin text-gray-400" />
          ) : (
            <MapPin className="size-4 text-gray-400" />
          )}
          {suffix}
        </div>
      </div>
      {isOpen && predictions.length > 0 && (
        <div
          ref={(el) => {
            if (el) {
              requestAnimationFrame(() => {
                el.scrollIntoView({
                  behavior: 'smooth',
                  block: 'nearest',
                });
              });
            }
          }}
          className="absolute z-50 mt-1 w-full rounded-md border bg-background shadow-lg"
        >
          <ul className="max-h-60 overflow-auto py-1">
            {predictions.map((prediction) => (
              <li
                key={prediction.place_id}
                className="flex cursor-pointer items-center gap-2 px-3 py-2 hover:bg-accent"
                onClick={() => handleSelect(prediction)}
                onKeyDown={(e) => e.key === 'Enter' && handleSelect(prediction)}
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
        </div>
      )}
    </div>
  );
};
