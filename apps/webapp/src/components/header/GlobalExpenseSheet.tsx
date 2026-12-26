import { useQuery } from '@tanstack/react-query';
import type React from 'react';

import SaveExpenseSheet from '@/features/expenses/list/SaveExpenseSheet';
import { useTRPC } from '@/lib/trpc';

type Props = {
  onClose: () => void;
};

const GlobalExpenseSheet: React.FC<Props> = ({ onClose }) => {
  const trpc = useTRPC();
  const summaryQuery = useQuery(trpc.expenses.getSummary.queryOptions({}));
  const summary = summaryQuery.data?.data;

  return (
    <SaveExpenseSheet
      categories={summary?.categories ?? []}
      vendors={summary?.vendors ?? []}
      accounts={summary?.activeAccounts ?? []}
      onClose={onClose}
    />
  );
};

export default GlobalExpenseSheet;
