import { cn } from '@repo/ui/lib/utils';
import React, { useLayoutEffect, useRef } from 'react';
import { useContextSelector } from 'use-context-selector';

import { NavigationTabsContext } from './navigation-tabs-context';

type Props = {
  value: string;
  children: React.ReactNode;
  className?: string;
};

const ListItem: React.FC<Props> = ({ value, children, className }) => {
  const { setSelected, registerTab } = useContextSelector(
    NavigationTabsContext,
    (state) => ({
      setSelected: state?.setSelectedTab,
      registerTab: state?.registerTab,
    }),
  );

  const isSelected = useContextSelector(NavigationTabsContext, (state) => {
    const selectedTab = state?.selectedTab;
    const currentTab = state?.tabs.find((item) => item.value === value);

    return currentTab?.value === selectedTab;
  });

  const ref = useRef<HTMLButtonElement>(null);

  useLayoutEffect(() => {
    const w = ref.current?.offsetWidth;
    const l = ref.current?.offsetLeft;

    const computedStyle = getComputedStyle(ref.current as Element);

    const pl = Number.parseFloat(computedStyle.paddingLeft);
    const pr = Number.parseFloat(computedStyle.paddingRight);

    const width = (w ?? 0) - (pl + pr);
    const left = (l ?? 0) + pl;

    registerTab?.({
      value,
      label: children,
      width: width,
      left: left,
    });
  }, []);

  return (
    <li
      key={value}
      data-value={value}
      className={cn(
        'whitespace-nowrap text-sm font-medium text-[#b5b8b4] transition-colors duration-200 ease-out hover:text-primary/60',
        isSelected && 'text-primary!',
        className,
      )}
    >
      <button
        ref={ref}
        aria-pressed={isSelected}
        className="py-3 px-5"
        type="button"
        onClick={() => setSelected?.(value)}
      >
        {children}
      </button>
    </li>
  );
};

ListItem.displayName = 'NavigationTabsListItem';

export default ListItem;
