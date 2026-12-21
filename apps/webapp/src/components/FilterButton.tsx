import { Button } from '@repo/ui/components';
import { ListFilterIcon } from 'lucide-react';
import React from 'react';

import { cn } from '@/lib/utils';

type Props = {
  onClick: () => void;
  hasFilters?: boolean;
  className?: string;
};

const FilterButton: React.FC<Props> = ({ onClick, hasFilters, className }) => {
  return (
    <Button
      aria-label="Filter"
      variant="outline"
      onClick={onClick}
      className={cn(className, 'h-[38px]')}
    >
      <div className="relative inline-flex sm:mr-1.5">
        <ListFilterIcon className="size-5 sm:size-4" />
        {hasFilters && (
          <span className="right-[-2px] top-[-1px] absolute rounded-full size-[10px] bg-[#61B0FF] border-2 border-white" />
        )}
      </div>
      <span className="hidden sm:inline">Filter</span>
    </Button>
  );
};

export default FilterButton;
