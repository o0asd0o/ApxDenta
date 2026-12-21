'use client';

import * as DropdownMenuPrimitives from '@radix-ui/react-dropdown-menu';
import * as React from 'react';

type Props = React.ComponentProps<typeof DropdownMenuPrimitives.Trigger>;

export const DropdownMenuTrigger: React.FC<Props> = (props) => {
  return (
    <DropdownMenuPrimitives.Trigger
      data-slot="dropdown-menu-trigger"
      {...props}
    />
  );
};
