import Reservations from '@/features/reservations/Reservations';
import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/_protected/(clinic)/reservations')({
  validateSearch: (search): { patientId?: string } => ({
    patientId:
      typeof search.patientId === 'string' ? search.patientId : undefined,
  }),
  component: Reservations,
});
