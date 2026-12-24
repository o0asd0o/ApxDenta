import { useQuery } from '@tanstack/react-query';
import type React from 'react';

import SavePurchaseSheet from '@/features/purchases/list/SavePurchaseSheet';
import { useTRPC } from '@/lib/trpc';

type Props = {
  onClose: () => void;
};

const GlobalPurchaseSheet: React.FC<Props> = ({ onClose }) => {
  const trpc = useTRPC();
  const summaryQuery = useQuery(trpc.purchases.getSummary.queryOptions({}));
  const summary = summaryQuery.data?.data;

  return (
    <SavePurchaseSheet
      vendors={summary?.vendors ?? []}
      accounts={summary?.activeAccounts ?? []}
      onClose={onClose}
    />
  );
};

export default GlobalPurchaseSheet;
