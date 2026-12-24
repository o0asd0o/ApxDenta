import { protectedProcedure, router } from '@/server/trpc';

import * as getAccess from './handlers/get-access';
import * as getClinicalReport from './handlers/get-clinical-report';
import * as getClinicalTreatments from './handlers/get-clinical-treatments';
import * as getFinancialLedger from './handlers/get-financial-ledger';
import * as getFinancialReport from './handlers/get-financial-report';
import * as getInventoryReport from './handlers/get-inventory-report';
import * as getInventoryStocks from './handlers/get-inventory-stocks';
import * as getPatientsRegistry from './handlers/get-patients-registry';
import * as getPatientsReport from './handlers/get-patients-report';
import * as getProviderDoctors from './handlers/get-provider-doctors';
import * as getProvidersReport from './handlers/get-providers-report';

const reports = router({
  getAccess: protectedProcedure
    .input(getAccess.inputSchema)
    .query(getAccess.handler),
  getClinical: protectedProcedure
    .input(getClinicalReport.inputSchema)
    .query(getClinicalReport.handler),
  getClinicalTreatments: protectedProcedure
    .input(getClinicalTreatments.inputSchema)
    .query(getClinicalTreatments.handler),
  getPatients: protectedProcedure
    .input(getPatientsReport.inputSchema)
    .query(getPatientsReport.handler),
  getPatientsRegistry: protectedProcedure
    .input(getPatientsRegistry.inputSchema)
    .query(getPatientsRegistry.handler),
  getProviders: protectedProcedure
    .input(getProvidersReport.inputSchema)
    .query(getProvidersReport.handler),
  getProviderDoctors: protectedProcedure
    .input(getProviderDoctors.inputSchema)
    .query(getProviderDoctors.handler),
  getFinancial: protectedProcedure
    .input(getFinancialReport.inputSchema)
    .query(getFinancialReport.handler),
  getFinancialLedger: protectedProcedure
    .input(getFinancialLedger.inputSchema)
    .query(getFinancialLedger.handler),
  getInventory: protectedProcedure
    .input(getInventoryReport.inputSchema)
    .query(getInventoryReport.handler),
  getInventoryStocks: protectedProcedure
    .input(getInventoryStocks.inputSchema)
    .query(getInventoryStocks.handler),
});

export default reports;
