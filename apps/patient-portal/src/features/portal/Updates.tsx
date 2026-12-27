import { failure, when } from '@repo/browser/portal';
import { useMutation } from '@tanstack/react-query';
import { Link } from '@tanstack/react-router';
import type React from 'react';

import { notices, type PageProps } from './__helpers';
import { usePortal } from './use-portal';

type Props = PageProps;

const Updates: React.FC<Props> = ({ data }) => {
  const { portal, refresh } = usePortal();

  const read = useMutation(
    portal.read.mutationOptions({ onSuccess: refresh, onError: failure }),
  );

  const alerts = notices(data);
  const { readAt } = data.identity;

  return (
    <>
      <div className="flex items-center justify-between">
        <h1>Updates</h1>
        <button
          type="button"
          className="pp-link"
          disabled={
            read.isPending || !alerts.some((a) => !readAt || a.at > readAt)
          }
          onClick={() => read.mutate()}
        >
          Mark all as read
        </button>
      </div>
      <section className="pp-card">
        {alerts.map((a) => (
          <Link
            key={a.at.toISOString() + a.body + a.title}
            to="/portal/$page"
            params={{ page: a.page }}
            className="pp-row max-lg:flex-col max-lg:items-start! max-lg:gap-1!"
          >
            <div>
              {(!readAt || a.at > readAt) && (
                <span className="pp-kicker mr-2">New</span>
              )}
              <strong>{a.title}</strong>
              <p>{a.body}</p>
            </div>
            <span>{when(a.at)}</span>
          </Link>
        ))}
        {!alerts.length && <p>No updates yet.</p>}
      </section>
    </>
  );
};

export default Updates;
