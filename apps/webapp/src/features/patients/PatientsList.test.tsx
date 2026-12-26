import { TooltipProvider } from '@repo/ui/components';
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
  render,
  renderHook,
  screen,
} from '@testing-library/react';
import { NuqsTestingAdapter } from 'nuqs/adapters/testing';
import type React from 'react';
import { afterEach, describe, expect, it } from 'vitest';

import ListLayoutTabs from '@/components/ListLayoutTabs';

import { PatientActionsProvider } from './__common/context/PatientActionsProvider';
import type { PatientColumnType } from './__types';
import AddPatientTrigger from './add/AddPatientTrigger';
import PatientCard from './components/PatientCard';
import PatientSafetyBadges from './components/PatientSafetyBadges';
import { usePatientListState } from './use-patient-list-state';

afterEach(cleanup);

it('toggles My Patients and All Clinic Patients without replacing the inactive tab', async () => {
  const urls: string[] = [];

  const { result } = renderHook(() => usePatientListState(true), {
    wrapper: ({ children }) => (
      <NuqsTestingAdapter
        searchParams="?tab=inactive"
        onUrlUpdate={(event) => urls.push(event.searchParams.toString())}
      >
        {children}
      </NuqsTestingAdapter>
    ),
  });

  expect(result.current.scope).toBe('mine');
  await act(async () => {
    await result.current.setScope('all');
  });
  expect(result.current.tab).toBe('inactive');
  expect(result.current.scope).toBe('all');
  await act(async () => {
    await result.current.setScope('mine');
  });
  expect(urls).toEqual(['tab=inactive&scope=all', 'tab=inactive&scope=mine']);
});

const renderInRouter = async (node: React.ReactElement) => {
  const rootRoute = createRootRoute();

  const indexRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/',
    component: () => (
      <TooltipProvider>
        <PatientActionsProvider>{node}</PatientActionsProvider>
      </TooltipProvider>
    ),
  });

  const detailRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/patients/$patientId',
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

const basePatient: PatientColumnType = {
  id: 'pat-1',
  firstName: 'Ana',
  lastName: 'Reyes',
  email: 'ana@example.com',
  phoneNumber: '+63 917 555 0000',
  address: 'Quezon City',
  createdAt: new Date('2026-01-10T00:00:00.000Z'),
  lastReservation: {
    id: 'res-1',
    createdAt: new Date('2026-02-10T00:00:00.000Z'),
    initialTreatmentId: 'trt-1',
  },
  lastTreatment: {
    id: 'trt-1',
    name: 'Oral Prophylaxis',
  },
  lastVisit: new Date('2026-02-15T00:00:00.000Z'),
  nextAppointment: new Date('2026-04-01T00:00:00.000Z'),
  totalTreatments: 5,
  completedTreatments: 3,
  safetyAlerts: {
    allergies: ['Penicillin', 'Latex'],
    particularSickness: ['Hypertension'],
  },
};

describe('PatientSafetyBadges', () => {
  it('renders allergy and medical condition alerts when present', () => {
    render(
      <PatientSafetyBadges
        allergies={['Penicillin']}
        particularSickness={['Asthma']}
      />,
    );

    expect(screen.getByText(/Allergies: Penicillin/)).toBeTruthy();
    expect(screen.getByText(/Conditions: Asthma/)).toBeTruthy();
  });

  it('renders nothing when no alerts are recorded', () => {
    const { container } = render(
      <PatientSafetyBadges allergies={[]} particularSickness={[]} />,
    );

    expect(container.firstChild).toBeNull();
  });
});

describe('PatientCard', () => {
  it('renders doctor scoped metrics and safety alerts with zero monetary values', async () => {
    const { container } = await renderInRouter(
      <PatientCard patient={basePatient} scope="mine" />,
    );

    expect(await screen.findByText('Ana Reyes')).toBeTruthy();
    expect(screen.getByText('Next Appointment')).toBeTruthy();
    expect(screen.getByText('3 / 5')).toBeTruthy();
    expect(screen.getByText(/Allergies: Penicillin, Latex/)).toBeTruthy();
    expect(screen.getByText(/Conditions: Hypertension/)).toBeTruthy();
    expect(container.textContent).not.toMatch(/₱|PHP|price/i);
  });

  it('renders clinic-wide last treatment summary on scope=all', async () => {
    await renderInRouter(<PatientCard patient={basePatient} scope="all" />);

    expect(await screen.findByText('Oral Prophylaxis')).toBeTruthy();
    expect(screen.queryByText('Next Appointment')).toBeNull();
  });

  it('exposes accessible labels and mobile 44px tap target classes on card and toolbar actions', async () => {
    await renderInRouter(<PatientCard patient={basePatient} scope="mine" />);

    const emailLink = await screen.findByRole('link', {
      name: 'Email Ana Reyes',
    });

    const callLink = screen.getByRole('link', { name: 'Call Ana Reyes' });
    const menuButton = screen.getByRole('button', { name: 'Open menu' });
    expect(emailLink.className).toContain('size-11');
    expect(callLink.className).toContain('size-11');
    expect(menuButton.className).toContain('size-11');

    cleanup();
    render(
      <>
        <ListLayoutTabs
          ariaLabel="Patient view layout"
          layoutTab="card"
          setLayoutTab={() => {}}
          setPagination={() => {}}
        />
        <AddPatientTrigger />
      </>,
    );

    expect(screen.getByRole('tab', { name: 'List view' })).toBeTruthy();
    expect(screen.getByRole('tab', { name: 'Card view' })).toBeTruthy();
    const addBtn = screen.getByRole('button', { name: 'Add Patient' });
    expect(addBtn.className).toContain('max-sm:size-11');
  });
});
