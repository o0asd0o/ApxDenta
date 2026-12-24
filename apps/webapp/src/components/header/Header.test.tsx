import type { AppRouter } from '@repo/domain/server';
import { SidebarProvider } from '@repo/ui/components';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router';
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { createTRPCClient } from '@trpc/client';
import { observable } from '@trpc/server/observable';
import {
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { TRPCProvider } from '@/lib/trpc';

import {
  getVisibleGlobalAddGroups,
  getVisibleSearchPages,
  matchesSearchQuery,
} from './global-actions';
import {
  createInitialHeaderScrollSnapshot,
  DEFAULT_HEADER_SCROLL_THRESHOLDS,
  resolveHeaderScrollTransition,
} from './use-header-scroll-state';

const MAX_SCROLL_Y = 1200;

let HeaderComponent: typeof import('./Header').default;

beforeAll(async () => {
  vi.stubEnv('VITE_PUBLIC_SERVER_URL', 'http://localhost:3000');

  const headerModule = await import('./Header');
  HeaderComponent = headerModule.default;

  if (!window.matchMedia) {
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      value: (query: string) => ({
        matches: false,
        media: query,
        onchange: null,
        addListener: () => {},
        removeListener: () => {},
        addEventListener: () => {},
        removeEventListener: () => {},
        dispatchEvent: () => false,
      }),
    });
  }

  if (!globalThis.ResizeObserver) {
    globalThis.ResizeObserver = class ResizeObserver {
      observe() {}
      unobserve() {}
      disconnect() {}
    };
  }

  if (!Element.prototype.scrollIntoView) {
    Element.prototype.scrollIntoView = () => {};
  }
});

const setScrollMetrics = (scrollY: number, scrollHeight = 2000) => {
  Object.defineProperty(window, 'innerHeight', {
    configurable: true,
    value: 800,
  });
  Object.defineProperty(document.documentElement, 'scrollHeight', {
    configurable: true,
    value: scrollHeight,
  });
  Object.defineProperty(window, 'scrollY', {
    configurable: true,
    writable: true,
    value: scrollY,
  });
};

const createFakeTRPCClient = () =>
  createTRPCClient<AppRouter>({
    links: [
      () =>
        ({ op }) =>
          observable((observer) => {
            if (op.path === 'patients.getAllPatients') {
              const input = op.input as { search?: string } | undefined;

              const matchesJuan =
                !input?.search ||
                'juan dela cruz'.includes(input.search.toLowerCase());

              observer.next({
                result: {
                  type: 'data',
                  data: {
                    status: 'SUCCESS',
                    data: matchesJuan
                      ? [
                          {
                            id: 'pat-1',
                            firstName: 'Juan',
                            lastName: 'Dela Cruz',
                            email: 'juan@example.com',
                            phoneNumber: '+63 917 000 0000',
                          },
                        ]
                      : [],
                  },
                },
              });
              observer.complete();

              return;
            }

            observer.next({
              result: {
                type: 'data',
                data: { status: 'SUCCESS', data: [] },
              },
            });
            observer.complete();
          }),
    ],
  });

const renderHeader = async (
  initialPath = '/dashboard',
  defaultSidebarOpen = true,
) => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  });

  const trpcClient = createFakeTRPCClient();

  const rootRoute = createRootRoute({
    component: () => (
      <SidebarProvider defaultOpen={defaultSidebarOpen}>
        <HeaderComponent />
      </SidebarProvider>
    ),
  });

  const dashboardRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/dashboard',
    component: () => null,
  });

  const patientsRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/patients',
    component: () => null,
  });

  const patientDetailRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/patients/$patientId',
    component: () => null,
  });

  const reservationsRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/reservations',
    component: () => null,
  });

  const routeTree = rootRoute.addChildren([
    dashboardRoute,
    patientsRoute,
    patientDetailRoute,
    reservationsRoute,
  ]);

  const router = createRouter({
    routeTree,
    history: createMemoryHistory({ initialEntries: [initialPath] }),
  });

  const view = render(
    <QueryClientProvider client={queryClient}>
      <TRPCProvider trpcClient={trpcClient} queryClient={queryClient}>
        <RouterProvider router={router} />
      </TRPCProvider>
    </QueryClientProvider>,
  );

  await waitFor(() => {
    expect(document.querySelector('[data-slot="app-header"]')).toBeTruthy();
  });

  return { ...view, router };
};

