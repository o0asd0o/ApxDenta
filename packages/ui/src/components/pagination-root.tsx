import { cn } from '@repo/ui/lib/utils';
import * as React from 'react';

type Props = React.ComponentProps<'nav'>;

export const Pagination: React.FC<Props> = ({ className, ...props }) => {
  return (
    <nav
      aria-label="pagination"
      data-slot="pagination"
      className={cn('mx-auto flex w-full justify-center', className)}
      {...props}
    />
  );
};
