import { SidebarTrigger, useSidebar } from '@repo/ui/components';
import type React from 'react';

import { cn } from '@/lib/utils';

export const SideTrigger: React.FC = () => {
  const { open, openMobile } = useSidebar();

  const closed = !(open || openMobile);

  return (
    <SidebarTrigger
      className={cn(
        'absolute right-[-14px] top-[23px] rounded-full border border-border bg-background',
        closed && 'rotate-180',
      )}
    />
  );
};

export default SideTrigger;
