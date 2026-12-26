import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { ViewStaffDetails } from './__view-staff-helpers';
import ViewStaffHeader from './ViewStaffHeader';

const baseStaff: ViewStaffDetails = {
  firstName: 'Terrance',
  lastName: 'Daniel',
  type: 'DOCTOR',
  email: 'terrance@example.com',
  contactNumber: '09170000000',
  avatar: null,
  status: 'ACTIVE',
  specialist: { title: 'Oral Medicine', code: 'SP.OM' },
  createdAt: new Date('2026-01-01T00:00:00Z'),
  updatedAt: new Date('2026-01-01T00:00:00Z'),
  isArchived: false,
};

const renderHeader = async ({
  isMobile,
  staff = baseStaff,
  staffId = 'doctor-1',
  onResendInvitation,
  onCopyInviteLink,
}: {
  isMobile: boolean;
  staff?: ViewStaffDetails;
  staffId?: string;
  onResendInvitation?: (param: { staffId: string; name: string }) => void;
  onCopyInviteLink?: (param: { staffId: string; name: string }) => void;
}) => {
  const rootRoute = createRootRoute();

  const staffListRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/staff-list',
    component: () => <div>Staff List Page</div>,
  });

  const staffDetailsRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/staff-list/$staffId',
    component: () => (
      <ViewStaffHeader
        name={`${staff.firstName} ${staff.lastName}`}
        profile="/avatars/placeholder.png"
        staff={staff}
        staffId={staffId}
        isMobile={isMobile}
        onResendInvitation={onResendInvitation}
        onCopyInviteLink={onCopyInviteLink}
        onArchiveSuccess={vi.fn()}
      />
    ),
  });

  const reservationsRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/reservations',
    component: () => <div>Reservations Page</div>,
  });

  const router = createRouter({
    routeTree: rootRoute.addChildren([
      staffListRoute,
      staffDetailsRoute,
      reservationsRoute,
    ]),
    history: createMemoryHistory({
      initialEntries: [`/staff-list/${staffId}`],
    }),
  });

  render(<RouterProvider router={router} />);
  await screen.findByText('Staff Details');

  return { router };
};

