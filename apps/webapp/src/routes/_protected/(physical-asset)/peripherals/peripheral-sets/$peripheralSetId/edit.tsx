import { createFileRoute } from '@tanstack/react-router';
import z from 'zod';

import { PeripheralSetForm } from '@/features/peripherals/components/PeripheralSetForm';

export const Route = createFileRoute(
  '/_protected/(physical-asset)/peripherals/peripheral-sets/$peripheralSetId/edit',
)({
  params: z.object({ peripheralSetId: z.string().uuid() }),
  component: EditSet,
});

function EditSet() {
  const { peripheralSetId } = Route.useParams();

  return <PeripheralSetForm key={peripheralSetId} setId={peripheralSetId} />;
}
