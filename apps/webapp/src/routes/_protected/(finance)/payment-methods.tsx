import { createFileRoute } from '@tanstack/react-router';

import PaymentMethods from '@/features/payment-methods/PaymentMethods';

export const Route = createFileRoute('/_protected/(finance)/payment-methods')({
  component: PaymentMethods,
});
