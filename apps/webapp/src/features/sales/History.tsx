import { Button } from '@repo/ui/components';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import type React from 'react';
import { useState } from 'react';
import { toast } from 'sonner';

import { useTRPC } from '@/lib/trpc';

import { money, timestamp } from '../accounts/__helpers';
import { field } from './__helpers';
import type { Bill } from './__types';

type Props = { bill: Bill };

const History: React.FC<Props> = ({ bill }) => {
  const trpc = useTRPC();
  const client = useQueryClient();
  const [description, setDescription] = useState('');
  const [reply, setReply] = useState<Bill['history'][number]>();

  const add = useMutation(
    trpc.billing.comment.mutationOptions({
      onSuccess: async () => {
        setDescription('');
        setReply(undefined);
        await client.invalidateQueries({
          queryKey: trpc.billing.getBill.queryKey({ billId: bill.id }),
        });
      },
      onError: (error) => toast.error(error.message),
    }),
  );

  return (
    <>
      {bill.canUpdate && (
        <div className="space-y-2">
          {reply && (
            <button
              type="button"
              className="text-primary"
              onClick={() => setReply(undefined)}
            >
              Cancel reply to {reply.actorName ?? 'comment'}
            </button>
          )}
          <textarea
            className={field}
            aria-label="Comment"
            rows={3}
            placeholder="Add a comment"
            value={description}
            maxLength={1000}
            onChange={(event) => setDescription(event.target.value)}
          />
          <Button
            variant="primary"
            className="disabled:bg-slate-100 disabled:text-slate-600 disabled:border-slate-200"
            disabled={!description.trim() || add.isPending}
            onClick={() =>
              add.mutate({ billId: bill.id, description, replyToId: reply?.id })
            }
          >
            {reply ? 'Post reply' : 'Add comment'}
          </Button>
        </div>
      )}
      <div className="divide-y">
        {bill.history.map((item) => (
          <article className="space-y-2 py-4 wrap-anywhere" key={item.id}>
            <strong>
              {item.actorName ||
                [item.firstName, item.lastName].join(' ').trim() ||
                'Staff'}
            </strong>
            {item.type === 'PAYMENT' && (
              <p>
                Received {money(bill.amount, true)} ·{' '}
                {bill.methodName ?? bill.paymentType}
              </p>
            )}
            {item.replyToId && (
              <blockquote className="border-l-2 pl-2 text-slate-500">
                {
                  bill.history.find((parent) => parent.id === item.replyToId)
                    ?.description
                }
              </blockquote>
            )}
            {item.description && (
              <p className="whitespace-pre-wrap rounded-xl bg-slate-50 p-3">
                {item.description}
              </p>
            )}
            <div className="flex gap-3 text-xs text-slate-500">
              {timestamp(item.createdAt)}
              {bill.canUpdate && item.type === 'COMMENT' && (
                <button
                  type="button"
                  className="cursor-pointer text-primary"
                  onClick={() => setReply(item)}
                >
                  Reply
                </button>
              )}
            </div>
          </article>
        ))}
        <p className="py-3 text-slate-500">
          Bill issued · {timestamp(bill.createdAt)}
        </p>
      </div>
    </>
  );
};

export default History;
