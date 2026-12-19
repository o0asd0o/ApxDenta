import PaymentMethods from '@/features/payment-methods/PaymentMethods';
import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute('/_protected/(finance)/payment-methods')({
  component: PaymentMethods,
});
