import { produce } from 'immer';
import React, { useCallback, useState } from 'react';

import { NavigationTabsContext, type TabType } from './navigation-tabs-context';

type Props = {
  children: React.ReactNode;
  defaultValue?: string;
  onChangeTab?: (tab: string | null) => void;
};

const Root: React.FC<Props> = ({ children, defaultValue, onChangeTab }) => {
  const [tabs, setTabs] = useState<TabType[]>([]);
  const [selectedTab, setTab] = useState<string | null>(defaultValue || null);

  const setSelectedTab = (tab: string | null) => {
    setTab(tab);
    onChangeTab?.(tab);
  };

  const registerTab = useCallback((params: TabType) => {
    setTabs(
      produce((draft) => {
        if (draft.find((item) => item.value === params.value)) return;
        draft.push(params);
      }),
    );
  }, []);

  return (
    <NavigationTabsContext.Provider
      value={{
        selectedTab,
        setSelectedTab,
        tabs: tabs,
        registerTab,
      }}
    >
      {children}
    </NavigationTabsContext.Provider>
  );
};

Root.displayName = 'NavigationTabsRoot';

export default Root;
