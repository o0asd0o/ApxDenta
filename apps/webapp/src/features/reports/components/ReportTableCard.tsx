import { Card, CardContent, CardHeader } from '@repo/ui/components';
import type React from 'react';

import SearchInput from '@/components/SearchInput';
import SelectField from '@/components/SelectField';

type FilterOption = {
  value: string;
  label: string;
};

type Props = {
  title: string;
  subtitle: string;
  searchLabel: string;
  searchPlaceholder: string;
  search: string;
  onSearchChange: (value: string) => void;
  filterLabel?: string;
  filterValue?: string;
  filterOptions?: FilterOption[];
  onFilterChange?: (value: string) => void;
  children: React.ReactNode;
};

const ReportTableCard: React.FC<Props> = ({
  title,
  subtitle,
  searchLabel,
  searchPlaceholder,
  search,
  onSearchChange,
  filterLabel,
  filterValue,
  filterOptions,
  onFilterChange,
  children,
}) => {
  return (
    <Card className="min-w-0 gap-4 p-4 sm:p-5 bg-white border-gray-200 shadow-none">
      <CardHeader className="flex flex-col items-stretch gap-3 p-0 xl:flex-row xl:items-center xl:justify-between">
        <div className="min-w-0">
          <h2 className="text-sm font-semibold text-slate-900">{title}</h2>
          <p className="text-xs text-slate-600 mt-0.5">{subtitle}</p>
        </div>
        <div className="flex w-full xl:w-auto flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center shrink-0">
          <SearchInput
            aria-label={searchLabel}
            placeholder={searchPlaceholder}
            value={search}
            onChange={(event) => onSearchChange(event.target.value)}
            className="w-full sm:w-64"
            inputClassName="min-h-11 sm:min-h-9"
          />
          {filterOptions && filterValue && onFilterChange && (
            <div className="w-full sm:w-48">
              <SelectField
                aria-label={filterLabel ?? 'Filter'}
                value={filterValue}
                onValueChange={onFilterChange}
                options={filterOptions}
                className="min-h-11 sm:min-h-9"
              />
            </div>
          )}
        </div>
      </CardHeader>

      <CardContent className="p-0">{children}</CardContent>
    </Card>
  );
};

export default ReportTableCard;
