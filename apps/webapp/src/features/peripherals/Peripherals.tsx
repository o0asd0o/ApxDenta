import {
  List,
  ListItem,
  Root,
  TabContent,
} from '@/components/tabs/NavigationTabs';
import { parseAsStringEnum, useQueryState } from 'nuqs';
import type React from 'react';
import { PeripheralsTabShell } from './components/PeripheralsTabShell';

const peripheralTabs: Array<'inventory' | 'peripheral-sets'> = [
  'inventory',
  'peripheral-sets',
];

const tabParser = parseAsStringEnum(peripheralTabs).withDefault('inventory');

const Peripherals: React.FC = () => {
  const [tab, setTab] = useQueryState('tab', tabParser);

  return (
    <div className="flex h-full flex-col">
      <Root
        defaultValue={tab}
        onChangeTab={(nextTab) =>
          setTab(nextTab === 'peripheral-sets' ? nextTab : 'inventory')
        }
      >
        <List>
          <ListItem value="inventory">Inventory</ListItem>
          <ListItem value="peripheral-sets">Peripheral Sets</ListItem>
        </List>

        <TabContent value="inventory" className="flex flex-1 flex-col gap-5 py-5">
          <PeripheralsTabShell
            eyebrow="Inventory"
            title="Track every Peripheral product before wiring the full grid"
            description="This route now owns the inventory list surface, routed create flow, and edit entrypoint. Table data, filters, and row actions land in the next implementation tasks."
            actionLabel="New Peripheral"
            actionTo="/peripherals/inventory/new"
            highlights={[
              'Dedicated routed create page for product + unit setup',
              'Dedicated routed edit page per Peripheral product',
              'Tab URL stays synced with /peripherals via ?tab=inventory',
            ]}
          />
        </TabContent>

        <TabContent
          value="peripheral-sets"
          className="flex flex-1 flex-col gap-5 py-5"
        >
          <PeripheralsTabShell
            eyebrow="Peripheral Sets"
            title="Keep the schedulable PeripheralSet surface separate from inventory"
            description="This tab is the routed management home for bookable PeripheralSet records. The list, assignment visibility, and archive actions stay for the next focused UI tasks."
            actionLabel="New Peripheral Set"
            actionTo="/peripherals/peripheral-sets/new"
            highlights={[
              'Dedicated routed create page for PeripheralSet setup',
              'Dedicated routed edit page per managed PeripheralSet',
              'PeripheralSet remains the reservation conflict boundary',
            ]}
          />
        </TabContent>
      </Root>
    </div>
  );
};

export default Peripherals;
