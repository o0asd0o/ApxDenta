import { List, ListItem } from '@/components/tabs/NavigationTabs';
import type { ReactNode } from 'react';

export function PeripheralsTabShell({
  summary,
  children,
}: { summary: ReactNode; children: ReactNode }) {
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
}
