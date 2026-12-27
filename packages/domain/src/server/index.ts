import type { AuthInstance } from '@/auth/auth-server';
import type { DatabaseInstance } from '@/db/client';

import components from './routes/_aux/components';
import dayOff from './routes/_aux/day-off';
import files from './routes/_aux/files';
import specialistRecord from './routes/_aux/specialists-record';
import assets from './routes/assets';
import billing from './routes/billing';
import dashboard from './routes/dashboard';
import expenses from './routes/expenses';
import { materializeDueRecurringExpenses } from './routes/expenses/handlers/db-operations/commands/recurring-expense.command';
import notifications from './routes/notifications';
import patients from './routes/patient';
import paymentMethods from './routes/payment-methods';
import peripherals from './routes/peripherals';
import portal from './routes/portal';
import purchases from './routes/purchases';
import reports from './routes/reports';
import reservations from './routes/reservations';
import search from './routes/search';
import staffs from './routes/staff';
import stocks from './routes/stocks';
import treatments from './routes/treatments';
import { createTRPCContext as createTRPCContextInternal, router } from './trpc';

type ApiType = {
  auth: AuthInstance;
  patientPortalOrigin?: string;
  db: DatabaseInstance;
};

const routes = {
  assets,
  billing,
  dashboard,
  expenses,
  notifications,
  patients,
  paymentMethods,
  peripherals,
  portal,
  purchases,
  reports,
  reservations,
  search,
  staffs,
  stocks,
  treatments,

  files,
  dayOff,
  components,
  specialistRecord,
};

export type ApiInstance = ReturnType<typeof createApi>;

export const createApi = ({ auth, db, patientPortalOrigin }: ApiType) => {
  return {
    trpcRouter: router(routes),
    createTRPCContext: ({
      headers,
      resHeaders,
    }: {
      headers: Headers;
      resHeaders?: Headers;
    }) => {
      return createTRPCContextInternal({
        auth: headers.get('origin') === patientPortalOrigin ? null : auth,
        db,
        headers,
        resHeaders,
      });
    },
    materializeDueRecurringExpenses: (asOf?: Date) => {
      return materializeDueRecurringExpenses(db, { asOf });
    },
  };
};

const appRouter = router(routes);

export default appRouter;

export type AppRouter = typeof appRouter;
