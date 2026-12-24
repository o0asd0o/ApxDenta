import {
  CalendarCheck,
  CalendarPlus,
  ChartColumnBig,
  CircleUserRound,
  CreditCard,
  FileChartColumnIncreasing,
  Landmark,
  Layers,
  LayoutDashboard,
  type LucideIcon,
  PackagePlus,
  PillBottle,
  ReceiptText,
  ShoppingCart,
  Stethoscope,
  Store,
  UserPlus,
  UserRoundPlus,
  UsersRound,
  WalletCards,
  Wrench,
} from 'lucide-react';

import type { FileRoutesByTo } from '@/routeTree.gen';

import { scoreSearchableFields } from './fuzzy-match';

export type MemberRole = 'genStaff' | 'doctor' | 'owner' | 'admin' | null;

export type GlobalAddSheetActionId =
  | 'patient'
  | 'treatment'
  | 'doctor'
  | 'staff'
  | 'expense'
  | 'purchase'
  | 'vendor'
  | 'account'
  | 'bank-account';

export type GlobalAddRouteActionId =
  | 'reservation'
  | 'stock'
  | 'stock-order'
  | 'peripheral'
  | 'peripheral-set';

export type GlobalAddActionId = GlobalAddSheetActionId | GlobalAddRouteActionId;

export type GlobalAddAction = {
  id: GlobalAddActionId;
  label: string;
  description: string;
  icon: LucideIcon;
  keywords: readonly string[];
  kind: 'sheet' | 'route';
  to?: keyof FileRoutesByTo;
  ownerOnly?: boolean;
};

export type GlobalAddGroup = {
  id: string;
  label: string;
  items: readonly GlobalAddAction[];
};

export type GlobalSearchPage = {
  id: string;
  label: string;
  section: string;
  to: keyof FileRoutesByTo;
  icon: LucideIcon;
  keywords: readonly string[];
  ownerOnly?: boolean;
};

