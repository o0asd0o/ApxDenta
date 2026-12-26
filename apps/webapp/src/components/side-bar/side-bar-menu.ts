import {
  CalendarCheck,
  ChartColumnBig,
  CircleUserRound,
  CreditCard,
  FileChartColumnIncreasing,
  LayoutDashboard,
  PillBottle,
  ReceiptText,
  ShoppingCart,
  Stethoscope,
  UsersRound,
  WalletCards,
  Wrench,
} from 'lucide-react';

import { canOpenWorkspace, type Viewer } from '@/lib/workspace-access';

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
    path: '/reports',
    icon: FileChartColumnIncreasing,
  },
];

export function workspaceMenu(viewer: Viewer | undefined): MenuItem[] {
  if (!viewer) return [];

  return MENU_LIST.flatMap<MenuItem>((menu) => {
    if (menu.path) return canOpenWorkspace(menu.path, viewer) ? [menu] : [];

    const subMenu = menu.subMenu?.filter((item) =>
      canOpenWorkspace(item.path, viewer),
    );

    return subMenu?.length ? [{ ...menu, subMenu }] : [];
  });
}
