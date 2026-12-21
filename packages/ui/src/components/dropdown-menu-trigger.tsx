'use client';

import * as DropdownMenuPrimitive from '@radix-ui/react-dropdown-menu';
import * as React from 'react';

type Props = React.ComponentProps<typeof DropdownMenuPrimitive.Trigger>;

export const DropdownMenuTrigger: React.FC<Props> = (props) => {
  return (
    <DropdownMenuPrimitive.Trigger
      data-slot="dropdown-menu-trigger"
      {...props}
    />
  );
};
