'use client';

import { Check, Plus } from 'lucide-react';
import type React from 'react';

import { getHighlightSegments } from '@/components/header/fuzzy-match';
import { cn } from '@/lib/utils';

import type { ExpenseCategoryOption } from '../__types';

type Props = {
  suggestions: Array<{ category: ExpenseCategoryOption; score: number }>;
  query: string;
  selectedId: string | null;
  activeIndex: number;
  showCreateAction: boolean;
  creating: boolean;
  onHoverIndex: (index: number) => void;
  onSelect: (name: string) => void;
  onCreate: () => void;
};

const ExpenseCategoryPanel: React.FC<Props> = ({
  suggestions,
  query,
  selectedId,
  activeIndex,
  showCreateAction,
  creating,
  onHoverIndex,
  onSelect,
  onCreate,
}) => {
  return (
    <div
      role="listbox"
      aria-label="Expense category suggestions"
      className="absolute left-0 z-50 mt-1 min-w-full sm:min-w-[250px] max-w-[calc(100vw-2.5rem)] overflow-hidden rounded-lg border border-gray-200 bg-white shadow-lg"
    >
      {suggestions.length > 0 && (
        <ul className="max-h-52 overflow-y-auto py-1">
          {suggestions.map(({ category }, index) => {
            const isSelected = selectedId === category.id;
            const isActive = index === activeIndex;
            const segments = getHighlightSegments(category.name, query);

            return (
              <li key={category.id} role="option" aria-selected={isSelected}>
                <button
                  type="button"
                  onMouseDown={(event) => event.preventDefault()}
                  onMouseEnter={() => onHoverIndex(index)}
                  onClick={() => onSelect(category.name)}
                  className={cn(
                    'flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-sm transition-colors',
                    isActive ? 'bg-slate-100' : 'hover:bg-slate-50',
                  )}
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <span
                      className="size-2 shrink-0 rounded-full"
                      style={{ backgroundColor: category.color }}
                    />
                    <span className="truncate text-foreground">
                      {segments.map((segment) =>
                        segment.matched ? (
                          <mark
                            key={`${category.id}-${segment.start}`}
                            className="rounded-xs bg-amber-100 px-0.5 font-semibold text-foreground"
                          >
                            {segment.text}
                          </mark>
                        ) : (
                          <span key={`${category.id}-${segment.start}`}>
                            {segment.text}
                          </span>
                        ),
                      )}
                    </span>
                  </span>
                  {isSelected && (
                    <Check className="size-4 shrink-0 text-primary" />
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {showCreateAction && (
        <div
          className={cn(
            'p-1.5',
            suggestions.length > 0 && 'border-t border-gray-100 bg-slate-50/70',
          )}
        >
          <button
            type="button"
            disabled={creating}
            onMouseDown={(event) => event.preventDefault()}
            onMouseEnter={() => onHoverIndex(suggestions.length)}
            onClick={onCreate}
            className={cn(
              'flex w-full flex-col gap-0.5 rounded-md px-2.5 py-2 text-left transition-colors',
              activeIndex === suggestions.length
                ? 'bg-primary/10'
                : 'hover:bg-primary/10',
            )}
          >
            <span className="flex min-w-0 items-center gap-1.5 text-sm font-medium text-primary">
              <Plus className="size-4 shrink-0" />
              <span className="truncate">Add &ldquo;{query}&rdquo;</span>
            </span>
            <span className="pl-5.5 text-[11px] font-normal text-muted-foreground">
              Create new category
            </span>
          </button>
        </div>
      )}
    </div>
  );
};

export default ExpenseCategoryPanel;
