import { useSidebar } from '@repo/ui/components';
import type React from 'react';

import { ApxDentaIcon } from '@/components/ApxDentaIcon';
import { cn } from '@/lib/utils';

export const SideBarLogo: React.FC = () => {
  const { state, isMobile } = useSidebar();

  return (
    <div
      className={cn(
        'flex items-center gap-2 pt-2 pb-2 ml-1 transition duration-200 ease-in-out',
        state === 'collapsed' && !isMobile && 'translate-x-1',
      )}
    >
      <ApxDentaIcon className="size-6 shrink-0" />
      {(state === 'expanded' || isMobile) && (
        <h2 className="text-base font-semibold tracking-[-0.025em] text-slate-900">
          <span className="text-primary font-bold">Apx</span>Denta
        </h2>
      )}
    </div>
  );
};

export default SideBarLogo;
