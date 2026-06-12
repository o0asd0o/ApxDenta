import { protectedProcedure, router } from '../../trpc';
import * as createReservation from './handlers/create-reservation';
import * as getAllReservations from './handlers/get-all-reservations';
import * as getReservation from './handlers/get-reservation';
import * as rescheduleReservation from './handlers/reschedule-reservation';

const reservations = router({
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
