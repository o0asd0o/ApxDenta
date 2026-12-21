'use client';

import * as DropdownMenuPrimitive from '@radix-ui/react-dropdown-menu';
import * as React from 'react';

type Props = React.ComponentProps<typeof DropdownMenuPrimitive.Root>;

export const DropdownMenu: React.FC<Props> = (props) => {
  return <DropdownMenuPrimitive.Root data-slot="dropdown-menu" {...props} />;
};
