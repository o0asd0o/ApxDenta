import type React from 'react';
import type { ReactNode } from 'react';

import { List, ListItem } from '@/components/tabs/NavigationTabs';

type Props = {
  summary: ReactNode;
  children: ReactNode;
};

export const PeripheralsTabShell: React.FC<Props> = ({ summary, children }) => {
  return (
    <>
      {summary}
      <List className="sm:pl-1">
        <ListItem value="inventory">Inventory</ListItem>
        <ListItem value="peripheral-sets">Peripheral Sets</ListItem>
      </List>
      <div className="flex flex-col gap-5 p-5 sm:px-6">{children}</div>
    </>
  );
};

export default PeripheralsTabShell;
