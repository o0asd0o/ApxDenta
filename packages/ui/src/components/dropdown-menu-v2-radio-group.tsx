'use client';

import * as DropdownMenuPrimitives from '@radix-ui/react-dropdown-menu';
import * as React from 'react';

type Props = React.ComponentProps<typeof DropdownMenuPrimitives.RadioGroup>;

export const DropdownMenuRadioGroup: React.FC<Props> = (props) => {
  return (
    <DropdownMenuPrimitives.RadioGroup
      data-slot="dropdown-menu-radio-group"
      {...props}
    />
  );
};
