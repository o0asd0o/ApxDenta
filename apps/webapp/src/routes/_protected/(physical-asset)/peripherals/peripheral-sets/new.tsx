import { createFileRoute } from '@tanstack/react-router';

import { PeripheralSetForm } from '@/features/peripherals/components/PeripheralSetForm';

export const Route = createFileRoute(
  '/_protected/(physical-asset)/peripherals/peripheral-sets/new',
)({
  component: PeripheralSetForm,
});
