import {
  List,
  ListItem,
  Root,
  TabContent,
} from '@/components/tabs/NavigationTabs';
import { parseAsStringEnum, useQueryState } from 'nuqs';
import type React from 'react';
import Inventory from './components/Inventory';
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
          <Inventory />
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
