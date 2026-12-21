import { cn } from '@repo/ui/lib/utils';
import * as motion from 'motion/react-client';
import React from 'react';
import { useContextSelector } from 'use-context-selector';

import { NavigationTabsContext } from './navigation-tabs-context';

type Props = {
  className?: string;
  value: string;
  animated?: boolean;
  children: React.ReactNode;
};

const TabContent: React.FC<Props> = ({
  value,
  children,
  className,
  animated,
}) => {
  const isSelected = useContextSelector(NavigationTabsContext, (state) => {
    const selectedTab = state?.selectedTab;
    const currentTab = state?.tabs.find((item) => item.value === value);

    return currentTab?.value === selectedTab;
  });

  if (isSelected) {
    if (animated) {
      return (
        <motion.div
          key={value || 'empty'}
          initial={{ y: 5, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -5, opacity: 0 }}
          transition={{ duration: 0.1 }}
          className="flex-1"
        >
          {children}
        </motion.div>
      );
    }

    return <div className={cn('px-5 py-2', className)}>{children}</div>;
  }

  return null;
};

TabContent.displayName = 'NavigationTabsContent';

export default TabContent;
