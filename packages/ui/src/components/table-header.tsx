'use client';

import { cn } from '@repo/ui/lib/utils';
import * as React from 'react';

type Props = React.ComponentProps<'thead'>;

export const TableHeader: React.FC<Props> = ({ className, ...props }) => {
  return (
    <thead
      data-slot="table-header"
      className={cn('[&_tr]:border-b', className)}
      {...props}
    />
  );
};
