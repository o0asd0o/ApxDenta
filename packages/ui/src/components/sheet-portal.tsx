import * as SheetPrimitive from '@radix-ui/react-dialog';
import type * as React from 'react';

type Props = React.ComponentProps<typeof SheetPrimitive.Portal>;

export const SheetPortal: React.FC<Props> = (props) => {
  return <SheetPrimitive.Portal data-slot="sheet-portal" {...props} />;
};
