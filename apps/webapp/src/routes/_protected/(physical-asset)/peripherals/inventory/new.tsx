import { PeripheralsFormPageShell } from '@/features/peripherals/components/PeripheralsFormPageShell';
import { createFileRoute } from '@tanstack/react-router';

const InventoryCreatePage = () => {
  return (
    <PeripheralsFormPageShell
      sectionLabel="Inventory"
      title="Create Peripheral"
      description="Set up the routed create page for a new Peripheral product and its assignable units. The actual form fields and submit flow are intentionally deferred to the next task."
      mode="create"
    />
  );
};

export const Route = createFileRoute(
  '/_protected/(physical-asset)/peripherals/inventory/new',
)({
  component: InventoryCreatePage,
});
