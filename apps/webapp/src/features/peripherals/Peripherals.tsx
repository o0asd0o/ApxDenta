import {
  List,
  ListItem,
  Root,
  TabContent,
} from '@/components/tabs/NavigationTabs';
import { parseAsStringEnum, useQueryState } from 'nuqs';
import type React from 'react';
import Inventory from './components/Inventory';
import PeripheralSets from './components/PeripheralSets';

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
          <PeripheralSets />
        </TabContent>
      </Root>
    </div>
  );
};

export default Peripherals;
