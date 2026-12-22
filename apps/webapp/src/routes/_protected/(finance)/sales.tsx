import { createFileRoute } from '@tanstack/react-router';

import Sales from '@/features/sales/Sales';

export const Route = createFileRoute('/_protected/(finance)/sales')({
  component: Sales,
});
