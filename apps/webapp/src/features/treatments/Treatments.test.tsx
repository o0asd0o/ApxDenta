import { Table, TableBody } from '@repo/ui/components';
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
} from '@testing-library/react';
import type React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import ListLayoutTabs from '@/components/ListLayoutTabs';

import { getTreatmentColumns } from './__columns';
import { TreatmentActionsProvider } from './__common/context/TreatmentActionsProvider';
import { getTreatmentCapabilities } from './__helpers';
import RenderTreatmentActions from './__renderers';
import type { TreatmentColumnType } from './__types';
import FilterTreatmentDialog from './components/FilterTreatmentDialog';
import TreatmentCard from './components/TreatmentCard';
import TreatmentListLoaderItem from './components/TreatmentListLoaderItem';
import OverviewTab from './view/sub-pages/OverviewTab';
import ViewTreatmentHeader from './view/ViewTreatmentHeader';
import ViewTreatmentStats from './view/ViewTreatmentStats';

afterEach(cleanup);

class ResizeObserverMock implements ResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}

globalThis.ResizeObserver = globalThis.ResizeObserver ?? ResizeObserverMock;

const renderInRouter = async (node: React.ReactElement) => {
  const rootRoute = createRootRoute();

  const indexRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/',
    component: () => (
      <TreatmentActionsProvider>{node}</TreatmentActionsProvider>
    ),
  });

  const detailRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/treatments/$treatmentId',
    component: () => null,
  });

  const router = createRouter({
    routeTree: rootRoute.addChildren([indexRoute, detailRoute]),
    history: createMemoryHistory({ initialEntries: ['/'] }),
  });

  const rendered = render(<RouterProvider router={router} />);

  await act(async () => {
    await router.load();
  });

  return rendered;
};

const doctorTreatment: TreatmentColumnType = {
  id: 'trt-1',
  name: 'Composite Restoration',
  category: 'MEDICAL_SERVICE',
  visitType: 'SINGLE_VISIT',
  duration: 1,
  status: 'FINALIZED',
  unit: 'PER_JAW',
  organizationId: 'org-1',
  description: 'Tooth-colored filling',
  isArchived: false,
  createdAt: new Date('2026-01-01T00:00:00.000Z'),
  updatedAt: new Date('2026-01-01T00:00:00.000Z'),
  averageDuration: null,
  totalReviews: 2,
  averageRating: 4.8,
};

const pricedTreatment: TreatmentColumnType = {
  ...doctorTreatment,
  pricePerDuration: 1500,
  startingPrice: 1500,
};

describe('getTreatmentCapabilities', () => {
  it('fails closed while viewer is loading and enforces role capabilities', () => {
    expect(getTreatmentCapabilities(undefined)).toEqual({
      canManage: false,
      canViewPricing: false,
      isDoctor: false,
    });

    expect(
      getTreatmentCapabilities({
        role: 'doctor',
        staffId: 's-1',
        permissions: {
          billing: false,
          finance: false,
          treatmentsManage: false,
        },
      }),
    ).toEqual({
      canManage: false,
      canViewPricing: false,
      isDoctor: true,
    });

    expect(
      getTreatmentCapabilities({
        role: 'genStaff',
        staffId: 's-2',
        permissions: {
          billing: true,
          finance: false,
          treatmentsManage: false,
        },
      }),
    ).toEqual({
      canManage: false,
      canViewPricing: true,
      isDoctor: false,
    });

    expect(
      getTreatmentCapabilities({
        role: 'owner',
        staffId: null,
        permissions: {
          billing: true,
          finance: true,
          treatmentsManage: true,
        },
      }),
    ).toEqual({
      canManage: true,
      canViewPricing: true,
      isDoctor: false,
    });
  });
});

