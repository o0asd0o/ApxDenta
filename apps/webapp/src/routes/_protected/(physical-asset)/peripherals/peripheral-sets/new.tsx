import { PeripheralSetForm } from '@/features/peripherals/components/PeripheralSetForm';
import { createFileRoute } from '@tanstack/react-router';

export const Route = createFileRoute(
  '/_protected/(physical-asset)/peripherals/peripheral-sets/new',
)({
  component: PeripheralSetForm,
});
