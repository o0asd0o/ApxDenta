import { ApxDentaLogo, Button, Input, Label } from '@repo/ui/components';
import { useMutation } from '@tanstack/react-query';
import React, { useState } from 'react';

import { usePortal } from './use-portal';

const PortalLogin: React.FC = () => {
  const { portal, refresh } = usePortal();
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [sent, setSent] = useState(false);
  const [next, setNext] = useState(0);

  const issue = useMutation(
    portal.requestCode.mutationOptions({
      onSuccess: () => {
        setSent(true);
        setCode('');
        setNext(Date.now() + 60000);
      },
    }),
  );

  const verify = useMutation(
    portal.verify.mutationOptions({ onSuccess: refresh }),
  );

  const pending = issue.isPending || verify.isPending;
  const [wait, setWait] = useState(0);
  React.useEffect(() => {
    if (!next) return;

    const tick = () =>
      setWait(Math.max(0, Math.ceil((next - Date.now()) / 1000)));

    tick();
    const timer = setInterval(tick, 1000);

    return () => clearInterval(timer);
  }, [next]);

  return (
    <main className="grid min-h-dvh place-items-center bg-gray-50 px-6 py-8 sm:px-8">
      <div className="w-full min-w-0 max-w-md">
        <ApxDentaLogo
          className="mb-8 flex justify-center sm:justify-start"
          iconClassName="size-8"
          textClassName="text-xl"
        />
        <header className="mb-8">
          <h1 className="mb-2 text-2xl font-semibold tracking-tight text-gray-900">
            {sent ? 'Check your email' : 'Sign in to the patient portal'}
          </h1>
          <p className="text-sm text-gray-600 wrap-anywhere" aria-live="polite">
            {sent ? (
              <>
                If your clinic enabled access, we sent an 8-digit code to{' '}
                <strong className="font-semibold text-gray-900">{email}</strong>
                . It expires in 10 minutes.
              </>
            ) : (
              'Enter the email address you gave your clinic. We’ll send you a one-time sign-in code.'
            )}
          </p>
        </header>
        <form
          className="space-y-6"
          onSubmit={(event) => {
            event.preventDefault();

            if (sent) verify.mutate({ email, code });
            else issue.mutate({ email });
          }}
        >
          <div className="grid gap-2">
            <Label htmlFor="portal-login" className="font-medium text-gray-700">
              {sent ? 'Sign-in code' : 'Email address'}
            </Label>
            {sent ? (
              <Input
                key="code"
                id="portal-login"
                inputClassName="h-12 text-base tracking-[0.25em] tabular-nums"
                autoComplete="one-time-code"
                inputMode="numeric"
                pattern="[0-9]{8}"
                maxLength={8}
                required
                readOnly={pending}
                value={code}
                onChange={(e) => setCode(e.target.value)}
              />
            ) : (
              <Input
                key="email"
                id="portal-login"
                inputClassName="h-12 text-base sm:text-sm"
                placeholder="you@example.com"
                type="email"
                required
                readOnly={pending}
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            )}
            {(issue.error || verify.error) && (
              <p role="alert" className="text-sm text-red-700">
                {issue.error?.message ?? verify.error?.message}
              </p>
            )}
          </div>
          <Button
            type="submit"
            className="h-12 w-full rounded-lg bg-primary"
            isLoading={pending}
          >
            {sent ? 'Sign in' : 'Send sign-in code'}
          </Button>
          {sent && (
            <div className="flex flex-wrap justify-between gap-x-3 text-sm font-medium text-primary">
              <button
                className="min-h-11 hover:underline disabled:opacity-60"
                type="button"
                disabled={pending}
                onClick={() => {
                  setSent(false);
                  verify.reset();
                  issue.reset();
                }}
              >
                Change email
              </button>
              <button
                className="min-h-11 hover:enabled:underline disabled:text-gray-500"
                type="button"
                disabled={wait > 0 || pending}
                onClick={() => {
                  verify.reset();
                  issue.mutate({ email });
                }}
              >
                Resend code{wait ? ' (' + wait + 's)' : ''}
              </button>
            </div>
          )}
        </form>
      </div>
    </main>
  );
};

export default PortalLogin;
