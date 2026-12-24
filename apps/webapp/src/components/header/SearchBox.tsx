import { Search } from 'lucide-react';
import type React from 'react';
import { useMemo } from 'react';

import { cn } from '@/lib/utils';

import type { GlobalAddAction, GlobalAddGroup } from './global-actions';
import GlobalAddMenu from './GlobalAddMenu';

type Props = {
  compact?: boolean;
  searchOpen: boolean;
  onOpenSearch: () => void;
  addGroups: readonly GlobalAddGroup[];
  onSelectAddAction: (action: GlobalAddAction) => void;
  onAddMenuOpenChange?: (open: boolean) => void;
};

const getShortcutLabel = () => {
  if (typeof navigator === 'undefined') {
    return '⌘K';
  }

  return /Mac|iPhone|iPad|iPod/i.test(navigator.userAgent) ? '⌘K' : 'Ctrl K';
};

export const SearchBox: React.FC<Props> = ({
  compact = false,
  searchOpen,
  onOpenSearch,
  addGroups,
  onSelectAddAction,
  onAddMenuOpenChange,
}) => {
  const shortcutLabel = useMemo(() => getShortcutLabel(), []);

  return (
    <div className="w-fit lg:w-full max-w-[360px] gap-2 hidden md:flex items-center md:justify-self-end lg:justify-self-start">
      <button
        type="button"
        aria-haspopup="dialog"
        aria-expanded={searchOpen}
        aria-label="Search patients, staff, treatments, and pages"
        data-slot="global-search-trigger-desktop"
        onClick={onOpenSearch}
        className={cn(
          'flex items-center justify-center lg:justify-start lg:flex-1 min-w-0 gap-2 rounded-full border border-input bg-[#F5F6FA] px-0 lg:px-3.5 text-left text-sm text-muted-foreground hover:border-gray-400 hover:bg-[#eff1f8] dark:border-border dark:bg-muted dark:hover:bg-muted/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 transition-[width,height,border-color,background-color] duration-200 ease-[cubic-bezier(.86,.33,.58,1)] motion-reduce:transition-none',
          compact ? 'size-9 lg:w-auto lg:h-9' : 'size-10 lg:w-auto lg:h-10',
        )}
      >
        <Search
          className="size-4 shrink-0 text-muted-foreground"
          aria-hidden="true"
        />
        <span className="hidden lg:block min-w-0 flex-1 truncate">
          Search for anything here...
        </span>
        <kbd className="hidden lg:inline-flex shrink-0 items-center rounded-md border border-border/80 bg-background px-1.5 py-0.5 font-sans text-[11px] font-medium text-muted-foreground">
          {shortcutLabel}
        </kbd>
      </button>
      <GlobalAddMenu
        variant="desktop"
        compact={compact}
        groups={addGroups}
        onSelectAction={onSelectAddAction}
        onOpenChange={onAddMenuOpenChange}
      />
    </div>
  );
};

export default SearchBox;
