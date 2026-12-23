import { Button } from '@repo/ui/components';
import type React from 'react';

import { ClinicAccountIcon } from '@/components/ClinicAccountIcon';
import { StatusIllustration } from '@/components/StatusIllustration';
import { cn } from '@/lib/utils';

import { money, timestamp } from '../__helpers';
import type { TransferReview } from '../__types';

type Props = {
  review: TransferReview;
  completedAt?: Date;
  busy: boolean;
  onBack: () => void;
  onConfirm: () => void;
  onClose: () => void;
  error?: string;
};

export const TransferSummary: React.FC<Props> = ({
  review,
  completedAt,
  busy,
  onBack,
  onConfirm,
  onClose,
  error,
}) => {
  const { input, from, to } = review;

  return (
    <div className="min-h-0 flex-1 overflow-y-auto px-6 pt-12 pb-6 text-center sm:pt-20">
      <div className="mx-auto max-w-88">
        {completedAt ? (
          <StatusIllustration
            variant="success"
            label="Transfer successful"
            className="mb-8 size-36"
          />
        ) : (
          <h2 className="mx-auto mb-8 max-w-64 text-2xl leading-tight font-bold">
            Are you sure you want to transfer?
          </h2>
        )}
        <p className="text-sm text-slate-500">Amount</p>
        <p className="my-2 text-3xl font-bold break-all">
          {money(input.amount, true)}
        </p>
        {completedAt && (
          <p className="text-sm text-slate-500">{timestamp(completedAt)}</p>
        )}
        <div
          className={cn(
            'my-6 flex flex-wrap justify-center gap-3',
            completedAt &&
              'mx-auto max-w-72 flex-col gap-0 rounded-lg border border-gray-100 px-3',
          )}
        >
          {[from, to].map((account, i) => (
            <div
              key={account.id}
              className={cn(
                'flex items-center gap-2 text-left text-sm',
                completedAt && 'border-b border-gray-100 py-3 last:border-0',
              )}
            >
              <span className="text-slate-500">{i === 0 ? 'From' : 'To'}</span>
              <ClinicAccountIcon account={account} className="size-7" />
              <span className="font-medium break-all">{account.name}</span>
            </div>
          ))}
        </div>
        {input.note && (
          <p className="mb-6 text-sm whitespace-pre-wrap break-words">
            <strong className="block">Note</strong>
            {input.note}
          </p>
        )}
        {error && (
          <p role="alert" className="mb-4 text-sm text-red-600">
            {error}
          </p>
        )}
        {completedAt ? (
          <Button
            variant="outline"
            className="w-full max-w-72 text-primary-500"
            onClick={onClose}
          >
            OK
          </Button>
        ) : (
          <div className="flex gap-3">
            <Button
              variant="outline"
              className="flex-1 text-primary-500"
              disabled={busy}
              onClick={onBack}
            >
              Cancel
            </Button>
            <Button className="flex-1" isLoading={busy} onClick={onConfirm}>
              Transfer
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default TransferSummary;
