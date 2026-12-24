import type { ReportTab } from '@repo/schemas';
import { cn } from '@repo/ui/lib/utils';
import type React from 'react';
import { useCallback, useEffect, useRef, useState } from 'react';

import type { ReportTabDefinition } from '../__helpers';

type Props = {
  tabs: ReportTabDefinition[];
  activeTab: ReportTab;
  onSelectTab: (tab: ReportTab) => void;
};

const ReportTabBar: React.FC<Props> = ({ tabs, activeTab, onSelectTab }) => {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [hasOverflowRight, setHasOverflowRight] = useState(false);

  const buttonRefs = useRef<
    Partial<Record<ReportTab, HTMLButtonElement | null>>
  >({});

  const updateScrollHint = useCallback(() => {
    const node = scrollRef.current;

    if (!node) return;

    const remaining = node.scrollWidth - node.clientWidth - node.scrollLeft;
    setHasOverflowRight(remaining > 6);
  }, []);

  useEffect(() => {
    const node = scrollRef.current;

    if (!node) return;

    updateScrollHint();

    const observer = new ResizeObserver(updateScrollHint);
    observer.observe(node);

    return () => observer.disconnect();
  }, [tabs.length, updateScrollHint]);

  const handleKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    if (tabs.length === 0) return;

    let nextIndex: number | null = null;

    if (event.key === 'ArrowRight') {
      nextIndex = (index + 1) % tabs.length;
    } else if (event.key === 'ArrowLeft') {
      nextIndex = (index - 1 + tabs.length) % tabs.length;
    } else if (event.key === 'Home') {
      nextIndex = 0;
    } else if (event.key === 'End') {
      nextIndex = tabs.length - 1;
    }

    if (nextIndex === null) return;

    const targetTab = tabs[nextIndex];

    if (!targetTab) return;

    event.preventDefault();
    onSelectTab(targetTab.id);
    buttonRefs.current[targetTab.id]?.focus();
  };

  return (
    <div className="relative border-b border-gray-200 bg-white">
      <div
        ref={scrollRef}
        role="tablist"
        aria-label="Report categories"
        onScroll={updateScrollHint}
        className="flex items-center gap-0.5 sm:gap-1 overflow-x-auto px-2 sm:px-6"
      >
        {tabs.map((tab, index) => {
          const isSelected = tab.id === activeTab;

          return (
            <button
              key={tab.id}
              ref={(node) => {
                buttonRefs.current[tab.id] = node;
              }}
              id={`report-tab-${tab.id}`}
              type="button"
              role="tab"
              aria-selected={isSelected}
              aria-controls={`report-panel-${tab.id}`}
              tabIndex={isSelected ? 0 : -1}
              onClick={() => onSelectTab(tab.id)}
              onKeyDown={(event) => handleKeyDown(event, index)}
              className={cn(
                'relative shrink-0 min-h-11 px-2.5 sm:px-3.5 py-2.5 sm:py-3 text-xs sm:text-sm font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-primary',
                isSelected
                  ? 'text-primary'
                  : 'text-slate-600 hover:text-slate-900',
              )}
            >
              <span className="hidden xl:inline">{tab.label}</span>
              <span className="xl:hidden">{tab.shortLabel}</span>
              {isSelected && (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-2 sm:inset-x-3 bottom-0 h-0.5 rounded-full bg-primary"
                />
              )}
            </button>
          );
        })}
      </div>
      {hasOverflowRight && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-linear-to-l from-white via-white/90 to-transparent"
        />
      )}
    </div>
  );
};

export default ReportTabBar;
