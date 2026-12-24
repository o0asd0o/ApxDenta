import { useLocation } from '@tanstack/react-router';
import type React from 'react';

import type { FileRoutesByTo } from '@/routeTree.gen';

import { HeaderSidebarTrigger } from './HeaderSidebarTrigger';
import { SearchBox } from './SearchBox';
import { UserMenu } from './UserMenu';

type AllRoutes = keyof FileRoutesByTo;

const ROUTE_LABEL_MAPPING: Record<AllRoutes, string> = {
  '': '',
  '/': '',
  '/forgot-password': '',
  '/reset-password': '',
  '/login': '',
  '/register': '',
  '/verify-email': '',
  '/verification-sent': '',

  '/patients': 'Patients',
  '/patients/$patientId': 'Patients',
  '/reservations': 'Reservations',
  '/payment-methods': 'Payment Methods',
  '/peripherals': 'Peripherals',
  '/expenses': 'Expenses',
  '/purchases': 'Purchases',
  '/sales': 'Sales',
  '/staff-list': 'Staff List',
  '/stocks': 'Stocks',
  '/stocks/new': 'Stocks',
  '/stocks/orders/new': 'Stocks',
  '/stocks/orders/$orderId': 'Stocks',
  '/treatments': 'Treatments',
  '/accounts': 'Accounts',
  '/bills/$billId': 'Bill Details',
  '/dashboard': 'Dashboard',
  '/reports': 'Reports',
  '/peripherals/inventory/new': 'Create Peripheral',
  '/peripherals/peripheral-sets/new': 'Create Peripheral Set',
  '/peripherals/inventory/$peripheralId/edit': 'Edit Peripheral',
  '/peripherals/peripheral-sets/$peripheralSetId/edit': 'Edit Peripheral Set',
  '/staff-list/$staffId': 'Details',
  '/treatments/$treatmentId': 'Details',
};

const Header: React.FC = () => {
  const location = useLocation();

  return (
    <header className="grid grid-cols-2 md:grid-cols-3 h-15 md:h-18 shrink-0 justify-center items-center gap-2 border-b px-6 py-2">
      <h1 className="text-2xl font-semibold whitespace-nowrap">
        {Object.entries(ROUTE_LABEL_MAPPING).find(([route]) => {
          const [base] = route.split('/$');

          if (!base || base === '/') return false;

          return (
            location.pathname === base ||
            location.pathname.startsWith(`${base}/`)
          );
        })?.[1] || 'Unknown Page'}
      </h1>
      <SearchBox />
      <div className="hidden md:flex ml-auto items-center justify-end gap-2 divide-accent-foreground">
        <UserMenu />
      </div>
      <HeaderSidebarTrigger />
    </header>
  );
};

export default Header;
