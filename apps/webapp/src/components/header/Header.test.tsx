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
import { NuqsTestingAdapter } from 'nuqs/adapters/testing';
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
import type { Viewer } from '@/lib/workspace-access';

import { workspaceMenu } from '../side-bar/side-bar-menu';
import {
  getVisibleGlobalAddGroups,
  getVisibleSearchPages,
  matchesSearchQuery,
} from './global-actions';
import { getEntityNavigation } from './use-global-search';
import {
  createInitialHeaderScrollSnapshot,
  DEFAULT_HEADER_SCROLL_THRESHOLDS,
  resolveHeaderScrollTransition,
} from './use-header-scroll-state';

function viewer(role: Viewer['role']): Viewer {
  const manager = role === 'owner' || role === 'admin';

  return {
    role,
    staffId: 'me',
    staffType: role === 'doctor' ? 'DOCTOR' : 'STAFF',
    permissions: {
      clinic: true,
      finance: manager,
      staff: manager,
      treatmentsManage: manager,
      clinicalRecords: role !== 'genStaff',
      billing: role !== 'doctor',
      physicalAsset: role !== 'doctor',
    },
  };
}

const MAX_SCROLL_Y = 1200;

let AppSideBar: typeof import('../side-bar/AppSideBar').default;
let HeaderComponent: typeof import('./Header').default;

beforeAll(async () => {
  vi.stubEnv('VITE_PUBLIC_SERVER_URL', 'http://localhost:3000');

  const headerModule = await import('./Header');
  HeaderComponent = headerModule.default;
  AppSideBar = (await import('../side-bar/AppSideBar')).default;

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

const notificationAction = vi.fn();

const createFakeTRPCClient = (role: Viewer['role'] = 'owner') =>
  createTRPCClient<AppRouter>({
    links: [
      () =>
        ({ op }) =>
          observable((observer) => {
            if (op.path.startsWith('notifications.')) {
              notificationAction(op.path, op.input);

              const data =
                op.path === 'notifications.list'
                  ? {
                      items: [
                        {
                          id: 'notice',
                          entityId: 'visit',
                          reservationDate: '2026-05-03',
                          title: 'New reservation',
                          message: 'Clinic visit',
                          createdAt: new Date(),
                          readAt: null,
                        },
                      ],
                    }
                  : 1;

              observer.next({
                result: { type: 'data', data: { status: 'SUCCESS', data } },
              });
              observer.complete();

              return;
            }

            if (op.path === 'search.global') {
              const input = op.input as { query?: string } | undefined;
              const normalized = (input?.query ?? '').toLowerCase();

              const groups = [];

              if (normalized.includes('juan') || normalized.includes('jhon')) {
                groups.push({
                  id: 'patients',
                  heading: 'Patients',
                  kind: 'patient' as const,
                  items: [
                    {
                      id: 'pat-1',
                      kind: 'patient' as const,
                      title: 'Juan Dela Cruz',
                      subtitle: 'juan@example.com · +63 917 000 0000',
                    },
                  ],
                });
              }

              if (normalized.includes('bill') || normalized.includes('42')) {
                groups.push({
                  id: 'bills',
                  heading: 'Bills',
                  kind: 'bill' as const,
                  items: [
                    {
                      id: '42',
                      kind: 'bill' as const,
                      title: 'Bill #42 · ₱1,500',
                      subtitle: 'Juan Dela Cruz · Treatment Fee · Cash',
                      meta: 'Paid',
                    },
                  ],
                });
              }

              if (normalized.includes('amox')) {
                groups.push({
                  id: 'stocks',
                  heading: 'Stocks',
                  kind: 'stock' as const,
                  items: [
                    {
                      id: 'stk-1',
                      kind: 'stock' as const,
                      title: 'Amoxicillin 500mg',
                      subtitle: 'SKU AMX-500 · Antibiotic',
                      meta: '24 boxes',
                    },
                  ],
                });
              }

              observer.next({
                result: {
                  type: 'data',
                  data: {
                    status: 'SUCCESS',
                    data: { groups },
                    endCursor: null,
                    count: groups.reduce(
                      (sum, group) => sum + group.items.length,
                      0,
                    ),
                  },
                },
              });
              observer.complete();

              return;
            }

            observer.next({
              result: {
                type: 'data',
                data: {
                  status: 'SUCCESS',
                  data:
                    op.path === 'staffs.getViewerContext' ? viewer(role) : [],
                },
              },
            });
            observer.complete();
          }),
    ],
  });

const renderHeader = async (
  initialPath = '/dashboard',
  defaultSidebarOpen = true,
  sidebarRole?: Viewer['role'],
) => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
      },
    },
  });

  const trpcClient = createFakeTRPCClient(sidebarRole);

  const rootRoute = createRootRoute({
    component: () => (
      <SidebarProvider defaultOpen={defaultSidebarOpen}>
        {sidebarRole && <AppSideBar />}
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

  const billDetailRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/bills/$billId',
    component: () => null,
  });

  const myProfileRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/my-profile',
    component: () => null,
  });

  const salesRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/sales',
    component: () => null,
  });

  const routeTree = rootRoute.addChildren([
    dashboardRoute,
    patientsRoute,
    patientDetailRoute,
    reservationsRoute,
    billDetailRoute,
    myProfileRoute,
    salesRoute,
  ]);

  const router = createRouter({
    routeTree,
    history: createMemoryHistory({ initialEntries: [initialPath] }),
  });

  const view = render(
    <QueryClientProvider client={queryClient}>
      <TRPCProvider trpcClient={trpcClient} queryClient={queryClient}>
        <NuqsTestingAdapter>
          <RouterProvider router={router} />
        </NuqsTestingAdapter>
      </TRPCProvider>
    </QueryClientProvider>,
  );

  await waitFor(() => {
    expect(document.querySelector('[data-slot="app-header"]')).toBeTruthy();
  });

  return { ...view, router };
};

