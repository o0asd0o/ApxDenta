import { createFileRoute } from '@tanstack/react-router';

import TreatmentList from '@/features/treatments/TreatmentList';

export const Route = createFileRoute('/_protected/(clinic)/treatments/')({
  component: TreatmentList,
});
