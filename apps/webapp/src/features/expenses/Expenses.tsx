'use client';

import { Button } from '@repo/ui/components';
import { useQuery } from '@tanstack/react-query';
import type React from 'react';

import { useTRPC } from '@/lib/trpc';

import ExpenseSummaryMetrics from './components/ExpenseSummaryMetrics';
import ExpensesList from './list/ExpensesList';

const Expenses: React.FC = () => {
  const trpc = useTRPC();

  const summaryQuery = useQuery(trpc.expenses.getSummary.queryOptions({}));

  const errorCode = summaryQuery.error?.data?.code;

  if (errorCode === 'FORBIDDEN' || errorCode === 'UNAUTHORIZED') {
    return (
      <div role="alert" className="p-10 text-center text-sm text-slate-600">
        You need finance access to view expenses.
      </div>
    );
  }

  if (summaryQuery.isError && !summaryQuery.data) {
    return (
      <div role="alert" className="p-10 text-center text-sm text-slate-600">
        Could not load expenses.{' '}
        <Button variant="outline" onClick={() => summaryQuery.refetch()}>
          Retry
        </Button>
      </div>
    );
  }

  const summary = summaryQuery.data?.data;
  const vendors = summary?.vendors ?? [];
  const accounts = summary?.activeAccounts ?? [];
  const canCreate = summary?.canCreate ?? false;
  const canUpdate = summary?.canUpdate ?? false;

  return (
    <div className="flex min-w-0 flex-col">
      <ExpenseSummaryMetrics
        summary={summary}
        loading={summaryQuery.isPending}
        error={summaryQuery.isError}
      />
      <div className="border-t">
        <ExpensesList
          vendors={vendors}
          accounts={accounts}
          canCreate={canCreate}
          canUpdate={canUpdate}
        />
      </div>
    </div>
  );
};

export default Expenses;
