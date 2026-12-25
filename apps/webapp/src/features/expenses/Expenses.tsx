'use client';

import { Button } from '@repo/ui/components';
import { useQuery } from '@tanstack/react-query';
import type React from 'react';

import {
  List,
  ListItem,
  Root,
  TabContent,
} from '@/components/tabs/NavigationTabs';
import { useTRPC } from '@/lib/trpc';

import ExpenseSummaryMetrics from './components/ExpenseSummaryMetrics';
import ExpensesList from './list/ExpensesList';
import RecurringExpensesTab from './recurring/RecurringExpensesTab';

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
  const categories = summary?.categories ?? [];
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
      <Root defaultValue="expenses">
        <List className="sm:px-1">
          <ListItem value="expenses">Expenses</ListItem>
          <ListItem value="recurring">Recurring</ListItem>
        </List>
        <TabContent value="expenses" className="px-5 py-5 sm:px-6">
          <ExpensesList
            categories={categories}
            vendors={vendors}
            accounts={accounts}
            canCreate={canCreate}
            canUpdate={canUpdate}
          />
        </TabContent>
        <TabContent value="recurring" className="px-5 py-5 sm:px-6">
          <RecurringExpensesTab
            categories={categories}
            vendors={vendors}
            canCreate={canCreate}
            canUpdate={canUpdate}
          />
        </TabContent>
      </Root>
    </div>
  );
};

export default Expenses;
