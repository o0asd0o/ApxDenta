import { cn } from '@repo/ui/lib/utils';
import { ChevronsRight } from 'lucide-react';
import * as React from 'react';

import { PaginationLink } from './pagination-link';

type Props = React.ComponentProps<typeof PaginationLink>;

export const PaginationNext: React.FC<Props> = ({ className, ...props }) => {
  return (
    <PaginationLink
      aria-label="Go to next page"
      className={cn('gap-1 px-2.5 sm:pr-2.5 w-fit', className)}
      {...props}
    >
      <span className="hidden sm:block">Next</span>
      <ChevronsRight className="size-4.5 mt-[1px]" />
    </PaginationLink>
  );
};
