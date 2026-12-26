import type { GlobalSearchGroup } from '@repo/schemas';

import type { DatabaseInstance } from '@/db';

import {
  type EntitySearchParams,
  searchPatients,
  searchReservations,
  searchStaffByType,
  searchTreatments,
} from './search-clinic.query';
import {
  searchBills,
  searchClinicAccounts,
  searchExpenses,
  searchPaymentMethods,
  searchPurchases,
  searchVendors,
} from './search-finance.query';
import { normalizeSearchQuery } from './search-matcher';
import {
  searchPeripheralSets,
  searchPeripherals,
  searchStockOrders,
  searchStocks,
} from './search-physical-assets.query';

export type GlobalSearchQueryParams = {
  db: DatabaseInstance;
  organizationId: string;
  query: string;
  limitPerGroup: number;
  canViewOwnerEntities: boolean;
  canBill: boolean;
};

export const executeGlobalSearch = async (
  params: GlobalSearchQueryParams,
): Promise<GlobalSearchGroup[]> => {
  const term = normalizeSearchQuery(params.query);

  if (!term) {
    return [];
  }

  const searchParams: EntitySearchParams = {
    db: params.db,
    organizationId: params.organizationId,
    term,
    limit: params.limitPerGroup,
  };

  const clinicPromise = Promise.all([
    searchPatients(searchParams),
    params.canViewOwnerEntities
      ? searchStaffByType(searchParams, 'DOCTOR')
      : [],
    params.canViewOwnerEntities ? searchStaffByType(searchParams, 'STAFF') : [],
    searchReservations(searchParams),
    searchTreatments(searchParams, params.canBill),
  ]);

  const ownerPromise = params.canBill
    ? Promise.all([
        searchBills(searchParams),
        searchStocks(searchParams),
        searchStockOrders(searchParams),
        searchPeripherals(searchParams),
        searchPeripheralSets(searchParams),
        params.canViewOwnerEntities ? searchExpenses(searchParams) : [],
        params.canViewOwnerEntities ? searchPurchases(searchParams) : [],
        params.canViewOwnerEntities ? searchVendors(searchParams) : [],
        params.canViewOwnerEntities ? searchClinicAccounts(searchParams) : [],
        searchPaymentMethods(searchParams),
      ])
    : Promise.resolve(null);

  const [clinicResults, ownerResults] = await Promise.all([
    clinicPromise,
    ownerPromise,
  ]);

  const [patients, doctors, staff, reservations, treatments] = clinicResults;

  const candidateGroups: GlobalSearchGroup[] = [
    { id: 'patients', heading: 'Patients', kind: 'patient', items: patients },
    { id: 'doctors', heading: 'Doctors', kind: 'doctor', items: doctors },
    { id: 'staff', heading: 'Staff', kind: 'staff', items: staff },
  ];

  if (ownerResults) {
    const [
      bills,
      stocks,
      stockOrders,
      peripherals,
      peripheralSets,
      expenses,
      purchases,
      vendors,
      clinicAccounts,
      paymentMethods,
    ] = ownerResults;

    candidateGroups.push(
      { id: 'bills', heading: 'Bills', kind: 'bill', items: bills },
      {
        id: 'reservations',
        heading: 'Reservations',
        kind: 'reservation',
        items: reservations,
      },
      {
        id: 'treatments',
        heading: 'Treatments',
        kind: 'treatment',
        items: treatments,
      },
      { id: 'stocks', heading: 'Stocks', kind: 'stock', items: stocks },
      {
        id: 'stock-orders',
        heading: 'Stock Orders',
        kind: 'stockOrder',
        items: stockOrders,
      },
      {
        id: 'peripherals',
        heading: 'Peripherals',
        kind: 'peripheral',
        items: peripherals,
      },
      {
        id: 'peripheral-sets',
        heading: 'Peripheral Sets',
        kind: 'peripheralSet',
        items: peripheralSets,
      },
      { id: 'expenses', heading: 'Expenses', kind: 'expense', items: expenses },
      {
        id: 'purchases',
        heading: 'Purchases',
        kind: 'purchase',
        items: purchases,
      },
      { id: 'vendors', heading: 'Vendors', kind: 'vendor', items: vendors },
      {
        id: 'clinic-accounts',
        heading: 'Clinic Accounts',
        kind: 'clinicAccount',
        items: clinicAccounts,
      },
      {
        id: 'payment-methods',
        heading: 'Payment Methods',
        kind: 'paymentMethod',
        items: paymentMethods,
      },
    );
  } else {
    candidateGroups.push(
      {
        id: 'reservations',
        heading: 'Reservations',
        kind: 'reservation',
        items: reservations,
      },
      {
        id: 'treatments',
        heading: 'Treatments',
        kind: 'treatment',
        items: treatments,
      },
    );
  }

  return candidateGroups.filter((group) => group.items.length > 0);
};
