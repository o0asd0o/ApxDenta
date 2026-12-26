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
import { afterEach, describe, expect, it, vi } from 'vitest';

vi.hoisted(() => {
  if (!import.meta.env.VITE_PUBLIC_SERVER_URL) {
    vi.stubEnv('VITE_PUBLIC_SERVER_URL', 'http://localhost:3035');
  }
});

import {
  type VerifyEmailFailureReason,
  verifyEmailToken,
} from './__verify-email-helpers';
import VerifyEmailError from './VerifyEmailError';

const renderVerifyError = async (
  reason?: VerifyEmailFailureReason,
  options?: { error?: unknown; reset?: () => void },
) => {
  const rootRoute = createRootRoute();

  const verifyRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/verify-email',
    component: () => (
      <VerifyEmailError
        reason={reason}
        error={options?.error}
        reset={options?.reset}
      />
    ),
  });

  const loginRoute = createRoute({
    getParentRoute: () => rootRoute,
    path: '/login',
    component: () => <div>Login Page</div>,
  });

  const router = createRouter({
    routeTree: rootRoute.addChildren([verifyRoute, loginRoute]),
    history: createMemoryHistory({ initialEntries: ['/verify-email'] }),
  });

  render(<RouterProvider router={router} />);
  await act(async () => {
    await router.load();
  });

  return { router };
};

afterEach(() => {
  cleanup();
});

describe('verifyEmailToken and VerifyEmailError', () => {
  it('returns invalid without throwing or calling verify when token is missing', async () => {
    const verify = vi.fn();
    const onSuccess = vi.fn();
    const result = await verifyEmailToken(undefined, { verify, onSuccess });

    expect(result).toEqual({ verified: false, reason: 'invalid' });
    expect(verify).not.toHaveBeenCalled();
    expect(onSuccess).not.toHaveBeenCalled();
  });

  it('returns invalid without throwing when verification fails with 4xx invalid token', async () => {
    const verify = vi.fn().mockResolvedValue({
      error: { status: 401, code: 'INVALID_TOKEN', message: 'invalid_token' },
    });

    const onSuccess = vi.fn();

    const result = await verifyEmailToken('invalid-qa-token', {
      verify,
      onSuccess,
    });

    expect(result).toEqual({ verified: false, reason: 'invalid' });
    expect(verify).toHaveBeenCalledWith({
      query: { token: 'invalid-qa-token' },
    });
    expect(onSuccess).not.toHaveBeenCalled();
  });

  it('classifies expired verification errors distinctly without throwing', async () => {
    const verify = vi.fn().mockResolvedValue({
      error: { status: 400, code: 'TOKEN_EXPIRED', message: 'Token expired' },
    });

    const onSuccess = vi.fn();

    const result = await verifyEmailToken('expired-token', {
      verify,
      onSuccess,
    });

    expect(result).toEqual({ verified: false, reason: 'expired' });
    expect(onSuccess).not.toHaveBeenCalled();
  });

  it('classifies 5xx responses and thrown network errors as temporary failures rather than invalid links', async () => {
    const verify = vi
      .fn()
      .mockResolvedValueOnce({
        error: { status: 503, message: 'Service Unavailable' },
      })
      .mockRejectedValueOnce(new TypeError('Failed to fetch'));

    const onSuccess = vi.fn();

    expect(
      await verifyEmailToken('valid-looking-token', { verify, onSuccess }),
    ).toEqual({
      verified: false,
      reason: 'temporary',
    });

    expect(
      await verifyEmailToken('valid-looking-token', { verify, onSuccess }),
    ).toEqual({
      verified: false,
      reason: 'temporary',
    });

    expect(onSuccess).not.toHaveBeenCalled();
  });

  it('returns verified and triggers onSuccess callback on valid token', async () => {
    const verify = vi.fn().mockResolvedValue({ error: null });
    const onSuccess = vi.fn();
    const result = await verifyEmailToken('valid-token', { verify, onSuccess });

    expect(result).toEqual({ verified: true });
    expect(onSuccess).toHaveBeenCalledTimes(1);
  });

  it('renders clear feedback for invalid, expired, and temporary outage states with retry action', async () => {
    await renderVerifyError('invalid');
    expect(
      screen.getByRole('heading', { name: 'Invalid verification link' }),
    ).toBeTruthy();
    expect(
      screen.getByText('This link is invalid or has expired.'),
    ).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Try again' })).toBeNull();
    expect(screen.getByRole('link', { name: 'Back to Login' })).toBeTruthy();

    cleanup();

    await renderVerifyError('expired');
    expect(
      screen.getByRole('heading', { name: 'Verification link expired' }),
    ).toBeTruthy();
    expect(
      screen.getByText(
        'This verification link has expired. Sign in or request a new verification email.',
      ),
    ).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Try again' })).toBeNull();

    cleanup();

    const reset = vi.fn();
    const { router } = await renderVerifyError('temporary', { reset });

    const invalidateSpy = vi
      .spyOn(router, 'invalidate')
      .mockResolvedValue(undefined);

    expect(
      screen.getByRole('heading', { name: 'Unable to verify email' }),
    ).toBeTruthy();
    expect(
      screen.getByText(
        'We could not reach the server to verify your email right now. Please try again in a moment.',
      ),
    ).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(reset).toHaveBeenCalledTimes(1);
    expect(invalidateSpy).toHaveBeenCalledTimes(1);
  });
});