beforeEach(() => {
  vi.stubGlobal('matchMedia', () => ({
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
  window.HTMLElement.prototype.hasPointerCapture ??= () => false;
  window.HTMLElement.prototype.releasePointerCapture ??= () => {};

  window.HTMLElement.prototype.scrollIntoView ??= () => {};
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('ViewStaffHeader', () => {
  it('navigates to reservations filtered by doctor from the mobile actions menu', async () => {
    const { router } = await renderHeader({
      isMobile: true,
      staffId: 'doctor-42',
    });

    const menuTrigger = screen.getByRole('button', { name: 'Open menu' });
    fireEvent.keyDown(menuTrigger, { key: 'Enter' });

    const createItem = await screen.findByRole('menuitem', {
      name: /Create appointment/i,
    });

    fireEvent.click(createItem);

    await screen.findByText('Reservations Page');
    expect(router.state.location.pathname).toBe('/reservations');
    expect(router.state.location.searchStr).toBe('?doctorId=doctor-42');
  });

  it('navigates to reservations filtered by doctor from the desktop button', async () => {
    const { router } = await renderHeader({
      isMobile: false,
      staffId: 'doctor-99',
    });

    const createLink = screen.getByRole('link', {
      name: /Create appointment/i,
    });

    fireEvent.click(createLink);

    await screen.findByText('Reservations Page');
    expect(router.state.location.pathname).toBe('/reservations');
    expect(router.state.location.searchStr).toBe('?doctorId=doctor-99');
  });

  it('keeps Create appointment enabled for general staff and disables it for non-active doctors', async () => {
    const { router: generalRouter } = await renderHeader({
      isMobile: false,
      staffId: 'staff-7',
      staff: { ...baseStaff, type: 'STAFF', specialist: null },
    });

    fireEvent.click(screen.getByRole('link', { name: /Create appointment/i }));
    await screen.findByText('Reservations Page');
    expect(generalRouter.state.location.pathname).toBe('/reservations');
    expect(generalRouter.state.location.searchStr).toBe('');

    cleanup();

    await renderHeader({
      isMobile: false,
      staffId: 'doctor-terminated',
      staff: { ...baseStaff, status: 'TERMINATED' },
    });

    const disabledButton = screen.getByRole('button', {
      name: /Create appointment/i,
    });

    expect((disabledButton as HTMLButtonElement).disabled).toBe(true);
    expect(disabledButton.getAttribute('title')).toBe(
      'Cannot create appointment for terminated doctor',
    );

    cleanup();

    const { router: terminatedRouter } = await renderHeader({
      isMobile: true,
      staffId: 'doctor-terminated',
      staff: { ...baseStaff, status: 'TERMINATED' },
    });

    const menuTrigger = screen.getByRole('button', { name: 'Open menu' });
    fireEvent.keyDown(menuTrigger, { key: 'Enter' });

    const createItem = await screen.findByRole('menuitem', {
      name: /Create appointment/i,
    });

    expect(createItem.getAttribute('aria-disabled')).toBe('true');
    expect(createItem.textContent).toContain('Terminated');
    fireEvent.click(createItem);
    expect(terminatedRouter.state.location.pathname).toBe(
      '/staff-list/doctor-terminated',
    );
  });

  it('shows Resend invitation and Copy invite link for pending staff and invokes callbacks', async () => {
    const onResendInvitation = vi.fn();
    const onCopyInviteLink = vi.fn();

    await renderHeader({
      isMobile: false,
      staffId: 'doctor-pending',
      staff: { ...baseStaff, accountId: null },
      onResendInvitation,
      onCopyInviteLink,
    });

    const menuTrigger = screen.getByRole('button', { name: 'Open menu' });
    fireEvent.keyDown(menuTrigger, { key: 'Enter' });

    const resendItem = await screen.findByRole('menuitem', {
      name: /Resend invitation/i,
    });

    fireEvent.click(resendItem);
    expect(onResendInvitation).toHaveBeenCalledWith({
      staffId: 'doctor-pending',
      name: 'Terrance Daniel',
    });

    cleanup();

    await renderHeader({
      isMobile: false,
      staffId: 'doctor-pending',
      staff: { ...baseStaff, accountId: null },
      onResendInvitation,
      onCopyInviteLink,
    });

    const copyMenuTrigger = screen.getByRole('button', { name: 'Open menu' });
    fireEvent.keyDown(copyMenuTrigger, { key: 'Enter' });

    const copyItem = await screen.findByRole('menuitem', {
      name: /Copy invite link/i,
    });

    fireEvent.click(copyItem);
    expect(onCopyInviteLink).toHaveBeenCalledWith({
      staffId: 'doctor-pending',
      name: 'Terrance Daniel',
    });
  });

  it('hides invite actions when staff already has a linked account or is inactive', async () => {
    await renderHeader({
      isMobile: false,
      staffId: 'doctor-linked',
      staff: { ...baseStaff, accountId: 'account-1' },
    });

    const linkedTrigger = screen.getByRole('button', { name: 'Open menu' });
    fireEvent.keyDown(linkedTrigger, { key: 'Enter' });
    await screen.findByRole('menuitem', { name: /Update staff/i });

    expect(
      screen.queryByRole('menuitem', { name: /Resend invitation/i }),
    ).toBeNull();
    expect(
      screen.queryByRole('menuitem', { name: /Copy invite link/i }),
    ).toBeNull();

    cleanup();

    await renderHeader({
      isMobile: false,
      staffId: 'doctor-inactive',
      staff: { ...baseStaff, accountId: null, status: 'INACTIVE' },
    });

    const inactiveTrigger = screen.getByRole('button', { name: 'Open menu' });
    fireEvent.keyDown(inactiveTrigger, { key: 'Enter' });
    await screen.findByRole('menuitem', { name: /Update staff/i });

    expect(
      screen.queryByRole('menuitem', { name: /Resend invitation/i }),
    ).toBeNull();
    expect(
      screen.queryByRole('menuitem', { name: /Copy invite link/i }),
    ).toBeNull();

    cleanup();

    await renderHeader({
      isMobile: false,
      staffId: 'doctor-null-status',
      staff: { ...baseStaff, accountId: null, status: null },
    });

    const nullStatusTrigger = screen.getByRole('button', { name: 'Open menu' });
    fireEvent.keyDown(nullStatusTrigger, { key: 'Enter' });
    await screen.findByRole('menuitem', { name: /Update staff/i });

    expect(
      screen.queryByRole('menuitem', { name: /Resend invitation/i }),
    ).toBeNull();
    expect(
      screen.queryByRole('menuitem', { name: /Copy invite link/i }),
    ).toBeNull();
  });

  it('falls back to Doctor for doctors without a specialist and General Staff for general staff', async () => {
    await renderHeader({
      isMobile: false,
      staffId: 'doctor-no-specialist',
      staff: { ...baseStaff, type: 'DOCTOR', specialist: null },
    });

    expect(screen.getByText('Doctor')).toBeTruthy();
    expect(screen.queryByText('General Staff')).toBeNull();

    cleanup();

    await renderHeader({
      isMobile: false,
      staffId: 'staff-no-specialist',
      staff: { ...baseStaff, type: 'STAFF', specialist: null },
    });

    expect(screen.getByText('General Staff')).toBeTruthy();
  });
});