describe('Treatment catalog read-only and zero pricing rules', () => {
  it('omits select and price columns for doctor and select column for genStaff', () => {
    const doctorCols = getTreatmentColumns({
      canManage: false,
      canViewPricing: false,
    });

    const doctorKeys = doctorCols.map(
      (c) => c.id ?? (c as { accessorKey?: string }).accessorKey,
    );

    expect(doctorKeys).not.toContain('select');
    expect(doctorKeys).not.toContain('price');

    const genStaffCols = getTreatmentColumns({
      canManage: false,
      canViewPricing: true,
    });

    const genStaffKeys = genStaffCols.map(
      (c) => c.id ?? (c as { accessorKey?: string }).accessorKey,
    );

    expect(genStaffKeys).not.toContain('select');
    expect(genStaffKeys).toContain('price');

    const ownerCols = getTreatmentColumns({
      canManage: true,
      canViewPricing: true,
    });

    const ownerKeys = ownerCols.map(
      (c) => c.id ?? (c as { accessorKey?: string }).accessorKey,
    );

    expect(ownerKeys).toContain('select');
    expect(ownerKeys).toContain('price');
  });

  it('renders doctor treatment card without price, NaN, or Open menu', async () => {
    const { container } = await renderInRouter(
      <TreatmentCard
        treatment={doctorTreatment}
        canManage={false}
        canViewPricing={false}
      />,
    );

    expect(await screen.findByText('Composite Restoration')).toBeTruthy();
    expect(container.textContent).not.toMatch(/₱|NaN|Starts from/);
    expect(screen.queryByRole('button', { name: /Open menu/i })).toBeNull();
  });

  it('renders genStaff treatment card with price and without Open menu', async () => {
    const { container } = await renderInRouter(
      <TreatmentCard
        treatment={pricedTreatment}
        canManage={false}
        canViewPricing={true}
      />,
    );

    expect(await screen.findByText('Composite Restoration')).toBeTruthy();
    expect(container.textContent).toContain('₱1,500.00');
    expect(screen.queryByRole('button', { name: /Open menu/i })).toBeNull();
  });

  it('renders TreatmentListLoaderItem without React key prop errors and matches column count', () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

    const { container } = render(
      <Table>
        <TableBody>
          <TreatmentListLoaderItem
            key="row-0"
            canManage={false}
            canViewPricing={false}
          />
        </TableBody>
      </Table>,
    );

    expect(container.querySelectorAll('td')).toHaveLength(6);
    expect(errorSpy).not.toHaveBeenCalled();
    errorSpy.mockRestore();
  });

  it('hides price range filter when canViewPricing is false', () => {
    render(
      <FilterTreatmentDialog
        open={true}
        setOpen={vi.fn()}
        applyFilters={vi.fn()}
        defaultFilters={{}}
        canViewPricing={false}
      />,
    );

    expect(screen.getByText('Type of Visit')).toBeTruthy();
    expect(screen.queryByText('Price Range')).toBeNull();
    expect(document.body.textContent).not.toContain('₱');
  });

  it('exposes accessible layout tab labels and mobile 44px tap targets for treatments', async () => {
    const setLayoutTab = vi.fn();
    const setPagination = vi.fn();

    render(
      <ListLayoutTabs
        ariaLabel="Treatment view layout"
        layoutTab="card"
        setLayoutTab={setLayoutTab}
        setPagination={setPagination}
      />,
    );

    const listTab = screen.getByRole('tab', { name: 'List view' });
    const cardTab = screen.getByRole('tab', { name: 'Card view' });
    expect(listTab.parentElement?.className).toContain(
      '[&>button]:max-sm:min-h-11',
    );
    expect(cardTab.getAttribute('aria-selected')).toBe('true');
    fireEvent.keyDown(listTab, { key: 'Enter' });
    expect(setLayoutTab).toHaveBeenCalledWith('list');
    expect(setPagination).toHaveBeenCalledWith({ current: 1, pageSize: 10 });

    cleanup();
    await renderInRouter(
      <RenderTreatmentActions
        treatmentId={doctorTreatment.id}
        name={doctorTreatment.name}
        original={doctorTreatment}
        canManage={false}
      />,
    );

    const viewLink = await screen.findByRole('link', {
      name: `View ${doctorTreatment.name}`,
    });

    expect(viewLink.className).toContain('size-11');
  });
});

describe('Treatment detail read-only and zero pricing rules', () => {
  it('hides management actions in ViewTreatmentHeader for doctor and genStaff', () => {
    render(
      <ViewTreatmentHeader
        treatment={doctorTreatment}
        isMobile={false}
        isDuplicating={false}
        canManage={false}
        onEdit={vi.fn()}
        onDuplicate={vi.fn()}
        onArchive={vi.fn()}
      />,
    );

    expect(screen.getByText('Composite Restoration')).toBeTruthy();
    expect(screen.queryByText('Edit Treatment')).toBeNull();
    expect(screen.queryByRole('button', { name: /Open menu/i })).toBeNull();
  });

  it('hides Starting Price card and Price Breakdown for doctor', () => {
    const stats = render(
      <ViewTreatmentStats
        totalPrice={null}
        canViewPricing={false}
        duration={1}
        visits="1"
        componentsCount={1}
      />,
    );

    expect(screen.queryByText('Starting Price')).toBeNull();
    expect(stats.container.textContent).not.toContain('₱');

    const overview = render(
      <OverviewTab
        canViewPricing={false}
        treatment={{
          description: 'Tooth-colored filling',
          averageDuration: null,
          duration: 1,
          components: [
            {
              id: 'tc-1',
              quantity: 2,
              free: true,
              freeUpTo: 1,
              medicalComponent: { name: 'Composite Resin' },
            },
          ],
        }}
      />,
    );

    expect(screen.getByText('Composite Resin')).toBeTruthy();
    expect(screen.queryByText('Price Breakdown')).toBeNull();
    expect(overview.container.textContent).not.toContain('₱');
  });

  it('shows Starting Price and Price Breakdown for genStaff and owner', () => {
    render(
      <>
        <ViewTreatmentStats
          totalPrice={1500}
          canViewPricing={true}
          duration={1}
          visits="1"
          componentsCount={0}
        />
        <OverviewTab
          canViewPricing={true}
          treatment={{
            description: 'Tooth-colored filling',
            pricePerDuration: 1500,
            averageDuration: null,
            duration: 1,
            components: [],
          }}
        />
      </>,
    );

    expect(screen.getByText('Starting Price')).toBeTruthy();
    expect(screen.getByText('Price Breakdown')).toBeTruthy();
  });
});
