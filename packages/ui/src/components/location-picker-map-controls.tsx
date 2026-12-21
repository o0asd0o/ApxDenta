'use client';

import { Button } from '@repo/ui/components/button';
import { useMap } from '@vis.gl/react-google-maps';
import { MinusIcon, PlusIcon } from 'lucide-react';
import * as React from 'react';

import { DEFAULT_ZOOM } from './location-picker-types';

export const MapControls: React.FC = () => {
  const map = useMap();

  const zoomIn = () => map?.setZoom((map.getZoom() || DEFAULT_ZOOM) + 1);
  const zoomOut = () => map?.setZoom((map.getZoom() || DEFAULT_ZOOM) - 1);

  return (
    <aside className="absolute bottom-8 right-4 z-10 flex flex-col gap-2 rounded-lg bg-background p-2 shadow-lg">
      <Button
        variant="ghost"
        className="size-9 p-0"
        onClick={zoomIn}
        type="button"
      >
        <PlusIcon className="size-5" />
        <span className="sr-only">Zoom in</span>
      </Button>
      <Button
        variant="ghost"
        className="size-9 p-0"
        onClick={zoomOut}
        type="button"
      >
        <MinusIcon className="size-5" />
        <span className="sr-only">Zoom out</span>
      </Button>
    </aside>
  );
};
