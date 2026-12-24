import { Button, useSidebar } from '@repo/ui/components';
import { MenuIcon } from 'lucide-react';
import type React from 'react';

import { cn } from '@/lib/utils';

export const HeaderSidebarTrigger: React.FC = () => {
  const { toggleSidebar } = useSidebar();

  return (
    <Button
      type="button"
      data-sidebar="trigger"
      data-slot="sidebar-trigger"
      variant="ghost"
      className={cn('size-11 p-0 flex md:hidden')}
      onClick={toggleSidebar}
    >
      <MenuIcon aria-hidden="true" />
      <span className="sr-only">Toggle Sidebar</span>
    </Button>
  );
};

export default HeaderSidebarTrigger;
