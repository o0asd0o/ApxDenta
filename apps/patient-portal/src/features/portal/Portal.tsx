import { useTRPC } from '@repo/browser/trpc';
import { useQuery } from '@tanstack/react-query';
import { useParams, useSearch } from '@tanstack/react-router';
import type React from 'react';
import { useEffect } from 'react';

import Booking from './Booking';
import Dental from './Dental';
import Home from './Home';
import IntakeForm from './IntakeForm';
import Payments from './Payments';
import PortalLogin from './PortalLogin';
import PortalShell from './PortalShell';
import Profile from './Profile';
import Updates from './Updates';
import Visits from './Visits';

import './portal.css';

const Portal: React.FC = () => {
  const { page = 'home' } = useParams({ strict: false });
  const visit = useSearch({ strict: false }).visit?.toString();
  const { portal } = useTRPC();

  const { data, isPending, isError, refetch } = useQuery(
    portal.workspace.queryOptions(undefined, {
      gcTime: 0,
      refetchInterval: 30000,
      refetchOnWindowFocus: 'always',
      refetchOnMount: 'always',
    }),
  );

  const expires = data?.identity.expiresAt?.getTime();
  useEffect(() => {
    if (!expires) return;

    const timer = setTimeout(
      () => void refetch(),
      Math.max(1, expires - Date.now() + 100),
    );

    return () => clearTimeout(timer);
  }, [expires, refetch]);

  if (isError)
    return (
      <main className="p-10 text-center">
        Unable to load your portal.{' '}
        <button
          type="button"
          className="underline"
          onClick={() => void refetch()}
        >
          Try again
        </button>
      </main>
    );

  if (isPending)
    return (
      <main className="p-10 text-center" role="status">
        Opening your patient portal…
      </main>
    );

  if (!data || (expires && expires <= Date.now())) return <PortalLogin />;
  const selected = data.appointments.find((r) => r.id === visit);

  const pages = {
    home: <Home data={data} />,
    visits: <Visits data={data} />,
    dental: <Dental data={data} />,
    bills: <Payments data={data} />,
    profile: <Profile data={data} />,
    updates: <Updates data={data} />,
    book: <Booking key={visit} visit={selected} rescheduling={!!visit} />,
    intake: <IntakeForm key={visit} data={data} visit={selected} />,
  };

  return (
    <PortalShell key={data.identity.patientId} page={page} data={data}>
      {Object.hasOwn(pages, page) ? (
        pages[page as keyof typeof pages]
      ) : (
        <h1>Page not found</h1>
      )}
    </PortalShell>
  );
};

export default Portal;
