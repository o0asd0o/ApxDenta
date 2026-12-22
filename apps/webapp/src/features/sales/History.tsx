import { useMutation, useQueryClient } from '@tanstack/react-query';
import { CircleCheck, ReceiptText } from 'lucide-react';
import type React from 'react';
import { useState } from 'react';
import { toast } from 'sonner';

import { useTRPC } from '@/lib/trpc';
import { cn, getInitials } from '@/lib/utils';

import { money, timestamp } from '../accounts/__helpers';
import type { Bill } from './__types';
import CommentInput from './CommentInput';

type Props = { bill: Bill };

type Entry = Bill['history'][number];

const author = (item: Entry) =>
  item.actorName || [item.firstName, item.lastName].join(' ').trim() || 'Staff';

const History: React.FC<Props> = ({ bill }) => {
  const trpc = useTRPC();
  const client = useQueryClient();
  const [reply, setReply] = useState<Entry['id']>();

  const add = useMutation(
    trpc.billing.comment.mutationOptions({
      onSuccess: () =>
        client.invalidateQueries({
          queryKey: trpc.billing.getBill.queryKey({ billId: bill.id }),
        }),
      onError: (error) => toast.error(error.message),
    }),
  );

  const entries = new Set(bill.history.map((item) => item.id));
  const children = new Map<Entry['id'], Entry[]>();

  const roots = bill.history.filter((item) => {
    if (!item.replyToId || !entries.has(item.replyToId)) return true;
    const replies = children.get(item.replyToId) ?? [];
    replies.push(item);
    children.set(item.replyToId, replies);

    return false;
  });

  function renderEntry(item: Entry, parent?: Entry): React.ReactNode {
    const name = author(item);
    const payment = item.type === 'PAYMENT';
    const replies = children.get(item.id);

    return (
      <li
        key={item.id}
        className={cn(
          'relative',
          parent &&
            'before:absolute before:-left-5 before:-top-2 before:h-6 before:w-4 before:rounded-bl-xl before:border-b before:border-l before:border-slate-300 after:absolute after:-left-5 after:top-0 after:bottom-0 after:border-l after:border-slate-300 last:after:hidden',
        )}
      >
        <article
          className={cn(
            'relative flex gap-2',
            replies &&
              parent &&
              'after:absolute after:-left-5 after:top-0 after:bottom-0 after:border-l after:border-slate-300',
            replies &&
              !parent &&
              'after:absolute after:left-4 after:top-10 after:bottom-0 after:border-l after:border-slate-300',
          )}
        >
          <span
            aria-hidden="true"
            className={cn(
              'grid shrink-0 place-items-center rounded-full bg-indigo-50 text-xs font-bold text-primary',
              parent ? 'size-7' : 'size-9',
              payment && 'bg-emerald-50 text-emerald-700',
            )}
          >
            {payment ? (
              <CircleCheck size={19} />
            ) : (
              getInitials(name).slice(0, 2)
            )}
          </span>
          <div className="min-w-0 flex-1 wrap-anywhere">
            <div
              className={cn(
                'w-fit rounded-2xl bg-slate-100 px-3 py-2',
                payment && 'bg-emerald-50',
              )}
            >
              <strong className="block text-[13px]">{name}</strong>
              {payment && (
                <p>
                  Received {money(bill.amount, true)} ·{' '}
                  {bill.methodName ?? bill.paymentType}
                </p>
              )}
              <p className="whitespace-pre-wrap">
                {parent?.replyToId && (
                  <b className="text-primary">{author(parent)} </b>
                )}
                {item.description}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-x-2 px-1 text-xs text-slate-500 min-h-8">
              <time
                dateTime={item.createdAt.toISOString()}
                title={timestamp(item.createdAt)}
              >
                {item.createdAt.toLocaleString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  year:
                    item.createdAt.getFullYear() === new Date().getFullYear()
                      ? undefined
                      : 'numeric',
                  hour: 'numeric',
                  minute: '2-digit',
                })}
              </time>
              {bill.canUpdate && item.type === 'COMMENT' && (
                <button
                  type="button"
                  className="cursor-pointer py-2 font-semibold text-slate-600 hover:text-primary"
                  disabled={add.isPending}
                  aria-expanded={reply === item.id}
                  onClick={() =>
                    setReply(reply === item.id ? undefined : item.id)
                  }
                >
                  Reply
                </button>
              )}
            </div>
            {bill.canUpdate && reply === item.id && (
              <CommentInput
                target={name}
                busy={add.isPending}
                cancel={() => setReply(undefined)}
                submit={(description) =>
                  add.mutate(
                    { billId: bill.id, description, replyToId: item.id },
                    { onSuccess: () => setReply(undefined) },
                  )
                }
              />
            )}
          </div>
        </article>
        {replies && (
          <ol className={cn('space-y-2 mt-2', !parent && 'ml-9')}>
            {replies
              .slice()
              .reverse()
              .map((child) => renderEntry(child, item))}
          </ol>
        )}
      </li>
    );
  }

  return (
    <div className="space-y-5 py-1">
      {bill.canUpdate && (
        <CommentInput
          busy={add.isPending}
          submit={(description, clear) =>
            add.mutate({ billId: bill.id, description }, { onSuccess: clear })
          }
        />
      )}
      <ol className="space-y-4">{roots.map((item) => renderEntry(item))}</ol>
      <p className="flex items-center gap-2 border-t pt-4 text-xs text-slate-500">
        <ReceiptText size={16} /> Bill issued · {timestamp(bill.createdAt)}
      </p>
    </div>
  );
};

export default History;
