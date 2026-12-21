import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { AddressInput } from './AddressInput';

const mapPanToMock = vi.fn();
const geocodeMock = vi.fn();
const getPlacePredictionsMock = vi.fn();

type FakePosition = { lat: number; lng: number };

type FakeLatLng = FakePosition & { toJSON: () => FakePosition };

type FakeMapOptions = {
  center?: FakePosition;
  zoom?: number;
  mapId?: string;
};

type FakeMapMouseEvent = {
  latLng: FakeLatLng;
  domEvent: MouseEvent;
  stop: () => void;
};

type FakeListener = {
  remove: () => void;
};

type FakeMapListener = (event?: FakeMapMouseEvent) => void;

type FakeCameraOptions = {
  center?: FakePosition;
  zoom?: number;
};

let activeMap: FakeMap | null = null;

const registerActiveMap = (map: FakeMap) => {
  activeMap = map;
};

const fakeStatus = { OK: 'OK', ZERO_RESULTS: 'ZERO_RESULTS' };

const toFakeLatLng = (position: FakePosition): FakeLatLng => ({
  ...position,
  toJSON: () => ({ ...position }),
});

class FakeMap {
  private readonly div: HTMLElement;
  private readonly listeners = new Map<string, Set<FakeMapListener>>();
  private center: FakePosition;
  private zoomValue: number;

  constructor(div: HTMLElement, options: FakeMapOptions) {
    this.div = div;
    this.center = options.center ? { ...options.center } : { lat: 0, lng: 0 };
    this.zoomValue = options.zoom ?? 0;
    div.dataset.testid =
      options.mapId === 'location-picker-map' ? 'google-map' : 'hidden-map';
    div.dataset.center = `${this.center.lat},${this.center.lng}`;

    if (options.mapId === 'location-picker-map') {
      registerActiveMap(this);
    }
  }

  getDiv() {
    return this.div;
  }

  getCenter() {
    return { ...this.center, toJSON: () => ({ ...this.center }) };
  }

  getZoom() {
    return this.zoomValue;
  }

  getHeading() {
    return 0;
  }

  getTilt() {
    return 0;
  }

  getBounds() {
    return {
      toJSON: () => ({ north: 90, east: 180, south: -90, west: -180 }),
    };
  }

  setOptions(options: FakeMapOptions) {
    if (options.center) {
      this.center = { ...options.center };
      this.div.dataset.center = `${this.center.lat},${this.center.lng}`;
    }

    if (options.zoom !== undefined) {
      this.zoomValue = options.zoom;
    }
  }

  setCenter(center: FakePosition) {
    this.center = { lat: center.lat, lng: center.lng };
    this.div.dataset.center = `${this.center.lat},${this.center.lng}`;
  }

  setZoom(zoom: number) {
    this.zoomValue = zoom;
  }

  panTo(position: FakePosition) {
    mapPanToMock(position);
    this.center = { lat: position.lat, lng: position.lng };
    this.div.dataset.center = `${this.center.lat},${this.center.lng}`;
  }

  moveCamera(camera: FakeCameraOptions) {
    if (camera.center) {
      this.center = { ...camera.center };
      this.div.dataset.center = `${this.center.lat},${this.center.lng}`;
    }

    if (camera.zoom !== undefined) {
      this.zoomValue = camera.zoom;
    }
  }

  fitBounds() {}

  addListener(eventName: string, handler: FakeMapListener): FakeListener {
    const handlers =
      this.listeners.get(eventName) ?? new Set<FakeMapListener>();

    handlers.add(handler);
    this.listeners.set(eventName, handlers);

    return {
      remove: () => {
        handlers.delete(handler);
      },
    };
  }

  clearListeners() {
    this.listeners.clear();
  }

  emitClick(lat: number, lng: number) {
    for (const handler of this.listeners.get('click') ?? []) {
      handler({
        latLng: toFakeLatLng({ lat, lng }),
        domEvent: new MouseEvent('click'),
        stop: () => {},
      });
    }
  }
}

