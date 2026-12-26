import { Button, useSidebar } from '@repo/ui/components';
import { useLocation, useNavigate } from '@tanstack/react-router';
import { Search } from 'lucide-react';
import type React from 'react';
import { useEffect, useMemo, useState } from 'react';

import { useViewer } from '@/hooks/use-viewer';
import { cn } from '@/lib/utils';

import {
  type GlobalAddAction,
  type GlobalAddSheetActionId,
  getVisibleGlobalAddGroups,
  getVisibleSearchPages,
  isSheetAddAction,
} from './global-actions';
import GlobalAddMenu from './GlobalAddMenu';
import GlobalAddSheetHost from './GlobalAddSheetHost';
import GlobalSearchDialog from './GlobalSearchDialog';
import { getHeaderPageLabel } from './header-routes';
import { HeaderSidebarTrigger } from './HeaderSidebarTrigger';
import NotificationBell from './NotificationBell';
import { SearchBox } from './SearchBox';
import { useHeaderScrollState } from './use-header-scroll-state';
import { UserMenu } from './UserMenu';

const Header: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { state } = useSidebar();
  const viewer = useViewer();
  const [hasFocusWithin, setHasFocusWithin] = useState(false);
  const [inboxOpen, setInboxOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [addMenuOpen, setAddMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const [activeAddSheet, setActiveAddSheet] =
    useState<GlobalAddSheetActionId | null>(null);

  const addGroups = useMemo(() => getVisibleGlobalAddGroups(viewer), [viewer]);
  const searchPages = useMemo(() => getVisibleSearchPages(viewer), [viewer]);

  const mode = useHeaderScrollState({
    pathname: location.pathname,
    isLockedVisible:
      hasFocusWithin || inboxOpen || menuOpen || addMenuOpen || searchOpen,
  });

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const isCompact = mode !== 'top';

  const pageLabel = getHeaderPageLabel(location.pathname);

  const handleBlurCapture = (event: React.FocusEvent<HTMLElement>) => {
    const nextFocused = event.relatedTarget;

    if (
      nextFocused instanceof Node &&
      event.currentTarget.contains(nextFocused)
    ) {
      return;
    }

    setHasFocusWithin(false);
  };

  const handleSelectAddAction = (action: GlobalAddAction) => {
    if (isSheetAddAction(action)) {
      setActiveAddSheet(action.id);

      return;
    }

    if (action.to) {
      void navigate({ to: action.to });
    }
  };

  return (
    <>
      <div
        aria-hidden="true"
        data-slot="header-spacer"
        className="h-15 md:h-18 w-full shrink-0"
      />
      <header
        data-slot="app-header"
        data-header-state={mode}
        onFocusCapture={() => setHasFocusWithin(true)}
        onBlurCapture={handleBlurCapture}
        className={cn(
          'fixed top-0 right-0 left-0 z-30 border-b pt-[env(safe-area-inset-top)]',
          state === 'collapsed'
            ? 'md:left-(--sidebar-width-icon)'
            : 'md:left-(--sidebar-width)',
          'transition-[transform,left,background-color,box-shadow,border-color] duration-200 ease-[cubic-bezier(.86,.33,.58,1)] motion-reduce:transition-none',
          mode === 'hidden' && '-translate-y-full pointer-events-none',
          mode === 'compact' &&
            'translate-y-0 bg-background/95 backdrop-blur-sm border-border/80 shadow-xs',
          mode === 'top' &&
            'translate-y-0 bg-background border-border shadow-none',
        )}
      >
        <div
          className={cn(
            'grid grid-cols-[minmax(0,1fr)_auto] md:grid-cols-[auto_minmax(0,1fr)_auto] lg:grid-cols-3 w-full items-center gap-2 md:gap-3 px-4 sm:px-6',
            'transition-[height,padding] duration-200 ease-[cubic-bezier(.86,.33,.58,1)] motion-reduce:transition-none',
            isCompact ? 'h-12 md:h-13 py-1' : 'h-15 md:h-18 py-2',
          )}
        >
          <h1
            className={cn(
              'min-w-0 truncate font-semibold transition-[font-size,line-height] duration-200 ease-[cubic-bezier(.86,.33,.58,1)] motion-reduce:transition-none',
              isCompact ? 'text-base md:text-lg' : 'text-xl md:text-2xl',
            )}
          >
            {pageLabel}
          </h1>
          <SearchBox
            compact={isCompact}
            searchOpen={searchOpen}
            onOpenSearch={() => setSearchOpen(true)}
            addGroups={addGroups}
            onSelectAddAction={handleSelectAddAction}
            onAddMenuOpenChange={setAddMenuOpen}
          />
          <div className="flex items-center justify-end gap-0.5 md:gap-2">
            <NotificationBell
              compact={isCompact}
              open={inboxOpen}
              setOpen={setInboxOpen}
            />
            <div className="hidden md:flex items-center justify-end gap-2 divide-accent-foreground">
              <UserMenu compact={isCompact} onOpenChange={setMenuOpen} />
            </div>
            <div className="flex md:hidden items-center gap-0.5">
              <Button
                type="button"
                variant="ghost"
                aria-label="Search"
                aria-haspopup="dialog"
                aria-expanded={searchOpen}
                data-slot="global-search-trigger-mobile"
                className="size-11 p-0 rounded-full flex items-center justify-center"
                onClick={() => setSearchOpen(true)}
              >
                <Search className="size-5" aria-hidden="true" />
              </Button>
              <GlobalAddMenu
                variant="mobile"
                compact={isCompact}
                groups={addGroups}
                onSelectAction={handleSelectAddAction}
                onOpenChange={setAddMenuOpen}
              />
              <HeaderSidebarTrigger />
            </div>
          </div>
        </div>
      </header>
      {searchOpen && (
        <GlobalSearchDialog
          open={searchOpen}
          onOpenChange={setSearchOpen}
          pages={searchPages}
          addGroups={addGroups}
          onSelectAddAction={handleSelectAddAction}
        />
      )}
      {activeAddSheet && (
        <GlobalAddSheetHost
          key={activeAddSheet}
          activeAction={activeAddSheet}
          onClose={() => setActiveAddSheet(null)}
        />
      )}
    </>
  );
};

export default Header;
