import { Button } from '@repo/ui/components';
import { BadgeCheck } from 'lucide-react';
import type React from 'react';

import { ClinicAccountIcon } from '@/components/ClinicAccountIcon';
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
          <div
            aria-live="polite"
            className="relative mx-auto mb-8 grid size-36 place-items-center"
          >
            <span className="sr-only">Transfer successful</span>
            <svg
              aria-hidden="true"
              viewBox="0 0 144 144"
              className="absolute inset-0 text-emerald-400"
              fill="currentColor"
            >
              <path
                d="M10 18q12 11 7 13t-4-4 12 4m96 86q11 0 12 10t9 2M20 116l-8 8m109-89 6-9"
                stroke="currentColor"
                strokeWidth="3"
                fill="none"
                strokeLinecap="round"
              />
              <circle cx="5" cy="74" r="3" />
              <circle cx="40" cy="15" r="2" />
              <circle cx="109" cy="10" r="3" />
              <circle cx="137" cy="62" r="2" />
              <circle cx="126" cy="96" r="3" />
              <circle cx="93" cy="137" r="2" />
              <circle cx="29" cy="99" r="2" />
              <circle cx="44" cy="131" r="3" />
            </svg>
            <BadgeCheck
              className="size-32 fill-[#16bfa4] text-white"
              strokeWidth={1.4}
            />
          </div>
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