class FakeAdvancedMarkerElement {
  readonly element: HTMLElement;
  private readonly listeners = new Map<string, Set<FakeMapListener>>();
  private mapInstance: FakeMap | null = null;
  private positionValue: FakePosition | null = null;
  private contentValue: HTMLElement | null = null;
  gmpDraggable = false;
  gmpClickable = false;
  title = '';
  zIndex = 0;
  collisionBehavior = 'REQUIRED';
  anchorLeft = '';
  anchorTop = '';

  constructor() {
    this.element = document.createElement('div');
    this.element.dataset.testid = 'map-marker';
  }

  get dataset() {
    return this.element.dataset;
  }

  get map() {
    return this.mapInstance;
  }

  set map(value: FakeMap | null) {
    this.mapInstance = value;

    if (value) {
      document.body.appendChild(this.element);
    } else {
      this.element.remove();
    }
  }

  get position() {
    return this.positionValue;
  }

  set position(value: FakePosition | null | undefined) {
    this.positionValue = value ? { lat: value.lat, lng: value.lng } : null;
    this.element.dataset.position = this.positionValue
      ? `${this.positionValue.lat},${this.positionValue.lng}`
      : '';
  }

  get content() {
    return this.contentValue;
  }

  set content(value: HTMLElement | null) {
    this.contentValue?.remove();
    this.contentValue = value;

    if (value) {
      this.element.appendChild(value);
    }
  }

  addListener(eventName: string, handler: FakeMapListener): FakeListener {
    const handlers =
      this.listeners.get(eventName) ?? new Set<FakeMapListener>();

    handlers.add(handler);
    this.listeners.set(eventName, handlers);

    return {
      remove: () => {
        handlers.delete(handler);
      },
    };
  }

  clearListeners() {
    this.listeners.clear();
  }
}

class FakeGeocoder {
  geocode = geocodeMock;
}

class FakeAutocompleteService {
  getPlacePredictions = getPlacePredictionsMock;
}

class FakePlacesService {
  getDetails = vi.fn();
}

const googleEvent = {
  addListener(
    target: FakeMap | FakeAdvancedMarkerElement,
    eventName: string,
    handler: FakeMapListener,
  ): FakeListener {
    return target.addListener(eventName, handler);
  },
  clearInstanceListeners(target: FakeMap | FakeAdvancedMarkerElement) {
    target.clearListeners();
  },
};

const importLibrary = (name: string) => {
  switch (name) {
    case 'geocoding':
      return Promise.resolve({
        Geocoder: FakeGeocoder,
        GeocoderStatus: fakeStatus,
      });
    case 'places':
      return Promise.resolve({
        AutocompleteService: FakeAutocompleteService,
        PlacesService: FakePlacesService,
        PlacesServiceStatus: fakeStatus,
      });
    case 'marker':
      return Promise.resolve({
        AdvancedMarkerElement: FakeAdvancedMarkerElement,
      });
    default:
      return Promise.resolve({});
  }
};

const createFakeGoogle = () => ({
  maps: {
    version: '3.64',
    Map: FakeMap,
    event: googleEvent,
    importLibrary,
    Geocoder: FakeGeocoder,
    GeocoderStatus: fakeStatus,
    places: {
      PlacesServiceStatus: fakeStatus,
    },
  },
});

beforeEach(() => {
  mapPanToMock.mockReset();
  geocodeMock.mockReset();
  getPlacePredictionsMock.mockReset();
  activeMap = null;
  Reflect.set(window, 'google', createFakeGoogle());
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

    await waitFor(() => {
      expect(
        screen.getByTestId('map-marker').getAttribute('data-position'),
      ).toBe('14.784523,120.953214');
    });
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

    fireEvent.click(
      screen.getByRole('button', { name: 'Open map to pick location' }),
    );
    await screen.findByTestId('google-map');
    act(() => {
      activeMap?.emitClick(14.5547, 121.0244);
    });
    await waitFor(() => {
      expect(
        screen.getByTestId('map-marker').getAttribute('data-position'),
      ).toBe('14.5547,121.0244');
    });
    fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(onLocationChange).not.toHaveBeenCalled();

    fireEvent.click(
      screen.getByRole('button', { name: 'Open map to pick location' }),
    );
    await waitFor(() => {
      expect(
        screen.getByTestId('map-marker').getAttribute('data-position'),
      ).toBe('14.7845,120.9532');
    });

    act(() => {
      activeMap?.emitClick(14.5547, 121.0244);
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
