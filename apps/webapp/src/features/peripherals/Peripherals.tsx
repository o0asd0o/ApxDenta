import {
  Outlet,
  useChildMatches,
  useNavigate,
  useSearch,
} from '@tanstack/react-router';
import type React from 'react';

import { Root } from '@/components/tabs/NavigationTabs';

import Inventory from './components/Inventory';
import PeripheralSets from './components/PeripheralSets';

const Peripherals: React.FC = () => {
  const child = useChildMatches({ select: (matches) => matches[0]?.routeId });
  const navigate = useNavigate();
  const tab = useSearch({ strict: false, select: (search) => search.tab });

  const isSetEditor =
    child === '/_protected/(physical-asset)/peripherals/peripheral-sets/new' ||
    child ===
      '/_protected/(physical-asset)/peripherals/peripheral-sets/$peripheralSetId/edit';

  if (!isSetEditor && child !== '/_protected/(physical-asset)/peripherals/')
    return <Outlet />;

  const activeTab =
    isSetEditor || tab === 'peripheral-sets' ? 'peripheral-sets' : 'inventory';

  return (
    <>
      <Root
        key={activeTab}
        defaultValue={activeTab}
        onChangeTab={(next) =>
          void navigate({
            to: '/peripherals',
            search: next === 'peripheral-sets' ? { tab: next } : {},
            replace: true,
          })
        }
      >
        {activeTab === 'peripheral-sets' ? <PeripheralSets /> : <Inventory />}
      </Root>
      <Outlet />
    </>
  );
};

export default Peripherals;
