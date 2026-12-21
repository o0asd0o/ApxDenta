import { cn } from '@repo/ui/lib/utils';
import { MoreHorizontal } from 'lucide-react';
import type * as React from 'react';

type Props = React.ComponentProps<'span'>;

export const BreadcrumbEllipsis: React.FC<Props> = ({
  className,
  ...props
}) => {
  return (
    <span
      data-slot="breadcrumb-ellipsis"
      role="presentation"
      aria-hidden="true"
      className={cn('flex size-9 items-center justify-center', className)}
      {...props}
    >
      <MoreHorizontal className="size-4" />
      <span className="sr-only">More</span>
    </span>
  );
};
