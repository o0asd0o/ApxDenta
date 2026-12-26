import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';

import Reservations from '@/features/reservations/Reservations';

export const Route = createFileRoute('/_protected/(clinic)/reservations')({
  validateSearch: z.object({
    patientId: z.string().optional(),
    date: z.string().optional(),
    reservationId: z.string().optional(),
    resume: z.string().optional(),
    doctorId: z.string().optional(),
  }),
  component: Reservations,
});
