import { useMutation } from '@tanstack/react-query';
import type React from 'react';
import { useState } from 'react';

import { DialogDrawer } from '@/components/dialog/DialogDrawer';
import { useSheetDismiss } from '@/components/dialog/use-sheet-dismiss';
import { useTRPC } from '@/lib/trpc';

import { useRefreshAccounts } from '../__common/queries';
import type { Account, TransferReview } from '../__types';
import { TransferForm } from './TransferForm';
import { TransferSummary } from './TransferSummary';

type Props = { accounts: Account[]; fromId?: string; onClose: () => void };

export const TransferMoney: React.FC<Props> = ({
  accounts,
  fromId,
  onClose,
}) => {
  const trpc = useTRPC();
  const refresh = useRefreshAccounts();
  const { dismiss, drawerProps } = useSheetDismiss(onClose);
  const [draft, setDraft] = useState<TransferReview>();
  const [review, setReview] = useState<TransferReview>();

  const transfer = useMutation(
    trpc.assets.transferAsset.mutationOptions({ onSettled: refresh }),
  );

  return (
    <DialogDrawer
      {...drawerProps}
      rawBody
      busy={transfer.isPending}
      title={review && !transfer.isSuccess ? 'Confirmation' : 'Transfer money'}
      contentClassName="bg-white text-[#233248]"
    >
      {review ? (
        <TransferSummary
          review={review}
          completedAt={transfer.data?.data.createdAt}
          busy={transfer.isPending}
          onClose={dismiss}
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
          onClose={dismiss}
          draft={draft}
        />
      )}
    </DialogDrawer>
  );
};

export default TransferMoney;