describe('resolveHeaderScrollTransition', () => {
  it('stays at top near the top of the page and does not shrink on small top nudges', () => {
    const initial = createInitialHeaderScrollSnapshot(0);
    expect(initial.mode).toBe('top');

    const nudgedDown = resolveHeaderScrollTransition({
      snapshot: initial,
      rawScrollY: 50,
      maxScrollY: MAX_SCROLL_Y,
      isLockedVisible: false,
    });

    expect(nudgedDown.mode).toBe('top');

    const nudgedUp = resolveHeaderScrollTransition({
      snapshot: nudgedDown,
      rawScrollY: 30,
      maxScrollY: MAX_SCROLL_Y,
      isLockedVisible: false,
    });

    expect(nudgedUp.mode).toBe('top');
  });

  it('hides when scrolling down past the hide threshold, shows compact on scroll up, and expands at topmost', () => {
    let snapshot = createInitialHeaderScrollSnapshot(0);

    snapshot = resolveHeaderScrollTransition({
      snapshot,
      rawScrollY: 160,
      maxScrollY: MAX_SCROLL_Y,
      isLockedVisible: false,
    });
    expect(snapshot.mode).toBe('hidden');

    snapshot = resolveHeaderScrollTransition({
      snapshot,
      rawScrollY: 156,
      maxScrollY: MAX_SCROLL_Y,
      isLockedVisible: false,
    });
    expect(snapshot.mode).toBe('hidden');

    snapshot = resolveHeaderScrollTransition({
      snapshot,
      rawScrollY: 140,
      maxScrollY: MAX_SCROLL_Y,
      isLockedVisible: false,
    });
    expect(snapshot.mode).toBe('compact');

    snapshot = resolveHeaderScrollTransition({
      snapshot,
      rawScrollY: 190,
      maxScrollY: MAX_SCROLL_Y,
      isLockedVisible: false,
    });
    expect(snapshot.mode).toBe('hidden');

    snapshot = resolveHeaderScrollTransition({
      snapshot,
      rawScrollY: 120,
      maxScrollY: MAX_SCROLL_Y,
      isLockedVisible: false,
    });
    expect(snapshot.mode).toBe('compact');

    snapshot = resolveHeaderScrollTransition({
      snapshot,
      rawScrollY: DEFAULT_HEADER_SCROLL_THRESHOLDS.topThreshold,
      maxScrollY: MAX_SCROLL_Y,
      isLockedVisible: false,
    });
    expect(snapshot.mode).toBe('top');
  });

  it('ignores bottom elastic bounce and treats negative top overscroll as top', () => {
    const hiddenAtBottom = resolveHeaderScrollTransition({
      snapshot: createInitialHeaderScrollSnapshot(0),
      rawScrollY: MAX_SCROLL_Y,
      maxScrollY: MAX_SCROLL_Y,
      isLockedVisible: false,
    });

    expect(hiddenAtBottom.mode).toBe('hidden');

    const pastBottom = resolveHeaderScrollTransition({
      snapshot: hiddenAtBottom,
      rawScrollY: MAX_SCROLL_Y + 40,
      maxScrollY: MAX_SCROLL_Y,
      isLockedVisible: false,
    });

    expect(pastBottom.mode).toBe('hidden');

    const bounceBack = resolveHeaderScrollTransition({
      snapshot: pastBottom,
      rawScrollY: MAX_SCROLL_Y,
      maxScrollY: MAX_SCROLL_Y,
      isLockedVisible: false,
    });

    expect(bounceBack.mode).toBe('hidden');

    const topOverscroll = resolveHeaderScrollTransition({
      snapshot: bounceBack,
      rawScrollY: -20,
      maxScrollY: MAX_SCROLL_Y,
      isLockedVisible: false,
    });

    expect(topOverscroll.mode).toBe('top');
  });

  it('keeps header visible when locked and reveals compact if previously hidden', () => {
    const hidden = resolveHeaderScrollTransition({
      snapshot: createInitialHeaderScrollSnapshot(0),
      rawScrollY: 220,
      maxScrollY: MAX_SCROLL_Y,
      isLockedVisible: false,
    });

    expect(hidden.mode).toBe('hidden');

    const revealed = resolveHeaderScrollTransition({
      snapshot: hidden,
      rawScrollY: 260,
      maxScrollY: MAX_SCROLL_Y,
      isLockedVisible: true,
    });

    expect(revealed.mode).toBe('compact');
  });
});

