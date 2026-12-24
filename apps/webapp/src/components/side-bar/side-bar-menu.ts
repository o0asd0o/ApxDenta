import {
  CalendarCheck,
  ChartColumnBig,
  CircleUserRound,
  CreditCard,
  FileChartColumnIncreasing,
  Headset,
  LayoutDashboard,
  PillBottle,
  ReceiptText,
  ShoppingCart,
  Stethoscope,
  UsersRound,
  WalletCards,
  Wrench,
} from 'lucide-react';

import type { MenuItem } from '../__types';

export const MENU_LIST: MenuItem[] = [
  {
    title: 'Dashboard',
    path: '/dashboard',
    icon: LayoutDashboard,
  },
  {
    title: 'Clinic',
    subMenu: [
      {
        icon: CalendarCheck,
        title: 'Reservations',
        path: '/reservations',
      },
      {
        icon: CircleUserRound,
        title: 'Patients',
        path: '/patients',
      },
      {
        icon: Stethoscope,
        title: 'Treatments',
        path: '/treatments',
      },
      {
        icon: UsersRound,
        title: 'Staff List',
        path: '/staff-list',
      },
    ],
  },
  {
    title: 'Finance',
    subMenu: [
      {
        icon: WalletCards,
        title: 'Accounts',
        path: '/accounts',
      },
      {
        icon: ChartColumnBig,
        title: 'Sales',
        path: '/sales',
      },
      {
        icon: ReceiptText,
        title: 'Expenses',
        path: '/expenses',
      },
      {
        icon: ShoppingCart,
        title: 'Purchases',
        path: '/purchases',
      },
      {
        icon: CreditCard,
        title: 'Payment Methods',
        path: '/payment-methods',
      },
    ],
  },
  {
    title: 'Physical Asset',
    subMenu: [
      {
        icon: PillBottle,
        title: 'Stocks',
        path: '/stocks',
      },
      {
        icon: Wrench,
        title: 'Peripherals',
        path: '/peripherals',
      },
    ],
  },
];

export const EXTRA_MENUS: MenuItem[] = [
  {
    title: 'Report',
    path: '',
    icon: FileChartColumnIncreasing,
  },
  {
    title: 'Customer Support',
    path: '',
    icon: Headset,
  },
];
