import { cn } from '@repo/ui/lib/utils';
import * as React from 'react';

type Props = React.ComponentProps<'ul'>;

export const PaginationContent: React.FC<Props> = ({ className, ...props }) => {
  return (
    <ul
      data-slot="pagination-content"
      className={cn('flex flex-row items-center gap-1', className)}
      {...props}
    />
  );
};