describe('global header actions catalog', () => {
  it('returns all three domain groups for owners and scopes non-owners to clinic actions', () => {
    const ownerGroups = getVisibleGlobalAddGroups('owner');
    expect(ownerGroups.map((group) => group.label)).toEqual([
      'Clinic',
      'Finance',
      'Physical Asset',
    ]);

    const staffGroups = getVisibleGlobalAddGroups('genStaff');
    expect(staffGroups.map((group) => group.label)).toEqual(['Clinic']);
    expect(staffGroups[0]?.items.map((item) => item.id)).toEqual([
      'patient',
      'reservation',
      'treatment',
    ]);
  });

  it('filters searchable pages by role and matches query across labels and keywords', () => {
    expect(getVisibleSearchPages('owner').length).toBeGreaterThan(
      getVisibleSearchPages('doctor').length,
    );
    expect(matchesSearchQuery('chair', 'Add Peripheral Set', ['chair'])).toBe(
      true,
    );
    expect(matchesSearchQuery('zzz', 'Dashboard', ['home'])).toBe(false);
  });
});

describe('Header', () => {
  const originalRequestAnimationFrame = window.requestAnimationFrame;
  const originalCancelAnimationFrame = window.cancelAnimationFrame;

  beforeEach(() => {
    setScrollMetrics(0);
    window.requestAnimationFrame = (callback: FrameRequestCallback) => {
      callback(0);

      return 1;
    };

    window.cancelAnimationFrame = () => {};
  });

  afterEach(() => {
    cleanup();
    window.requestAnimationFrame = originalRequestAnimationFrame;
    window.cancelAnimationFrame = originalCancelAnimationFrame;
    delete document.documentElement.dataset.headerState;
  });

  it('transitions across top, hidden, compact, and top states on scroll with a constant spacer', async () => {
    await renderHeader('/dashboard', true);

    const header = document.querySelector('[data-slot="app-header"]');
    const spacer = document.querySelector('[data-slot="header-spacer"]');
    const heading = screen.getByRole('heading', { name: 'Dashboard' });

    expect(header?.getAttribute('data-header-state')).toBe('top');
    expect(header?.className).toContain('fixed');
    expect(header?.className).toContain('md:left-(--sidebar-width)');
    expect(spacer?.className).toContain('h-15 md:h-18');
    expect(heading.className).toContain('text-xl md:text-2xl');
    expect(document.documentElement.dataset.headerState).toBe('top');

    act(() => {
      setScrollMetrics(220);
      window.dispatchEvent(new Event('scroll'));
    });

    expect(header?.getAttribute('data-header-state')).toBe('hidden');
    expect(header?.className).toContain('-translate-y-full');
    expect(header?.className).toContain('pointer-events-none');
    expect(document.documentElement.dataset.headerState).toBe('hidden');

    act(() => {
      setScrollMetrics(180);
      window.dispatchEvent(new Event('scroll'));
    });

    expect(header?.getAttribute('data-header-state')).toBe('compact');
    expect(header?.className).toContain('translate-y-0');
    expect(header?.className).toContain('shadow-xs');
    expect(heading.className).toContain('text-base md:text-lg');
    expect(document.documentElement.dataset.headerState).toBe('compact');

    act(() => {
      setScrollMetrics(0);
      window.dispatchEvent(new Event('scroll'));
    });

    expect(header?.getAttribute('data-header-state')).toBe('top');
    expect(header?.className).toContain('shadow-none');
    expect(heading.className).toContain('text-xl md:text-2xl');
    expect(document.documentElement.dataset.headerState).toBe('top');
  });

  it('reveals immediately when keyboard focus enters the hidden header and tracks collapsed sidebar width', async () => {
    await renderHeader('/patients', false);

    const header = document.querySelector('[data-slot="app-header"]');
    expect(header?.className).toContain('md:left-(--sidebar-width-icon)');

    act(() => {
      setScrollMetrics(240);
      window.dispatchEvent(new Event('scroll'));
    });

    expect(header?.getAttribute('data-header-state')).toBe('hidden');

    const searchTrigger = document.querySelector(
      '[data-slot="global-search-trigger-desktop"]',
    );

    expect(searchTrigger).toBeTruthy();

    if (searchTrigger) {
      fireEvent.focus(searchTrigger);
    }

    expect(header?.getAttribute('data-header-state')).toBe('compact');

    act(() => {
      setScrollMetrics(340);
      window.dispatchEvent(new Event('scroll'));
    });

    expect(header?.getAttribute('data-header-state')).toBe('compact');

    if (searchTrigger) {
      fireEvent.blur(searchTrigger);
    }

    act(() => {
      setScrollMetrics(420);
      window.dispatchEvent(new Event('scroll'));
    });

    expect(header?.getAttribute('data-header-state')).toBe('hidden');
  });

  it('opens global search modal from desktop/mobile triggers and Cmd+K, searches live patients, and navigates on select', async () => {
    const { router } = await renderHeader('/dashboard', true);

    const desktopTrigger = document.querySelector(
      '[data-slot="global-search-trigger-desktop"]',
    );

    const mobileTrigger = document.querySelector(
      '[data-slot="global-search-trigger-mobile"]',
    );

    expect(desktopTrigger).toBeTruthy();
    expect(mobileTrigger).toBeTruthy();

    fireEvent.keyDown(window, { key: 'k', metaKey: true });

    const searchInput = await screen.findByLabelText('Global search');
    fireEvent.change(searchInput, { target: { value: 'Juan' } });

    const patientOption = await screen.findByText('Juan Dela Cruz');
    fireEvent.click(patientOption);

    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/patients/pat-1');
    });

    if (mobileTrigger) {
      fireEvent.click(mobileTrigger);
    }

    const mobileSearchInput = await screen.findByLabelText('Global search');
    fireEvent.change(mobileSearchInput, {
      target: { value: 'nonexistentxyz' },
    });

    expect(await screen.findByText(/No results for/i)).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Clear search' }));
    expect((mobileSearchInput as HTMLInputElement).value).toBe('');
  });

  it('renders mobile and desktop global add triggers and opens Add Patient drawer from quick add', async () => {
    await renderHeader('/dashboard', true);

    const desktopAdd = document.querySelector(
      '[data-slot="global-add-trigger-desktop"]',
    );

    const mobileAdd = document.querySelector(
      '[data-slot="global-add-trigger-mobile"]',
    );

    expect(desktopAdd).toBeTruthy();
    expect(mobileAdd).toBeTruthy();

    fireEvent.keyDown(window, { key: 'k', ctrlKey: true });
    await screen.findByLabelText('Global search');

    const addPatientOption = await screen.findByText('Add Patient');
    fireEvent.click(addPatientOption);

    expect(await screen.findByText('Add new Patient')).toBeTruthy();
  });
});