export const GLOBAL_ADD_GROUPS: readonly GlobalAddGroup[] = [
  {
    id: 'clinic',
    label: 'Clinic',
    items: [
      {
        id: 'patient',
        label: 'Add Patient',
        description: 'Register a new clinic patient',
        icon: UserPlus,
        keywords: ['patient', 'new patient', 'register', 'client'],
        kind: 'sheet',
      },
      {
        id: 'reservation',
        label: 'Add Reservation',
        description: 'Schedule on the clinic calendar',
        icon: CalendarPlus,
        keywords: ['reservation', 'appointment', 'booking', 'waitlist'],
        kind: 'route',
        to: '/reservations',
      },
      {
        id: 'treatment',
        label: 'Add Treatment',
        description: 'Create a dental service & fee',
        icon: Stethoscope,
        keywords: ['treatment', 'service', 'procedure'],
        kind: 'sheet',
      },
      {
        id: 'doctor',
        label: 'Add Doctor',
        description: 'Onboard a dentist & schedule',
        icon: UserRoundPlus,
        keywords: ['doctor', 'dentist', 'practitioner', 'staff'],
        kind: 'sheet',
        ownerOnly: true,
      },
      {
        id: 'staff',
        label: 'Add Staff',
        description: 'Add front-desk or clinic staff',
        icon: UsersRound,
        keywords: ['staff', 'employee', 'hygienist', 'receptionist'],
        kind: 'sheet',
        ownerOnly: true,
      },
    ],
  },
  {
    id: 'finance',
    label: 'Finance',
    items: [
      {
        id: 'expense',
        label: 'Add Expense',
        description: 'Record a clinic operating cost',
        icon: ReceiptText,
        keywords: ['expense', 'overhead', 'rent', 'utilities', 'cost'],
        kind: 'sheet',
        ownerOnly: true,
      },
      {
        id: 'purchase',
        label: 'Add Purchase',
        description: 'Log supplies or asset purchase',
        icon: ShoppingCart,
        keywords: ['purchase', 'supplies', 'acquisition', 'buy'],
        kind: 'sheet',
        ownerOnly: true,
      },
      {
        id: 'vendor',
        label: 'Add Vendor',
        description: 'Add an external clinic supplier',
        icon: Store,
        keywords: ['vendor', 'supplier', 'merchant'],
        kind: 'sheet',
        ownerOnly: true,
      },
      {
        id: 'account',
        label: 'Add Clinic Account',
        description: 'Create a named clinic balance',
        icon: WalletCards,
        keywords: ['account', 'clinic account', 'balance', 'cash', 'fund'],
        kind: 'sheet',
        ownerOnly: true,
      },
      {
        id: 'bank-account',
        label: 'Add Bank Account',
        description: 'Configure a receiving bank',
        icon: Landmark,
        keywords: ['bank', 'payment method', 'receiving', 'billing'],
        kind: 'sheet',
        ownerOnly: true,
      },
    ],
  },
  {
    id: 'physical-asset',
    label: 'Physical Asset',
    items: [
      {
        id: 'stock',
        label: 'Add Stock',
        description: 'Add a supply item to inventory',
        icon: PillBottle,
        keywords: ['stock', 'inventory', 'medicine', 'consumable'],
        kind: 'route',
        to: '/stocks/new',
        ownerOnly: true,
      },
      {
        id: 'stock-order',
        label: 'Add Stock Order',
        description: 'Order restock from a vendor',
        icon: PackagePlus,
        keywords: ['stock order', 'restock', 'order', 'supply order'],
        kind: 'route',
        to: '/stocks/orders/new',
        ownerOnly: true,
      },
      {
        id: 'peripheral',
        label: 'Add Peripheral',
        description: 'Register clinic equipment',
        icon: Wrench,
        keywords: ['peripheral', 'equipment', 'drill', 'scaler', 'device'],
        kind: 'route',
        to: '/peripherals/inventory/new',
        ownerOnly: true,
      },
      {
        id: 'peripheral-set',
        label: 'Add Peripheral Set',
        description: 'Configure a bookable set',
        icon: Layers,
        keywords: ['peripheral set', 'chair', 'room', 'station', 'set'],
        kind: 'route',
        to: '/peripherals/peripheral-sets/new',
        ownerOnly: true,
      },
    ],
  },
];

export const GLOBAL_SEARCH_PAGES: readonly GlobalSearchPage[] = [
  {
    id: 'page-dashboard',
    label: 'Dashboard',
    section: 'Overview',
    to: '/dashboard',
    icon: LayoutDashboard,
    keywords: ['dashboard', 'home', 'overview', 'metrics'],
  },
  {
    id: 'page-reservations',
    label: 'Reservations',
    section: 'Clinic',
    to: '/reservations',
    icon: CalendarCheck,
    keywords: ['reservations', 'calendar', 'appointments', 'schedule'],
    ownerOnly: true,
  },
  {
    id: 'page-patients',
    label: 'Patients',
    section: 'Clinic',
    to: '/patients',
    icon: CircleUserRound,
    keywords: ['patients', 'records', 'odontogram', 'checkup'],
    ownerOnly: true,
  },
  {
    id: 'page-treatments',
    label: 'Treatments',
    section: 'Clinic',
    to: '/treatments',
    icon: Stethoscope,
    keywords: ['treatments', 'services', 'procedures', 'pricing'],
    ownerOnly: true,
  },
  {
    id: 'page-staff',
    label: 'Staff List',
    section: 'Clinic',
    to: '/staff-list',
    icon: UsersRound,
    keywords: ['staff', 'doctors', 'dentists', 'employees', 'team'],
    ownerOnly: true,
  },
  {
    id: 'page-accounts',
    label: 'Accounts',
    section: 'Finance',
    to: '/accounts',
    icon: WalletCards,
    keywords: ['accounts', 'clinic accounts', 'balances', 'transfers'],
    ownerOnly: true,
  },
  {
    id: 'page-sales',
    label: 'Sales',
    section: 'Finance',
    to: '/sales',
    icon: ChartColumnBig,
    keywords: ['sales', 'bills', 'billing', 'payments', 'revenue'],
    ownerOnly: true,
  },
  {
    id: 'page-expenses',
    label: 'Expenses',
    section: 'Finance',
    to: '/expenses',
    icon: ReceiptText,
    keywords: ['expenses', 'overhead', 'costs', 'bills'],
    ownerOnly: true,
  },
  {
    id: 'page-purchases',
    label: 'Purchases',
    section: 'Finance',
    to: '/purchases',
    icon: ShoppingCart,
    keywords: ['purchases', 'vendors', 'orders', 'supplies'],
    ownerOnly: true,
  },
  {
    id: 'page-payment-methods',
    label: 'Payment Methods',
    section: 'Finance',
    to: '/payment-methods',
    icon: CreditCard,
    keywords: ['payment methods', 'cash', 'bank accounts'],
    ownerOnly: true,
  },
  {
    id: 'page-stocks',
    label: 'Stocks',
    section: 'Physical Asset',
    to: '/stocks',
    icon: PillBottle,
    keywords: ['stocks', 'inventory', 'supplies', 'orders'],
    ownerOnly: true,
  },
  {
    id: 'page-peripherals',
    label: 'Peripherals',
    section: 'Physical Asset',
    to: '/peripherals',
    icon: Wrench,
    keywords: ['peripherals', 'peripheral sets', 'equipment', 'units'],
    ownerOnly: true,
  },
  {
    id: 'page-reports',
    label: 'Reports',
    section: 'Analytics',
    to: '/reports',
    icon: FileChartColumnIncreasing,
    keywords: ['reports', 'analytics', 'export', 'pdf', 'excel'],
  },
];

