'use client';

import * as DropdownMenuPrimitives from '@radix-ui/react-dropdown-menu';
import * as React from 'react';

type Props = React.ComponentProps<typeof DropdownMenuPrimitives.Root>;

export const DropdownMenu: React.FC<Props> = (props) => {
  return <DropdownMenuPrimitives.Root data-slot="dropdown-menu" {...props} />;
};
