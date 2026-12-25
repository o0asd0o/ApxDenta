'use client';

import { Input } from '@repo/ui/components';
import { Tag } from 'lucide-react';
import type React from 'react';
import { useMemo, useRef, useState } from 'react';

import { scoreFuzzyMatch } from '@/components/header/fuzzy-match';

import type { ExpenseCategoryOption } from '../__types';
import ExpenseCategoryPanel from './ExpenseCategoryPanel';

type Props = {
  value: string;
  categories: ExpenseCategoryOption[];
  hasError?: boolean;
  disabled?: boolean;
  creating?: boolean;
  placeholder?: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  onCreateCategory?: (name: string) => Promise<void> | void;
};

const normalizeName = (text: string) =>
  text.trim().replaceAll(/\s+/g, ' ').toLowerCase();

const ExpenseCategoryInput: React.FC<Props> = ({
  value,
  categories,
  hasError,
  disabled,
  creating = false,
  placeholder = 'Type or pick a category',
  onChange,
  onBlur,
  onCreateCategory,
}) => {
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  const trimmed = value.trim().replaceAll(/\s+/g, ' ');
  const normalizedInput = normalizeName(value);

  const exactMatch = useMemo(
    () =>
      categories.find(
        (category) => normalizeName(category.name) === normalizedInput,
      ) ?? null,
    [categories, normalizedInput],
  );

  const suggestions = useMemo(() => {
    if (!trimmed) {
      return categories.map((category) => ({ category, score: 1 }));
    }

    return categories
      .map((category) => {
        const match = scoreFuzzyMatch(trimmed, category.name);

        return match ? { category, score: match.score } : null;
      })
      .filter(
        (item): item is { category: ExpenseCategoryOption; score: number } =>
          item !== null,
      )
      .sort(
        (a, b) =>
          b.score - a.score || a.category.name.localeCompare(b.category.name),
      );
  }, [categories, trimmed]);

  const showCreateAction = trimmed.length > 0 && !exactMatch;
  const totalOptions = suggestions.length + (showCreateAction ? 1 : 0);
  const boundedIndex = totalOptions > 0 ? activeIndex % totalOptions : 0;

  const selectCategory = (name: string) => {
    onChange(name);
    setOpen(false);
  };

  const handleCreate = async () => {
    if (!trimmed || creating) return;
    onChange(trimmed);
    setOpen(false);
    await onCreateCategory?.(trimmed);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (!open && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
      setOpen(true);

      return;
    }

    if (!open || totalOptions === 0) return;

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex((prev) => (prev + 1) % totalOptions);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((prev) => (prev - 1 + totalOptions) % totalOptions);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      const chosen = suggestions[boundedIndex];

      if (chosen) {
        selectCategory(chosen.category.name);
      } else if (showCreateAction) {
        void handleCreate();
      }
    } else if (event.key === 'Escape') {
      setOpen(false);
    }
  };

  return (
    <div
      ref={containerRef}
      className="relative"
      onBlur={(event) => {
        if (!containerRef.current?.contains(event.relatedTarget as Node)) {
          setOpen(false);
          onBlur?.();
        }
      }}
    >
      <Input
        role="combobox"
        aria-expanded={open}
        aria-autocomplete="list"
        autoComplete="off"
        disabled={disabled}
        hasError={hasError}
        placeholder={placeholder}
        icon={
          exactMatch ? (
            <span
              className="size-2.5 rounded-full"
              style={{ backgroundColor: exactMatch.color }}
            />
          ) : (
            <Tag className="size-4 text-gray-600" />
          )
        }
        value={value}
        onFocus={() => {
          setOpen(true);
          setActiveIndex(0);
        }}
        onChange={(event) => {
          onChange(event.target.value);
          setOpen(true);
          setActiveIndex(0);
        }}
        onKeyDown={handleKeyDown}
      />

      {open && totalOptions > 0 && (
        <ExpenseCategoryPanel
          suggestions={suggestions}
          query={trimmed}
          selectedId={exactMatch?.id ?? null}
          activeIndex={boundedIndex}
          showCreateAction={showCreateAction}
          creating={creating}
          onHoverIndex={setActiveIndex}
          onSelect={selectCategory}
          onCreate={() => void handleCreate()}
        />
      )}
    </div>
  );
};

export default ExpenseCategoryInput;
