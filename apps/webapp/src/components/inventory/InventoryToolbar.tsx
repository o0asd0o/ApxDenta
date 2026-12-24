import type React from 'react';
import type { ReactNode } from 'react';

import FilterButton from '@/components/FilterButton';
import { SearchInput } from '@/components/SearchInput';

type Props = {
  value: string;
  onSearch: (value: string) => void;
  placeholder: string;
  hasFilters: boolean;
  onFilter: () => void;
  children: ReactNode;
};

export const InventoryToolbar: React.FC<Props> = ({
  value,
  onSearch,
  placeholder,
  hasFilters,
  onFilter,
  children,
}: Props) => {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <SearchInput
        className="sm:max-w-[280px]"
        inputClassName="min-h-11 sm:min-h-9"
        value={value}
        onChange={(e) => onSearch(e.target.value)}
        aria-label={placeholder}
        placeholder={placeholder}
      />
      <div className="flex flex-wrap items-center gap-2 sm:gap-3 [&_button]:min-h-11 sm:[&_button]:min-h-0 [&_button]:text-[13px] [&_a]:min-h-11 sm:[&_a]:min-h-0 sm:[&_a]:h-[38px] [&_a]:text-[13px]">
        <FilterButton
          onClick={onFilter}
          hasFilters={hasFilters}
          className="min-w-11 sm:min-w-0 rounded-md border-border shadow-none"
        />
        <div className="mx-1 hidden h-8 border-l sm:block" />
        {children}
      </div>
    </div>
  );
};

export default InventoryToolbar;
