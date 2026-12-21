import { createFileRoute } from '@tanstack/react-router';
import { z } from 'zod';

import ViewPatientPage from '@/features/patients/view/ViewPatientPage';

export const Route = createFileRoute(
  '/_protected/(clinic)/patients/$patientId',
)({
  params: z.object({ patientId: z.string().min(1) }),
  loader: async ({ context, params }) => {
    if (context.trpc) {
      await context.queryClient.ensureQueryData({
        ...context.trpc.patients.getPatient.queryOptions(params),
        revalidateIfStale: true,
      });
    }
  },
  component: ViewPatientPage,
});
