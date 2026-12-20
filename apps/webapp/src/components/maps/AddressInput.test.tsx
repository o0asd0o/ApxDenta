import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import * as React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const mapPanToMock = vi.fn();
const geocodeMock = vi.fn();
const getPlacePredictionsMock = vi.fn();
const mapState = {
  lastDefaultCenter: null as { lat: number; lng: number } | null,
  lastMarkerPosition: null as { lat: number; lng: number } | null,
  lastOnClick: null as
    | ((event: { detail: { latLng: { lat: number; lng: number } } }) => void)
    | null,
};

const mockMap = {
  panTo: mapPanToMock,
  getZoom: () => 13,
  setZoom: vi.fn(),
};

const mockPlacesLib = {
  AutocompleteService: class {
    getPlacePredictions = getPlacePredictionsMock;
  },
  PlacesService: class {
    getDetails = vi.fn();
  },
};

const mockGeocodingLib = {
  Geocoder: class {
    geocode = geocodeMock;
  },
};

vi.mock('@vis.gl/react-google-maps', () => ({
  APIProvider: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  Map: ({
    defaultCenter,
    onClick,
    mapId,
    children,
  }: {
    defaultCenter: { lat: number; lng: number };
    onClick?: (event: {
      detail: { latLng: { lat: number; lng: number } };
    }) => void;
    mapId?: string;
    children?: React.ReactNode;
  }) => {
    if (mapId === 'location-picker-map') {
      mapState.lastDefaultCenter = defaultCenter;
      mapState.lastOnClick = onClick ?? null;
    }
    return (
      <div
        data-testid={
          mapId === 'location-picker-map' ? 'google-map' : 'hidden-map'
        }
        data-center={`${defaultCenter.lat},${defaultCenter.lng}`}
      >
        {children}
      </div>
    );
  },
  AdvancedMarker: ({
    position,
    children,
  }: {
    position: { lat: number; lng: number };
    children?: React.ReactNode;
  }) => {
    mapState.lastMarkerPosition = position;
    return (
      <div
        data-testid="map-marker"
        data-position={`${position.lat},${position.lng}`}
      >
        {children}
      </div>
    );
  },
  useMap: () => mockMap,
  useMapsLibrary: (name: string) => {
    if (name === 'places') return mockPlacesLib;
    if (name === 'geocoding') return mockGeocodingLib;
    return null;
  },
}));

import { AddressInput } from './AddressInput';

beforeEach(() => {
  mapPanToMock.mockReset();
  geocodeMock.mockReset();
  getPlacePredictionsMock.mockReset();
  mapState.lastDefaultCenter = null;
  mapState.lastMarkerPosition = null;
  mapState.lastOnClick = null;

  Reflect.set(window, 'google', {
    maps: {
      GeocoderStatus: { OK: 'OK', ZERO_RESULTS: 'ZERO_RESULTS' },
      places: {
        PlacesServiceStatus: { OK: 'OK', ZERO_RESULTS: 'ZERO_RESULTS' },
      },
    },
  });
});

afterEach(() => {
  cleanup();
});

