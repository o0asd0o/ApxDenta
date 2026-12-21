import type React from 'react';
import { createContext } from 'use-context-selector';

export type TabType = {
  value: string;
  label: React.ReactNode | null;
  width: number;
  left: number;
};

export const NavigationTabsContext = createContext<{
  tabs: TabType[];
  selectedTab: string | null;
  setSelectedTab: (tab: string) => void;
  registerTab: (tab: TabType) => void;
} | null>(null);
