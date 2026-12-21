import { cn } from '@repo/ui/lib/utils';
import React, { type CSSProperties, useEffect, useRef } from 'react';
import ScrollContainer from 'react-indiana-drag-scroll';
import { useContextSelector } from 'use-context-selector';

import { NavigationTabsContext } from './navigation-tabs-context';
import SelectIndicator from './SelectIndicator';

type Props = {
  className?: string;
  children: React.ReactNode;
};

const List: React.FC<Props> = ({ className, children }) => {
  const ref = useRef<HTMLDivElement>(null);

  const selected = useContextSelector(NavigationTabsContext, (state) => {
    return state?.tabs.find((item) => item.value === state?.selectedTab);
  });

  useEffect(() => {
    ref.current?.scrollTo({
      left: (selected?.left ?? 0) - 120,
      behavior: 'smooth',
    });
  }, [selected]);

  return (
    <div className="flex w-full">
      <ScrollContainer className="scroll-container w-full" innerRef={ref}>
        <ul
          style={
            {
              '--indicator-width': `${selected?.width ?? 0}px`,
              '--indicator-left': `${selected?.left ?? 0}px`,
            } as CSSProperties
          }
          className={cn('flex flex-row relative border-b w-full', className)}
        >
          {children}
          <SelectIndicator />
        </ul>
      </ScrollContainer>
    </div>
  );
};

List.displayName = 'NavigationTabsList';

export default List;
