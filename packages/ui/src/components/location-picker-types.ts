/// <reference types="@types/google.maps" />

import type * as React from 'react';

declare global {
  interface Window {
    google?: typeof google;
  }
}

export interface LocationValue {
  address: string;
  placeId?: string;
  lat?: number;
  lng?: number;
}

export interface LocationPickerProps {
  value?: LocationValue | null;
  onChange?: (location: LocationValue | null) => void;
  placeholder?: string;
  disabled?: boolean;
  hasError?: boolean;
  className?: string;
  apiKey: string;
  defaultCenter?: { lat: number; lng: number };
  defaultZoom?: number;
}

export interface LocationInputProps {
  value?: LocationValue | null;
  onChange?: (location: LocationValue | null) => void;
  placeholder?: string;
  disabled?: boolean;
  hasError?: boolean;
  className?: string;
  onOpenMap?: () => void;
  suffix?: React.ReactNode;
}

export interface LocationMapModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  value?: LocationValue | null;
  onChange?: (location: LocationValue | null) => void;
  defaultCenter?: { lat: number; lng: number };
  defaultZoom?: number;
  apiKey: string;
}

export type LocationFallbackInputProps = {
  value?: LocationValue | null;
  onChange?: (location: LocationValue | null) => void;
  placeholder?: string;
  disabled?: boolean;
  hasError?: boolean;
  className?: string;
};

export const DEFAULT_CENTER = { lat: 14.5995, lng: 120.9842 };

export const DEFAULT_ZOOM = 13;

export type PlacePrediction = google.maps.places.AutocompletePrediction;