const hasOwnerAccess = (role: MemberRole) =>
  role === 'owner' || role === 'admin';

export const getVisibleGlobalAddGroups = (
  role: MemberRole,
): GlobalAddGroup[] => {
  const isOwner = hasOwnerAccess(role);

  const visibleGroups: GlobalAddGroup[] = [];

  for (const group of GLOBAL_ADD_GROUPS) {
    const items = group.items.filter((item) => !item.ownerOnly || isOwner);

    if (items.length > 0) {
      visibleGroups.push({ ...group, items });
    }
  }

  return visibleGroups;
};

export const getVisibleSearchPages = (role: MemberRole): GlobalSearchPage[] => {
  const isOwner = hasOwnerAccess(role);

  return GLOBAL_SEARCH_PAGES.filter((page) => !page.ownerOnly || isOwner);
};

export const isSheetAddAction = (
  action: GlobalAddAction,
): action is GlobalAddAction & { id: GlobalAddSheetActionId } =>
  action.kind === 'sheet';

export const matchesSearchQuery = (
  query: string,
  label: string,
  keywords: readonly string[],
  secondary = '',
): boolean => scoreSearchableFields(query, label, keywords, secondary) > 0;

export const filterAndRankSearchPages = (
  pages: readonly GlobalSearchPage[],
  query: string,
): GlobalSearchPage[] => {
  if (!query.trim()) {
    return [...pages];
  }

  const scored: { item: GlobalSearchPage; score: number }[] = [];

  for (const page of pages) {
    const score = scoreSearchableFields(
      query,
      page.label,
      page.keywords,
      page.section,
    );

    if (score > 0) {
      scored.push({ item: page, score });
    }
  }

  scored.sort((a, b) => b.score - a.score);

  return scored.map((entry) => entry.item);
};

export const filterAndRankAddActions = (
  actions: readonly GlobalAddAction[],
  query: string,
): GlobalAddAction[] => {
  if (!query.trim()) {
    return [...actions];
  }

  const scored: { item: GlobalAddAction; score: number }[] = [];

  for (const action of actions) {
    const score = scoreSearchableFields(
      query,
      action.label,
      action.keywords,
      action.description,
    );

    if (score > 0) {
      scored.push({ item: action, score });
    }
  }

  scored.sort((a, b) => b.score - a.score);

  return scored.map((entry) => entry.item);
};