describe('AddressInput', () => {
  it('opens the edit map pinned at the exact saved lat/lng without showing "No locations found"', async () => {
    render(
      <AddressInput
        value="QXM3+R79, H. Capiral Street Duhat, Bocaue, Bulacan, Philippines"
        lat={14.784523}
        lng={120.953214}
        onChange={vi.fn()}
      />,
    );

    fireEvent.click(
      screen.getByRole('button', { name: 'Open map to pick location' }),
    );

    const map = await screen.findByTestId('google-map');
    expect(map.getAttribute('data-center')).toBe('14.784523,120.953214');

    const marker = screen.getByTestId('map-marker');
    expect(marker.getAttribute('data-position')).toBe('14.784523,120.953214');
    expect(mapPanToMock).toHaveBeenCalledWith({
      lat: 14.784523,
      lng: 120.953214,
    });
    expect(geocodeMock).not.toHaveBeenCalled();
    expect(getPlacePredictionsMock).not.toHaveBeenCalled();
    expect(screen.queryByText('No locations found')).toBeNull();
  });

  it('forward-geocodes a legacy address missing coordinates instead of pinning Null Island (0, 0)', async () => {
    geocodeMock.mockImplementation(
      (
        request: { address?: string },
        callback: (results: unknown[], status: string) => void,
      ) => {
        if (request.address) {
          callback(
            [
              {
                place_id: 'place-bocaue',
                geometry: {
                  location: {
                    lat: () => 14.7845,
                    lng: () => 120.9532,
                  },
                },
              },
            ],
            'OK',
          );
        }
      },
    );

    const onLocationChange = vi.fn();

    render(
      <AddressInput
        value="QXM3+R79, H. Capiral Street Duhat, Bocaue, Bulacan, Philippines"
        lat={null}
        lng={null}
        onChange={vi.fn()}
        onLocationChange={onLocationChange}
      />,
    );

    fireEvent.click(
      screen.getByRole('button', { name: 'Open map to pick location' }),
    );

    const map = await screen.findByTestId('google-map');
    // Never defaults to (0, 0) Null Island
    expect(map.getAttribute('data-center')).not.toBe('0,0');

    await waitFor(() => {
      expect(
        screen.getByTestId('map-marker').getAttribute('data-position'),
      ).toBe('14.7845,120.9532');
    });

    expect(geocodeMock).toHaveBeenCalledWith(
      {
        address:
          'QXM3+R79, H. Capiral Street Duhat, Bocaue, Bulacan, Philippines',
      },
      expect.any(Function),
    );
    expect(mapPanToMock).toHaveBeenCalledWith({ lat: 14.7845, lng: 120.9532 });

    fireEvent.click(screen.getByRole('button', { name: 'Confirm Location' }));

    expect(onLocationChange).toHaveBeenCalledWith({
      address:
        'QXM3+R79, H. Capiral Street Duhat, Bocaue, Bulacan, Philippines',
      placeId: 'place-bocaue',
      lat: 14.7845,
      lng: 120.9532,
    });
  });

  it('emits updated coordinates on confirm and discards unconfirmed clicks on cancel', async () => {
    geocodeMock.mockImplementation(
      (
        request: { location?: { lat: number; lng: number } },
        callback: (results: unknown[], status: string) => void,
      ) => {
        if (request.location) {
          callback(
            [
              {
                formatted_address: 'Makati Ave, Makati, Metro Manila',
                place_id: 'place-makati',
              },
            ],
            'OK',
          );
        }
      },
    );

    const onChange = vi.fn();
    const onLocationChange = vi.fn();

    render(
      <AddressInput
        value="Original Address"
        lat={14.7845}
        lng={120.9532}
        onChange={onChange}
        onLocationChange={onLocationChange}
      />,
    );

    // Open, click a new point, then cancel
    fireEvent.click(
      screen.getByRole('button', { name: 'Open map to pick location' }),
    );
    await screen.findByTestId('google-map');
    act(() => {
      mapState.lastOnClick?.({
        detail: { latLng: { lat: 14.5547, lng: 121.0244 } },
      });
    });
    await waitFor(() => {
      expect(
        screen.getByTestId('map-marker').getAttribute('data-position'),
      ).toBe('14.5547,121.0244');
    });
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(onLocationChange).not.toHaveBeenCalled();

    // Reopen: pin must revert to the original saved coordinates
    fireEvent.click(
      screen.getByRole('button', { name: 'Open map to pick location' }),
    );
    await waitFor(() => {
      expect(
        screen.getByTestId('map-marker').getAttribute('data-position'),
      ).toBe('14.7845,120.9532');
    });

    // Click new point and confirm
    act(() => {
      mapState.lastOnClick?.({
        detail: { latLng: { lat: 14.5547, lng: 121.0244 } },
      });
    });
    await waitFor(() => {
      expect(
        screen.getByTestId('map-marker').getAttribute('data-position'),
      ).toBe('14.5547,121.0244');
    });
    fireEvent.click(screen.getByRole('button', { name: 'Confirm Location' }));

    expect(onChange).toHaveBeenCalledWith('Makati Ave, Makati, Metro Manila');
    expect(onLocationChange).toHaveBeenCalledWith({
      address: 'Makati Ave, Makati, Metro Manila',
      placeId: 'place-makati',
      lat: 14.5547,
      lng: 121.0244,
    });
  });
});