it.each(['doctor', 'genStaff'] as const)(
  'shows permitted AppSideBar links for %s',
  async (role) => {
    const { unmount } = await renderHeader('/dashboard', true, role);
    await screen.findByRole('link', { name: 'Reservations' });
    const links = screen.getAllByRole('link').map((link) => link.textContent);
    expect(links).toContain('Report');
    expect(links).toContain('Treatments');

    for (const label of ['Staff List', 'Accounts', 'Expenses', 'Purchases'])
      expect(links).not.toContain(label);

    for (const label of ['Sales', 'Payment Methods', 'Stocks', 'Peripherals'])
      expect(links.includes(label)).toBe(role === 'genStaff');
    unmount();
  },
);

it('opens the inbox and marks the linked reservation read on navigation', async () => {
  const { router, unmount } = await renderHeader();
  fireEvent.click(
    await screen.findByRole('button', { name: 'Notifications, 1 unread' }),
  );
  fireEvent.click(await screen.findByText('New reservation'));
  await waitFor(() =>
    expect(router.state.location.pathname).toBe('/reservations'),
  );
  expect(router.state.location.search).toMatchObject({
    date: '2026-05-03',
    reservationId: 'visit',
  });
  expect(notificationAction).toHaveBeenCalledWith('notifications.markAsRead', {
    id: 'notice',
  });
  unmount();
});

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
  it('matches sidebar, add actions and search pages to the viewer', () => {
    const doctor = viewer('doctor');
    expect(workspaceMenu(viewer('admin'))).toEqual(
      workspaceMenu(viewer('owner')),
    );
    expect(
      workspaceMenu(doctor).flatMap(
        (group) => group.subMenu?.map((item) => item.path) ?? [group.path],
      ),
    ).toEqual(['/dashboard', '/reservations', '/patients', '/treatments']);
    expect(
      getVisibleGlobalAddGroups(doctor).flatMap((group) =>
        group.items.map((item) => item.id),
      ),
    ).toEqual(['patient', 'reservation']);
    expect(getVisibleSearchPages(doctor).map((page) => page.to)).toEqual([
      '/dashboard',
      '/reservations',
      '/patients',
      '/treatments',
      '/reports',
    ]);
    expect(
      getVisibleGlobalAddGroups(viewer('owner')).map((group) => group.label),
    ).toEqual(['Clinic', 'Finance', 'Physical Asset']);
  });

  it('offers General Staff billing and inventory without treasury or administrative actions', () => {
    const staff = viewer('genStaff');
    expect(
      getVisibleGlobalAddGroups(staff).flatMap((group) =>
        group.items.map((action) => action.id),
      ),
    ).toEqual([
      'patient',
      'reservation',
      'bill',
      'stock',
      'stock-order',
      'peripheral',
      'peripheral-set',
    ]);
    expect(getVisibleSearchPages(staff).map((page) => page.to)).toEqual([
      '/dashboard',
      '/reservations',
      '/patients',
      '/treatments',
      '/sales',
      '/payment-methods',
      '/stocks',
      '/peripherals',
      '/reports',
    ]);
  });

  it('filters searchable pages by role, supports fuzzy matching, and maps all entity navigations', () => {
    expect(getVisibleSearchPages(viewer('owner')).length).toBeGreaterThan(
      getVisibleSearchPages(viewer('doctor')).length,
    );
    expect(matchesSearchQuery('chair', 'Add Peripheral Set', ['chair'])).toBe(
      true,
    );
    expect(matchesSearchQuery('pateint', 'Add Patient', ['patient'])).toBe(
      true,
    );
    expect(matchesSearchQuery('zzz', 'Dashboard', ['home'])).toBe(false);

    expect(
      getEntityNavigation({
        id: '42',
        kind: 'bill',
        title: 'Bill #42',
        subtitle: 'Paid',
      }),
    ).toEqual({ to: '/bills/$billId', params: { billId: '42' } });

    expect(
      getEntityNavigation({
        id: 'ord-1',
        kind: 'stockOrder',
        title: 'SO-001',
        subtitle: 'Vendor',
      }),
    ).toEqual({ to: '/stocks/orders/$orderId', params: { orderId: 'ord-1' } });

    expect(
      getEntityNavigation({
        id: 'per-1',
        kind: 'peripheral',
        title: 'Scaler',
        subtitle: 'SKU-1',
      }),
    ).toEqual({
      to: '/peripherals/inventory/$peripheralId/edit',
      params: { peripheralId: 'per-1' },
    });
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

    const patientHighlight = await waitFor(() => {
      const marks = document.querySelectorAll(
        'mark[data-slot="search-highlight"]',
      );

      expect(marks.length).toBeGreaterThan(0);

      const option = Array.from(document.querySelectorAll('[cmdk-item]')).find(
        (element) => element.textContent?.includes('Juan Dela Cruz'),
      );

      expect(option).toBeTruthy();

      return option as HTMLElement;
    });

    fireEvent.click(patientHighlight);

    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/patients/pat-1');
    });

    if (mobileTrigger) {
      fireEvent.click(mobileTrigger);
    }

    const mobileSearchInput = await screen.findByLabelText('Global search');
    fireEvent.change(mobileSearchInput, { target: { value: '#42' } });

    const billOption = await waitFor(() => {
      const option = Array.from(document.querySelectorAll('[cmdk-item]')).find(
        (element) => element.textContent?.includes('Bill #42'),
      );

      expect(option).toBeTruthy();

      return option as HTMLElement;
    });

    fireEvent.click(billOption);

    await waitFor(() => {
      expect(router.state.location.pathname).toBe('/bills/42');
    });

    if (mobileTrigger) {
      fireEvent.click(mobileTrigger);
    }

    const emptySearchInput = await screen.findByLabelText('Global search');
    fireEvent.change(emptySearchInput, {
      target: { value: 'nonexistentxyz' },
    });

    expect(await screen.findByText(/No results for/i)).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Clear search' }));
    expect((emptySearchInput as HTMLInputElement).value).toBe('');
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

  it('dismisses mobile sidebar UserMenu with double Escape without locking body pointer events and closes sidebar on profile navigation', async () => {
    const originalInnerWidth = window.innerWidth;
    const originalMatchMedia = window.matchMedia;

    Object.defineProperty(window, 'innerWidth', {
      configurable: true,
      writable: true,
      value: 390,
    });
    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      writable: true,
      value: (query: string) => ({
        matches: query.includes('max-width'),
        media: query,
        onchange: null,
        addListener: () => {},
        removeListener: () => {},
        addEventListener: () => {},
        removeEventListener: () => {},
        dispatchEvent: () => false,
      }),
    });

    try {
      const { router } = await renderHeader('/dashboard', false, 'owner');

      const openSidebar = () => {
        const trigger = document.querySelector(
          '[data-slot="sidebar-trigger"]',
        ) as HTMLButtonElement | null;

        expect(trigger).toBeTruthy();

        if (trigger) fireEvent.click(trigger);
      };

      openSidebar();

      const sidebar = await waitFor(() => {
        const node = document.querySelector('[data-sidebar="sidebar"]');
        expect(node).toBeTruthy();

        return node as HTMLElement;
      });

      const userTrigger = Array.from(sidebar.querySelectorAll('button')).find(
        (button) => button.getAttribute('aria-haspopup') === 'menu',
      );

      expect(userTrigger).toBeTruthy();

      if (userTrigger) {
        fireEvent.keyDown(userTrigger, { key: 'Enter' });
      }

      const menu = await screen.findByRole('menu');
      expect(menu.className).toContain('pointer-events-auto');

      fireEvent.keyDown(document, { key: 'Escape' });
      await waitFor(() => {
        expect(screen.queryByRole('menu')).toBeNull();
      });

      if (document.querySelector('[data-sidebar="sidebar"]')) {
        fireEvent.keyDown(document, { key: 'Escape' });
        await waitFor(() => {
          expect(document.querySelector('[data-sidebar="sidebar"]')).toBeNull();
        });
      }

      expect(document.body.style.pointerEvents).not.toBe('none');

      openSidebar();

      const reopenedSidebar = await waitFor(() => {
        const node = document.querySelector('[data-sidebar="sidebar"]');
        expect(node).toBeTruthy();

        return node as HTMLElement;
      });

      const reopenedTrigger = Array.from(
        reopenedSidebar.querySelectorAll('button'),
      ).find((button) => button.getAttribute('aria-haspopup') === 'menu');

      expect(reopenedTrigger).toBeTruthy();

      if (reopenedTrigger) {
        fireEvent.keyDown(reopenedTrigger, { key: 'Enter' });
      }

      fireEvent.click(
        await screen.findByRole('menuitem', {
          name: /My Profile & Schedule/i,
        }),
      );

      await waitFor(() => {
        expect(router.state.location.pathname).toBe('/my-profile');
        expect(document.querySelector('[data-sidebar="sidebar"]')).toBeNull();
      });
      expect(document.body.style.pointerEvents).not.toBe('none');
    } finally {
      Object.defineProperty(window, 'innerWidth', {
        configurable: true,
        writable: true,
        value: originalInnerWidth,
      });
      Object.defineProperty(window, 'matchMedia', {
        configurable: true,
        writable: true,
        value: originalMatchMedia,
      });
      document.body.style.pointerEvents = '';
    }
  });
});
