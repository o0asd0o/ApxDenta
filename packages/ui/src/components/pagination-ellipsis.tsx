import { cn } from '@repo/ui/lib/utils';
import { MoreHorizontalIcon } from 'lucide-react';
import * as React from 'react';

type Props = React.ComponentProps<'span'>;

export const PaginationEllipsis: React.FC<Props> = ({
  className,
  ...props
}) => {
  return (
    <span
      aria-hidden
      data-slot="pagination-ellipsis"
      className={cn('flex size-9 items-center justify-center', className)}
      {...props}
    >
      <MoreHorizontalIcon className="size-4" />
      <span className="sr-only">More pages</span>
    </span>
  );
};
