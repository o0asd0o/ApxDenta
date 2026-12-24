import {
  Button,
  CommandGroup,
  CommandItem,
  CommandList,
  CommandSeparator,
  Skeleton,
} from '@repo/ui/components';
import type React from 'react';

import type { GlobalAddAction, GlobalSearchPage } from './global-actions';
import GlobalSearchEmptyState from './GlobalSearchEmptyState';
import HighlightedText from './HighlightedText';
import { GLOBAL_SEARCH_ENTITY_ICONS } from './search-entity-icons';
import type {
  GlobalSearchEntityGroup,
  GlobalSearchEntityHit,
} from './use-global-search';

type Props = {
  query: string;
  pages: readonly GlobalSearchPage[];
  addActions: readonly GlobalAddAction[];
  entityGroups: readonly GlobalSearchEntityGroup[];
  isSearching: boolean;
  hasError: boolean;
  onRetry: () => void;
  onClearQuery: () => void;
  onSelectPage: (page: GlobalSearchPage) => void;
  onSelectAddAction: (action: GlobalAddAction) => void;
  onSelectEntity: (entity: GlobalSearchEntityHit) => void;
};

const GlobalSearchResults: React.FC<Props> = ({
  query,
  pages,
  addActions,
  entityGroups,
  isSearching,
  hasError,
  onRetry,
  onClearQuery,
  onSelectPage,
  onSelectAddAction,
  onSelectEntity,
}) => {
  const hasAnyResults =
    entityGroups.length > 0 || pages.length > 0 || addActions.length > 0;

  return (
    <CommandList className="max-h-[min(56dvh,420px)] px-1.5 py-2">
      {hasError && (
        <div
          role="alert"
          className="mx-1.5 mb-2 flex items-center justify-between gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900 dark:border-amber-800/70 dark:bg-amber-950/50 dark:text-amber-200"
        >
          <span>Could not search clinic records right now.</span>
          <Button
            type="button"
            variant="outline"
            onClick={onRetry}
            className="h-7 px-2.5 text-xs"
          >
            Retry
          </Button>
        </div>
      )}

      {isSearching && entityGroups.length === 0 && (
        <div
          aria-label="Searching clinic records"
          className="space-y-1.5 px-2 py-2"
        >
          <p className="text-xs font-medium text-muted-foreground">
            Searching clinic records...
          </p>
          <Skeleton className="h-9 w-full rounded-lg" />
          <Skeleton className="h-9 w-4/5 rounded-lg" />
        </div>
      )}

      {entityGroups.map((group) => (
        <CommandGroup key={group.id} heading={group.heading}>
          {group.items.map((item) => {
            const Icon = GLOBAL_SEARCH_ENTITY_ICONS[item.kind];

            return (
              <CommandItem
                key={`${item.kind}-${item.id}`}
                value={`${item.kind}-${item.id}-${item.title}`}
                onSelect={() => onSelectEntity(item)}
                className="flex items-center gap-2.5 rounded-lg px-2.5 py-2"
              >
                <Icon
                  className="size-4 shrink-0 text-muted-foreground"
                  aria-hidden="true"
                />
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate font-medium text-foreground">
                    <HighlightedText text={item.title} query={query} />
                  </span>
                  <span className="truncate text-xs text-muted-foreground">
                    <HighlightedText text={item.subtitle} query={query} />
                  </span>
                </span>
                {item.meta && (
                  <span className="ml-auto shrink-0 text-xs font-medium text-muted-foreground tabular-nums">
                    <HighlightedText text={item.meta} query={query} />
                  </span>
                )}
              </CommandItem>
            );
          })}
        </CommandGroup>
      ))}

      {entityGroups.length > 0 &&
        (addActions.length > 0 || pages.length > 0) && (
          <CommandSeparator className="my-1.5" />
        )}

      {addActions.length > 0 && (
        <CommandGroup heading="Quick Add">
          {addActions.map((action) => {
            const Icon = action.icon;

            return (
              <CommandItem
                key={`add-${action.id}`}
                value={`add-${action.id}-${action.label}`}
                onSelect={() => onSelectAddAction(action)}
                className="flex items-center gap-2.5 rounded-lg px-2.5 py-2"
              >
                <Icon
                  className="size-4 shrink-0 text-primary"
                  aria-hidden="true"
                />
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate font-medium text-foreground">
                    <HighlightedText text={action.label} query={query} />
                  </span>
                  <span className="truncate text-xs text-muted-foreground">
                    <HighlightedText text={action.description} query={query} />
                  </span>
                </span>
              </CommandItem>
            );
          })}
        </CommandGroup>
      )}

      {addActions.length > 0 && pages.length > 0 && (
        <CommandSeparator className="my-1.5" />
      )}

      {pages.length > 0 && (
        <CommandGroup heading="Pages">
          {pages.map((page) => {
            const Icon = page.icon;

            return (
              <CommandItem
                key={page.id}
                value={`${page.id}-${page.label}`}
                onSelect={() => onSelectPage(page)}
                className="flex items-center gap-2.5 rounded-lg px-2.5 py-2"
              >
                <Icon
                  className="size-4 shrink-0 text-muted-foreground"
                  aria-hidden="true"
                />
                <span className="truncate font-medium text-foreground">
                  <HighlightedText text={page.label} query={query} />
                </span>
                <span className="ml-auto shrink-0 text-xs text-muted-foreground">
                  <HighlightedText text={page.section} query={query} />
                </span>
              </CommandItem>
            );
          })}
        </CommandGroup>
      )}

      {!isSearching && !hasAnyResults && (
        <GlobalSearchEmptyState query={query} onClearQuery={onClearQuery} />
      )}
    </CommandList>
  );
};

export default GlobalSearchResults;
