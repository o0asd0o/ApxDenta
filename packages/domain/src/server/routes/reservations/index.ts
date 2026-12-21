import { protectedProcedure, router } from '../../trpc';
import * as createReservation from './handlers/create-reservation';
import * as getAllReservations from './handlers/get-all-reservations';
import * as getMedicalCheckup from './handlers/get-medical-checkup';
import * as getReservation from './handlers/get-reservation';
import * as rescheduleReservation from './handlers/reschedule-reservation';
import * as saveCheckupDraft from './handlers/save-checkup-draft';
import * as saveMedicalCheckup from './handlers/save-medical-checkup';
import * as updateReservationDetails from './handlers/update-reservation-details';

const reservations = router({
  saveCheckupDraft: protectedProcedure
    .input(saveCheckupDraft.inputSchema)
    .mutation(saveCheckupDraft.handler),
  updateReservationDetails: protectedProcedure
    .input(updateReservationDetails.inputSchema)
    .mutation(updateReservationDetails.handler),
  getMedicalCheckup: protectedProcedure
    .input(getMedicalCheckup.inputSchema)
    .query(getMedicalCheckup.handler),
  saveMedicalCheckup: protectedProcedure
    .input(saveMedicalCheckup.inputSchema)
    .mutation(saveMedicalCheckup.handler),
  createReservation: protectedProcedure
    .input(createReservation.inputSchema)
    .mutation(createReservation.handler),
  getAllReservations: protectedProcedure
    .input(getAllReservations.inputSchema)
    .query(getAllReservations.handler),
  getReservation: protectedProcedure
    .input(getReservation.inputSchema)
    .query(getReservation.handler),
  rescheduleReservation: protectedProcedure
    .input(rescheduleReservation.inputSchema)
    .mutation(rescheduleReservation.handler),
});

export default reservations;
