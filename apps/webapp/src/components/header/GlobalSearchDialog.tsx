import {
  Command,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@repo/ui/components';
import { useNavigate } from '@tanstack/react-router';
import { Command as CommandPrimitive } from 'cmdk';
import { Loader2, Search, X } from 'lucide-react';
import type React from 'react';
import { useMemo, useState } from 'react';

import {
  type GlobalAddAction,
  type GlobalAddGroup,
  type GlobalSearchPage,
  matchesSearchQuery,
} from './global-actions';
import GlobalSearchResults from './GlobalSearchResults';
import {
  type GlobalSearchEntityHit,
  getEntityNavigation,
  useGlobalSearch,
} from './use-global-search';

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  pages: readonly GlobalSearchPage[];
  addGroups: readonly GlobalAddGroup[];
  includeOwnerEntities: boolean;
  onSelectAddAction: (action: GlobalAddAction) => void;
};

const EMPTY_QUERY_QUICK_ADD_LIMIT = 5;

const GlobalSearchDialog: React.FC<Props> = ({
  open,
  onOpenChange,
  pages,
  addGroups,
  includeOwnerEntities,
  onSelectAddAction,
}) => {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  const searchState = useGlobalSearch({
    query,
    enabled: open,
    includeOwnerEntities,
  });

  const allAddActions = useMemo(
    () => addGroups.flatMap((group) => group.items),
    [addGroups],
  );

  const filteredPages = useMemo(
    () =>
      pages.filter((page) =>
        matchesSearchQuery(query, page.label, page.keywords, page.section),
      ),
    [pages, query],
  );

  const filteredAddActions = useMemo(() => {
    if (!query.trim()) {
      return allAddActions.slice(0, EMPTY_QUERY_QUICK_ADD_LIMIT);
    }

    return allAddActions.filter((action) =>
      matchesSearchQuery(
        query,
        action.label,
        action.keywords,
        action.description,
      ),
    );
  }, [allAddActions, query]);

  const closeAndReset = () => {
    setQuery('');
    onOpenChange(false);
  };

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) setQuery('');
    onOpenChange(nextOpen);
  };

  const handleSelectPage = (page: GlobalSearchPage) => {
    closeAndReset();
    void navigate({ to: page.to });
  };

  const handleSelectAdd = (action: GlobalAddAction) => {
    closeAndReset();
    onSelectAddAction(action);
  };

  const handleSelectEntity = (entity: GlobalSearchEntityHit) => {
    closeAndReset();
    void navigate(getEntityNavigation(entity));
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        data-slot="global-search-dialog"
        className="top-[8%] translate-y-0 sm:top-[50%] sm:-translate-y-1/2 overflow-hidden rounded-2xl p-0 sm:max-w-xl [&>button]:hidden"
      >
        <DialogHeader className="sr-only">
          <DialogTitle>Global Search</DialogTitle>
          <DialogDescription>
            Search patients, doctors, staff, treatments, inventory, quick add
            actions, and pages.
          </DialogDescription>
        </DialogHeader>
        <Command
          shouldFilter={false}
          className="[&_[cmdk-group-heading]]:text-muted-foreground [&_[cmdk-group-heading]]:px-2.5 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-[11px] [&_[cmdk-group-heading]]:font-semibold [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-wide"
        >
          <div className="flex h-12 items-center gap-2 border-b pl-3.5 pr-2">
            {searchState.isSearching ? (
              <Loader2
                className="size-4 shrink-0 animate-spin text-muted-foreground"
                aria-hidden="true"
              />
            ) : (
              <Search
                className="size-4 shrink-0 text-muted-foreground"
                aria-hidden="true"
              />
            )}
            <CommandPrimitive.Input
              data-slot="command-input"
              value={query}
              onValueChange={setQuery}
              placeholder="Search patients, staff, pages..."
              aria-label="Global search"
              className="flex h-11 min-w-0 flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground outline-hidden"
            />
            <DialogClose asChild>
              <button
                type="button"
                aria-label="Close"
                data-slot="global-search-close"
                className="grid size-9 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
              >
                <X className="size-4.5" aria-hidden="true" />
              </button>
            </DialogClose>
          </div>
          <GlobalSearchResults
            query={query}
            pages={filteredPages}
            addActions={filteredAddActions}
            entityGroups={searchState.entityGroups}
            isSearching={searchState.isSearching}
            hasError={searchState.hasError}
            onRetry={searchState.retry}
            onClearQuery={() => setQuery('')}
            onSelectPage={handleSelectPage}
            onSelectAddAction={handleSelectAdd}
            onSelectEntity={handleSelectEntity}
          />
          <div className="hidden sm:flex items-center justify-between border-t border-border/70 bg-muted/40 px-3.5 py-2 text-[11px] text-muted-foreground">
            <span>Type 2+ characters to search live clinic records</span>
            <div className="flex items-center gap-3">
              <span>↑↓ Navigate</span>
              <span>↵ Open</span>
              <span>Esc Close</span>
            </div>
          </div>
        </Command>
      </DialogContent>
    </Dialog>
  );
};

export default GlobalSearchDialog;
