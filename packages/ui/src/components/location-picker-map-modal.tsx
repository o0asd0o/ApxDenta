'use client';

import { Button } from '@repo/ui/components/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@repo/ui/components/dialog';
import { APIProvider } from '@vis.gl/react-google-maps';
import * as React from 'react';

import { MapContent } from './location-picker-map-content';
import {
  DEFAULT_CENTER,
  DEFAULT_ZOOM,
  type LocationMapModalProps,
  type LocationValue,
} from './location-picker-types';

type Props = LocationMapModalProps;

export const LocationMapModal: React.FC<Props> = ({
  open,
  onOpenChange,
  value,
  onChange,
  defaultCenter = DEFAULT_CENTER,
  defaultZoom = DEFAULT_ZOOM,
  apiKey,
}) => {
  const [internalValue, setInternalValue] =
    React.useState<LocationValue | null>(value || null);

  React.useEffect(() => {
    if (open) {
      setInternalValue(value || null);
    }
  }, [value, open]);

  const handleConfirm = () => {
    onChange?.(internalValue);
    onOpenChange(false);
  };

  const handleCancel = () => {
    setInternalValue(value || null);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        onOpenAutoFocus={(e) => e.preventDefault()}
        className="z-[52] flex h-[85vh] max-h-[700px] w-[95vw] max-w-3xl flex-col overflow-hidden p-0"
      >
        <DialogHeader className="sr-only">
          <DialogTitle>Select Location</DialogTitle>
          <DialogDescription>
            Search for a location or click on the map to select a point
          </DialogDescription>
        </DialogHeader>
        <div className="relative min-h-0 flex-1 overflow-hidden">
          <APIProvider apiKey={apiKey}>
            <MapContent
              value={internalValue}
              onChange={setInternalValue}
              defaultCenter={defaultCenter}
              defaultZoom={defaultZoom}
            />
          </APIProvider>
        </div>
        <DialogFooter className="shrink-0 border-t px-4 py-3">
          <div className="flex w-full items-center justify-between gap-3">
            <p className="min-w-0 flex-1 truncate text-sm text-muted-foreground">
              {internalValue?.address || 'No location selected'}
            </p>
            <div className="flex shrink-0 gap-2">
              <Button variant="outline" onClick={handleCancel} type="button">
                Cancel
              </Button>
              <Button
                variant="primary"
                onClick={handleConfirm}
                disabled={!internalValue}
                type="button"
              >
                Confirm Location
              </Button>
            </div>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
