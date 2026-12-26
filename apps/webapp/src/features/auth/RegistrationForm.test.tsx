import type { AppRouter } from '@repo/domain/server';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router';
import { cleanup, render, screen } from '@testing-library/react';
import { createTRPCClient, TRPCClientError } from '@trpc/client';
import { observable } from '@trpc/server/observable';
import { afterEach, describe, expect, it, vi } from 'vitest';
import z from 'zod';

vi.hoisted(() => {
  if (!import.meta.env.VITE_PUBLIC_SERVER_URL) {
    vi.stubEnv('VITE_PUBLIC_SERVER_URL', 'http://localhost:3035');
  }
});

import { TRPCProvider } from '@/lib/trpc';

import RegistrationForm from './RegistrationForm';

type MockInviteResponse =
  | {
      ok: true;
      data: {
        firstName: string;
        lastName: string;
        email: string;
        avatar: { url: string } | null;
        organizationName: string;
      };
    }
  | {
      ok: false;
      code: 'NOT_FOUND' | 'BAD_REQUEST' | 'CONFLICT';
      message: string;
    };

const HTTP_STATUS_BY_CODE: Record<
  'NOT_FOUND' | 'BAD_REQUEST' | 'CONFLICT',
  number
> = {
  NOT_FOUND: 404,
  BAD_REQUEST: 400,
  CONFLICT: 409,
};

const renderRegistration = async (
  initialEntry: string,
  inviteResponse?: MockInviteResponse,
) => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  const receivedInputs: unknown[] = [];

  const trpcClient = createTRPCClient<AppRouter>({
    links: [
      () =>
        ({ op }) =>
          observable((observer) => {
            if (op.path === 'staffs.getInvitedStaff') {
              receivedInputs.push(op.input);

              if (!inviteResponse || !inviteResponse.ok) {
                const errorCode = inviteResponse?.code ?? 'NOT_FOUND';

                observer.error(
                  new TRPCClientError(
                    inviteResponse?.message ??
                      'This invitation link is invalid.',
                    {
                      result: {
                        error: {
                          message:
                            inviteResponse?.message ??
                            'This invitation link is invalid.',
                          code: -32004,
                          data: {
                            code: errorCode,
                            httpStatus: HTTP_STATUS_BY_CODE[errorCode],
                            zodError: null,
                          },
                        },
                      },
                    },
                  ),
                );

                return;
              }

              observer.next({
                result: {
                  data: {
                    status: 'SUCCESS',
                    data: inviteResponse.data,
                  },
                },
              });
              observer.complete();
            }
          }),
    ],
  });

  const rootRoute = createRootRoute();

  const authLayoutRoute = createRoute({
    getParentRoute: () => rootRoute,
    id: '/(auth)',
  });

  const registerRoute = createRoute({
    getParentRoute: () => authLayoutRoute,
    path: '/register',
    validateSearch: z.object({
      staffId: z.string().optional().catch(''),
      invitationId: z.string().optional().catch(''),
    }),
    component: RegistrationForm,
  });

  const loginRoute = createRoute({
    getParentRoute: () => authLayoutRoute,
    path: '/login',
    component: () => <div>Login Page</div>,
  });

  const router = createRouter({
    routeTree: rootRoute.addChildren([
      authLayoutRoute.addChildren([registerRoute, loginRoute]),
    ]),
    history: createMemoryHistory({
      initialEntries: [initialEntry],
    }),
  });

  render(
    <QueryClientProvider client={queryClient}>
      <TRPCProvider trpcClient={trpcClient} queryClient={queryClient}>
        <RouterProvider router={router} />
      </TRPCProvider>
    </QueryClientProvider>,
  );

  return { receivedInputs, router };
};

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('RegistrationForm staff onboarding states', () => {
  it('renders organization invite copy and prefilled disabled inputs without uncontrolled warnings', async () => {
    const consoleErrorSpy = vi
      .spyOn(console, 'error')
      .mockImplementation(() => {});

    const { receivedInputs } = await renderRegistration(
      '/register?staffId=staff-1&invitationId=inv-1',
      {
        ok: true,
        data: {
          firstName: 'Rafael',
          lastName: 'Santos',
          email: 'rafael@clinic.test',
          avatar: null,
          organizationName: 'Bright Smile Dental Clinic',
        },
      },
    );

    await screen.findByText('Accept your invitation');

    expect(receivedInputs).toEqual([
      { staffId: 'staff-1', invitationId: 'inv-1' },
    ]);
    expect(
      screen.getAllByText(
        /You've been invited to join Bright Smile Dental Clinic/,
      ),
    ).toHaveLength(2);

    const firstNameInput = screen.getByLabelText(
      'First name',
    ) as HTMLInputElement;

    const lastNameInput = screen.getByLabelText(
      'Last name',
    ) as HTMLInputElement;

    const emailInput = screen.getByLabelText('Email') as HTMLInputElement;

    expect(firstNameInput.value).toBe('Rafael');
    expect(lastNameInput.value).toBe('Santos');
    expect(emailInput.value).toBe('rafael@clinic.test');
    expect(firstNameInput.disabled).toBe(true);
    expect(lastNameInput.disabled).toBe(true);
    expect(emailInput.disabled).toBe(true);

    const uncontrolledCalls = consoleErrorSpy.mock.calls.filter((call) =>
      String(call[0]).includes('uncontrolled'),
    );

    expect(uncontrolledCalls).toHaveLength(0);
  });

  it('shows invalid status in split layout when only one invite query parameter is present', async () => {
    const { receivedInputs } = await renderRegistration(
      '/register?staffId=staff-only',
    );

    await screen.findByRole('heading', { name: 'Invalid invitation link' });
    expect(receivedInputs).toHaveLength(0);
    expect(screen.getByText('Staff invitation')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Back to Login' })).toBeTruthy();
  });

  it('shows expired status in split layout when getInvitedStaff reports an expired invitation', async () => {
    await renderRegistration(
      '/register?staffId=staff-1&invitationId=inv-expired',
      {
        ok: false,
        code: 'BAD_REQUEST',
        message: 'This invitation has expired.',
      },
    );

    await screen.findByRole('heading', { name: 'Invitation expired' });
    expect(screen.getByText('Staff invitation')).toBeTruthy();
    expect(
      screen.getByText(/Ask your clinic administrator to resend/i),
    ).toBeTruthy();
  });

  it('shows accepted status in split layout when getInvitedStaff reports an already-accepted invitation', async () => {
    await renderRegistration(
      '/register?staffId=staff-1&invitationId=inv-accepted',
      {
        ok: false,
        code: 'CONFLICT',
        message: 'This invitation has already been accepted.',
      },
    );

    await screen.findByRole('heading', {
      name: 'Invitation already accepted',
    });
    expect(
      screen.getByRole('button', { name: 'Continue to Login' }),
    ).toBeTruthy();
  });

  it('shows standard clinic registration copy when no invite parameters are present', async () => {
    const { receivedInputs } = await renderRegistration('/register');

    await screen.findByRole('heading', { name: 'Create your account' });
    expect(receivedInputs).toHaveLength(0);
    expect(screen.getByText('Join thousands of clinics')).toBeTruthy();
  });
});
