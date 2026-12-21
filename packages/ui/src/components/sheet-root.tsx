import * as SheetPrimitive from '@radix-ui/react-dialog';
import type * as React from 'react';

type Props = React.ComponentProps<typeof SheetPrimitive.Root>;

export const Sheet: React.FC<Props> = (props) => {
  return <SheetPrimitive.Root data-slot="sheet" {...props} />;
};
