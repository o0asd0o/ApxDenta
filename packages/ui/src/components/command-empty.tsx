'use client';

import { Command as CommandPrimitive } from 'cmdk';
import * as React from 'react';

type Props = React.ComponentProps<typeof CommandPrimitive.Empty>;

export const CommandEmpty: React.FC<Props> = (props) => {
  return (
    <CommandPrimitive.Empty
      data-slot="command-empty"
      className="py-6 text-center text-sm"
      {...props}
    />
  );
};
