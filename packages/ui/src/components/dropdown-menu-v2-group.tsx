'use client';

import * as DropdownMenuPrimitives from '@radix-ui/react-dropdown-menu';
import * as React from 'react';

type Props = React.ComponentProps<typeof DropdownMenuPrimitives.Group>;

export const DropdownMenuGroup: React.FC<Props> = (props) => {
  return (
    <DropdownMenuPrimitives.Group data-slot="dropdown-menu-group" {...props} />
  );
};
