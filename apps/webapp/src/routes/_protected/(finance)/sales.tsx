import { createFileRoute } from '@tanstack/react-router';

import UnderDevelopment from '@/components/UnderDevelopment';

export const Route = createFileRoute('/_protected/(finance)/sales')({
  component: UnderDevelopment,
});
