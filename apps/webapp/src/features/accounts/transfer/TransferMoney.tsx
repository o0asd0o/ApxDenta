import { useTRPC } from '@/lib/trpc';
import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';
import { useRefreshAccounts } from '../__common/queries';
import type { Account, TransferReview } from '../__types';
import { AccountSheet } from '../components/AccountSheet';
import { TransferForm } from './TransferForm';
import { TransferSummary } from './TransferSummary';

type Props = { accounts: Account[]; fromId?: string; onClose: () => void };
export function TransferMoney({ accounts, fromId, onClose }: Props) {
  const trpc = useTRPC();
  const refresh = useRefreshAccounts();
  const [draft, setDraft] = useState<TransferReview>();
  const [review, setReview] = useState<TransferReview>();
  const transfer = useMutation(
    trpc.assets.transferAsset.mutationOptions({ onSettled: refresh }),
  );
  return (
    <AccountSheet
      title={review && !transfer.isSuccess ? 'Confirmation' : 'Transfer money'}
      onClose={onClose}
      busy={transfer.isPending}
    >
      {review ? (
        <TransferSummary
          review={review}
          completedAt={transfer.data?.data.createdAt}
          busy={transfer.isPending}
          onClose={onClose}
          onBack={() => {
            setDraft(review);
            setReview(undefined);
            transfer.reset();
          }}
          onConfirm={() => transfer.mutate(review.input)}
          error={transfer.error?.message}
        />
      ) : (
        <TransferForm
          accounts={accounts}
          fromId={fromId}
          onReview={setReview}
          onClose={onClose}
          draft={draft}
        />
      )}
    </AccountSheet>
  );
}
