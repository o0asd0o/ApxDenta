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

import PurchaseSummaryMetrics from './components/PurchaseSummaryMetrics';
import EquipmentPurchasesTab from './list/EquipmentPurchasesTab';
import PurchasesTab from './list/PurchasesTab';
import StockOrdersTab from './list/StockOrdersTab';
import VendorsTab from './vendors/VendorsTab';

const Purchases: React.FC = () => {
  const trpc = useTRPC();

  const summaryQuery = useQuery(trpc.purchases.getSummary.queryOptions({}));

  const errorCode = summaryQuery.error?.data?.code;

  if (errorCode === 'FORBIDDEN' || errorCode === 'UNAUTHORIZED') {
    return (
      <div role="alert" className="p-10 text-center text-sm text-slate-600">
        You need finance access to view purchases.
      </div>
    );
  }

  if (summaryQuery.isError && !summaryQuery.data) {
    return (
      <div role="alert" className="p-10 text-center text-sm text-slate-600">
        Could not load purchases.{' '}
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
      <PurchaseSummaryMetrics
        summary={summary}
        loading={summaryQuery.isPending}
        error={summaryQuery.isError}
      />
      <Root defaultValue="purchases">
        <List className="sm:px-1">
          <ListItem value="purchases">Purchases</ListItem>
          <ListItem value="stock-orders">Stock Orders</ListItem>
          <ListItem value="equipment">Equipment</ListItem>
          <ListItem value="vendors">Vendors</ListItem>
        </List>
        <TabContent value="purchases" className="py-5 sm:px-6">
          <PurchasesTab
            vendors={vendors}
            accounts={accounts}
            canCreate={canCreate}
            canUpdate={canUpdate}
          />
        </TabContent>
        <TabContent value="stock-orders" className="py-5 sm:px-6">
          <StockOrdersTab
            vendors={vendors}
            accounts={accounts}
            canUpdate={canUpdate}
          />
        </TabContent>
        <TabContent value="equipment" className="py-5 sm:px-6">
          <EquipmentPurchasesTab
            vendors={vendors}
            accounts={accounts}
            canUpdate={canUpdate}
          />
        </TabContent>
        <TabContent value="vendors" className="py-5 sm:px-6">
          <VendorsTab canCreate={canCreate} canUpdate={canUpdate} />
        </TabContent>
      </Root>
    </div>
  );
};

export default Purchases;
