import { createFileRoute } from '@tanstack/react-router';

import { redirectToPatientPortal } from '@/lib/patient-portal';

export const Route = createFileRoute('/portal/$page')({
  beforeLoad: redirectToPatientPortal,
});
