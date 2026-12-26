import { Button } from '@repo/ui/components';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useLocation, useNavigate } from '@tanstack/react-router';
import { parseAsString, useQueryStates } from 'nuqs';
import type React from 'react';
import { useState } from 'react';
import { toast } from 'sonner';

import Empty from '@/components/Empty';
import { useTRPC } from '@/lib/trpc';
import { cn, formatRelativeTime } from '@/lib/utils';

type Props = { onClose: () => void; count: number };

const NotificationList: React.FC<Props> = ({ onClose, count }) => {
  const [page, setPage] = useState(1);
  const navigate = useNavigate();
  const onCalendar = useLocation().pathname === '/reservations';

  const [, openVisit] = useQueryStates(
    {
      date: parseAsString,
      reservationId: parseAsString,
      tab: parseAsString,
      patientId: parseAsString,
      resume: parseAsString,
    },
    { history: 'push' },
  );

  const trpc = useTRPC();
  const client = useQueryClient();

  const list = useQuery(
    trpc.notifications.list.queryOptions(
      { page },
      { refetchOnMount: 'always', refetchInterval: 60000 },
    ),
  );

  const refresh = () =>
    client.invalidateQueries({ queryKey: trpc.notifications.pathKey() });

  const onError = () => toast.error('Could not mark notifications as read');

  const read = useMutation(
    trpc.notifications.markAsRead.mutationOptions({
      onSuccess: refresh,
      onError,
    }),
  );

  const all = useMutation(
    trpc.notifications.markAllAsRead.mutationOptions({
      onSuccess: refresh,
      onError,
    }),
  );

  const data = list.data?.data;

  return (
    <>
      <div className="flex items-center justify-between gap-2 px-4 py-2 text-xs text-muted-foreground">
        <span aria-live="polite">{count} unread</span>
        <Button
          type="button"
          variant="ghost"
          disabled={!count || all.isPending}
          onClick={() => all.mutate()}
          className="px-2 text-xs text-primary-700"
        >
          Mark all as read
        </Button>
      </div>
      <div className="max-h-[60dvh] overflow-y-auto border-t divide-y">
        {list.isPending ? (
          <p className="p-4 text-sm">Loading notifications…</p>
        ) : list.isError ? (
          <Button variant="ghost" onClick={() => void list.refetch()}>
            Retry notifications
          </Button>
        ) : !data?.items.length ? (
          <div className="py-8">
            <Empty />
          </div>
        ) : (
          data.items.map((item) => (
            <button
              key={item.id}
              type="button"
              className={cn(
                'flex w-full cursor-pointer gap-3 px-4 py-3 text-left hover:bg-muted focus-visible:outline-primary-500',
                !item.readAt && 'bg-primary-50/60',
              )}
              onClick={() => {
                if (!item.readAt) read.mutate({ id: item.id });
                onClose();

                const search = {
                  date: item.reservationDate,
                  reservationId: item.entityId,
                };

                if (onCalendar) {
                  void openVisit({
                    ...search,
                    tab: null,
                    resume: null,
                    patientId: null,
                  });
                } else {
                  void navigate({ to: '/reservations', search });
                }
              }}
            >
              <span
                className={cn(
                  'mt-1.5 size-2 shrink-0 rounded-full',
                  !item.readAt && 'bg-primary-600',
                )}
                aria-label={!item.readAt ? 'Unread' : undefined}
              />
              <span className="grid min-w-0 gap-1 text-sm">
                <span className="font-semibold">{item.title}</span>
                <span className="break-words text-muted-foreground">
                  {item.message}
                </span>
                <time
                  dateTime={item.createdAt.toISOString()}
                  className="text-xs text-muted-foreground"
                >
                  {formatRelativeTime(item.createdAt)}
                </time>
              </span>
            </button>
          ))
        )}
      </div>
      {(data?.hasNextPage || page > 1) && (
        <div className="flex justify-between border-t p-2">
          <Button
            type="button"
            variant="ghost"
            disabled={page === 1}
            onClick={() => setPage(page - 1)}
          >
            Previous
          </Button>
          <Button
            type="button"
            variant="ghost"
            disabled={!data?.hasNextPage}
            onClick={() => setPage(page + 1)}
          >
            Next
          </Button>
        </div>
      )}
    </>
  );
};

export default NotificationList;
