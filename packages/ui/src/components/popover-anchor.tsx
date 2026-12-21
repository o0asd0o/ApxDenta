'use client';

import * as PopoverPrimitive from '@radix-ui/react-popover';
import * as React from 'react';

type Props = React.ComponentProps<typeof PopoverPrimitive.Anchor>;

export const PopoverAnchor: React.FC<Props> = (props) => {
  return <PopoverPrimitive.Anchor data-slot="popover-anchor" {...props} />;
};
