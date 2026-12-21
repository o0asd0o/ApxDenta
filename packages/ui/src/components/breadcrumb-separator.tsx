import { cn } from '@repo/ui/lib/utils';
import { ChevronRight } from 'lucide-react';
import type * as React from 'react';

type Props = React.ComponentProps<'li'>;

export const BreadcrumbSeparator: React.FC<Props> = ({
  children,
  className,
  ...props
}) => {
  return (
    <li
      data-slot="breadcrumb-separator"
      role="presentation"
      aria-hidden="true"
      className={cn('[&>svg]:size-3.5', className)}
      {...props}
    >
      {children ?? <ChevronRight />}
    </li>
  );
};
