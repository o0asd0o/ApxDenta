'use client';

import * as DropdownMenuPrimitives from '@radix-ui/react-dropdown-menu';
import * as React from 'react';

type Props = React.ComponentProps<typeof DropdownMenuPrimitives.Sub>;

export const DropdownMenuSubMenu: React.FC<Props> = (props) => {
  return (
    <DropdownMenuPrimitives.Sub data-slot="dropdown-menu-sub" {...props} />
  );
};
