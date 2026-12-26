import { requirePermission, router } from '@/server/trpc';

import * as archiveTreatment from './handlers/archive-treatments';
import * as createTreatment from './handlers/create-treatment';
import * as duplicateTreatment from './handlers/duplicate-treatment';
import * as getAllTreatments from './handlers/get-all-treatments';
import * as getReservationTreatmentOptions from './handlers/get-reservation-treatment-options';
import * as getTotalTreatments from './handlers/get-total-treatments';
import * as getTreatment from './handlers/get-treatment';
import * as getTreatmentRatings from './handlers/get-treatment-ratings';
import * as getTreatmentReviews from './handlers/get-treatment-reviews';
import * as updateTreatment from './handlers/update-treatment';

const clinicProcedure = requirePermission('clinic');
const treatmentsManageProcedure = requirePermission('treatmentsManage');

const treatments = router({
  createTreatment: treatmentsManageProcedure
    .input(createTreatment.inputSchema)
    .mutation(createTreatment.handler),
  updateTreatment: treatmentsManageProcedure
    .input(updateTreatment.inputSchema)
    .mutation(updateTreatment.handler),
  duplicateTreatment: treatmentsManageProcedure
    .input(duplicateTreatment.inputSchema)
    .mutation(duplicateTreatment.handler),
  getAllTreatments: clinicProcedure
    .input(getAllTreatments.inputSchema)
    .query(getAllTreatments.handler),
  getTreatment: clinicProcedure
    .input(getTreatment.inputSchema)
    .query(getTreatment.handler),
  getTotalTreatments: clinicProcedure
    .input(getTotalTreatments.inputSchema)
    .query(getTotalTreatments.handler),
  archiveTreatment: treatmentsManageProcedure
    .input(archiveTreatment.inputSchema)
    .mutation(archiveTreatment.handler),
  getTreatmentRatings: clinicProcedure
    .input(getTreatmentRatings.inputSchema)
    .query(getTreatmentRatings.handler),
  getTreatmentReviews: clinicProcedure
    .input(getTreatmentReviews.inputSchema)
    .query(getTreatmentReviews.handler),
  getReservationTreatmentOptions: clinicProcedure
    .input(getReservationTreatmentOptions.inputSchema)
    .query(getReservationTreatmentOptions.handler),
});

export default treatments;
