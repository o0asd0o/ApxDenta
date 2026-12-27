import type { FileRoutesByTo } from '@/routeTree.gen';

type AllRoutes = keyof FileRoutesByTo;

export const ROUTE_LABEL_MAPPING: Record<AllRoutes, string> = {
  '': '',
  '/': '',
  '/forgot-password': '',
  '/reset-password': '',
  '/login': '',
  '/portal': 'Patient portal',
  '/portal/$page': 'Patient portal',
  '/register': '',
  '/verify-email': '',
  '/verification-sent': '',

  '/my-profile': 'My Profile & Schedule',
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

export const getHeaderPageLabel = (pathname: string): string => {
  return (
    Object.entries(ROUTE_LABEL_MAPPING).find(([route]) => {
      const [base] = route.split('/$');

      if (!base || base === '/') return false;

      return pathname === base || pathname.startsWith(`${base}/`);
    })?.[1] || 'Unknown Page'
  );
};
