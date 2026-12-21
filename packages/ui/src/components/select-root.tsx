import * as SelectPrimitives from '@radix-ui/react-select';
import * as React from 'react';

type Props = React.ComponentProps<typeof SelectPrimitives.Root>;

export const Select: React.FC<Props> = (props) => {
  return <SelectPrimitives.Root data-slot="select" {...props} />;
};
