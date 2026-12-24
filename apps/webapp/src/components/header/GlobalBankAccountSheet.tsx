import { useQuery } from '@tanstack/react-query';
import type React from 'react';

import { SaveBankAccount } from '@/features/payment-methods/SaveBankAccount';
import { useTRPC } from '@/lib/trpc';

type Props = {
  onClose: () => void;
};

const GlobalBankAccountSheet: React.FC<Props> = ({ onClose }) => {
  const trpc = useTRPC();

  const query = useQuery(
    trpc.paymentMethods.getAllPaymentMethods.queryOptions({}),
  );

  const availableAccounts = query.data?.data.availableAccounts ?? [];

  return (
    <SaveBankAccount availableAccounts={availableAccounts} onClose={onClose} />
  );
};

export default GlobalBankAccountSheet;
