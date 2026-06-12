import { PeripheralsFormPageShell } from '@/features/peripherals/components/PeripheralsFormPageShell';
import { createFileRoute } from '@tanstack/react-router';

const PeripheralSetCreatePage = () => {
  return (
    <PeripheralsFormPageShell
      sectionLabel="Peripheral Sets"
      title="Create Peripheral Set"
      description="This dedicated route is ready for the PeripheralSet create form. The assignment selectors and submit workflow intentionally follow in Task 10."
      mode="create"
    />
  );
};

export const Route = createFileRoute(
  '/_protected/(physical-asset)/peripherals/peripheral-sets/new',
)({
  component: PeripheralSetCreatePage,
});
