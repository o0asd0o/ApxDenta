import { Tabs, TabsList, TabsTrigger } from '@repo/ui/components';
import type React from 'react';

import { cn } from '@/lib/utils';

type Props<T> = {
  ariaLabel?: string;
  activationMode?: 'automatic' | 'manual';
  className?: string;
  tabs: { value: T; label: React.JSX.Element }[];
  selectedTab: T;
  defaultSelectedTab?: T;
  onChangeTab: (value: T) => void;
};

const pillTabs = <T extends string>({
  ariaLabel,
  activationMode,
  className,
  selectedTab,
  defaultSelectedTab,
  onChangeTab,
  tabs,
}: Props<T>) => {
  return (
    <Tabs
      activationMode={activationMode}
      defaultValue={defaultSelectedTab}
      onValueChange={(value) => onChangeTab(value as T)}
      value={selectedTab}
    >
      <TabsList
        aria-label={ariaLabel}
        className={cn(
          'grid grid-cols-2 rounded-sm [&>button]:rounded-sm',
          className,
        )}
      >
        {tabs.map((tab) => (
          <TabsTrigger key={tab.value} value={tab.value}>
            {tab.label}
          </TabsTrigger>
        ))}
      </TabsList>
    </Tabs>
  );
};

const PillTabs = pillTabs;

export default PillTabs;
