import { cn } from '@repo/ui/lib/utils';
import { ChevronsLeft } from 'lucide-react';
import * as React from 'react';

import { PaginationLink } from './pagination-link';

type Props = React.ComponentProps<typeof PaginationLink>;

export const PaginationPrevious: React.FC<Props> = ({
  className,
  ...props
}) => {
  return (
    <PaginationLink
      aria-label="Go to previous page"
      className={cn('gap-1 px-2.5 sm:pl-2.5 w-fit', className)}
      {...props}
    >
      <ChevronsLeft className="size-4.5  mt-[1px]" />
      <span className="hidden sm:block">Previous</span>
    </PaginationLink>
  );
};
