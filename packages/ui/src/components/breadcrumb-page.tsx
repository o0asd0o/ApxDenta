import { cn } from '@repo/ui/lib/utils';
import type * as React from 'react';

type Props = React.ComponentProps<'span'>;

export const BreadcrumbPage: React.FC<Props> = ({ className, ...props }) => {
  return (
    <span
      data-slot="breadcrumb-page"
      aria-disabled="true"
      aria-current="page"
      className={cn('text-primary font-normal', className)}
      {...props}
    />
  );
};
